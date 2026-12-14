export type SyncableRecord = { id: string; updatedAt: string };

/** Conserva un elemento por id y elige la versión con la última edición registrada. */
export function mergeByNewest<T extends SyncableRecord>(local: T[], remote: T[]): T[] {
  const merged = new Map<string, T>();
  for (const item of [...remote, ...local]) {
    const current = merged.get(item.id);
    if (!current || +new Date(item.updatedAt) >= +new Date(current.updatedAt)) merged.set(item.id, item);
  }
  return Array.from(merged.values()).sort((left, right) => +new Date(right.updatedAt) - +new Date(left.updatedAt));
}
