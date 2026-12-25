import { useEffect, type RefObject } from "react";

const REST = 5000;
/**
 * Run a picture for as long as it is on the screen, and tell it the width of its box at the start and whenever that changes.
 * `pace` is 1 while the reader is at the picture and eases to 0 within five seconds of being left alone, so nothing drifts beside the text for ever.
 */
export function useLoop(box: RefObject<HTMLElement>, begin: () => { fit: (w: number) => void; frame: (ms: number, pace: number) => void; stop?: () => void }) {
  useEffect(() => {
    const el = box.current!, { fit, frame, stop } = begin();
    const sized = () => { if (el.clientWidth) fit(el.clientWidth); };
    sized();
    const size = new ResizeObserver(sized);
    size.observe(el);
    let raf = 0, last = 0, here = true, idle = 0;
    const figure = el.closest(".box") ?? el, acts = ["pointermove", "pointerdown", "keydown", "focusin"], wake = () => { idle = 0; };
    acts.forEach((a) => figure.addEventListener(a, wake));
    const tick = (at: number) => { raf = requestAnimationFrame(tick); const ms = last ? Math.min(60, at - last) : 16; last = at; idle += ms; frame(ms, Math.max(0, Math.min(1, (REST - idle) / 1000))); };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); last = idle = 0; if (e.isIntersecting) raf = requestAnimationFrame(tick); }, { rootMargin: "80px" });
    io.observe(el);
    // the words in a picture are drawn again once their typeface is here
    document.fonts?.ready.then(() => { if (here) sized(); });
    return () => { here = false; acts.forEach((a) => figure.removeEventListener(a, wake)); io.disconnect(); size.disconnect(); cancelAnimationFrame(raf); stop?.(); };
  }, []);
}
