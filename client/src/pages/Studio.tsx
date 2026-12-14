/**
 * Escritorio de estudio: biblioteca · hoja de escritura · margen.
 * La lógica de notas, colecciones, sincronización opcional e importación/exportación
 * procede de la versión anterior; la interfaz y el movimiento están rediseñados.
 */
import { gsap } from "gsap";
import {
  Archive, ArchiveRestore, BookMarked, ChevronDown, Command as CommandIcon, Download, Folder, Maximize2, Palette, Pin, PinOff, Plus, Star, Tag,
  Trash2, Upload, X, Home as HomeIcon,
} from "lucide-react";
import Quill from "quill";
import "quill/dist/quill.snow.css";
import { ChangeEvent, FormEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { CommandPalette, type PaletteAction } from "@/components/studio/CommandPalette";
import { ConfirmDialog } from "@/components/studio/ConfirmDialog";
import { DiagramModal } from "@/components/studio/DiagramModal";
import { DiagramsSection } from "@/components/studio/DiagramsSection";
import { ImportModal } from "@/components/studio/ImportModal";
import { Library } from "@/components/studio/Library";
import { Rail } from "@/components/studio/Rail";
import { ReferencesSection } from "@/components/studio/ReferencesSection";
import { Topbar } from "@/components/studio/Topbar";
import { useCloudAuth } from "@/hooks/useCloudAuth";
import { startLogin } from "@/const";
import { CLOUD_ENABLED } from "@/lib/cloud";
import { loadMermaid } from "@/lib/mermaid";
import { prefersReducedMotion } from "@/lib/motion";
import {
  COLLECTIONS_STORAGE_KEY, NEW_TESTAMENT, OLD_TESTAMENT, STORAGE_KEY, defaultCollections, hydrateCollections, hydrateNotes, makeInitialNote,
  noteSearchText, sanitizeHtml, slugify, sortNotes, stripHtml, type Accent, type CitationTarget, type Diagram, type Note, type PassageReference,
  type StudyCollection,
} from "@/lib/study";
import { mergeByNewest } from "@/lib/syncMerge";
import { buildSelectedExport, extractStudyRecords } from "@/lib/studyTransfer";
import { useTheme } from "@/lib/theme";
import { trpc } from "@/lib/trpc";
import "@/styles/studio.css";

type Confirmation = { type: "note" | "diagram"; id: string } | null;

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export default function Studio() {
  const [, navigate] = useLocation();
  const { theme, toggle: toggleTheme } = useTheme();
  const { loading: authLoading, isAuthenticated } = useCloudAuth();
  const utils = trpc.useUtils();

  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = readJson<unknown>(STORAGE_KEY, null);
    return Array.isArray(saved) && saved.length ? hydrateNotes(saved) : [makeInitialNote()];
  });
  const [activeId, setActiveId] = useState(() => {
    const saved = readJson<unknown>(STORAGE_KEY, []);
    return Array.isArray(saved) && saved.length && typeof saved[0]?.id === "string" ? saved[0].id : "nota-inicial";
  });
  const [collections, setCollections] = useState<StudyCollection[]>(() => hydrateCollections(readJson<unknown>(COLLECTIONS_STORAGE_KEY, null) ?? defaultCollections()));
  const [query, setQuery] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [saveState, setSaveState] = useState<"saved" | "saving">("saved");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [railOpen, setRailOpen] = useState(false);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [diagramOpen, setDiagramOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [quillReady, setQuillReady] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation>(null);
  const [focusMode, setFocusMode] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [collectionFilter, setCollectionFilter] = useState("all");
  const [citationTarget, setCitationTarget] = useState<CitationTarget | null>(null);
  const [syncState, setSyncState] = useState<"local" | "syncing" | "synced" | "error">("local");
  const [selectedNoteIds, setSelectedNoteIds] = useState<string[]>([]);
  const [importCandidates, setImportCandidates] = useState<Note[]>([]);
  const [selectedImportIds, setSelectedImportIds] = useState<string[]>([]);
  const [importFileName, setImportFileName] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const editorHostRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<Quill | null>(null);
  const notesRef = useRef(notes);
  const collectionsRef = useRef(collections);
  const activeIdRef = useRef(activeId);
  const saveTimerRef = useRef<number | null>(null);
  const cloudTimerRef = useRef<number | null>(null);
  const cloudInitializedRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scheduleCloudRef = useRef<(notes: Note[]) => void>(() => undefined);
  const firstRenderRef = useRef(true);

  const cloudNotesQuery = trpc.notes.list.useQuery(undefined, { enabled: CLOUD_ENABLED && isAuthenticated, retry: false, refetchOnWindowFocus: false });
  const cloudCollectionsQuery = trpc.collections.list.useQuery(undefined, { enabled: CLOUD_ENABLED && isAuthenticated, retry: false, refetchOnWindowFocus: false });
  const saveNoteMutation = trpc.notes.save.useMutation();
  const removeNoteMutation = trpc.notes.remove.useMutation();
  const saveCollectionMutation = trpc.collections.save.useMutation();
  const removeCollectionMutation = trpc.collections.remove.useMutation();

  useEffect(() => { notesRef.current = notes; }, [notes]);
  useEffect(() => { collectionsRef.current = collections; }, [collections]);
  useEffect(() => { activeIdRef.current = activeId; }, [activeId]);
  useEffect(() => () => {
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    if (cloudTimerRef.current) window.clearTimeout(cloudTimerRef.current);
  }, []);

  /* El escritorio ocupa la ventana completa: el documento no se desplaza, la hoja sí. */
  useEffect(() => {
    document.documentElement.classList.add("studio-lock");
    return () => document.documentElement.classList.remove("studio-lock");
  }, []);

  /* ───────── Sincronización opcional con la nube (solo si hay backend) ───────── */

  const notePayload = useCallback((note: Note) => ({
    id: note.id, collectionId: note.collectionId, title: note.title.trim() || "Nota sin título", content: note.content, book: note.book,
    tags: note.tags, diagrams: note.diagrams, references: note.references, favorite: note.favorite, pinned: note.pinned, archived: note.archived,
    clientUpdatedAt: new Date(note.updatedAt),
  }), []);

  const collectionPayload = useCallback((collection: StudyCollection) => ({ ...collection, clientUpdatedAt: new Date(collection.updatedAt) }), []);

  const syncNow = useCallback(async (candidateNotes = notesRef.current, candidateCollections = collectionsRef.current) => {
    if (!CLOUD_ENABLED || !isAuthenticated) { setSyncState("local"); return; }
    setSyncState("syncing");
    try {
      const savedCollections = await Promise.all(candidateCollections.map((collection) => saveCollectionMutation.mutateAsync(collectionPayload(collection))));
      const collectionIds = new Map(candidateCollections.map((collection, index) => [collection.id, savedCollections[index]?.id || collection.id]));
      const normalizedCollections = candidateCollections.map((collection, index) => ({ ...collection, id: savedCollections[index]?.id || collection.id }));
      const normalizedNotes = candidateNotes.map((note) => ({ ...note, collectionId: note.collectionId ? collectionIds.get(note.collectionId) || note.collectionId : null }));
      const savedNotes = await Promise.all(normalizedNotes.map((note) => saveNoteMutation.mutateAsync(notePayload(note))));
      const savedByOriginalId = new Map(candidateNotes.map((note, index) => [note.id, { ...normalizedNotes[index], id: savedNotes[index]?.id || normalizedNotes[index].id, collectionId: savedNotes[index]?.collectionId ?? normalizedNotes[index].collectionId }]));
      const normalizedSavedNotes = notesRef.current.map((note) => savedByOriginalId.get(note.id) || { ...note, collectionId: note.collectionId ? collectionIds.get(note.collectionId) || note.collectionId : null });
      const reboundNoteIds = new Map(normalizedNotes.map((note, index) => [note.id, normalizedSavedNotes[index].id]));
      setCollections(normalizedCollections);
      setNotes(normalizedSavedNotes);
      notesRef.current = normalizedSavedNotes;
      localStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(normalizedCollections));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedSavedNotes));
      setSelectedNoteIds((current) => current.map((id) => reboundNoteIds.get(id) || id));
      if (activeIdRef.current && reboundNoteIds.get(activeIdRef.current)) setActiveId(reboundNoteIds.get(activeIdRef.current)!);
      setSyncState("synced");
      await utils.notes.list.invalidate();
    } catch {
      setSyncState("error");
      toast.error("No logramos sincronizar. Tus notas siguen guardadas en este dispositivo.");
    }
  }, [collectionPayload, isAuthenticated, notePayload, saveCollectionMutation, saveNoteMutation, utils.notes.list]);

  scheduleCloudRef.current = (candidate: Note[]) => {
    if (!CLOUD_ENABLED || !isAuthenticated) return;
    if (cloudTimerRef.current) window.clearTimeout(cloudTimerRef.current);
    cloudTimerRef.current = window.setTimeout(() => void syncNow(candidate), 1100);
  };

  useEffect(() => {
    if (!isAuthenticated) cloudInitializedRef.current = false;
  }, [isAuthenticated]);

  useEffect(() => {
    if (!CLOUD_ENABLED || !isAuthenticated || cloudInitializedRef.current || cloudNotesQuery.data === undefined || cloudCollectionsQuery.data === undefined) return;
    const remoteNotes = hydrateNotes(cloudNotesQuery.data.map((note) => ({ ...note, favorite: note.favorite === "true", pinned: note.pinned === "true", archived: note.archived === "true" })));
    const remoteCollections = hydrateCollections(cloudCollectionsQuery.data);
    const mergedNotes = mergeByNewest(notesRef.current, remoteNotes);
    const mergedCollections = mergeByNewest(collectionsRef.current, remoteCollections);
    cloudInitializedRef.current = true;
    setNotes(mergedNotes);
    notesRef.current = mergedNotes;
    setCollections(mergedCollections);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedNotes));
    localStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(mergedCollections));
    if (!mergedNotes.some((note) => note.id === activeIdRef.current)) setActiveId(mergedNotes[0]?.id || "nota-inicial");
    void syncNow(mergedNotes, mergedCollections);
  }, [cloudCollectionsQuery.data, cloudNotesQuery.data, isAuthenticated, syncNow]);

  /* ───────── Persistencia local ───────── */

  const persist = useCallback((nextNotes: Note[]) => {
    setSaveState("saving");
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextNotes));
        scheduleCloudRef.current(nextNotes);
      } catch {
        toast.error("No se pudo guardar en este navegador.");
      }
      setSaveState("saved");
    }, 450);
  }, []);

  const commitNotes = useCallback((recipe: (current: Note[]) => Note[]) => {
    const next = recipe(notesRef.current);
    notesRef.current = next;
    setNotes(next);
    persist(next);
  }, [persist]);

  const persistCollections = (next: StudyCollection[]) => {
    collectionsRef.current = next;
    setCollections(next);
    try { localStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(next)); } catch { /* sin espacio */ }
  };

  const activeNote = notes.find((note) => note.id === activeId) || notes[0];

  const updateActive = useCallback((patch: Partial<Note>) => {
    const id = activeIdRef.current;
    if (!id) return;
    commitNotes((current) => current.map((note) => (note.id === id ? { ...note, ...patch, updatedAt: new Date().toISOString() } : note)));
  }, [commitNotes]);

  /* ───────── Editor Quill (empaquetado, sin CDN) ───────── */

  useEffect(() => {
    const host = editorHostRef.current;
    const toolbar = toolbarRef.current;
    if (!host || !toolbar || quillRef.current) return;

    const instance = new Quill(host, {
      theme: "snow",
      placeholder: "Escribe una observación, una pregunta o una conexión…",
      modules: { toolbar, history: { delay: 500, maxStack: 100, userOnly: true } },
    });
    const initial = notesRef.current.find((note) => note.id === activeIdRef.current)?.content || "";
    instance.setContents(instance.clipboard.convert({ html: initial }), "silent");
    instance.history.clear();

    const onChange = (_delta: unknown, _old: unknown, source: string) => {
      if (source !== "user") return;
      const id = activeIdRef.current;
      const content = instance.root.innerHTML;
      commitNotes((current) => current.map((note) => (note.id === id && note.content !== content ? { ...note, content, updatedAt: new Date().toISOString() } : note)));
    };
    instance.on("text-change", onChange);
    quillRef.current = instance;
    setQuillReady(true);

    return () => {
      instance.off("text-change", onChange);
      quillRef.current = null;
    };
  }, [commitNotes]);

  /* Al cambiar de nota (o recibir contenido externo) se vuelca al editor sin contar como edición. */
  useEffect(() => {
    const quill = quillRef.current;
    if (!quill || !activeNote) return;
    if (quill.root.innerHTML === activeNote.content) return;
    quill.setContents(quill.clipboard.convert({ html: activeNote.content }), "silent");
    quill.history.clear();
  }, [activeNote?.id, activeNote?.content, quillReady]);

  useEffect(() => {
    if (activeNote?.diagrams.length) void loadMermaid().catch(() => undefined);
  }, [activeNote?.diagrams.length]);

  /* ───────── Derivados ───────── */

  const sortedNotes = useMemo(() => sortNotes(notes), [notes]);
  const libraryNotes = useMemo(
    () => sortedNotes.filter((note) => (showArchived ? note.archived : !note.archived) && (collectionFilter === "all" || note.collectionId === collectionFilter)),
    [collectionFilter, showArchived, sortedNotes],
  );
  const visibleNotes = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("es");
    return needle ? libraryNotes.filter((note) => noteSearchText(note).includes(needle)) : libraryNotes;
  }, [query, libraryNotes]);
  const collectionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    notes.forEach((note) => { if (note.collectionId) counts[note.collectionId] = (counts[note.collectionId] || 0) + 1; });
    return counts;
  }, [notes]);

  const headings = useMemo(() => {
    if (!activeNote) return [];
    const doc = new DOMParser().parseFromString(activeNote.content, "text/html");
    return Array.from(doc.querySelectorAll("h1, h2")).map((heading, index) => ({
      level: heading.tagName.toLowerCase(), text: heading.textContent || "Sin título", index, id: `${slugify(heading.textContent || "seccion")}-${index}`,
    }));
  }, [activeNote?.content]);

  const wordCount = useMemo(() => (activeNote ? stripHtml(activeNote.content).trim().split(/\s+/).filter(Boolean).length : 0), [activeNote?.content]);
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 200));
  const activeReferences = activeNote?.references || [];
  const activeCount = notes.filter((note) => !note.archived).length;

  /* ───────── Acciones ───────── */

  const createNote = useCallback(() => {
    const now = new Date().toISOString();
    const target = collectionFilter === "all" ? collectionsRef.current[0]?.id || null : collectionFilter;
    const note: Note = {
      id: `nota-${Date.now()}`, title: "Nota sin título", content: "<p>Comienza a escribir tu estudio aquí.</p>", book: "", tags: [], diagrams: [],
      references: [], favorite: false, pinned: false, archived: false, collectionId: target, createdAt: now, updatedAt: now,
    };
    commitNotes((current) => [note, ...current]);
    setShowArchived(false);
    setActiveId(note.id);
    setSidebarOpen(false);
    toast.success("Nueva nota preparada.");
    window.setTimeout(() => document.querySelector<HTMLInputElement>(".title-input")?.select(), 80);
  }, [collectionFilter, commitNotes]);

  const selectNote = useCallback((id: string) => {
    setActiveId(id);
    setSidebarOpen(false);
    setCitationTarget(null);
    const target = notesRef.current.find((note) => note.id === id);
    if (target?.archived) setShowArchived(true);
    else if (showArchived) setShowArchived(false);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [showArchived]);

  const toggleSelectedNote = (id: string) => setSelectedNoteIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const toggleAllVisibleNotes = () => setSelectedNoteIds((current) => {
    const allSelected = visibleNotes.length > 0 && visibleNotes.every((note) => current.includes(note.id));
    return allSelected ? current.filter((id) => !visibleNotes.some((note) => note.id === id)) : Array.from(new Set([...current, ...visibleNotes.map((note) => note.id)]));
  });

  const addTag = (event: FormEvent) => {
    event.preventDefault();
    const tag = tagInput.trim().replace(/^#/, "");
    if (!tag || !activeNote || activeNote.tags.some((item) => item.toLocaleLowerCase() === tag.toLocaleLowerCase())) return;
    updateActive({ tags: [...activeNote.tags, tag] });
    setTagInput("");
  };

  const toggleActiveStatus = (status: "favorite" | "pinned" | "archived") => {
    if (!activeNote) return;
    const nextValue = !activeNote[status];
    updateActive({ [status]: nextValue });
    if (status === "archived") {
      setShowArchived(nextValue);
      toast.success(nextValue ? "Nota archivada en la biblioteca." : "Nota devuelta a las notas activas.");
    }
  };

  const addReference = (reference: Omit<PassageReference, "id">) => {
    if (activeReferences.some((item) => item.book === reference.book && item.passage.toLocaleLowerCase("es") === reference.passage.toLocaleLowerCase("es"))) {
      toast.message("Ese pasaje ya está vinculado a esta nota.");
      return false;
    }
    updateActive({ references: [...activeReferences, { ...reference, id: `referencia-${Date.now()}` }] });
    toast.success("Pasaje vinculado a la nota.");
    return true;
  };

  const createCollection = (rawName: string, accent: Accent) => {
    const name = rawName.trim();
    if (!name) { toast.error("Da un nombre a la colección antes de guardarla."); return; }
    const collection: StudyCollection = { id: `coleccion-${Date.now()}`, name, description: null, accent, updatedAt: new Date().toISOString() };
    persistCollections([collection, ...collectionsRef.current]);
    setCollectionFilter(collection.id);
    if (activeIdRef.current) updateActive({ collectionId: collection.id });
    if (CLOUD_ENABLED && isAuthenticated) {
      saveCollectionMutation.mutate(collectionPayload(collection), {
        onSuccess: () => void utils.collections.list.invalidate(),
        onError: () => toast.error("La colección se guardó aquí, pero no en la nube."),
      });
    }
    toast.success("Colección preparada para reunir tus notas.");
  };

  const removeCollection = (id: string) => {
    persistCollections(collectionsRef.current.filter((collection) => collection.id !== id));
    commitNotes((current) => current.map((note) => (note.collectionId === id ? { ...note, collectionId: null, updatedAt: new Date().toISOString() } : note)));
    if (collectionFilter === id) setCollectionFilter("all");
    if (CLOUD_ENABLED && isAuthenticated) {
      removeCollectionMutation.mutate({ id }, {
        onSuccess: () => void utils.collections.list.invalidate(),
        onError: () => toast.error("La colección se quitó localmente; vuelve a intentar sincronizar."),
      });
    }
  };

  const saveDiagram = (name: string, code: string) => {
    if (!activeNote) return;
    const diagram: Diagram = { id: `diagram-${Date.now()}`, name, code, createdAt: new Date().toISOString() };
    updateActive({ diagrams: [...activeNote.diagrams, diagram] });
    setDiagramOpen(false);
    toast.success("Diagrama añadido a la nota.");
  };

  const openDiagram = () => {
    setDiagramOpen(true);
    void loadMermaid().catch(() => undefined);
  };

  const resolveConfirmation = () => {
    if (!confirmation || !activeNote) return;
    if (confirmation.type === "note") {
      const survivors = notesRef.current.filter((note) => note.id !== confirmation.id);
      const fallback = survivors[0] || makeInitialNote();
      commitNotes(() => (survivors.length ? survivors : [fallback]));
      setSelectedNoteIds((current) => current.filter((id) => id !== confirmation.id));
      if (activeId === confirmation.id) setActiveId(fallback.id);
      if (CLOUD_ENABLED && isAuthenticated) removeNoteMutation.mutate({ id: confirmation.id }, { onError: () => toast.error("La nota se eliminó aquí, pero no en la nube.") });
      toast.success("Nota eliminada.");
    } else {
      updateActive({ diagrams: activeNote.diagrams.filter((diagram) => diagram.id !== confirmation.id) });
      toast.success("Diagrama eliminado.");
    }
    setConfirmation(null);
  };

  const exportSelectedNotes = useCallback(() => {
    const selected = notesRef.current.filter((note) => selectedNoteIds.includes(note.id));
    if (!selected.length) { toast.error("Marca al menos un estudio antes de exportar."); return; }
    const blob = new Blob([JSON.stringify(buildSelectedExport(selected), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `estudios-seleccionados-${selected.length}-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success(`${selected.length} ${selected.length === 1 ? "estudio exportado" : "estudios exportados"}.`);
  }, [selectedNoteIds]);

  const importNotes = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const records = extractStudyRecords(JSON.parse(String(reader.result)));
        if (!records.length || !records.every((note) => note && typeof (note as Note).title === "string" && typeof (note as Note).content === "string")) throw new Error("Archivo inválido");
        const stamp = Date.now();
        const normalized = hydrateNotes(records).map((note, index) => ({
          ...note,
          id: `import-${stamp}-${index}-${slugify(note.title) || "estudio"}`,
          collectionId: collectionsRef.current.some((collection) => collection.id === note.collectionId) ? note.collectionId : null,
        }));
        setImportCandidates(normalized);
        setSelectedImportIds(normalized.map((note) => note.id));
        setImportFileName(file.name);
      } catch {
        toast.error("No reconocemos este JSON. Admite un estudio individual, una lista o un archivo exportado desde Notas Bíblicas.");
      }
    };
    reader.readAsText(file);
  };

  const closeImport = () => { setImportCandidates([]); setSelectedImportIds([]); setImportFileName(""); };

  const confirmImport = () => {
    const selected = importCandidates.filter((note) => selectedImportIds.includes(note.id));
    if (!selected.length) { toast.error("Marca al menos un estudio para importarlo."); return; }
    commitNotes((current) => [...selected, ...current]);
    setSelectedNoteIds((current) => Array.from(new Set([...current, ...selected.map((note) => note.id)])));
    setActiveId(selected[0].id);
    closeImport();
    toast.success(`${selected.length} ${selected.length === 1 ? "estudio importado" : "estudios importados"} en la biblioteca.`);
  };

  const navigateToHeading = (index: number) => {
    const element = quillRef.current?.root.querySelectorAll("h1, h2")[index] as HTMLElement | undefined;
    element?.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    setRailOpen(false);
  };

  /* ───────── Atajos de teclado ───────── */

  const shortcutsRef = useRef({ createNote, openPalette: () => setPaletteOpen(true) });
  shortcutsRef.current = { createNote, openPalette: () => setPaletteOpen(true) };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const modifier = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();
      if (modifier && key === "n") { event.preventDefault(); shortcutsRef.current.createNote(); }
      else if (modifier && key === "k") { event.preventDefault(); shortcutsRef.current.openPalette(); }
      else if (modifier && key === "f") { event.preventDefault(); setSidebarOpen(true); window.setTimeout(() => document.getElementById("note-search")?.focus(), 60); }
      else if (modifier && event.shiftKey && key === "m") { event.preventDefault(); setFocusMode((value) => !value); }
      else if (key === "escape") { setSidebarOpen(false); setRailOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ───────── Movimiento (GSAP) ───────── */

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return;
    const mm = gsap.matchMedia();
    const clear = "transform,opacity,visibility";
    mm.add("(min-width: 1180px)", () => {
      gsap.from(".library", { x: -28, autoAlpha: 0, duration: 0.8, ease: "power4.out", clearProps: clear });
      gsap.from(".rail-inner > *", { x: 18, autoAlpha: 0, duration: 0.8, ease: "power4.out", stagger: 0.07, delay: 0.25, clearProps: clear });
    });
    mm.add("(max-width: 1179px)", () => {
      gsap.from(".rail-inner > *", { autoAlpha: 0, duration: 0.01, clearProps: clear });
    });
    const ctx = gsap.context(() => {
      gsap.from(".topbar", { y: -18, autoAlpha: 0, duration: 0.8, ease: "power4.out", delay: 0.08, clearProps: clear });
      gsap.from(".sheet", { y: 34, autoAlpha: 0, duration: 1, ease: "power4.out", delay: 0.12, clearProps: clear });
    }, rootRef);
    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  /* Cada nota entra con un breve fundido: orienta sin distraer. */
  useLayoutEffect(() => {
    if (firstRenderRef.current) { firstRenderRef.current = false; return; }
    if (prefersReducedMotion() || !sheetRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".note-head > *", { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, ease: "power3.out", stagger: 0.05, clearProps: "transform,opacity,visibility" });
      gsap.fromTo(".editor-zone", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "power2.out", delay: 0.1, clearProps: "opacity,visibility" });
    }, sheetRef);
    return () => ctx.revert();
  }, [activeId]);

  /* La lista se reordena con un escalonado suave al cambiar de vista o colección. */
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".note-card", { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out", stagger: 0.035, clearProps: "transform,opacity,visibility" });
    }, rootRef);
    return () => ctx.revert();
  }, [collectionFilter, showArchived]);

  /* ───────── Paleta de comandos ───────── */

  const paletteActions: PaletteAction[] = useMemo(() => [
    { id: "nueva", label: "Nueva nota", hint: "⌘N", icon: <Plus size={16} />, run: createNote },
    { id: "concentracion", label: focusMode ? "Salir del modo de concentración" : "Entrar en modo de concentración", hint: "⌘⇧M", icon: <Maximize2 size={16} />, run: () => setFocusMode((value) => !value) },
    { id: "tema", label: theme === "noche" ? "Cambiar a tema pergamino" : "Cambiar a tema noche", icon: <Palette size={16} />, run: toggleTheme },
    { id: "exportar", label: "Exportar estudios seleccionados", icon: <Download size={16} />, run: exportSelectedNotes },
    { id: "importar", label: "Importar estudios desde JSON", icon: <Upload size={16} />, run: () => fileInputRef.current?.click() },
    { id: "inicio", label: "Volver a la página de inicio", icon: <HomeIcon size={16} />, run: () => navigate("/") },
  ], [createNote, exportSelectedNotes, focusMode, navigate, theme, toggleTheme]);

  if (!activeNote) return null;

  const folio = String(sortedNotes.findIndex((note) => note.id === activeNote.id) + 1).padStart(2, "0");

  return (
    <div ref={rootRef} className={`studio ${focusMode ? "is-focus" : ""} ${railCollapsed ? "rail-hidden" : ""}`}>
      {(sidebarOpen || railOpen) && <button type="button" className="scrim" aria-label="Cerrar panel" onClick={() => { setSidebarOpen(false); setRailOpen(false); }} />}

      <Library
        open={sidebarOpen}
        notes={visibleNotes}
        activeId={activeNote.id}
        selectedIds={selectedNoteIds}
        collections={collections}
        collectionCounts={collectionCounts}
        collectionFilter={collectionFilter}
        showArchived={showArchived}
        counts={{ active: activeCount, archived: notes.length - activeCount }}
        query={query}
        fileInputRef={fileInputRef}
        onQuery={setQuery}
        onClose={() => setSidebarOpen(false)}
        onNew={createNote}
        onSelect={selectNote}
        onToggleSelect={toggleSelectedNote}
        onToggleAll={toggleAllVisibleNotes}
        onFilterCollection={setCollectionFilter}
        onShowArchived={setShowArchived}
        onCreateCollection={createCollection}
        onRemoveCollection={removeCollection}
        onExport={exportSelectedNotes}
        onImportFile={importNotes}
      />

      <section className="main" aria-label="Editor de nota">
        <Topbar
          book={activeNote.book}
          saveState={saveState}
          cloud={{ enabled: CLOUD_ENABLED, loading: authLoading, authenticated: isAuthenticated, state: syncState }}
          focusMode={focusMode}
          railCollapsed={railCollapsed}
          theme={theme}
          onMenu={() => setSidebarOpen(true)}
          onPalette={() => setPaletteOpen(true)}
          onFocus={() => setFocusMode((value) => !value)}
          onToggleTheme={toggleTheme}
          onToggleRail={() => setRailCollapsed((value) => !value)}
          onOpenRail={() => setRailOpen(true)}
          onSync={() => void syncNow()}
          onLogin={() => startLogin()}
        />

        <div className="scroll" ref={scrollRef}>
          <div className="sheet" ref={sheetRef}>
            <header className="note-head">
              <div className="note-head-top">
                <span className="folio mono">Folio {folio}</span>
                <div className="note-actions">
                  <button type="button" className={activeNote.pinned ? "is-active" : ""} aria-pressed={activeNote.pinned} aria-label={activeNote.pinned ? "Quitar fijado" : "Fijar nota"} title="Fijar" onClick={() => toggleActiveStatus("pinned")}>
                    {activeNote.pinned ? <Pin size={15} fill="currentColor" /> : <PinOff size={15} />}
                  </button>
                  <button type="button" className={activeNote.favorite ? "is-active" : ""} aria-pressed={activeNote.favorite} aria-label={activeNote.favorite ? "Quitar de favoritas" : "Añadir a favoritas"} title="Favorita" onClick={() => toggleActiveStatus("favorite")}>
                    <Star size={15} fill={activeNote.favorite ? "currentColor" : "none"} />
                  </button>
                  <button type="button" className={activeNote.archived ? "is-active" : ""} aria-pressed={activeNote.archived} aria-label={activeNote.archived ? "Restaurar nota" : "Archivar nota"} title={activeNote.archived ? "Restaurar" : "Archivar"} onClick={() => toggleActiveStatus("archived")}>
                    {activeNote.archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
                  </button>
                  <button type="button" className="is-delete" onClick={() => setConfirmation({ type: "note", id: activeNote.id })}>
                    <Trash2 size={15} /> <span>Eliminar</span>
                  </button>
                </div>
              </div>

              <input className="title-input" value={activeNote.title} aria-label="Título de la nota" onChange={(event) => updateActive({ title: event.target.value })} placeholder="Título de la nota" />

              <div className="props">
                <label className="prop-select is-sage">
                  <BookMarked size={14} />
                  <select aria-label="Libro bíblico" value={activeNote.book} onChange={(event) => updateActive({ book: event.target.value })}>
                    <option value="">Asociar un libro</option>
                    <optgroup label="Antiguo Testamento">{OLD_TESTAMENT.map((book) => <option key={book} value={book}>{book}</option>)}</optgroup>
                    <optgroup label="Nuevo Testamento">{NEW_TESTAMENT.map((book) => <option key={book} value={book}>{book}</option>)}</optgroup>
                  </select>
                  <ChevronDown size={13} />
                </label>
                <label className="prop-select is-gold">
                  <Folder size={14} />
                  <select aria-label="Colección temática" value={activeNote.collectionId || ""} onChange={(event) => updateActive({ collectionId: event.target.value || null })}>
                    <option value="">Sin colección</option>
                    {collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.name}</option>)}
                  </select>
                  <ChevronDown size={13} />
                </label>
                <div className="tags" aria-label="Etiquetas">
                  {activeNote.tags.map((tag) => (
                    <button type="button" className="tag" key={tag} aria-label={`Quitar etiqueta ${tag}`} onClick={() => updateActive({ tags: activeNote.tags.filter((item) => item !== tag) })}>
                      <Tag size={11} /> {tag} <X size={11} />
                    </button>
                  ))}
                  <form onSubmit={addTag}>
                    <input value={tagInput} onChange={(event) => setTagInput(event.target.value)} placeholder="Añadir etiqueta" aria-label="Añadir etiqueta" />
                  </form>
                </div>
              </div>
            </header>

            <div className="editor-zone">
              <div ref={toolbarRef} className="toolbar" role="toolbar" aria-label="Formato de texto">
                <span className="ql-formats">
                  <select className="ql-header" defaultValue="" aria-label="Estilo de párrafo">
                    <option value="1">Título 1</option>
                    <option value="2">Título 2</option>
                    <option value="3">Título 3</option>
                    <option value="">Texto</option>
                  </select>
                </span>
                <span className="ql-formats">
                  <button className="ql-bold" aria-label="Negrita" />
                  <button className="ql-italic" aria-label="Cursiva" />
                  <button className="ql-underline" aria-label="Subrayado" />
                  <button className="ql-strike" aria-label="Tachado" />
                </span>
                <span className="ql-formats">
                  <button className="ql-blockquote" aria-label="Cita" />
                  <button className="ql-list" value="ordered" aria-label="Lista ordenada" />
                  <button className="ql-list" value="bullet" aria-label="Lista con viñetas" />
                </span>
                <span className="ql-formats">
                  <select className="ql-color" aria-label="Color de texto" />
                  <button className="ql-link" aria-label="Enlace" />
                  <button className="ql-clean" aria-label="Limpiar formato" />
                </span>
              </div>
              <div ref={editorHostRef} className={`editor ${quillReady ? "is-ready" : ""}`} aria-label="Contenido de la nota" />
              {!quillReady && <p className="editor-loading mono">Preparando el espacio de escritura…</p>}
            </div>

            <DiagramsSection diagrams={activeNote.diagrams} theme={theme} onAdd={openDiagram} onDelete={(id) => setConfirmation({ type: "diagram", id })} />
            <ReferencesSection
              references={activeReferences}
              target={citationTarget}
              onOpen={setCitationTarget}
              onAdd={addReference}
              onRemove={(id) => updateActive({ references: activeReferences.filter((reference) => reference.id !== id) })}
            />
          </div>
        </div>
      </section>

      <Rail
        open={railOpen}
        collapsed={railCollapsed}
        headings={headings}
        references={activeReferences}
        noteKey={activeNote.id}
        stats={{ words: wordCount, minutes: readingMinutes, diagrams: activeNote.diagrams.length, notes: notes.length, updatedAt: activeNote.updatedAt }}
        onNavigate={navigateToHeading}
        onOpenReference={(reference) => { setCitationTarget({ book: reference.book, passage: reference.passage }); setRailOpen(false); }}
        onClose={() => setRailOpen(false)}
      />

      {paletteOpen && (
        <CommandPalette notes={notes} actions={paletteActions} activeId={activeNote.id} onSelectNote={selectNote} onClose={() => setPaletteOpen(false)} />
      )}
      {diagramOpen && <DiagramModal theme={theme} onClose={() => setDiagramOpen(false)} onSave={saveDiagram} />}
      {importCandidates.length > 0 && (
        <ImportModal
          fileName={importFileName}
          candidates={importCandidates}
          selected={selectedImportIds}
          onToggle={(id) => setSelectedImportIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))}
          onSelectAll={() => setSelectedImportIds(importCandidates.map((note) => note.id))}
          onClear={() => setSelectedImportIds([])}
          onCancel={closeImport}
          onConfirm={confirmImport}
        />
      )}
      {confirmation && (
        <ConfirmDialog
          title={confirmation.type === "note" ? "¿Eliminar esta nota?" : "¿Eliminar este diagrama?"}
          message={confirmation.type === "note" ? "Esta acción elimina el contenido de la nota de la biblioteca actual." : "Esta relación visual dejará de formar parte de la nota."}
          confirmText={confirmation.type === "note" ? "Eliminar nota" : "Eliminar diagrama"}
          onCancel={() => setConfirmation(null)}
          onConfirm={resolveConfirmation}
        />
      )}
    </div>
  );
}
