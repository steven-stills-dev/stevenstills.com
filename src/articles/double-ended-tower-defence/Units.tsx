import type { ReactNode } from "react";
import Box from "../../components/Box";
import { DEFENDERS, type DefenderId, RUNNERS, type RunnerId, shown } from "../../components/scrum/game.js";
import { Piece } from "../../components/scrum/Pitch";

const DOES: [DefenderId, string][] = [
  ["tackler", "Grabs a runner next to it and drains its stamina."],
  ["cheerleader", "Wins 50 cheers every ten seconds and blocks nobody. Three at most."],
  ["punter", "Boots a runner next to it two squares back."],
  ["kicker", "Kicks a ball up to two squares, taking stamina from everyone near where it lands."],
];
const PODS: [RunnerId, string][] = [
  ["runner", "Runners"],
  ["winger", "Wingers"],
  ["forward", "Forwards"],
  ["breaker", "Breakers"],
];
const Named = ({ art, name }: { art: ReactNode; name: string }) => <th scope="row"><span className="sc-made">{art}<b>{name}</b></span></th>;

export const Defence = () => (
  <Box title="Giving each defender one job">
    <table className="sc-pairs sc-units">
      <thead><tr><th scope="col">Defender</th><th scope="col">Price, cheers</th><th scope="col">What it does</th></tr></thead>
      <tbody>{DOES.map(([kind, does]) => <tr key={kind}><Named art={<Piece kind={kind} size={44} />} name={DEFENDERS[kind].name} /><td>{shown(DEFENDERS[kind].cost)}</td><td>{does}</td></tr>)}</tbody>
    </table>
  </Box>
);

export const Attack = () => (
  <Box title="Trading speed for stamina">
    <table className="sc-pairs sc-units four">
      <thead><tr><th scope="col">Runners</th><th scope="col">Price, cheers a pod</th><th scope="col">Speed, squares a second</th><th scope="col">Stamina a runner</th></tr></thead>
      <tbody>{PODS.map(([kind, name]) => <tr key={kind}><Named art={<Piece kind={kind} size={44} />} name={name} /><td>{shown(RUNNERS[kind].cost)}</td><td>{RUNNERS[kind].speed}</td><td>{RUNNERS[kind].stamina}</td></tr>)}</tbody>
    </table>
  </Box>
);
