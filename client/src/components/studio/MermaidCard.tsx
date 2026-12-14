import { Network, RotateCw, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { renderDiagram } from "@/lib/mermaid";
import type { ThemeName } from "@/lib/theme";
import type { Diagram } from "@/lib/study";

export function MermaidCard({ diagram, theme, onDelete }: { diagram: Diagram; theme: ThemeName; onDelete: () => void }) {
  const [markup, setMarkup] = useState("");
  const [error, setError] = useState("");

  const render = useCallback(async () => {
    setError("");
    try {
      setMarkup(await renderDiagram(diagram.code, theme));
    } catch {
      setMarkup("");
      setError("El diagrama no se pudo interpretar. Revisa el código Mermaid o vuelve a intentarlo.");
    }
  }, [diagram.code, theme]);

  useEffect(() => {
    void render();
  }, [render]);

  return (
    <article className="diagram-card">
      <header>
        <div>
          <span className="mono label-sage">
            <Network size={12} /> Diagrama
          </span>
          <h3>{diagram.name}</h3>
        </div>
        <div className="diagram-card-actions">
          {error && (
            <button type="button" className="icon-btn" aria-label="Reintentar diagrama" onClick={() => void render()}>
              <RotateCw size={15} />
            </button>
          )}
          <button type="button" className="icon-btn is-danger" aria-label={`Eliminar ${diagram.name}`} onClick={onDelete}>
            <Trash2 size={15} />
          </button>
        </div>
      </header>
      {markup ? (
        <div className="mermaid-output" dangerouslySetInnerHTML={{ __html: markup }} />
      ) : (
        <div className="diagram-fallback">
          <p>{error || "Preparando el diagrama…"}</p>
          {error && <code>{diagram.code}</code>}
        </div>
      )}
    </article>
  );
}
