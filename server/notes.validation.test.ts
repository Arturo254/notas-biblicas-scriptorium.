import { describe, expect, it } from "vitest";
import { citationLookupInputSchema, collectionInputSchema, noteInputSchema } from "./routers";

describe("sync payload validation", () => {
  it("accepts a complete personal note ready for synchronization", () => {
    const result = noteInputSchema.parse({
      id: "nota-estudio-1",
      collectionId: "coleccion-promesas",
      title: "La promesa y el camino",
      content: "<p>Una nota de estudio.</p>",
      book: "Génesis",
      tags: ["promesa", "estudio"],
      diagrams: [],
      references: [{ id: "ref-1", book: "Génesis", passage: "12:1–3", note: "Punto de partida" }],
      favorite: true,
      pinned: false,
      archived: false,
      clientUpdatedAt: new Date("2026-08-23T00:00:00.000Z"),
    });

    expect(result.title).toBe("La promesa y el camino");
    expect(result.references).toHaveLength(1);
  });

  it("rechaza una colección vacía y referencias sin pasaje", () => {
    expect(() => collectionInputSchema.parse({ id: "c1", name: "", accent: "amber", clientUpdatedAt: new Date() })).toThrow();
    expect(() => noteInputSchema.parse({ id: "n1", title: "Nota", content: "", book: "", tags: [], diagrams: [], references: [{ id: "r1", book: "Juan", passage: "", note: "" }], favorite: false, pinned: false, archived: false, clientUpdatedAt: new Date() })).toThrow();
  });

  it("acepta citas de capítulo y versículos para su consulta", () => {
    expect(citationLookupInputSchema.parse({ book: "Juan", passage: "3:16–18" })).toMatchObject({ book: "Juan" });
    expect(() => citationLookupInputSchema.parse({ book: "Juan", passage: "capítulo tres" })).toThrow();
  });
});
