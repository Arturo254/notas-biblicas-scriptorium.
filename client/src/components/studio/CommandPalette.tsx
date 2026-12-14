import { Command } from "cmdk";
import { CornerDownLeft, FileText, Search } from "lucide-react";
import { ReactNode, useMemo, useState } from "react";
import { excerpt, noteSearchText, sortNotes, type Note } from "@/lib/study";
import { Modal } from "./Modal";

export type PaletteAction = { id: string; label: string; hint?: string; icon: ReactNode; run: () => void };

type Props = { notes: Note[]; actions: PaletteAction[]; activeId: string; onSelectNote: (id: string) => void; onClose: () => void };

/** Paleta ⌘K: salta a cualquier estudio (incluidos los archivados) o ejecuta una acción. */
export function CommandPalette({ notes, actions, activeId, onSelectNote, onClose }: Props) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLocaleLowerCase("es");

  const results = useMemo(() => {
    const pool = sortNotes(notes);
    const matched = needle ? pool.filter((note) => noteSearchText(note).includes(needle)) : pool;
    return matched.slice(0, 8);
  }, [needle, notes]);

  const visibleActions = useMemo(
    () => (needle ? actions.filter((action) => action.label.toLocaleLowerCase("es").includes(needle)) : actions),
    [actions, needle],
  );

  return (
    <Modal onClose={onClose} labelledBy="palette-title" variant="top" className="modal-palette">
      <h2 id="palette-title" className="sr-only">Buscar estudios y acciones</h2>
      <Command shouldFilter={false} loop label="Paleta de comandos">
        <div className="palette-input">
          <Search size={17} />
          <Command.Input data-autofocus value={query} onValueChange={setQuery} placeholder="Busca por título, contenido, etiqueta, libro o pasaje…" />
          <kbd>Esc</kbd>
        </div>
        <Command.List>
          <Command.Empty>
            <span>Ningún estudio ni acción coincide con «{query}».</span>
          </Command.Empty>
          {results.length > 0 && (
            <Command.Group heading={needle ? "Estudios encontrados" : "Estudios recientes"}>
              {results.map((note) => (
                <Command.Item
                  key={note.id}
                  value={note.id}
                  onSelect={() => {
                    onSelectNote(note.id);
                    onClose();
                  }}
                >
                  <FileText size={16} />
                  <span className="palette-item-main">
                    <strong>
                      {note.title || "Nota sin título"}
                      {note.id === activeId && <em>abierta</em>}
                      {note.archived && <em>archivada</em>}
                    </strong>
                    <small>{note.book ? `${note.book} · ` : ""}{excerpt(note.content, 70)}</small>
                  </span>
                  <CornerDownLeft size={14} className="palette-enter" />
                </Command.Item>
              ))}
            </Command.Group>
          )}
          {visibleActions.length > 0 && (
            <Command.Group heading="Acciones">
              {visibleActions.map((action) => (
                <Command.Item
                  key={action.id}
                  value={`accion-${action.id}`}
                  onSelect={() => {
                    onClose();
                    window.setTimeout(action.run, 0);
                  }}
                >
                  {action.icon}
                  <span className="palette-item-main"><strong>{action.label}</strong></span>
                  {action.hint && <kbd>{action.hint}</kbd>}
                </Command.Item>
              ))}
            </Command.Group>
          )}
        </Command.List>
      </Command>
    </Modal>
  );
}
