import Box from "../../components/Box";
import "./energy-debt.css";

const WIDTHS = [64, 48, 78, 56, 70, 42, 60, 74, 52, 66, 46, 58, 72, 50, 80, 62, 44];   // how long each name looks on its plate
/** One buzzer is £100m of the £4.43bn. The last column of eleven is the suppliers' low estimate for accounts with no name, and six more reach their high one. */
const kind = (row: number, col: number) => (col === 3 ? "blank" : col === 2 && row > 4 ? "maybe" : "");

/** The door-entry panel of a block of flats, with a blank nameplate wherever the supplier has no name. */
export function Buzzers() {
  return (
    <Box title="Household Energy Debt" sub="£100m a buzzer">
      <p className="sr-only">A door-entry panel with 44 buzzers, each standing for £100m of the £4.43bn households owed at the end of June 2025. Eleven of them have a blank nameplate and six more have a dashed one, because suppliers think between £1.1bn and £1.7bn is owed on accounts where they have no name.</p>
      <div className="ed-panel" aria-hidden="true">
        <i className="ed-grille" />
        <div className="ed-h"><b>£4.4bn</b>Owed by households</div>
        {Array.from({ length: 44 }, (_, k) => {
          const c = kind(Math.floor(k / 4), k % 4);
          return <span key={k} className={`ed-b ${c}`}><i>{!c && <s style={{ width: `${WIDTHS[(k * 7) % WIDTHS.length]}%` }} />}</i><u /></span>;
        })}
        <div className="ed-h ed-anon"><b>£1.1bn to £1.7bn</b>Owed on accounts with no name</div>
      </div>
    </Box>
  );
}
