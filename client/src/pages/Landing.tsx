/**
 * Landing cinematográfica.
 * Motor: Lenis (scroll suave) + GSAP/ScrollTrigger. Componentes de React Bits:
 * Particles, SplitText, ScrollReveal, Magnet, SpotlightCard y ShinyText.
 */
import { ArrowRight, BookOpenCheck, Eye, Folder, Network, Search, ShieldCheck } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { BrandMark } from "@/components/Brand";
import { NodeChip, PassageChip, SheetMock, StoryDiagram, StoryEditor, StoryPassage } from "@/components/landing/Mocks";
import { ThemeToggle } from "@/components/ThemeToggle";
import Magnet from "@/components/reactbits/Magnet";
import Particles from "@/components/reactbits/Particles";
import ScrollReveal from "@/components/reactbits/ScrollReveal";
import ShinyText from "@/components/reactbits/ShinyText";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import SplitText from "@/components/reactbits/SplitText";
import { createSmoothScroll, gsap, hasFinePointer, prefersReducedMotion, ScrollTrigger } from "@/lib/motion";
import { useTheme } from "@/lib/theme";
import "@/styles/landing.css";

const FEATURES = [
  { icon: Folder, title: "Biblioteca y colecciones", text: "Fija, marca como favoritas y archiva tus notas. Agrúpalas en colecciones temáticas con su propio color." },
  { icon: BookOpenCheck, title: "Pasajes vinculados", text: "Registra libro, capítulo y versículos, y ábrelos en Reina-Valera 1909 sin salir de la nota." },
  { icon: Network, title: "Diagramas vivos", text: "Genealogías, flujos y mapas de ideas con código Mermaid y vista previa mientras escribes." },
  { icon: Search, title: "Búsqueda total", text: "Por título, contenido, etiquetas, libro o pasaje. Pulsa ⌘K para saltar a cualquier estudio." },
  { icon: Eye, title: "Modo concentración", text: "Un índice de lectura, el tiempo estimado y una hoja sin distracciones cuando necesitas pensar." },
  { icon: ShieldCheck, title: "Tuyo y portable", text: "Tus estudios viven en tu navegador. Exporta o importa solo los que elijas, en JSON." },
];

const STEPS = [
  { n: "01", label: "Escribe", title: "Una hoja que se aparta del camino.", text: "Títulos, citas y listas con una tipografía hecha para leer despacio. El modo concentración oculta todo lo demás." },
  { n: "02", label: "Conecta", title: "Traza las relaciones del texto.", text: "Convierte una genealogía o el hilo de un argumento en un diagrama que se queda junto a tu nota." },
  { n: "03", label: "Vuelve", title: "Abre el pasaje sin perder el hilo.", text: "Cada referencia se consulta en Reina-Valera 1909 dentro de la propia nota, y queda a un clic." },
];

const PRINCIPLES = [
  { n: "I", title: "Local primero", text: "Sin cuenta ni servidores de por medio: lo que escribes se guarda en tu dispositivo, al instante." },
  { n: "II", title: "Texto de dominio público", text: "Las citas provienen de la Reina-Valera 1909, un texto libre que puedes consultar y citar sin restricciones." },
  { n: "III", title: "Sin ruido", text: "Nada de métricas de hábito ni avisos. Solo el pasaje, tu observación y el siguiente paso del estudio." },
];

export default function Landing() {
  const rootRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const { theme, toggle } = useTheme();
  const isNight = theme === "noche";

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduce = prefersReducedMotion();
    const fine = hasFinePointer();
    const smooth = createSmoothScroll();
    if (!reduce) document.documentElement.classList.add("has-motion");

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      /* ——— Cabecera: se vuelve cristal tras desplazarse ——— */
      ScrollTrigger.create({
        start: 40,
        end: "max",
        onToggle: (self) => navRef.current?.classList.toggle("is-stuck", self.isActive),
      });

      if (reduce) {
        gsap.set("[data-reveal], [data-hero]", { autoAlpha: 1, clearProps: "transform,filter" });
        return;
      }

      /* ——— Entrada del hero: fondo → titular → apoyo → llamadas a la acción ——— */
      const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
      intro
        .fromTo("[data-hero='nav']", { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 0.1)
        .fromTo("[data-hero='eyebrow']", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 0.25)
        .fromTo("[data-hero='sub']", { autoAlpha: 0, y: 24, filter: "blur(6px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1 }, 1.0)
        .fromTo("[data-hero='cta']", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1 }, 1.2)
        .fromTo("[data-hero='meta']", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1.5)
        .fromTo("[data-hero='sheet']", { autoAlpha: 0, y: 60, rotate: 0, filter: "blur(10px)" }, { autoAlpha: 1, y: 0, rotate: -2.2, filter: "blur(0px)", duration: 1.5 }, 0.5)
        .fromTo("[data-hero='float']", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.18 }, 1.1);

      /* ——— Reveals de sección: una sola vez, al entrar ——— */
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        const delay = Number(el.dataset.revealDelay || 0);
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 34, filter: "blur(6px)" },
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power4.out", delay, scrollTrigger: { trigger: el, start: "top 86%", once: true } },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal-group]").forEach((group) => {
        const items = group.querySelectorAll("[data-reveal-item]");
        gsap.fromTo(
          items,
          { autoAlpha: 0, y: 40 },
          { autoAlpha: 1, y: 0, duration: 1, ease: "power4.out", stagger: 0.09, scrollTrigger: { trigger: group, start: "top 82%", once: true } },
        );
      });

      /* ——— Paralaje: el fondo avanza más despacio que el contenido ——— */
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const speed = Number(el.dataset.parallax || 0.15);
        gsap.to(el, {
          yPercent: speed * -100,
          ease: "none",
          scrollTrigger: { trigger: el.closest("section") || el, start: "top bottom", end: "bottom top", scrub: 1.2 },
        });
      });

      /* ——— Escritorio: cursor, capas reactivas al ratón ——— */
      if (fine) {
        const cursor = root.querySelector<HTMLElement>("[data-cursor]");
        const label = cursor?.querySelector<HTMLElement>("[data-cursor-text]");
        if (cursor) {
          gsap.set(cursor, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
          const xTo = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3.out" });
          const yTo = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3.out" });
          let shown = false;
          const move = (event: PointerEvent) => {
            if (!shown) {
              shown = true;
              gsap.to(cursor, { autoAlpha: 1, duration: 0.4 });
            }
            xTo(event.clientX);
            yTo(event.clientY);
          };
          const over = (event: Event) => {
            const target = (event.target as HTMLElement).closest<HTMLElement>("[data-cursor-label]");
            if (target) {
              if (label) label.textContent = target.dataset.cursorLabel || "";
              gsap.to(cursor, { scale: 3.4, duration: 0.45, ease: "power3.out" });
            } else {
              if (label) label.textContent = "";
              gsap.to(cursor, { scale: 1, duration: 0.45, ease: "power3.out" });
            }
          };
          window.addEventListener("pointermove", move);
          root.addEventListener("pointerover", over);
          mm.add("(min-width: 0px)", () => () => {
            window.removeEventListener("pointermove", move);
            root.removeEventListener("pointerover", over);
          });
        }

        const hero = root.querySelector<HTMLElement>("[data-mouse-parallax]");
        if (hero) {
          const setters = Array.from(hero.querySelectorAll<HTMLElement>("[data-mouse-depth]")).map((layer) => ({
            depth: Number(layer.dataset.mouseDepth || 0.03),
            x: gsap.quickTo(layer, "x", { duration: 0.9, ease: "power3.out" }),
            y: gsap.quickTo(layer, "y", { duration: 0.9, ease: "power3.out" }),
          }));
          const onMove = (event: PointerEvent) => {
            const rect = hero.getBoundingClientRect();
            const dx = event.clientX - rect.left - rect.width / 2;
            const dy = event.clientY - rect.top - rect.height / 2;
            setters.forEach(({ depth, x, y }) => {
              x(dx * depth);
              y(dy * depth);
            });
          };
          const onLeave = () => setters.forEach(({ x, y }) => { x(0); y(0); });
          hero.addEventListener("pointermove", onMove);
          hero.addEventListener("pointerleave", onLeave);
          mm.add("(min-width: 0px)", () => () => {
            hero.removeEventListener("pointermove", onMove);
            hero.removeEventListener("pointerleave", onLeave);
          });
        }
      }

      /* ——— Escena fijada con tres paneles (solo en pantallas amplias) ——— */
      mm.add("(min-width: 900px)", () => {
        const stage = root.querySelector<HTMLElement>("[data-story]");
        if (!stage) return;
        const copies = gsap.utils.toArray<HTMLElement>("[data-story-copy]", stage);
        const visuals = gsap.utils.toArray<HTMLElement>("[data-story-visual]", stage);
        const bar = stage.querySelector<HTMLElement>("[data-story-bar]");
        const count = stage.querySelector<HTMLElement>("[data-story-count]");

        gsap.set(copies.slice(1), { autoAlpha: 0, y: 48 });
        gsap.set(visuals.slice(1), { autoAlpha: 0, y: 60, scale: 0.97 });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${window.innerHeight * (copies.length + 0.6)}`,
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const index = Math.min(copies.length - 1, Math.floor(self.progress * copies.length * 0.999));
              if (count) count.textContent = `0${index + 1} / 0${copies.length}`;
            },
          },
        });
        copies.forEach((_, i) => {
          if (i === 0) return;
          const at = i - 0.05;
          tl.to(copies[i - 1], { autoAlpha: 0, y: -48, duration: 0.45 }, at)
            .to(visuals[i - 1], { autoAlpha: 0, y: -50, scale: 0.97, duration: 0.5 }, at)
            .to(copies[i], { autoAlpha: 1, y: 0, duration: 0.55 }, at + 0.25)
            .to(visuals[i], { autoAlpha: 1, y: 0, scale: 1, duration: 0.6 }, at + 0.2);
        });
        tl.to({}, { duration: 0.6 });
        if (bar) tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none", duration: tl.duration() }, 0);

        const lines = stage.querySelectorAll(".story-lines path");
        lines.forEach((path) => {
          const el = path as SVGPathElement;
          const length = el.getTotalLength();
          gsap.set(el, { strokeDasharray: length, strokeDashoffset: length });
          tl.to(el, { strokeDashoffset: 0, duration: 0.5, ease: "power1.out" }, 1.15);
        });
        gsap.set(".story-nodes g", { autoAlpha: 0, y: 10 });
        tl.to(".story-nodes g", { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.07 }, 1.05);
      });

      /* ——— Cierre: el titular crece con el desplazamiento ——— */
      gsap.fromTo(
        "[data-outro-title]",
        { scale: 0.92, autoAlpha: 0.2 },
        { scale: 1, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: "[data-outro]", start: "top 85%", end: "top 25%", scrub: 1 } },
      );
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => undefined);
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      mm.revert();
      ctx.revert();
      smooth?.destroy();
      document.documentElement.classList.remove("has-motion");
    };
  }, []);

  return (
    <div className="landing" ref={rootRef}>
      <div className="cursor" data-cursor aria-hidden="true">
        <span data-cursor-text />
      </div>

      <header className="l-nav" ref={navRef} data-hero="nav">
        <Link href="/" className="l-brand" aria-label="Notas Bíblicas — inicio">
          <BrandMark size={28} />
          <span>
            <small>Scriptorium</small>
            <strong>Notas Bíblicas</strong>
          </span>
        </Link>
        <nav className="l-links" aria-label="Secciones">
          <a href="#metodo">Método</a>
          <a href="#funciones">Funciones</a>
          <a href="#principios">Principios</a>
        </nav>
        <div className="l-nav-actions">
          <ThemeToggle theme={theme} onToggle={toggle} />
          <Link href="/estudio" className="btn btn-ghost btn-sm">
            Abrir escritorio <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <main>
        {/* ─────────── HERO ─────────── */}
        <section className="hero" data-mouse-parallax>
          <div className="hero-bg" aria-hidden="true">
            <Particles
              key={theme}
              particleCount={isNight ? 140 : 70}
              particleSpread={12}
              speed={0.06}
              particleColors={isNight ? ["#efc274", "#dcae5e", "#f6e2b8"] : ["#8f5f14", "#a3772c"]}
              moveParticlesOnHover
              particleHoverFactor={0.6}
              alphaParticles
              particleBaseSize={isNight ? 90 : 70}
              sizeRandomness={1.2}
              glow={isNight ? 0.7 : 0.2}
              twinkle={0.5}
              drift="up"
              driftSpeed={0.5}
              lightMode={!isNight}
              clickBurst={false}
              opacity={isNight ? 0.9 : 0.8}
            />
            <div className="hero-glow" />
            <div className="hero-fade" />
          </div>

          <div className="hero-copy">
            <p className="eyebrow" data-hero="eyebrow">
              <span className="eyebrow-dot" /> Un escritorio de estudio bíblico
            </p>
            <SplitText
              tag="h1"
              className="hero-title"
              text="Estudia la Palabra con calma y con método."
              splitType="words"
              effect="rise"
              mask
              trigger="load"
              delay={90}
              duration={1.25}
              textAlign="left"
            />
            <p className="hero-sub" data-hero="sub">
              Escribe, conecta pasajes y vuelve al hilo de cada idea. Sin cuentas ni ruido: tus notas viven en tu dispositivo y la
              Escritura queda a un clic.
            </p>
            <div className="hero-cta">
              <div data-hero="cta">
                <Magnet padding={70} magnetStrength={3} maxOffset={14}>
                  <Link href="/estudio" className="btn btn-gold" data-cursor-label="Entrar">
                    Abrir el escritorio <ArrowRight size={17} />
                  </Link>
                </Magnet>
              </div>
              <a href="#metodo" className="btn btn-link" data-hero="cta">
                Ver el método
              </a>
            </div>
            <p className="hero-meta mono" data-hero="meta">
              <span>Reina-Valera 1909</span>
              <span>Diagramas Mermaid</span>
              <span>Exporta en JSON</span>
            </p>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-layer" data-mouse-depth="-0.018">
              <div data-hero="sheet" className="hero-sheet">
                <SheetMock />
              </div>
            </div>
            <div className="hero-layer hero-layer-a" data-mouse-depth="0.04">
              <div data-hero="float">
                <PassageChip />
              </div>
            </div>
            <div className="hero-layer hero-layer-b" data-mouse-depth="0.065">
              <div data-hero="float">
                <NodeChip />
              </div>
            </div>
          </div>

          <a href="#manifiesto" className="scroll-hint mono" aria-label="Seguir leyendo">
            <span /> Desliza
          </a>
        </section>

        {/* ─────────── MANIFIESTO ─────────── */}
        <section className="manifesto" id="manifiesto">
          <div className="wrap">
            <span className="kicker mono" data-reveal>
              Manifiesto
            </span>
            <ScrollReveal
              baseOpacity={0.14}
              enableBlur
              blurStrength={5}
              baseRotation={0}
              splitBy="words"
              stagger={0.04}
              containerClassName="manifesto-title"
              textClassName="manifesto-text"
              wordAnimationEnd="bottom 70%"
            >
              Leer con atención es dejar que el pasaje haga sus propias preguntas. Aquí conservas cada observación, cada conexión y cada
              referencia hasta que se vuelven comprensión.
            </ScrollReveal>
          </div>
        </section>

        {/* ─────────── MÉTODO (escena fijada) ─────────── */}
        <section className="method" id="metodo">
          <div className="story" data-story>
            <div className="story-bg" aria-hidden="true" data-parallax="0.06" />
            <div className="wrap story-grid">
              <div className="story-copy-col">
                <span className="kicker mono">El método</span>
                <div className="story-copies">
                  {STEPS.map((step) => (
                    <article className="story-copy" data-story-copy key={step.n}>
                      <span className="story-n">{step.n}</span>
                      <span className="story-label mono">{step.label}</span>
                      <h2>{step.title}</h2>
                      <p>{step.text}</p>
                    </article>
                  ))}
                </div>
                <div className="story-progress">
                  <span className="mono" data-story-count>
                    01 / 03
                  </span>
                  <div className="story-track">
                    <i data-story-bar />
                  </div>
                </div>
              </div>
              <div className="story-visuals">
                <div className="story-visual" data-story-visual>
                  <StoryEditor />
                </div>
                <div className="story-visual" data-story-visual>
                  <StoryDiagram />
                </div>
                <div className="story-visual" data-story-visual>
                  <StoryPassage />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─────────── FUNCIONES ─────────── */}
        <section className="features" id="funciones">
          <div className="wrap">
            <div className="section-head">
              <span className="kicker mono" data-reveal>
                Funciones
              </span>
              <h2 data-reveal data-reveal-delay="0.08">
                Todo lo que un estudio necesita,
                <br />
                <ShinyText text="nada de lo que distrae." color={isNight ? "#b4aa98" : "#51473a"} shineColor={isNight ? "#f6d99a" : "#8f5f14"} speed={4} delay={1.5} />
              </h2>
            </div>
            <div className="feature-grid" data-reveal-group>
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <div className="feature-item" data-reveal-item key={title}>
                  <SpotlightCard
                    className="feature-card"
                    theme={isNight ? "dark" : "light"}
                    spotlightColor={isNight ? "#dcae5e" : "#8f5f14"}
                    intensity={isNight ? 0.2 : 0.18}
                    spotlightSize={260}
                    style={
                      {
                        "--spotlight-card-surface": "var(--surface)",
                        "--spotlight-card-border": "var(--line)",
                        "--spotlight-card-shadow": "none",
                      } as React.CSSProperties
                    }
                  >
                    <span className="feature-icon">
                      <Icon size={20} strokeWidth={1.6} />
                    </span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </SpotlightCard>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─────────── PRINCIPIOS ─────────── */}
        <section className="principles" id="principios">
          <div className="wrap">
            <div className="section-head">
              <span className="kicker mono" data-reveal>
                Principios
              </span>
              <h2 data-reveal data-reveal-delay="0.08">
                Una herramienta que se retira
                <br />
                para que leas.
              </h2>
            </div>
            <div className="principle-list" data-reveal-group>
              {PRINCIPLES.map((item) => (
                <article className="principle" data-reveal-item key={item.n}>
                  <span className="principle-n">{item.n}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ─────────── CIERRE ─────────── */}
        <section className="outro" data-outro>
          <div className="outro-glow" aria-hidden="true" data-parallax="0.1" />
          <div className="wrap outro-inner">
            <h2 className="outro-title" data-outro-title>
              El estudio comienza
              <br />
              con una pregunta.
            </h2>
            <div className="outro-cta" data-reveal>
              <Magnet padding={90} magnetStrength={3} maxOffset={18}>
                <Link href="/estudio" className="btn btn-gold btn-lg" data-cursor-label="Entrar">
                  Abrir el escritorio <ArrowRight size={19} />
                </Link>
              </Magnet>
            </div>
          </div>
        </section>
      </main>

      <footer className="l-footer">
        <div className="wrap l-footer-inner">
          <span className="l-footer-brand">
            <BrandMark size={22} /> Notas Bíblicas · Scriptorium
          </span>
          <span className="mono">Texto bíblico: Reina-Valera 1909, dominio público</span>
        </div>
      </footer>
    </div>
  );
}
