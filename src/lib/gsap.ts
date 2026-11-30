"use client";

/**
 * Registrazione unica dei plugin GSAP.
 * Da GSAP 3.13 tutti i plugin (SplitText, ScrambleText, DrawSVG, MorphSVG, Flip) sono gratuiti
 * e inclusi nel pacchetto npm `gsap` (verificato sulla 3.15 installata).
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, DrawSVGPlugin, MorphSVGPlugin, Flip, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
  // Su telefono la barra di Safari che si apre/chiude non deve far ricalcolare (e spostare) la pagina.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** Query condivise per gsap.matchMedia(). */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
  finePointer: "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
} as const;

/**
 * Puntatore "fine" (mouse/trackpad) = computer: animazioni legate allo scroll come prima.
 * Altrimenti (telefono/tablet): scroll nativo, niente Lenis/pin/scrub/parallax/SplitText,
 * comparse solo opacity/transform con IntersectionObserver.
 */
export const isFinePointer = () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

/**
 * Chiama `cb` una volta quando `el` entra nel viewport (bordo alto oltre `start` dell'altezza, es. 0.85).
 * Restituisce la funzione di pulizia. Usato su touch al posto di ScrollTrigger.
 */
export function onEnterView(el: Element, cb: () => void, start = 0.85): () => void {
  const io = new IntersectionObserver(
    (entries) => {
      // Entrato, oppure già sopra lo schermo (pagina ricaricata più in basso): mostra subito.
      if (entries.some((e) => e.isIntersecting || e.boundingClientRect.bottom < 0)) {
        io.disconnect();
        cb();
      }
    },
    { rootMargin: `0px 0px -${Math.round((1 - start) * 100)}% 0px` },
  );
  io.observe(el);
  return () => io.disconnect();
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia(MQ.reduce).matches;

export { gsap, ScrollTrigger, SplitText, Flip, useGSAP };
