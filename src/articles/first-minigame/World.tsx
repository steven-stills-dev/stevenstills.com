import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import Box from "../../components/Box";
import { enter, noRepeat, PressOnly } from "../../components/fishman/Hold";
import { useLoop } from "../../components/fishman/useLoop";
import { still } from "../../components/squad/Parts";
import { Clock, inOut, out } from "../../lib/fishman/play/clock";
import { ROUNDS } from "./Pictures";
import Pour from "./Stage";

const TOLL = 10, PAY = 2, TALL = 300;
const INK = "#1D2421", PAGE = "#E1E5E2", GREY = "#C3CCC7", WATER = "#A9BCC2", ORANGE = "#FE7039";

/** A street with a bar, a river and a bridge that costs money: the bigger game, in as few shapes as will do. */
class Street {
  clock = new Clock();
  /** Where the walker is, from the bar (0) to the far bank (1), and how far down the bridge is. */
  walk = 0;
  bridge = 0;
  coins: { t: number }[] = [];
  private drift = 0;
  private w = 0;
  constructor(private c: CanvasRenderingContext2D, private calm: boolean) {}

  resize(w: number): void { const dpr = Math.min(2, devicePixelRatio || 1); this.w = w; Object.assign(this.c.canvas, { width: w * dpr, height: TALL * dpr }); this.c.setTransform(dpr, 0, 0, dpr, 0, 0); }

  step(ms: number, pace: number): void { if (!this.clock.paused && !this.calm) this.drift += ms * pace; this.clock.step(ms); }

  /** `coins` is what the player owns. The purse counts one up as it lands. */
  draw(owned: number): void {
    const { c, w } = this, ground = TALL - 62, k = w < 300 ? 0.78 : 1, bar = Math.max(k < 1 ? 48 : 78, w * 0.2), stand = bar + 78 * k, left = k < 1 ? stand + 20 : w * 0.56, right = left + Math.min(200, Math.max(92, w * 0.22)), wide = right - left;
    const shape = (fill: string, draw: () => void) => { c.beginPath(); draw(); c.fillStyle = fill; c.fill(); c.stroke(); };
    c.lineWidth = 1.75; c.strokeStyle = INK; c.lineJoin = "round";
    c.fillStyle = PAGE; c.fillRect(0, 0, w, TALL);
    // one cloud, so that a stopped world looks stopped
    const x = ((this.drift * 0.022 + w * 0.5) % (w + 160)) - 80;
    shape("#F3F5F3", () => { c.arc(x - 24, 62, 17, 2.4, 5.2); c.arc(x + 4, 52, 23, 3.6, 5.9); c.arc(x + 30, 63, 16, 4.6, 0.716); c.closePath(); });
    shape(WATER, () => c.rect(left, ground + 14, wide, 80));
    shape(GREY, () => c.rect(-4, ground, left + 4, 90));
    shape(GREY, () => c.rect(right, ground, w, 90));
    // the bridge hangs from the far bank and comes down when it is paid for
    c.save(); c.translate(right, ground); c.rotate((Math.PI / 2) * (1 - this.bridge)); shape("#F3F5F3", () => c.rect(-wide, 0, wide, 9)); c.restore();
    // the bar: two posts, an awning, a counter and a tap, a size smaller on the narrowest phones
    c.save(); c.translate(bar, ground); c.scale(k, k); c.lineWidth = 1.75 / k;
    shape(PAGE, () => { c.rect(-46, -96, 5, 96); c.rect(41, -96, 5, 96); });
    shape("#F3F5F3", () => c.rect(-52, -104, 104, 20));
    c.fillStyle = INK; for (let i = 0; i < 4; i++) c.fillRect(-39 + i * 26, -104, 13, 20);
    shape(GREY, () => c.rect(-50, -38, 100, 38));
    shape(PAGE, () => c.rect(-5, -72, 10, 14));
    shape(ORANGE, () => c.rect(-8, -50, 16, 12));
    c.restore();
    // the walker is a square
    const px = stand + (Math.min(w - 20, right + 28) - stand) * this.walk, hop = Math.abs(Math.sin(this.walk * 28)) * (this.walk > 0 && this.walk < 1 ? 7 : 0);
    shape("#F3F5F3", () => c.rect(px - 16, ground - 32 - hop, 32, 32));
    c.fillStyle = INK; for (const e of [2, 10]) { c.beginPath(); c.arc(px + e, ground - 20 - hop, 2.4, 0, 7); c.fill(); }
    // coins on their way from the bar to the purse
    const coin = (cx: number, cy: number) => shape(ORANGE, () => c.arc(cx, cy, 9, 0, 7));
    for (const { t } of this.coins) if (t > 0 && t < 1) coin(bar + (26 - bar) * out(t), ground - 60 + (28 - ground + 60) * t - Math.sin(t * Math.PI) * 40);
    // the minigame covers these while it is open
    if (this.clock.paused) return;
    // the purse has a plate of its own, so no cloud drifts through its number
    const purse = owned - this.coins.filter(({ t }) => t < 1).length, has = `${purse} coin${purse === 1 ? "" : "s"}`;
    c.textAlign = "left"; c.font = "600 16px Geist, system-ui, sans-serif";
    shape("#fff", () => c.rect(10, 12, c.measureText(has).width + 42, 32));
    coin(26, 28);
    c.fillStyle = INK; c.fillText(has, 42, 34);
    c.textAlign = "center"; c.font = "600 13px Geist, system-ui, sans-serif";
    c.fillText(this.bridge ? "Paid" : `Toll: ${TOLL} coins`, (left + right) / 2, ground + 50);
  }
}

/** Picture 5: the finished minigame, opened from a tiny bigger game that stops for it and is paid by it. */
export default function World() {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), street = useRef<Street>(null as unknown as Street), go = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false), [coins, setCoins] = useState(0), [across, setAcross] = useState(false), [last, setLast] = useState<number | null>(null);
  const owned = useRef(0), hits = useRef(0), rich = coins >= TOLL;
  useLoop(box, () => {
    const s = (street.current = new Street(canvas.current!.getContext("2d")!, still()));
    return { fit: (w) => { s.resize(w); s.draw(owned.current); }, frame: (ms, pace) => { s.step(ms, pace); s.draw(owned.current); } };
  });

  const close = async () => {
    const s = street.current, won = hits.current * PAY;
    flushSync(() => setOpen(false));
    setLast(hits.current);
    s.clock.paused = false;
    go.current?.focus({ preventScroll: true });
    owned.current += won;
    if (!still()) for (let i = 0; i < won; i++) { const coin = { t: 0 }; s.coins.push(coin); void s.clock.wait(i * 90).then(() => s.clock.tween(520, (t) => { coin.t = t; }, inOut)); }
    setCoins((n) => n + won);
  };
  const press = async () => {
    const s = street.current;
    if (across) { s.walk = s.bridge = 0; owned.current = 0; setCoins(0); setAcross(false); setLast(null); return; }
    if (!rich) { hits.current = 0; s.clock.paused = true; setOpen(true); return; }
    setAcross(true);
    s.coins = [];   // any still in the air have been counted
    owned.current = coins - TOLL;
    setCoins(coins - TOLL);
    const ms = still() ? 0 : 1;
    await s.clock.tween(500 * ms, (t) => { s.bridge = t; }, out);
    await s.clock.tween(1500 * ms, (t) => { s.walk = t; }, inOut);
  };
  const say = open ? `Five drinks. Each one on the line pays ${PAY} coins.` : across ? "Over the bridge." : rich ? `${coins} coins, and the bridge costs ${TOLL}.` : last === null ? `The bridge costs ${TOLL} coins, and the bar pays ${PAY} for each drink on the line.` : `${last} of 5 on the line, so the bar paid ${last * PAY} coins. The bridge costs ${TOLL}.`;
  return (
    <Box title="The pouring game inside a bigger game" alt={`A street with a bar, someone standing outside it, and a river. The bridge is up until its toll of ${TOLL} coins is paid. The street stops while the bar has its five drinks open.`}>
      <div className="fp-world row">
        <div ref={box} className="fm-lake" style={{ height: TALL }}><canvas ref={canvas} aria-hidden="true" /></div>
        <div className={open ? "sq-acts mid fp-under" : "sq-acts mid"}><button ref={go} type="button" className="chip fm-go" onKeyDown={noRepeat} onClick={press}>{across ? "Start again" : rich ? "Pay the toll" : "Pour five drinks"}</button><PressOnly /></div>
        {open && <div className="fp-in" ref={enter}>
          <Pour look="full" once widths={ROUNDS} tall={TALL - 30} onDone={(g, i) => { hits.current += Number(g.hit); if (i === ROUNDS.length - 1) setTimeout(close, 1100); }} />
        </div>}
      </div>
      <p className="sq-say short" aria-live="polite">{say}</p>
    </Box>
  );
}
