import { useState, type CSSProperties } from "react";
import { LOOKS, drawing, look } from "../../lib/fishman/abyss/creatures";
import { CREATURES } from "../../lib/fishman/abyss/pool";
import { svg } from "../../lib/fishman/abyss/solid";
import { WATERS } from "../../lib/fishman/abyss/waters";

export const creature = (id: string) => CREATURES.find((c) => c.id === id)!;
/** The colours of what lives in one level, for a drawing on the page. */
export const paints = (water: number) => { const { fish, fin, line } = WATERS[water]; return { "--fish": fish, "--fin": fin, "--line": line } as CSSProperties; };
/** One of the game's creatures as it looks at rest, in the colours of its own level. A big picture of one needs more points to look round, and turns it a little so the teeth on its far side don't end up edge-on. */
export default function Creature({ id, fine }: { id: string; fine?: true }) {
  const { wide: [a, b], tall } = LOOKS[id], [paths] = useState(() => (fine ? svg(look(id, 0.8, 0.6, 0, 0, 40), `sg-${id}`) : drawing(id)));
  return <svg className="sg-creature" viewBox={`${a - 4} ${-tall / 2 - 4} ${b - a + 8} ${tall + 8}`} style={paints(creature(id).water)} aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths }} />;
}
