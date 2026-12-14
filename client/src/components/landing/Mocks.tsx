/**
 * Maquetas ilustrativas del producto, construidas con HTML/SVG.
 * No dependen de imágenes externas: pesan casi nada y escalan con el tema.
 */

export function SheetMock({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`sheet-mock ${compact ? "is-compact" : ""}`} aria-hidden="true">
      <span className="sheet-mock-rule" />
      <div className="sheet-mock-head">
        <span className="mono">Folio 01</span>
        <span className="sheet-mock-saved">
          <i /> Guardado
        </span>
      </div>
      <h3>La promesa y el camino</h3>
      <div className="sheet-mock-tags">
        <span className="chip chip-sage">Génesis</span>
        <span className="chip">#promesa</span>
        <span className="chip">#estudio</span>
      </div>
      <p className="sheet-mock-body">
        <span className="dropcap">L</span>a lectura atenta comienza cuando dejamos que el pasaje haga sus propias preguntas.
        Esta nota conserva observaciones, conexiones y referencias antes de convertirlas en conclusiones.
      </p>
      <blockquote>¿Qué palabras se repiten? ¿Quién habla, y a quién?</blockquote>
      <div className="sheet-mock-lines">
        <i style={{ width: "92%" }} />
        <i style={{ width: "78%" }} />
        <i style={{ width: "86%" }} />
        <i className="caret" style={{ width: "34%" }} />
      </div>
    </div>
  );
}

export function PassageChip({ className = "" }: { className?: string }) {
  return (
    <div className={`float-card passage-chip ${className}`} aria-hidden="true">
      <span className="mono">Reina-Valera 1909</span>
      <strong>Génesis 12:1–3</strong>
      <p>Vete de tu tierra y de tu parentela…</p>
    </div>
  );
}

export function NodeChip({ className = "" }: { className?: string }) {
  return (
    <div className={`float-card node-chip ${className}`} aria-hidden="true">
      <svg viewBox="0 0 168 70" width="168" height="70" fill="none">
        <rect x="1" y="20" width="46" height="30" rx="4" stroke="var(--sage)" strokeWidth="1.4" />
        <rect x="61" y="20" width="46" height="30" rx="4" stroke="var(--gold)" strokeWidth="1.4" />
        <rect x="121" y="20" width="46" height="30" rx="4" stroke="var(--sage)" strokeWidth="1.4" />
        <path d="M47 35h14M107 35h14" stroke="var(--text-3)" strokeWidth="1.2" />
        <path d="m58 31 4 4-4 4M118 31l4 4-4 4" stroke="var(--text-3)" strokeWidth="1.2" />
      </svg>
      <span className="mono">Diagrama</span>
    </div>
  );
}

/* ——— Escena fijada: tres momentos del estudio ——— */

export function StoryEditor() {
  return (
    <div className="story-card story-editor">
      <div className="story-toolbar">
        <span>Título 1</span>
        <b>B</b>
        <i>I</i>
        <u>U</u>
        <span className="sep" />
        <span>“</span>
        <span>1.</span>
      </div>
      <h4>La promesa y el camino</h4>
      <p>
        <span className="dropcap">L</span>a lectura atenta comienza cuando dejamos que el pasaje haga sus propias preguntas.
      </p>
      <h5>Observación</h5>
      <p className="muted">¿Qué palabras se repiten? Escribe aquí la textura del texto.</p>
      <div className="story-focus">
        <span className="mono">Modo concentración</span>
        <span className="mono">412 palabras · 3 min</span>
      </div>
    </div>
  );
}

export function StoryDiagram() {
  return (
    <div className="story-card story-diagram">
      <div className="story-card-head">
        <span className="mono">Vínculos visuales</span>
        <strong>Estructura de la promesa</strong>
      </div>
      <svg viewBox="0 0 420 250" fill="none" role="img" aria-label="Diagrama de ejemplo: Abraham, tierra, nación y bendición">
        <g stroke="var(--text-3)" strokeWidth="1.3" className="story-lines">
          <path d="M210 62v46" />
          <path d="M210 150c0 26-130 18-130 44" />
          <path d="M210 150v44" />
          <path d="M210 150c0 26 130 18 130 44" />
        </g>
        <g className="story-nodes">
          <g>
            <rect x="150" y="22" width="120" height="40" rx="5" fill="var(--gold-soft)" stroke="var(--gold)" strokeWidth="1.4" />
            <text x="210" y="47" textAnchor="middle">Abram</text>
          </g>
          <g>
            <rect x="150" y="108" width="120" height="42" rx="5" fill="var(--surface-2)" stroke="var(--line-strong)" strokeWidth="1.2" />
            <text x="210" y="134" textAnchor="middle">«Vete…»</text>
          </g>
          <g>
            <rect x="20" y="194" width="120" height="40" rx="5" fill="var(--sage-soft)" stroke="var(--sage)" strokeWidth="1.3" />
            <text x="80" y="219" textAnchor="middle">Tierra</text>
          </g>
          <g>
            <rect x="150" y="194" width="120" height="40" rx="5" fill="var(--sage-soft)" stroke="var(--sage)" strokeWidth="1.3" />
            <text x="210" y="219" textAnchor="middle">Nación</text>
          </g>
          <g>
            <rect x="280" y="194" width="120" height="40" rx="5" fill="var(--sage-soft)" stroke="var(--sage)" strokeWidth="1.3" />
            <text x="340" y="219" textAnchor="middle">Bendición</text>
          </g>
        </g>
      </svg>
    </div>
  );
}

export function StoryPassage() {
  return (
    <div className="story-card story-passage">
      <div className="story-card-head">
        <span className="mono">Reina-Valera 1909</span>
        <strong>Génesis 12:1–3</strong>
      </div>
      <p>
        <sup>1</sup>
        Vete de tu tierra y de tu parentela, y de la casa de tu padre…
      </p>
      <p className="faded">
        <sup>2</sup>
        Y haré de ti una nación grande…
      </p>
      <div className="story-refs">
        <span className="chip chip-sage">Génesis 12:1–3</span>
        <span className="chip">Hebreos 11:8</span>
        <span className="chip">Gálatas 3:8</span>
      </div>
      <small className="muted">Maqueta ilustrativa: el texto se consulta completo dentro de cada nota.</small>
    </div>
  );
}
