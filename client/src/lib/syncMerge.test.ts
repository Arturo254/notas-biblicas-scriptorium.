import { describe, expect, it } from "vitest";
import { mergeByNewest } from "./syncMerge";

describe("mergeByNewest", () => {
  it("preserva registros locales y remotos, eligiendo la versión más reciente por id", () => {
    const result = mergeByNewest(
      [{ id: "local", updatedAt: "2026-08-23T12:00:00.000Z", label: "Local" }, { id: "shared", updatedAt: "2026-08-23T13:00:00.000Z", label: "Nueva local" }],
      [{ id: "remote", updatedAt: "2026-08-23T11:00:00.000Z", label: "Remota" }, { id: "shared", updatedAt: "2026-08-23T10:00:00.000Z", label: "Antigua remota" }],
    );

    expect(result).toHaveLength(3);
    expect(result.find(item => item.id === "shared")?.label).toBe("Nueva local");
    expect(result.map(item => item.id)).toEqual(["shared", "local", "remote"]);
  });
});
