export function extractStudyRecords(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];

  const document = payload as { notes?: unknown; studies?: unknown; title?: unknown; content?: unknown };
  if (Array.isArray(document.notes)) return document.notes;
  if (Array.isArray(document.studies)) return document.studies;
  if (typeof document.title === "string" && typeof document.content === "string") return [document];
  return [];
}

export function buildSelectedExport<T>(studies: T[]) {
  return {
    format: "notas-biblicas-scriptorium",
    version: 2,
    exportedAt: new Date().toISOString(),
    notes: studies,
  };
}
