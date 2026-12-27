// The parts of game.js that the article uses. The game's own source is the truth: see scripts/scrum/build.ts.
export const COLS: 16;
export const ROWS: 6;
export const ZONE: 6;
export const HZ: 30;
export type Team = 0 | 1;
export type DefenderId = "tackler" | "cheerleader" | "punter" | "kicker";
export type RunnerId = "runner" | "winger" | "forward" | "breaker";
export const RULES: { cheers: number; income: number; payday: number; bank: number; match: number; points: number; extra: number; most: number; clash: number; warning: number };
/** Cheers as players see them, each worth 50. */
export function shown(cheers: number): number;
export const DEFENDERS: Record<DefenderId, { name: string; cost: number; reach: number; rate: number; hold: number; life: number }>;
export const RUNNERS: Record<RunnerId, { name: string; cost: number; speed: number; stamina: number }>;

export interface Point { x: number; y: number }
export interface Runner extends Point { id: number; cell: number; next: number; lean: 1 | -1; stamina: number; ball: boolean; held: number; air: number }
export interface Pod { id: number; team: Team; kind: RunnerId; runners: Runner[]; star: boolean; wait: number; met: number[] }
export interface Defender { id: number; team: Team; kind: DefenderId; cell: number; cool: number; holds: number; held: number; tackles: number; quiet: number; hopped: number[] }
export interface Match {
  tick: number; wait: number; clock: number; ids: number;
  phase: "ready" | "play" | "try" | "over";
  sides: { cheers: number; row: number; psyche: number }[];
  /** By team, what stands in its runners' way. */
  walls: [Uint8Array, Uint8Array];
  steps: [Int16Array, Int16Array];
  defenders: Defender[];
  pods: Pod[];
}
export type Ev =
  | { type: "sent"; team: Team; kind: RunnerId; pod: number; row: number; star: boolean }
  | { type: "refused"; team: Team; why: string; cell?: number }
  | { type: "built" | "sold"; team: Team; kind: DefenderId; id: number; cell: number; cheers: number }
  | { type: "tackle"; by: number; id: number; pod: number; at: Point; team: Team; ball: boolean }
  | { type: "pass"; from: Point; to: number; team: Team }
  | { type: "turnover"; at: Point; team: Team; pod: number }
  | { type: "clash"; at: Point; pods: [number, number]; rolls: [number[], number[]] }
  | { type: "settled"; at: Point; lost: [number, number] }
  | { type: "try"; team: Team; at: Point; pod: number; points: [number, number]; star: boolean }
  | { type: "due" | "paid" | "cheered" | "hop" | "psyched" | "grab" | "break" | "touch" | "worn" | "smashed" | "punt" | "kick" | "landed" | "knocked" | "conversion" | "joined" | "count" | "hooter" | "kickoff" | "over" };
export type Move = { do: "send"; kind: RunnerId; row: number } | { do: "build"; cell: number; kind: DefenderId } | { do: "sell"; cell: number };

export function newMatch(setup?: { crowd?: [number, number]; coached?: [boolean, boolean]; first?: Team; seed?: number }): Match;
export function step(m: Match): Ev[];
/** How many each side loses when these dice meet, highest first. */
export function losses(rolls: [number[], number[]]): [number, number];
/** The chance of the kick after a try in a row. */
export function chance(row: number): number;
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
export function drawDice(ctx: Ctx, team: Team, face: number, x: number, y: number, size: number, angle?: number): void;
export function drawFan(ctx: Ctx, team: Team, x: number, y: number, c: number, ahead: Point): void;
