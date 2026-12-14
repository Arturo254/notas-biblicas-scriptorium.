import { gsap } from "gsap";
import { ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

type ModalProps = {
  onClose: () => void;
  labelledBy: string;
  role?: "dialog" | "alertdialog";
  variant?: "center" | "top";
  className?: string;
  children: ReactNode;
};

const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/**
 * Modal accesible: entra con GSAP, atrapa el foco, se cierra con Escape o al
 * pulsar el telón y devuelve el foco a quien lo abrió.
 */
export function Modal({ onClose, labelledBy, role = "dialog", variant = "center", className = "", children }: ModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(backdropRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.28, ease: "power2.out" });
      gsap.fromTo(
        panelRef.current,
        { autoAlpha: 0, y: variant === "top" ? -14 : 26, scale: 0.975 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "power4.out", delay: 0.04 },
      );
    });
    return () => ctx.revert();
  }, [variant]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const first = panel?.querySelector<HTMLElement>("[data-autofocus]") || panel?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((item) => item.offsetParent !== null);
      if (!items.length) return;
      const head = items[0];
      const tail = items[items.length - 1];
      if (event.shiftKey && document.activeElement === head) {
        event.preventDefault();
        tail.focus();
      } else if (!event.shiftKey && document.activeElement === tail) {
        event.preventDefault();
        head.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div
      ref={backdropRef}
      className={`modal-backdrop is-${variant}`}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section ref={panelRef} className={`modal ${className}`} role={role} aria-modal="true" aria-labelledby={labelledBy}>
        {children}
      </section>
    </div>
  );
}
