import { useQuery } from "@tanstack/react-query";
import { lookupSpanishBiblePassage } from "@server/bibleApi";
import type { CitationTarget } from "@/lib/study";

/**
 * Consulta el pasaje directamente desde el navegador (el texto de dominio público
 * se sirve con CORS abierto), por lo que no requiere backend. Se memoriza por pasaje.
 */
export function useCitation(target: CitationTarget | null) {
  return useQuery({
    queryKey: ["citation", target?.book, target?.passage],
    queryFn: () => lookupSpanishBiblePassage(target!.book, target!.passage),
    enabled: !!target,
    retry: false,
    staleTime: Infinity,
    gcTime: 1000 * 60 * 30,
  });
}
