import { describe, expect, it } from "vitest";
import { buildSelectedExport, extractStudyRecords } from "./studyTransfer";

describe("study transfer documents", () => {
  it("acepta un estudio individual como el archivo aportado", () => {
    const record = { id: "nota-inicial", title: "La promesa", content: "<p>Texto</p>" };
    expect(extractStudyRecords(record)).toEqual([record]);
  });

  it("acepta documentos con una colección de notas y exporta solo la selección", () => {
    const selected = [{ id: "a", title: "Estudio A" }];
    expect(extractStudyRecords({ notes: selected })).toEqual(selected);
    expect(buildSelectedExport(selected)).toMatchObject({ format: "notas-biblicas-scriptorium", version: 2, notes: selected });
  });
});
