import { ChevronRight, Upload, X } from "lucide-react";
import type { Note } from "@/lib/study";
import { Modal } from "./Modal";

type Props = {
  fileName: string;
  candidates: Note[];
  selected: string[];
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onClear: () => void;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ImportModal({ fileName, candidates, selected, onToggle, onSelectAll, onClear, onCancel, onConfirm }: Props) {
  return (
    <Modal onClose={onCancel} labelledBy="import-title" className="modal-import">
      <header className="modal-head">
        <div>
          <span className="mono label-sage">
            <Upload size={13} /> Vista previa
          </span>
          <h2 id="import-title">Elige los estudios que quieres importar</h2>
          <p className="modal-sub mono">
            {fileName} · {candidates.length} {candidates.length === 1 ? "estudio encontrado" : "estudios encontrados"}
          </p>
        </div>
        <button type="button" className="icon-btn" aria-label="Cancelar importación" onClick={onCancel}>
          <X size={18} />
        </button>
      </header>
      <div className="import-bar mono">
        <button type="button" onClick={onSelectAll}>Seleccionar todos</button>
        <button type="button" onClick={onClear}>Limpiar</button>
        <span>{selected.length} marcados</span>
      </div>
      <div className="import-list">
        {candidates.map((note) => (
          <label className="import-item" key={note.id}>
            <input type="checkbox" data-autofocus={note === candidates[0] ? "" : undefined} checked={selected.includes(note.id)} onChange={() => onToggle(note.id)} />
            <span>
              <strong>{note.title || "Estudio sin título"}</strong>
              <small>
                {note.book || "Sin libro"}
                {note.tags.length ? ` · ${note.tags.slice(0, 3).map((tag) => `#${tag}`).join(" ")}` : ""}
              </small>
            </span>
          </label>
        ))}
      </div>
      <footer className="modal-foot">
        <button type="button" className="btn-quiet" onClick={onCancel}>Cancelar</button>
        <button type="button" className="btn-primary" onClick={onConfirm}>
          Importar {selected.length} {selected.length === 1 ? "estudio" : "estudios"} <ChevronRight size={16} />
        </button>
      </footer>
    </Modal>
  );
}
