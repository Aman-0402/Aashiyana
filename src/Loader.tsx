import { useEffect, useRef, useState } from "react";
import { PLACE } from "./site";

const KEY = "aashiyana-intro";
const SECONDS = 4.6;

/** Phones get the flat drawing, so they never download Three.js. */
const onPhone = () => !matchMedia("(min-width: 760px)").matches;

/** Show the intro once per visit, and not with reduced motion. Wide screens also need WebGL2. `?intro` forces it. */
function wantsIntro() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (!onPhone() && typeof WebGL2RenderingContext === "undefined") return false;
    if (new URLSearchParams(location.search).has("intro")) return true;
    return !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

/** A house drawn line by line, then coloured in. */
function Flat() {
  return (
    <svg className="intro-house" viewBox="0 0 240 200">
      <path className="fill f1" d="M40 90 H200 V182 H40 Z" fill="#f6ecd8" />
      <path className="fill f2" d="M26 94 L120 26 L214 94 Z" fill="#c0673f" />
      <path className="fill f3" d="M106 128 H136 V182 H106 Z" fill="#6b4226" />
      <path className="fill f4" d="M58 112 H90 V140 H58 Z M152 112 H184 V140 H152 Z" fill="#ffc46b" />
      <g fill="none" stroke="#f6ecd8" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path className="draw d1" pathLength="1" d="M14 182 H226" />
        <path className="draw d2" pathLength="1" d="M40 182 V90 M200 182 V90" />
        <path className="draw d3" pathLength="1" d="M26 94 L120 26 L214 94" />
        <path className="draw d4" pathLength="1" d="M106 182 V128 H136 V182 M58 112 H90 V140 H58 Z M152 112 H184 V140 H152 Z M74 112 V140 M168 112 V140" />
      </g>
    </svg>
  );
}

/** A full-screen intro: a house builds itself, the name appears, and the page shows. */
export default function Loader() {
  const [open, setOpen] = useState(wantsIntro);
  const [flat] = useState(onPhone);
  const [ready, setReady] = useState(false);
  const host = useRef<HTMLDivElement>(null);

  const close = () => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* private mode: the intro will just show again */
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.classList.add("intro");
    let gone = false;
    let stop = () => {};
    let timer = 0;
    // The clock and the words start when there is something to see.
    const run = () => {
      setReady(true);
      timer = window.setTimeout(close, SECONDS * 1000);
    };
    if (flat) run();
    else
      import("./loader3d")
        .then(({ startLoader }) => {
          if (gone || !host.current) return;
          stop = startLoader(host.current);
          run();
        })
        .catch(close);
    return () => {
      gone = true;
      clearTimeout(timer);
      stop();
      html.classList.remove("intro");
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className={`intro-screen fixed inset-0 z-[100] text-white ${ready ? "go" : ""}`} role="status" aria-label={`Loading ${PLACE.name}`}>
      <div ref={host} className={`absolute inset-0 grid place-items-center overflow-hidden ${flat ? "intro-flat" : ""}`} aria-hidden>
        {flat && <Flat />}
      </div>
      {ready && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(2rem,env(safe-area-inset-bottom))] px-4 text-center" aria-hidden>
          <p className="intro-name font-display text-6xl font-bold text-white sm:text-8xl">{PLACE.name}</p>
          <p className="intro-tag text-xl sm:text-2xl">Find a home you can walk into</p>
        </div>
      )}
      <button type="button" onClick={close} className="btn absolute right-4 top-4 border-white text-white">Skip</button>
    </div>
  );
}
