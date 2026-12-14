import { ChevronRight, Network, X } from "lucide-react";
import { useEffect, useState } from "react";
import { renderDiagram } from "@/lib/mermaid";
import type { ThemeName } from "@/lib/theme";
import { Modal } from "./Modal";

type Props = { theme: ThemeName; onClose: () => void; onSave: (name: string, code: string) => void };

const SAMPLE = "flowchart LR\n  A[Pasaje] --> B[Observación]\n  B --> C[Conexión]";

export function DiagramModal({ theme, onClose, onSave }: Props) {
  const [name, setName] = useState("Nueva relación");
  const [code, setCode] = useState(SAMPLE);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let disposed = false;
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const svg = await renderDiagram(code || "flowchart LR\n  A[Sin contenido]", theme);
        if (!disposed) {
          setPreview(svg);
          setError("");
        }
      } catch {
        if (!disposed) {
          setPreview("");
          setError("No pudimos mostrar la vista previa. Corrige el código Mermaid.");
        }
      } finally {
        if (!disposed) setLoading(false);
      }
    }, 280);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
    };
  }, [code, theme]);

  const save = () => {
    if (!code.trim()) {
      setError("Escribe un diagrama antes de guardarlo.");
      return;
    }
    onSave(name.trim() || "Relación bíblica", code);
  };

  return (
    <Modal onClose={onClose} labelledBy="diagram-modal-title" className="modal-wide">
      <header className="modal-head">
        <div>
          <span className="mono label-sage">
            <Network size={13} /> Nuevo vínculo
          </span>
          <h2 id="diagram-modal-title">Añadir diagrama</h2>
        </div>
        <button type="button" className="icon-btn" aria-label="Cerrar" onClick={onClose}>
          <X size={18} />
        </button>
      </header>
      <div className="diagram-modal-body">
        <div className="diagram-form">
          <label>
            <span className="mono">Nombre</span>
            <input data-autofocus value={name} onChange={(event) => setName(event.target.value)} placeholder="Ej. Estructura de la promesa" />
          </label>
          <label>
            <span className="mono">Código Mermaid</span>
            <textarea value={code} onChange={(event) => setCode(event.target.value)} spellCheck={false} />
          </label>
          <p className="hint">
            Admite <b>flowchart</b>, <b>timeline</b>, <b>mindmap</b> y árboles de genealogía. El gráfico se guarda como una tarjeta independiente de la nota.
          </p>
        </div>
        <div className="diagram-preview">
          <div className="preview-head mono">
            <span>Vista previa</span>
            {loading && <em>Dibujando…</em>}
          </div>
          {preview ? (
            <div className="preview-render" dangerouslySetInnerHTML={{ __html: preview }} />
          ) : (
            <div className="preview-empty">
              <Network size={26} />
              <p>{error || "Preparando vista previa…"}</p>
            </div>
          )}
          {preview && error && <p className="preview-error">{error}</p>}
        </div>
      </div>
      <footer className="modal-foot">
        <button type="button" className="btn-quiet" onClick={onClose}>
          Cancelar
        </button>
        <button type="button" className="btn-primary" onClick={save}>
          Guardar diagrama <ChevronRight size={16} />
        </button>
      </footer>
    </Modal>
  );
}
