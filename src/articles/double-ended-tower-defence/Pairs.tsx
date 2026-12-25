import type { ReactNode } from "react";
import Box from "../../components/Box";
import { Piece } from "../../components/scrum/Pitch";

const three = <span className="sc-pod">{[0, 1, 2].map((i) => <Piece key={i} kind="winger" size={34} ball={i === 1} />)}</span>;
const SAME: [rugby: string, tower: string, scrum: ReactNode, name: string][] = [
  ["A player who tackles", "A tower that shoots", <Piece kind="tackler" size={44} />, "Tackler"],
  ["A pack running at you", "A wave of enemies", three, "Pod of three"],
  ["A player who tires", "An enemy's health", <Piece kind="forward" size={44} level={0.45} />, "Stamina"],
  ["A try line", "A base to protect", <svg width="44" height="44" aria-hidden="true"><rect width="44" height="44" fill="#BDD7E0" /><path d="M0 44L16 0M12 44L28 0M-12 44L4 0" stroke="#fff" strokeWidth="1.5" /><rect x="28" width="4" height="44" fill="#fff" /></svg>, "Try line"],
  ["A cheering crowd", "Money for towers", <Piece kind="fan" size={44} />, "Cheers"],
];
const LEFT: typeof SAME = [
  ["A ball you can't pass forwards", "", <Piece kind="ball" size={44} />, "Passing back"],
  ["", "A maze", <Piece kind="bag" size={44} />, "Tackle bags"],
];

/** What does the same job in both games, and what is left over. */
export function Pairs() {
  const rows = (list: typeof SAME) => list.map(([rugby, tower, art, name]) => <tr key={name}><td>{rugby || <span className="sr-only">Nothing like it</span>}</td><td>{tower || <span className="sr-only">Nothing like it</span>}</td><td><span className="sc-made">{art}<b>{name}</b></span></td></tr>);
  return (
    <Box title="What rugby and tower defence have in common, and what's left over">
      <table className="sc-pairs">
        <thead><tr><th scope="col">Rugby</th><th scope="col">Tower defence</th><th scope="col">SCRUM</th></tr></thead>
        <tbody>{rows(SAME)}</tbody>
        <tbody><tr><th scope="rowgroup" colSpan={3}>Left over</th></tr>{rows(LEFT)}</tbody>
      </table>
    </Box>
  );
}
