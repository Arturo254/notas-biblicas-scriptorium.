import { BookMarked, BookOpenCheck, ChevronRight, Plus, X } from "lucide-react";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { NEW_TESTAMENT, OLD_TESTAMENT, type CitationTarget, type PassageReference } from "@/lib/study";
import { useCitation } from "@/hooks/useCitation";

type Props = {
  references: PassageReference[];
  target: CitationTarget | null;
  onOpen: (target: CitationTarget | null) => void;
  onAdd: (reference: Omit<PassageReference, "id">) => boolean;
  onRemove: (id: string) => void;
};

function BookSelect({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      <optgroup label="Antiguo Testamento">
        {OLD_TESTAMENT.map((book) => <option key={book} value={book}>{book}</option>)}
      </optgroup>
      <optgroup label="Nuevo Testamento">
        {NEW_TESTAMENT.map((book) => <option key={book} value={book}>{book}</option>)}
      </optgroup>
    </select>
  );
}

function CitationViewer({ target, onClose }: { target: CitationTarget; onClose: () => void }) {
  const query = useCitation(target);
  return (
    <section className="citation" aria-live="polite">
      <header>
        <div>
          <span className="mono label-gold"><BookOpenCheck size={12} /> Reina-Valera 1909</span>
          <h3>{target.book} {target.passage}</h3>
        </div>
        <button type="button" className="icon-btn" aria-label="Cerrar cita" onClick={onClose}>
          <X size={16} />
        </button>
      </header>
      {query.isLoading && <p className="citation-status">Abriendo el pasaje…</p>}
      {query.isError && <p className="citation-status is-error">No pudimos abrir este pasaje. Comprueba el rango y vuelve a intentarlo.</p>}
      {query.data?.verses.map((verse) => (
        <p className="verse" key={verse.id}>
          <sup>{verse.reference.replace(/^.*?(\d+:\d+)$/, "$1")}</sup>
          {verse.text}
        </p>
      ))}
      <a href="https://github.com/scrollmapper/bible_databases" target="_blank" rel="noreferrer">
        Fuente: Reina-Valera 1909, dominio público <ChevronRight size={12} />
      </a>
    </section>
  );
}

export function ReferencesSection({ references, target, onOpen, onAdd, onRemove }: Props) {
  const [book, setBook] = useState("Génesis");
  const [passage, setPassage] = useState("");
  const [note, setNote] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = passage.trim();
    if (!trimmed) {
      toast.error("Indica el capítulo y los versículos para vincular el pasaje.");
      return;
    }
    if (onAdd({ book, passage: trimmed, note: note.trim() })) {
      setPassage("");
      setNote("");
    }
  };

  return (
    <section className="block" aria-labelledby="reference-title">
      <header className="block-head">
        <div>
          <span className="mono label-gold"><BookOpenCheck size={13} /> Pasajes para volver</span>
          <h2 id="reference-title">Vuelve al pasaje</h2>
        </div>
        <span className="count mono">{references.length} {references.length === 1 ? "pasaje" : "pasajes"}</span>
      </header>

      <div className="reference-grid">
        {references.length ? (
          references.map((reference) => (
            <article className="reference-card" key={reference.id}>
              <BookOpenCheck size={16} />
              <div>
                <button type="button" className="reference-open" onClick={() => onOpen({ book: reference.book, passage: reference.passage })}>
                  <strong>{reference.book} {reference.passage}</strong>
                  <ChevronRight size={14} />
                </button>
                {reference.note && <p>{reference.note}</p>}
              </div>
              <button type="button" className="icon-btn is-danger" aria-label={`Quitar ${reference.book} ${reference.passage}`} onClick={() => onRemove(reference.id)}>
                <X size={14} />
              </button>
            </article>
          ))
        ) : (
          <p className="reference-empty">Vincula pasajes que iluminen esta nota y reúnelos en un solo margen de estudio.</p>
        )}
      </div>

      <form className="reference-form" onSubmit={submit}>
        <label className="select-field">
          <BookMarked size={15} />
          <BookSelect value={book} onChange={setBook} label="Libro para vincular" />
        </label>
        <input value={passage} onChange={(event) => setPassage(event.target.value)} placeholder="Pasaje · 12:1–3" aria-label="Capítulo y versículos" />
        <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Nota breve (opcional)" aria-label="Nota breve para la referencia" />
        <button type="submit" className="btn-outline"><Plus size={15} /> Vincular</button>
      </form>

      {target && <CitationViewer target={target} onClose={() => onOpen(null)} />}
    </section>
  );
}
