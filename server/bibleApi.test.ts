import { afterEach, describe, expect, it, vi } from "vitest";
import { findBibleBook, lookupSpanishBiblePassage } from "./bibleApi";

describe("Spanish Bible API adapter", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("normaliza el libro y devuelve versículos de un rango", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ translation: "SpaRV", books: [{ name: "Genesis", chapters: [{ chapter: 12, verses: [{ verse: 1, text: "Y Jehová había dicho á Abram." }, { verse: 2, text: "Y haré de ti una nación grande." }, { verse: 3, text: "Y bendeciré á los que te bendijeren." }] }] }] }) });
    vi.stubGlobal("fetch", fetchMock);

    const result = await lookupSpanishBiblePassage("Génesis", "12:1-3");

    expect(result.book).toBe("Génesis");
    expect(result.verses).toHaveLength(3);
    expect(result.verses[0]?.text).toContain("Jehová");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("reconoce Romanos en una edición cuyo nombre de libro está en inglés", () => {
    const result = findBibleBook([{ name: "Romans", chapters: [{ chapter: 4, verses: [] }] }], "Romanos");
    expect(result?.name).toBe("Romans");
  });
});
