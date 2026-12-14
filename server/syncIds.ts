export function ownedEntityId(prefix: "coleccion" | "nota", userId: number, id: string) {
  return `${prefix}-${userId}-${id}`.slice(0, 96);
}
