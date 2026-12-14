import { ChevronRight, Network, Plus } from "lucide-react";
import type { ThemeName } from "@/lib/theme";
import type { Diagram } from "@/lib/study";
import { MermaidCard } from "./MermaidCard";

type Props = { diagrams: Diagram[]; theme: ThemeName; onAdd: () => void; onDelete: (id: string) => void };

export function DiagramsSection({ diagrams, theme, onAdd, onDelete }: Props) {
  return (
    <section className="block" aria-labelledby="diagram-title">
      <header className="block-head">
        <div>
          <span className="mono label-sage"><Network size={13} /> Vínculos visuales</span>
          <h2 id="diagram-title">Diagramas de esta nota</h2>
        </div>
        <button type="button" className="btn-outline" onClick={onAdd}>
          <Plus size={15} /> Registrar relación
        </button>
      </header>
      {diagrams.length ? (
        <div className="diagram-grid">
          {diagrams.map((diagram) => (
            <MermaidCard key={diagram.id} diagram={diagram} theme={theme} onDelete={() => onDelete(diagram.id)} />
          ))}
        </div>
      ) : (
        <div className="diagram-empty">
          <Network size={22} />
          <div>
            <h3>Conserva las relaciones</h3>
            <p>Traza genealogías, flujos de un pasaje o mapas de ideas que vuelvas a consultar.</p>
            <button type="button" onClick={onAdd}>
              Registrar la primera relación <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
