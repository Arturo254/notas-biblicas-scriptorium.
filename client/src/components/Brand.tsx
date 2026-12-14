export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 3.2c2.3 2.7 3.4 4.6 3.4 6.4a3.4 3.4 0 0 1-6.8 0c0-1.8 1.1-3.7 3.4-6.4Z"
        fill="var(--gold)"
      />
      <path
        d="M4.6 17.2c3.9-1.6 7.8-1.3 11.4 1 3.6-2.3 7.5-2.6 11.4-1v9.1c-3.9-1.4-7.8-1.1-11.4 1-3.6-2.1-7.5-2.4-11.4-1Z"
        stroke="var(--text)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M16 18.2v9.1" stroke="var(--text)" strokeWidth="1.5" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <BrandMark />
      <span className="wordmark-text">
        <small>Scriptorium</small>
        <strong>Notas Bíblicas</strong>
      </span>
    </span>
  );
}
