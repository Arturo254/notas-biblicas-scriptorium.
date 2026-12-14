import { BookOpenCheck, Clock3, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { formatDate, type PassageReference } from "@/lib/study";

type Heading = { id: string; level: string; text: string; index: number };

type Props = {
  open: boolean;
  collapsed: boolean;
  headings: Heading[];
  references: PassageReference[];
  stats: { words: number; minutes: number; diagrams: number; notes: number; updatedAt: string };
  noteKey: string;
  onNavigate: (index: number) => void;
  onOpenReference: (reference: PassageReference) => void;
  onClose: () => void;
};

/** Cuenta suave hacia el valor nuevo: da vida al registro al cambiar de nota. */
function Counter({ value, noteKey }: { value: number; noteKey: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(0);
  const lastKey = useRef(noteKey);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sameNote = lastKey.current === noteKey;
    const from = sameNote ? previous.current : 0;
    lastKey.current = noteKey;
    previous.current = value;
    // Al escribir, el contador avanza de uno en uno: solo se anima al cambiar de nota.
    if (prefersReducedMotion() || (sameNote && Math.abs(value - from) < 25)) {
      el.textContent = String(value);
      return;
    }
    const state = { n: from };
    const tween = gsap.to(state, {
      n: value,
      duration: 0.7,
      ease: "power3.out",
      onUpdate: () => {
        el.textContent = String(Math.round(state.n));
      },
    });
    return () => {
      tween.kill();
      el.textContent = String(value);
    };
  }, [value, noteKey]);

  return <span ref={ref}>{value}</span>;
}

export function Rail({ open, collapsed, headings, references, stats, noteKey, onNavigate, onOpenReference, onClose }: Props) {
  return (
    <aside className={`rail ${collapsed ? "is-collapsed" : ""} ${open ? "is-open" : ""}`} aria-label="Margen de estudio">
      <div className="rail-inner">
        <header className="rail-head">
          <div>
            <span className="mono label-sage">Margen</span>
            <h2>En esta nota</h2>
          </div>
          <button type="button" className="icon-btn only-compact-rail" aria-label="Cerrar margen" onClick={onClose}>
            <X size={18} />
          </button>
        </header>

        <section className="rail-block">
          <span className="mono rail-label">Índice</span>
          {headings.length ? (
            <ol className="toc">
              {headings.map((heading) => (
                <li key={heading.id} className={heading.level}>
                  <button type="button" onClick={() => onNavigate(heading.index)}>
                    {heading.text}
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="rail-empty">Usa Título 1 o Título 2 en el editor para construir un índice.</p>
          )}
        </section>

        <section className="rail-block">
          <span className="mono rail-label">Registro</span>
          <dl className="stats">
            <div>
              <dt>Palabras</dt>
              <dd><Counter value={stats.words} noteKey={noteKey} /></dd>
            </div>
            <div>
              <dt>Lectura</dt>
              <dd><Clock3 size={12} /> {stats.minutes} min</dd>
            </div>
            <div>
              <dt>Diagramas</dt>
              <dd>{stats.diagrams}</dd>
            </div>
            <div>
              <dt>Notas</dt>
              <dd>{stats.notes}</dd>
            </div>
            <div className="wide">
              <dt>Actualizada</dt>
              <dd>{formatDate(stats.updatedAt)}</dd>
            </div>
          </dl>
        </section>

        <section className="rail-block">
          <span className="mono rail-label"><BookOpenCheck size={12} /> Pasajes</span>
          {references.length ? (
            <ul className="rail-refs">
              {references.slice(0, 5).map((reference) => (
                <li key={reference.id}>
                  <button type="button" onClick={() => onOpenReference(reference)}>
                    <strong>{reference.book}</strong> {reference.passage}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rail-empty">Sin pasajes vinculados.</p>
          )}
        </section>

        <p className="rail-quote" aria-hidden="true">«El estudio comienza con una pregunta.»</p>
      </div>
    </aside>
  );
}
