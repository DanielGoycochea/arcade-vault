"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** Clases extra que se suman a `reveal` (p. ej. `home-section`). */
  className?: string;
  /** Elemento HTML que envuelve a los hijos. */
  as?: "section" | "div";
};

/**
 * Envuelve a sus hijos en un elemento `.reveal` y le añade `.in` al entrar
 * en viewport (umbral 0.12), dejando de observar después. Sin
 * `IntersectionObserver` o con `prefers-reduced-motion` muestra el contenido
 * de inmediato. El HTML del servidor siempre sale como `.reveal` (sin `.in`),
 * así que no hay diferencias de hidratación.
 */
export function Reveal({
  children,
  className,
  as: Tag = "section",
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion || typeof IntersectionObserver === "undefined") {
      el.classList.add("in");
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as React.RefObject<HTMLDivElement>}
      className={className ? `${className} reveal` : "reveal"}
    >
      {children}
    </Tag>
  );
}
