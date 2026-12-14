import type { ThemeName } from "@/lib/theme";

type MermaidApi = typeof import("mermaid").default;

let loader: Promise<MermaidApi> | null = null;
let sequence = 0;

const PALETTES: Record<ThemeName, Record<string, string | boolean>> = {
  noche: {
    darkMode: true,
    background: "#14120f",
    primaryColor: "#221e18",
    primaryTextColor: "#efe7d6",
    primaryBorderColor: "#93b5a3",
    secondaryColor: "#1a1713",
    tertiaryColor: "#2b261e",
    lineColor: "#dcae5e",
    textColor: "#efe7d6",
    fontFamily: "Hanken Grotesk Variable, system-ui, sans-serif",
  },
  pergamino: {
    darkMode: false,
    background: "#fcf8ee",
    primaryColor: "#f1e7cf",
    primaryTextColor: "#211a10",
    primaryBorderColor: "#2f6a52",
    secondaryColor: "#ece2cb",
    tertiaryColor: "#f8f2e4",
    lineColor: "#8f5f14",
    textColor: "#211a10",
    fontFamily: "Hanken Grotesk Variable, system-ui, sans-serif",
  },
};

/** Mermaid se descarga solo cuando una nota tiene diagramas o se abre el editor de diagramas. */
export function loadMermaid(): Promise<MermaidApi> {
  if (!loader) {
    loader = import("mermaid").then((module) => module.default).catch((error) => {
      loader = null;
      throw error;
    });
  }
  return loader;
}

export async function renderDiagram(code: string, theme: ThemeName) {
  const mermaid = await loadMermaid();
  mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "base", themeVariables: PALETTES[theme] });
  const id = `mmd-${++sequence}`;
  try {
    const { svg } = await mermaid.render(id, code);
    return svg;
  } finally {
    document.getElementById(`d${id}`)?.remove();
  }
}
