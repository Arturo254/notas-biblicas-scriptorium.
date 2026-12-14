import { Check, Download, FolderPlus, Network, Pin, Plus, Search, Star, Upload, X } from "lucide-react";
import { ChangeEvent, FormEvent, RefObject, useState } from "react";
import { Link } from "wouter";
import { Wordmark } from "@/components/Brand";
import { ACCENTS, formatRelative, type Accent, type Note, type StudyCollection } from "@/lib/study";

const ACCENT_LABEL: Record<Accent, string> = { amber: "Ámbar", verdigris: "Verde", garnet: "Granate", ink: "Tinta" };

type Props = {
  open: boolean;
  notes: Note[];
  activeId: string;
  selectedIds: string[];
  collections: StudyCollection[];
  collectionCounts: Record<string, number>;
  collectionFilter: string;
  showArchived: boolean;
  counts: { active: number; archived: number };
  query: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onQuery: (value: string) => void;
  onClose: () => void;
  onNew: () => void;
  onSelect: (id: string) => void;
  onToggleSelect: (id: string) => void;
  onToggleAll: () => void;
  onFilterCollection: (id: string) => void;
  onShowArchived: (value: boolean) => void;
  onCreateCollection: (name: string, accent: Accent) => void;
  onRemoveCollection: (id: string) => void;
  onExport: () => void;
  onImportFile: (event: ChangeEvent<HTMLInputElement>) => void;
};

export function Library(props: Props) {
  const { notes, selectedIds, collections } = props;
  const [name, setName] = useState("");
  const [accent, setAccent] = useState<Accent>("amber");
  const allSelected = notes.length > 0 && notes.every((note) => selectedIds.includes(note.id));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onCreateCollection(name, accent);
    setName("");
  };

  return (
    <aside className={`library ${props.open ? "is-open" : ""}`} aria-label="Biblioteca de notas">
      <div className="library-head">
        <Link href="/" className="brand-link" aria-label="Volver al inicio">
          <Wordmark />
        </Link>
        <button type="button" className="icon-btn only-compact" aria-label="Cerrar biblioteca" onClick={props.onClose}>
          <X size={18} />
        </button>
      </div>

      <div className="library-tools">
        <button type="button" className="btn-new" onClick={props.onNew}>
          <Plus size={17} /> Nueva nota <kbd>⌘ N</kbd>
        </button>
        <label className="field-search" htmlFor="note-search">
          <Search size={15} />
          <input id="note-search" value={props.query} onChange={(event) => props.onQuery(event.target.value)} placeholder="Filtrar la biblioteca" />
          {props.query && (
            <button type="button" aria-label="Borrar filtro" onClick={() => props.onQuery("")}>
              <X size={13} />
            </button>
          )}
        </label>
        <div className="seg" role="group" aria-label="Vista de la biblioteca">
          <button type="button" className={!props.showArchived ? "is-active" : ""} aria-pressed={!props.showArchived} onClick={() => props.onShowArchived(false)}>
            Activas <span>{props.counts.active}</span>
          </button>
          <button type="button" className={props.showArchived ? "is-active" : ""} aria-pressed={props.showArchived} onClick={() => props.onShowArchived(true)}>
            Archivo <span>{props.counts.archived}</span>
          </button>
        </div>
      </div>

      <section className="collections" aria-labelledby="collections-title">
        <header>
          <span id="collections-title" className="mono">Colecciones</span>
          <button type="button" className={props.collectionFilter === "all" ? "is-active" : ""} onClick={() => props.onFilterCollection("all")}>
            Todas
          </button>
        </header>
        <ul>
          {collections.map((collection) => (
            <li key={collection.id} data-accent={collection.accent} className={props.collectionFilter === collection.id ? "is-active" : ""}>
              <button type="button" className="collection-main" onClick={() => props.onFilterCollection(collection.id)}>
                <i />
                <span>{collection.name}</span>
                <b>{props.collectionCounts[collection.id] || 0}</b>
              </button>
              <button type="button" className="collection-remove" aria-label={`Eliminar colección ${collection.name}`} onClick={() => props.onRemoveCollection(collection.id)}>
                <X size={12} />
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={submit}>
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nueva colección…" aria-label="Nombre de la colección" />
          <div className="swatches" role="radiogroup" aria-label="Color de la colección">
            {ACCENTS.map((item) => (
              <button
                type="button"
                key={item}
                role="radio"
                aria-checked={accent === item}
                aria-label={ACCENT_LABEL[item]}
                title={ACCENT_LABEL[item]}
                data-accent={item}
                className={accent === item ? "is-active" : ""}
                onClick={() => setAccent(item)}
              />
            ))}
          </div>
          <button type="submit" className="icon-btn" aria-label="Crear colección">
            <FolderPlus size={16} />
          </button>
        </form>
      </section>

      <div className="select-bar">
        <button type="button" onClick={props.onToggleAll} disabled={!notes.length}>
          {allSelected ? "Limpiar selección" : "Seleccionar visibles"}
        </button>
        <span className="mono">{selectedIds.length} {selectedIds.length === 1 ? "estudio" : "estudios"}</span>
      </div>

      <nav className="note-list" aria-label="Notas guardadas">
        {notes.map((note) => {
          const selected = selectedIds.includes(note.id);
          return (
            <article key={note.id} className={`note-card ${note.id === props.activeId ? "is-active" : ""} ${selected ? "is-selected" : ""}`}>
              <button type="button" className="note-card-main" aria-current={note.id === props.activeId ? "true" : undefined} onClick={() => props.onSelect(note.id)}>
                <span className="note-card-title">
                  {note.title || "Nota sin título"}
                  <span className="note-card-flags">
                    {note.pinned && <Pin size={11} />}
                    {note.favorite && <Star size={11} fill="currentColor" />}
                    {note.diagrams.length > 0 && <Network size={12} />}
                  </span>
                </span>
                <span className="note-card-meta mono">
                  {note.book || "Sin libro"} · {formatRelative(note.updatedAt)}
                </span>
                {note.tags.length > 0 && (
                  <span className="note-card-tags">
                    {note.tags.slice(0, 3).map((tag) => (
                      <em key={tag}>#{tag}</em>
                    ))}
                  </span>
                )}
              </button>
              <button
                type="button"
                className="note-check"
                aria-pressed={selected}
                aria-label={selected ? `Quitar ${note.title || "estudio"} de la selección` : `Seleccionar ${note.title || "estudio"}`}
                onClick={() => props.onToggleSelect(note.id)}
              >
                {selected && <Check size={12} strokeWidth={3} />}
              </button>
            </article>
          );
        })}
        {!notes.length && (
          <div className="empty-library">
            <Search size={22} />
            <p>No hay notas que coincidan con esta búsqueda.</p>
          </div>
        )}
      </nav>

      <footer className="library-foot">
        <button type="button" onClick={props.onExport} disabled={!selectedIds.length}>
          <Download size={15} /> Exportar selección
        </button>
        <button type="button" onClick={() => props.fileInputRef.current?.click()}>
          <Upload size={15} /> Importar
        </button>
        <input ref={props.fileInputRef} type="file" accept="application/json" onChange={props.onImportFile} hidden />
      </footer>
    </aside>
  );
}
