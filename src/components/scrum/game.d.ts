// The parts of game.js that the article uses. The game's own source is the truth: see scripts/scrum/build.ts.
export const COLS: 22;
export const ROWS: 12;
export const ZONE: 8;
export const HZ: 30;
export type Team = 0 | 1;
export type DefenderId = "bag" | "tackler" | "punter" | "kicker";
export type RunnerId = "winger" | "forward" | "flyhalf" | "number8";
export const RULES: { cheers: number; sendGap: number; half: number; payday: number; income: number; perPod: number; stand: number; most: number; push: number };
export const DEFENDERS: Record<DefenderId, { name: string; cost: number; reach: number }>;
export const RUNNERS: Record<RunnerId, { name: string; cost: number; speed: number; stamina: number }>;

export interface Point { x: number; y: number }
export interface Runner extends Point { id: number; cell: number; next: number; stamina: number; held: number }
export interface Pod { id: number; team: Team; kind: RunnerId; runners: Runner[]; ball: number }
export interface Defender { id: number; team: Team; kind: DefenderId; cell: number; cool: number; holds: number; held: number; tackles: number }
export interface Match {
  tick: number; wait: number; clock: number; ids: number;
  phase: "ready" | "play" | "try" | "rest" | "over";
  sides: { cheers: number; row: number; pods: number }[];
  /** By team, what stands in its runners' way. */
  walls: [Uint8Array, Uint8Array];
  steps: [Int16Array, Int16Array];
  defenders: Defender[];
  pods: Pod[];
}
export type Ev =
  | { type: "sent"; team: Team; kind: RunnerId; pod: number; row: number; free: boolean }
  | { type: "refused"; team: Team; why: string; cell?: number }
  | { type: "built" | "sold"; team: Team; kind: DefenderId; id: number; cell: number; cheers: number }
  | { type: "tackle"; by: number; id: number; pod: number; at: Point; team: Team; ball: boolean }
  | { type: "pass"; pod: number; from: Point; to: number; team: Team }
  | { type: "turnover"; at: Point; team: Team; pod: number; counter: boolean }
  | { type: "push"; at: Point; pods: [number, number] }
  | { type: "pushed"; at: Point; weaker: number[] }
  | { type: "try"; team: Team; at: Point; pod: number; points: [number, number]; free: boolean }
  | { type: "paid" | "grab" | "break" | "sidestep" | "punt" | "kick" | "landed" | "hooter" | "rest" | "kickoff" | "golden" | "over" };
export type Move = { do: "aim"; row: number } | { do: "send"; kind: RunnerId } | { do: "build"; cell: number; kind: DefenderId } | { do: "sell"; cell: number };

export function newMatch(crowd?: [number, number], first?: Team): Match;
export function step(m: Match): Ev[];
export function make(m: Match, t: Team, move: Move): Ev[];
export function cell(x: number, y: number): number;
export function col(c: number): number;
export function row(c: number): number;
export function apart(a: Point, b: Point): number;
export function centre(c: number): Point;
export function start(t: Team): number;
export function flow(walls: Uint8Array, t: Team): Int16Array;
export function route(steps: Int16Array, t: Team, from: number, side?: 1 | -1): number[];
/** By row, how many of the other team's defenders can reach a runner who starts there. */
export function rows(m: Match, t: Team): number[];

export interface Layout { c: number; wide: boolean; x: number; y: number; at(x: number, y: number): Point; box(x: number, y: number, w: number, h: number): { x: number; y: number; w: number; h: number } }
type Ctx = CanvasRenderingContext2D;
export class Scene {
  constructor(canvas: HTMLCanvasElement, look: { shake: boolean; flash: boolean; calm: boolean }, dry?: boolean);
  /** The squares a team's line goes through. */
  way: (m: Match, t: Team) => number[];
  under: ((ctx: Ctx, L: Layout) => void) | null;
  lanes: [number, number];
  layout: Layout;
  resize(w: number, h: number, stage: { x: number; y: number; w: number; h: number }): void;
  sync(m: Match): void;
  tell(e: Ev, m: Match): void;
  stamp(text: string): void;
  step(ms: number): number;
  draw(m: Match, part?: number): void;
}
export const theme: { line: string; dark: string; light: string; glass: string; chalk: string; page: string; text: string; home: [string, string, string]; away: [string, string, string]; accent: [string, string, string] };
type Three = { ahead: Point; level?: number };
export function drawBall(ctx: Ctx, x: number, y: number, c: number, angle?: number, size?: number): void;
export function drawCarried(ctx: Ctx, kind: RunnerId, x: number, y: number, c: number, ahead: Point, arm?: number): void;
export function drawDefender(ctx: Ctx, kind: DefenderId, team: Team, x: number, y: number, c: number, pose: { out?: number }): void;
export function drawRunner(ctx: Ctx, kind: RunnerId, team: Team, x: number, y: number, c: number, pose: Three): void;
export function drawFan(ctx: Ctx, team: Team, x: number, y: number, c: number, ahead: Point): void;
