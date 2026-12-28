import { useEffect, useRef } from "react";
import Box from "../../components/Box";
import { Actor, MOVES, type Move } from "./moves";
import { floor, put } from "./Stage";
import { TIGERS } from "./drawn";

/** The moments of each move on the sheet, in milliseconds on the tiger's own clock: the strongest poses and what joins them. */
const TIMES: Record<Move, number[][]> = {
  Idle: [[0, 1465, 2100, 4000], [0, 1665, 2400, 4000], [0, 1865, 2600, 4150]],
  Run: [[20, 110, 200, 290], [20, 115, 210, 305], [20, 140, 260, 380]],
  Jump: [[150, 285, 400, 560, 720, 838, 920, 1130], [150, 310, 365, 480, 620, 760, 890, 1140], [190, 370, 430, 540, 650, 800, 925, 1400]],
  Taunt: [[130, 250, 370, 490, 610, 700, 900, 1100], [170, 300, 430, 560, 940, 1010, 1380, 1500], [210, 310, 385, 540, 650, 760, 1030, 1170]],
  "Melee attack": [[110, 262, 310, 345, 450, 620, 840, 970], [70, 190, 330, 375, 405, 480, 560, 720], [90, 250, 420, 480, 497, 515, 600, 920]],
  "Magic attack": [[130, 300, 480, 660, 745, 860, 1000, 1220], [140, 360, 600, 740, 815, 900, 1060, 1230], [160, 340, 600, 850, 905, 935, 1000, 1610]],
};
/** Each frame's size in pixels, twice what it takes up on a wide screen. */
const W = 260, H = 220;
/** How large each tiger is in the frames of a move and how far in from the left it stands, so that nothing it swings or throws is cut off. */
const VIEW: Record<Move, [scale: number, left: number][]> = {
  Idle: [[1.25, 145], [1.25, 131], [1.25, 115]],
  Run: [[1.25, 142], [1.25, 142], [1.18, 85]],
  Jump: [[1.1, 131], [1.03, 116], [1.0, 118]],
  Taunt: [[1.25, 145], [1.25, 133], [1.08, 80]],
  "Melee attack": [[1.0, 108], [1.17, 91], [0.94, 62]],
  "Magic attack": [[0.94, 100], [1.0, 77], [0.86, 57]],
};

/** Frames from all six moves of all three tigers, drawn once as the reader comes near, a move at a time so the page never stops. */
export default function Contact() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let next = 0, at = 0;
    const strips = box.current!.querySelectorAll(".tg-strip");
    const strip = () => {
      const kind = Math.floor(at / MOVES.length), move = MOVES[at % MOVES.length], a = new Actor(TIGERS[kind], kind), [s, left] = VIEW[move][kind], y = H - 16;
      strips[at].querySelectorAll("canvas").forEach((c, i) => {
        const g = c.getContext("2d")!;
        g.clearRect(0, 0, W, H); a.seek(move, TIMES[move][kind][i]); g.lineWidth = 2; floor(g, W, y); put(g, a.shapes(), left, y, s);
      });
      if (++at < strips.length) next = requestAnimationFrame(strip);
    };
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); next = requestAnimationFrame(strip); } }, { rootMargin: "800px" });
    near.observe(box.current!);
    return () => { near.disconnect(); cancelAnimationFrame(next); };
  }, []);
  return (
    <Box title="Contact sheet of the three tigers' moves" alt="Small frames in rows, with a block for each tiger and a strip for each of its six moves. In the jumps they crouch, stretch out as they leave the ground, hang in the air and land in another crouch. The baby tiger throws itself forward head first, the medium tiger rears up and swipes with a paw, and the Centiger swings its spear over its head and down. In the magic attack each one gathers a striped ball and throws it.">
      <div ref={box} className="tg-sheet">
        {TIGERS.map((t) => (
          <section key={t.name} aria-label={t.name}>
            <p className="tg-who">{t.name}</p>
            <div className="tg-strips">
              {MOVES.map((m) => <div key={m} className={TIMES[m][0].length > 4 ? "tg-strip long" : "tg-strip"}><p>{m}</p><div>{TIMES[m][0].map((_, i) => <canvas key={i} width={W} height={H} aria-hidden="true" />)}</div></div>)}
            </div>
          </section>
        ))}
      </div>
    </Box>
  );
}
