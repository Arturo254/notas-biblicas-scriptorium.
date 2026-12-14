import { afterEach, describe, expect, it } from "vitest";
import { saveCollectionForUser, setDbForTesting } from "./db";

describe("saveCollectionForUser", () => {
  afterEach(() => setDbForTesting(null));

  it("reasigna una colección con un ID ocupado por otra cuenta en vez de rechazar la sincronización", async () => {
    const results = [
      [{ id: "estudio-en-curso", userId: 7 }],
      [],
      [{ id: "coleccion-42-estudio-en-curso", userId: 42, name: "Estudio en curso" }],
    ];
    const inserted: Array<Record<string, unknown>> = [];
    const database = {
      select: () => ({ from: () => ({ where: () => ({ limit: async () => results.shift() || [] }) }) }),
      insert: () => ({ values: async (value: Record<string, unknown>) => { inserted.push(value); } }),
      update: () => ({ set: () => ({ where: async () => undefined }) }),
    };
    setDbForTesting(database as never);

    const saved = await saveCollectionForUser(42, {
      id: "estudio-en-curso",
      name: "Estudio en curso",
      description: null,
      accent: "amber",
      clientUpdatedAt: new Date("2026-08-23T20:00:00.000Z"),
    });

    expect(inserted[0]).toMatchObject({ id: "coleccion-42-estudio-en-curso", userId: 42 });
    expect(saved?.id).toBe("coleccion-42-estudio-en-curso");
  });
});
