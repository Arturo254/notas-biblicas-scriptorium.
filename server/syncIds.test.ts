import { describe, expect, it } from "vitest";
import { ownedEntityId } from "./syncIds";

describe("ownedEntityId", () => {
  it("reasigna identificadores coincidentes al espacio de la cuenta sin reutilizar el registro ajeno", () => {
    expect(ownedEntityId("coleccion", 42, "estudio-en-curso")).toBe("coleccion-42-estudio-en-curso");
    expect(ownedEntityId("nota", 42, "nota-inicial")).toBe("nota-42-nota-inicial");
  });
});
