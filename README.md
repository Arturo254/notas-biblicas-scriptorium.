# Notas Bíblicas · Scriptorium (rediseño)

Landing cinematográfica (`/`) + escritorio de estudio (`/estudio`).
Stack: React 19, Vite, GSAP + ScrollTrigger, Lenis, componentes de React Bits
(Particles, SplitText, ScrollReveal, Magnet, SpotlightCard, ShinyText), Quill, Mermaid (carga diferida).

## Desplegar en Netlify
- **Arrastrar y soltar:** sube la carpeta `dist/public` en https://app.netlify.com/drop
- **Desde Git:** `netlify.toml` ya define build (`vite build`), carpeta (`dist/public`) y la redirección SPA.

## Desarrollo
    pnpm install
    pnpm exec vite          # servidor de desarrollo
    pnpm exec vite build    # compilación estática

Las notas se guardan en el navegador (localStorage). La sincronización en la nube necesita el
backend original; se reactiva con `VITE_ENABLE_CLOUD=true`.
