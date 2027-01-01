//src\app\student\components\MobileExamMode.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/utils/i18n";

// Phones only. Computers and large tablets never match these queries.
const PORTRAIT = "(pointer: coarse) and (orientation: portrait) and (max-width: 600px)";
const LANDSCAPE = "(pointer: coarse) and (orientation: landscape) and (max-height: 600px)";

const R = "main[data-exam]";
const HEAD = `${R} > header`;
const NAV = `${R} > nav`;
const BODY = `${R} > nav + div`;
const LEFT = `${BODY} > div:first-child`;
const CONTENT = `${LEFT} > div:nth-child(2)`;
const FOOT = `${LEFT} > footer`;
const SIDE = `${BODY} > div:last-child`;

const CSS = `
.exam-palette-btn { display: none; }

@media ${PORTRAIT}, ${LANDSCAPE} {
  ${R} { position: relative; width: 100vw !important; height: 100vh !important; height: 100dvh !important; }

  ${HEAD} { height: 40px; padding: 0 8px; gap: 8px; }
  ${HEAD} > div:first-child > div:first-child,
  ${HEAD} > div:first-child > span,
  ${HEAD} > div:first-child > div:last-child > div { display: none; }

  ${NAV} { overflow-x: auto; padding-right: 150px; }
  ${NAV} > button { white-space: nowrap; flex-shrink: 0; }

  ${BODY} { position: relative; min-height: 0; }
  ${LEFT} { width: 100%; min-width: 0; }
  ${LEFT} > div:first-child { padding: 3px 10px; }
  ${CONTENT} { min-height: 0; padding: 8px 10px; gap: 8px; -webkit-overflow-scrolling: touch; }
  ${CONTENT} label { padding: 10px; font-size: 13px; }

  /* passage on the left, question and options on the right */
  ${CONTENT}:has(> :nth-child(3)) { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: auto 1fr; align-items: start; }
  ${CONTENT}:has(> :nth-child(3)) > :first-child { grid-row: 1 / span 2; max-height: 100%; overflow-y: auto; }

  ${FOOT} { height: 44px; padding: 0 8px; gap: 8px; overflow-x: auto; }
  ${FOOT} > div { flex-shrink: 0; gap: 6px; }
  ${FOOT} button { height: 34px; padding: 0 10px; font-size: 10px; white-space: nowrap; }

  .exam-palette-btn { display: block; position: absolute; top: 43px; right: 6px; z-index: 60; height: 28px; max-width: 140px; padding: 0 10px;
    overflow: hidden; white-space: nowrap; text-overflow: ellipsis; background: #337ab7; color: #fff; font-weight: 800; border-radius: 4px; }

  /* question palette becomes a slide-in panel */
  ${SIDE} { display: none; position: absolute; top: 0; right: 0; bottom: 0; width: 260px; z-index: 50; overflow-y: scroll; touch-action: none; overscroll-behavior: contain; padding-bottom: 24px; box-shadow: -8px 0 24px rgba(0,0,0,.35); }
  ${R}[data-palette] > nav + div > div:last-child { display: block; }
  ${SIDE} > div:first-child, ${SIDE} > div:last-child { display: none; }
  ${SIDE} > div:nth-child(4) { flex: none; overflow: visible; padding: 12px; }
}

/* phone held upright: turn the exam sideways */
@media ${PORTRAIT} {
  ${R} { position: fixed !important; top: 0; left: 100vw; z-index: 40; transform-origin: top left; transform: rotate(90deg);
    width: 100vh !important; width: 100dvh !important; height: 100vw !important; height: 100dvw !important; }
}
`;

export default function MobileExamMode() {
  const { tr } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const main = ref.current?.closest("main");
    if (!main) return;
    main.setAttribute("data-exam", "");
    main.toggleAttribute("data-palette", open);
    // close the panel after a question number is tapped
    const close = (e: Event) => {
      if ((e.target as HTMLElement).closest("nav + div > div:last-child button")) setOpen(false);
    };
    // Finger scrolling for the panel. Done by hand because native swiping can fail on a rotated screen.
    let panel: HTMLElement | null = null;
    let last = { x: 0, y: 0 };
    const start = (e: TouchEvent) => {
      panel = (e.target as HTMLElement).closest<HTMLElement>("nav + div > div:last-child");
      last = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const move = (e: TouchEvent) => {
      if (!panel) return;
      const { clientX: x, clientY: y } = e.touches[0];
      // turned screen: the panel's "down" direction runs across the phone
      panel.scrollTop += window.matchMedia(PORTRAIT).matches ? x - last.x : last.y - y;
      last = { x, y };
    };

    main.addEventListener("click", close);
    main.addEventListener("touchstart", start, { passive: true });
    main.addEventListener("touchmove", move, { passive: true });
    return () => {
      main.removeEventListener("click", close);
      main.removeEventListener("touchstart", start);
      main.removeEventListener("touchmove", move);
    };
  }, [open]);

  return (
    <>
      <style>{CSS}</style>
      <button ref={ref} type="button" className="exam-palette-btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {open ? "✕" : `☰ ${tr("Question Palette")}`}
      </button>
    </>
  );
}