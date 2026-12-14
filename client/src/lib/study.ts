/**
 * Modelo de datos del escritorio de estudio: tipos, constantes y utilidades puras.
 * Extraído de la antigua pantalla única para poder probarlo y reutilizarlo.
 */
import DOMPurify from "dompurify";

export type Diagram = { id: string; name: string; code: string; createdAt: string };
export type PassageReference = { id: string; book: string; passage: string; note: string };
export type Accent = "amber" | "verdigris" | "garnet" | "ink";
export type StudyCollection = { id: string; name: string; description: string | null; accent: Accent; updatedAt: string };
export type CitationTarget = { book: string; passage: string };

export type Note = {
  id: string;
  title: string;
  content: string;
  book: string;
  tags: string[];
  diagrams: Diagram[];
  references: PassageReference[];
  favorite: boolean;
  pinned: boolean;
  archived: boolean;
  collectionId: string | null;
  createdAt: string;
  updatedAt: string;
};

export const STORAGE_KEY = "notas-biblicas-scriptorium-v1";
export const COLLECTIONS_STORAGE_KEY = "notas-biblicas-collections-v1";
export const ACCENTS: Accent[] = ["amber", "verdigris", "garnet", "ink"];

export const OLD_TESTAMENT = [
  "Génesis", "Éxodo", "Levítico", "Números", "Deuteronomio", "Josué", "Jueces", "Rut", "1 Samuel", "2 Samuel", "1 Reyes", "2 Reyes",
  "1 Crónicas", "2 Crónicas", "Esdras", "Nehemías", "Ester", "Job", "Salmos", "Proverbios", "Eclesiastés", "Cantar de los Cantares",
  "Isaías", "Jeremías", "Lamentaciones", "Ezequiel", "Daniel", "Oseas", "Joel", "Amós", "Abdías", "Jonás", "Miqueas", "Nahúm",
  "Habacuc", "Sofonías", "Hageo", "Zacarías", "Malaquías",
];

export const NEW_TESTAMENT = [
  "Mateo", "Marcos", "Lucas", "Juan", "Hechos", "Romanos", "1 Corintios", "2 Corintios", "Gálatas", "Efesios", "Filipenses",
  "Colosenses", "1 Tesalonicenses", "2 Tesalonicenses", "1 Timoteo", "2 Timoteo", "Tito", "Filemón", "Hebreos", "Santiago",
  "1 Pedro", "2 Pedro", "1 Juan", "2 Juan", "3 Juan", "Judas", "Apocalipsis",
];

const DEFAULT_CONTENT = `<p>La lectura atenta comienza cuando dejamos que el pasaje haga sus propias preguntas. Esta nota es un lugar para conservar observaciones, conexiones y referencias antes de convertirlas en conclusiones.</p><h2>Observación</h2><p>¿Qué palabras se repiten? ¿Quién habla y a quién? Escribe aquí la textura del texto.</p><h2>Conexiones</h2><p>Relaciona este pasaje con otros textos, temas o personas mediante etiquetas y diagramas.</p>`;

/** Elimina scripts, manejadores de eventos y URL peligrosas del HTML que llega de un JSON importado. */
export const sanitizeHtml = (html: string) =>
  DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "form", "input", "button", "iframe", "object", "embed"],
  });

export const makeInitialNote = (): Note => {
  const now = new Date().toISOString();
  return {
    id: "nota-inicial",
    title: "La promesa y el camino",
    content: DEFAULT_CONTENT,
    book: "Génesis",
    tags: ["promesa", "estudio"],
    diagrams: [],
    references: [{ id: "referencia-inicial", book: "Génesis", passage: "12:1–3", note: "La promesa abre el recorrido de la nota." }],
    favorite: false,
    pinned: true,
    archived: false,
    collectionId: "coleccion-estudio",
    createdAt: now,
    updatedAt: now,
  };
};

export const toIsoString = (value: unknown, fallback: string) =>
  value instanceof Date ? value.toISOString() : typeof value === "string" ? value : fallback;

export const hydrateNotes = (source: any[]): Note[] =>
  source.map((note, index) => {
    const now = new Date().toISOString();
    return {
      id: typeof note?.id === "string" ? note.id : `nota-recuperada-${Date.now()}-${index}`,
      title: typeof note?.title === "string" ? note.title : "Nota sin título",
      content: typeof note?.content === "string" ? sanitizeHtml(note.content) : "<p></p>",
      book: typeof note?.book === "string" ? note.book : "",
      tags: Array.isArray(note?.tags) ? note.tags.filter((tag: unknown): tag is string => typeof tag === "string") : [],
      diagrams: Array.isArray(note?.diagrams)
        ? note.diagrams.filter(
            (diagram: unknown): diagram is Diagram =>
              !!diagram && typeof (diagram as Diagram).code === "string" && typeof (diagram as Diagram).name === "string",
          )
        : [],
      references: Array.isArray(note?.references)
        ? note.references
            .filter(
              (reference: unknown): reference is PassageReference =>
                !!reference && typeof (reference as PassageReference).book === "string" && typeof (reference as PassageReference).passage === "string",
            )
            .map((reference: PassageReference, referenceIndex: number) => ({
              ...reference,
              id: reference.id || `referencia-${Date.now()}-${index}-${referenceIndex}`,
              note: reference.note || "",
            }))
        : [],
      favorite: Boolean(note?.favorite),
      pinned: Boolean(note?.pinned),
      archived: Boolean(note?.archived),
      collectionId: typeof note?.collectionId === "string" ? note.collectionId : note?.id === "nota-inicial" ? "coleccion-estudio" : null,
      createdAt: toIsoString(note?.createdAt, now),
      updatedAt: toIsoString(note?.clientUpdatedAt ?? note?.updatedAt, now),
    };
  });

export const defaultCollections = (): StudyCollection[] => [
  { id: "coleccion-estudio", name: "Estudio en curso", description: "Observaciones y conexiones que siguen abiertas.", accent: "amber", updatedAt: new Date().toISOString() },
];

export const hydrateCollections = (source: unknown): StudyCollection[] =>
  Array.isArray(source)
    ? source
        .filter((item): item is StudyCollection => !!item && typeof item === "object" && typeof (item as StudyCollection).id === "string" && typeof (item as StudyCollection).name === "string")
        .map((item) => ({
          ...item,
          description: item.description || null,
          accent: ACCENTS.includes(item.accent) ? item.accent : "amber",
          updatedAt: toIsoString((item as unknown as { clientUpdatedAt?: unknown; updatedAt?: unknown }).clientUpdatedAt ?? item.updatedAt, new Date().toISOString()),
        }))
    : defaultCollections();

export const formatDate = (date: string) =>
  new Intl.DateTimeFormat("es", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(date));

export const formatRelative = (date: string) => {
  const diff = Date.now() - +new Date(date);
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "ahora";
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.round(hours / 24);
  if (days < 7) return `hace ${days} d`;
  return new Intl.DateTimeFormat("es", { day: "2-digit", month: "short" }).format(new Date(date));
};

/** Texto plano de un fragmento HTML. DOMParser es inerte: no ejecuta scripts ni carga imágenes. */
export const stripHtml = (value: string) =>
  new DOMParser().parseFromString(value.replace(/<\/(p|h[1-6]|li|blockquote|div)>|<br\s*\/?>/gi, " "), "text/html").body.textContent || "";

export const slugify = (value: string) =>
  value
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const searchCache = new Map<string, string>();

/** Texto indexable de una nota; se memoriza por id + última edición para que filtrar sea instantáneo. */
export const noteSearchText = (note: Note) => {
  const key = `${note.id}:${note.updatedAt}`;
  const cached = searchCache.get(key);
  if (cached !== undefined) return cached;
  const text = [
    note.title,
    note.book,
    note.tags.join(" "),
    note.references.map((reference) => `${reference.book} ${reference.passage} ${reference.note}`).join(" "),
    stripHtml(note.content),
  ]
    .join(" ")
    .toLocaleLowerCase("es");
  if (searchCache.size > 500) searchCache.clear();
  searchCache.set(key, text);
  return text;
};

export const sortNotes = (notes: Note[]) =>
  [...notes].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || Number(b.favorite) - Number(a.favorite) || +new Date(b.updatedAt) - +new Date(a.updatedAt),
  );

export const excerpt = (html: string, length = 90) => {
  const text = stripHtml(html).replace(/\s+/g, " ").trim();
  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
};
