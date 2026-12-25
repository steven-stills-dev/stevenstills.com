import { useState } from "react";
import { Article, Prose, Section, Wide, Fn, Footnotes } from "../../components/Article";
import Box from "../../components/Box";
import DataTable from "../../components/charts/DataTable";
import Quant, { type QSeries } from "../../components/charts/Quant";
import UKMap from "../../components/maps/UKMap";
import { fmt } from "../../lib/format";
import { mean, sum } from "../../lib/stats";
import { GSP_GEO } from "./gsp-geo";
import data from "./data.json";
import "./gta6.css";

const HH = Array.from({ length: 48 }, (_, k) => `${String(Math.floor(k / 2)).padStart(2, "0")}:${k % 2 ? "30" : "00"}`);
const f = data.facts;
const MAPS = { "Players per 1,000 residents": "per1000", "Extra evening demand": "mw" } as const;
const ext = { target: "_blank", rel: "noopener" };
type MapKey = keyof typeof MAPS;

const DAY = { min: -0.5, max: 47.5, step: 6, minor: 3, title: "Start of the half hour, UK time", fmt: (t: number) => HH[t] };
const slot = (t: number) => `${HH[t]} to ${HH[(t + 1) % 48]}`;
const pts = (v: number[]) => v.map((y, t): [number, number] => [t, y]);
const top = (v: number[]) => v.indexOf(Math.max(...v)), low = (v: number[]) => v.indexOf(Math.min(...v));
const pair = (ordinary: number[], launch: number[]): QSeries[] => [{ name: "Launch day", tone: "mark", pts: pts(launch) }, { name: "Ordinary Thursday", tone: "ink", mark: "ring", pts: pts(ordinary) }];

const { home, home_after: play, before, after, added } = data;
const kwh = (v: number, d = 1) => `${fmt(v, d)} kWh`, gw = (v: number, d = 1) => `${fmt(v, d)} GW`, pounds = (v: number) => `£${fmt((v * f.unit_p) / 100, 2)}`;
const used = sum(home), usedOnLaunch = sum(play), LOOPS = home.flatMap((v, t) => (play[t] > v && !(play[t - 1] > home[t - 1]) ? [t] : []));   // the half hour each loop of play starts in
const running = (v: number[]) => v.map((_, t) => sum(v.slice(0, t + 1))), past = running(play).findIndex((v) => v >= used);

/** One home's half-hourly use with and without a day of play, what the play adds, and how the day's total builds. */
function HomeChart() {
  return (
    <Box title="Household Electricity Use on Launch Day">
      <Quant h={660} x={DAY} tip={slot} foot={`Both days are simulated. The ordinary one spreads Ofgem's typical ${fmt(f.tdcv_kwh)} kWh a year over an illustrative shape, and launch day adds ${f.watts} W of console and TV for three loops of three hours. Cost is the electricity alone, at ${f.unit_p}p a kWh.`}
        alt={`One simulated home, half hour by half hour. An ordinary Thursday peaks at ${kwh(home[top(home)], 2)} in the half hour from ${HH[top(home)]}, and launch day at ${kwh(play[top(play)], 2)} in the half hour from ${HH[top(play)]}. From ${HH[LOOPS[0]]}, ${HH[LOOPS[1]]} and ${HH[LOOPS[2]]} it runs ${kwh(f.slot_kwh, 2)} a half hour above the ordinary day for three hours at a time. It has used an ordinary day's ${kwh(used, 2)} by the half hour from ${HH[past]} and ends on ${kwh(usedOnLaunch, 2)}.`}
        panels={[
          { y: { min: 0, max: 0.6, step: 0.1, minor: 2, title: "Use, kWh per half hour", unit: "kWh", digits: 2 }, series: pair(home, play),
            bands: [{ pts: home.map((v, t): [number, number, number] => [t, v, play[t]]) }],
            notes: [{ x: top(play), y: play[top(play)], text: `${HH[top(play)]}: ${kwh(play[top(play)], 2)}`, dx: 24, dy: -8 }, { x: top(home), y: home[top(home)], text: `${HH[top(home)]}: ${kwh(home[top(home)], 2)}`, dx: -24, dy: -14 }],
            table: { at: "tl", head: ["", "Ordinary", "Launch", "Extra use"], rows: [
              ["Total use", kwh(used, 2), kwh(usedOnLaunch, 2), `+${kwh(usedOnLaunch - used)}`], ["Average power", `${fmt((1000 * used) / 24)} W`, `${fmt((1000 * usedOnLaunch) / 24)} W`, `+${fmt(100 * (usedOnLaunch / used - 1))}%`],
              ["Peak power", `${fmt(2000 * Math.max(...home))} W`, `${fmt(2000 * Math.max(...play))} W`, `+${fmt(2000 * (Math.max(...play) - Math.max(...home)))} W`], ["Time of peak", HH[top(home)], HH[top(play)], `+${(top(play) - top(home)) / 2} hour`], ["Cost", pounds(used), pounds(usedOnLaunch), `+${f.cost_p}p`],
            ] } },
          { share: 0.3, y: { min: 0, max: 0.3, step: 0.1, minor: 2, title: "Extra use, kWh", unit: "kWh", digits: 2 }, bars: [{ name: "Extra use", pts: home.map((v, t): [number, number] => [t, play[t] - v]), w: 0.7, tone: "mark" }],
            series: [{ name: "Average use, ordinary day", tone: "ink", dash: true, mark: "none", pts: pts(home.map(() => mean(home))) }],
            draw: (X, Y) => {
              const room = X(LOOPS[1]) - X(LOOPS[0]), one = room < 50;   // on a phone, one label over the first two loops
              return (one ? [(LOOPS[0] + LOOPS[1]) / 2] : LOOPS).map((t) => <text key={t} className="qt-lab" x={X(t + 2.5)} y={Y(f.slot_kwh) - 7} textAnchor="middle">{kwh(f.loop_kwh)}{one ? " per 3 hours" : room > 110 ? " in 3 hours" : ""}</text>);
            } },
          { share: 0.6, y: { min: 0, max: 12, step: 4, minor: 4, title: "Running total, kWh", unit: "kWh", digits: 1 }, rules: [{ y: used, text: `Ordinary day, ${kwh(used, 2)}` }],
            series: [{ name: "Launch day total", tone: "mark", mark: "square", r: 2, pts: pts(running(play)) }, { name: "Ordinary day total", tone: "ink", mark: "box", r: 2, pts: pts(running(home)) }],
            notes: [{ x: past, y: running(play)[past], text: `${HH[past]}: above an ordinary day's total`, dx: -24, dy: -12, wide: true }, { x: 47, y: usedOnLaunch, text: kwh(usedOnLaunch, 2), dx: -14, dy: -13 }] },
        ]} />
    </Box>
  );
}

const MISS = 2.42;   // the day-ahead forecast's average miss as a share of demand, from the text
const E = top(added), N = top(added.slice(0, 34)), plus = (v: number, d = 0) => (v > 0 ? "+" : "") + fmt(v, d);   // the evening's largest extra, and the largest before 17:00
const row = (t: number, name = "") => [HH[t] + name, gw(before[t], 2), `${plus(added[t])} MW`, `${plus(added[t] / before[t] / 10, 1)}%`];

/** National demand with and without the launch, and the difference on a scale of its own beside the average forecast miss. */
function NationalChart() {
  const day = sum(before) / 2, extra = sum(added) / 2000;
  return (
    <Box title="National Demand on Launch Day">
      <Quant h={600} x={DAY} tip={slot} foot={`The ordinary day is Elexon's first count of national demand for Thursday 12 November 2026. Launch day is simulated: that line plus ${f.watts} W for each of the ${fmt(f.gb_players / 1e6, 2)} million players in Great Britain, at the hours the text assumes. The average error is the day-ahead forecast's over 2024 and 2025, all hours together, as a share of demand.`}
        alt={`Both days follow almost the same line, lowest at ${gw(before[low(before)])} at ${HH[low(before)]} and highest at ${gw(before[top(before)])} at ${HH[top(before)]}. The simulated launch adds ${fmt(added[N])} MW at most during the working day and ${fmt(added[E])} MW from ${HH[E]} to ${HH[added.lastIndexOf(added[E]) + 1]}, where the forecast's average error of ${MISS}% would be ${fmt(before[E] * 10 * MISS)} MW at ${HH[E]}.`}
        panels={[
          { y: { min: 20, max: 45, step: 5, minor: 5, title: "National demand, GW", unit: "GW", digits: 2 }, series: pair(before, after),
            notes: [{ x: top(before), y: after[top(before)], text: `${HH[top(before)]}: ${gw(before[top(before)])}`, dx: 0, dy: -18 }, { x: low(before), y: before[low(before)], text: `${HH[low(before)]}: ${gw(before[low(before)])}`, dx: 24, dy: 14 }],
            table: { at: "tl", head: ["", "Ordinary", "Extra demand", "Rise"], rows: [
              ["All day", `${fmt(day, 1)} GWh`, `+${fmt(extra, 1)} GWh`, `+${fmt((100 * extra) / day, 1)}%`], row(low(before), ", low"), row(N), row(top(before), ", peak"), row(E),
            ] } },
          { share: 0.5, y: { min: 0, max: 1200, step: 400, minor: 4, title: "Extra demand, MW", unit: "MW", digits: 0 }, bars: [{ name: "Extra demand", pts: pts(added), w: 0.7, tone: "mark" }],
            series: [{ name: `Average forecast error, ${MISS}% of demand`, tone: "ink", dash: true, mark: "none", pts: pts(before.map((v) => v * 10 * MISS)) }],
            notes: [{ x: E, y: added[E], text: `${HH[E]}: ${fmt(added[E])} MW`, dx: 0, dy: -22 }, { x: N, y: added[N], text: `${HH[N]}: ${fmt(added[N])} MW`, dx: 0, dy: -18 }] },
        ]} />
    </Box>
  );
}

/** A place inside each group that comes first or last on the map. */
const MIDDLE: Record<string, [lat: number, lon: number]> = { _C: [51.51, -0.12], _M: [53.9, -1.2], _A: [52.4, 0.9], _P: [57.3, -4.4] };

/** Launch-day players by GSP group, as a rate or as evening load, with the highest and the lowest named. */
function PlayersMap({ h }: { h?: number }) {
  const [m, setM] = useState<MapKey>("Players per 1,000 residents");
  const key = MAPS[m];
  const vals = data.table.map((r) => r[key]);
  const domain: [number, number] = [Math.floor(Math.min(...vals) / 5) * 5 - 5, Math.ceil(Math.max(...vals) / 5) * 5];
  const ends = [Math.max, Math.min].map((f) => data.table.find((r) => r[key] === f(...vals))!);
  return (
      <Box title={key === "mw" ? "Extra Evening Demand by GSP Group" : "Launch-day Players by GSP Group"} sub={key === "mw" ? "MW" : "per 1,000 residents"} h={h}>
        <div className="gta6-chips" role="group" aria-label="Measure">
          {(Object.keys(MAPS) as MapKey[]).map((o) => (
            <button key={o} aria-pressed={m === o} className={"chip" + (m === o ? " on" : "")} onClick={() => setM(o)}>{o}</button>
          ))}
        </div>
        <UKMap geo={GSP_GEO} values={Object.fromEntries(data.table.map((r) => [r.key, r[key]]))} domain={domain}
          points={ends.map((r) => ({ lat: MIDDLE[r.key][0], lon: MIDDLE[r.key][1], r: 3, tone: "night", label: `${r.name}, ${fmt(r[key])}` }))}
          format={(v) => fmt(v, 0)} />
      </Box>
  );
}

function GroupTable() {
  return (
    <Box title="Launch-day Players and Extra Demand by GSP Group">
      <DataTable sortBy="per1000" caption="Estimated launch-day players and extra evening demand by GSP group"
        columns={[{ key: "name", label: "GSP group" }, { key: "young", label: "People aged 18 to 34", unit: "%", digits: 1 },
          { key: "players", label: "Players", unit: "thousand", digits: 0 }, { key: "per1000", label: "Players per 1,000 residents", digits: 0, tint: true },
          { key: "mw", label: "Extra evening demand", unit: "MW", digits: 0 }]}
        rows={data.table} />
    </Box>
  );
}

export default function Gta6() {
  return (
    <Article slug="gta6">
      <Prose>
        <p>The first Grand Theft Auto I played was a top-down crime sim on the PlayStation 1, that big grey monster of a box. You drove recklessly and beat up strangers in pixel graphics. Did I think that weird little game would change the world within 30 years? No. I was far too biased towards Japanese RPGs. Final Fantasy and Dragon Quest had my attention, so my gaming calls were never the best.</p>
        <p>My energy calls have been better, and I've had a good run predicting short-term profile drift in what has been a pretty tough year for it.</p>
        <p>We spend so much time looking at group correction factors, weather impacts and electric vehicle saturation in portfolios that I thought, what if we have all missed the whale this year? Grand Theft Auto 6.</p>
        <p>It has certainly made waves everywhere else in my life. I know a lot of people who have been waiting, quite impatiently, since GTA5 came out in 2013. Some have booked a week off work to do it old school, the way they did for 5, and maybe even 4, and 3 back in the day. Each of those was revolutionary in its own right. So maybe, just maybe, this one changes the game for the grid too. Let's take a look at the maths.</p>
      </Prose>

      <Wide>
        <div className="gta6-pics">
          <div className="photo"><img src="/img/gta6-cover.webp" width={960} height={1200} loading="lazy" decoding="async" alt="The Grand Theft Auto VI standard edition box art: nine illustrated panels around the game's logo" /></div>
          <div className="photo"><img src="/img/gta6-vice-city.webp" width={1600} height={900} loading="lazy" decoding="async" alt="A screenshot from the game: a jet passing low over a rusting Vice City sign at sunset" /></div>
        </div>
        <p className="gta6-credit">Images: Rockstar Games</p>
      </Wide>

      <Section title="People really are booking the day off" />
      <Prose>
        <p>The game lands on Thursday 19 November,<Fn n={1} /> and an <a href="https://www.uswitch.com/media-centre/2026/11/gt-delay-gta-vi-warning-for-13-5-million-brits-download-could-take-more-than-two-days-in-slowest-broadband-areas/" {...ext}>Opinium</a> poll for Uswitch this month found about {fmt(f.plan_to_play / 1e6, 1)} million UK adults plan to play it at some point, and {fmt(f.players / 1e6, 1)} million of them on day one.<Fn n={2} /></p>
        <p>The people I know are not unusual either, because in a OnePoll survey for Uswitch, {f.leave_pct}% of employed gamers who plan to play said they plan to or may take annual leave, and 9% admitted they may call in sick.<Fn n={2} k="b" /> BrightHR, whose absence software covers more than 1.2 million UK employees, reckons 83,000 days of leave have been booked for it, costing employers £12.4m.<Fn n={3} /></p>
        <p>The broadband has felt it already, with Virgin Media O2 saying the pre-load on 10 November beat its record for evening peak traffic by 3.8%.<Fn n={4} /></p>
      </Prose>

      <Section title={`PC users miss out, and each PS5 user adds ${f.watts} W`} />
      <Prose>
        <p>Bad news for the PC crowd: there is no PC version at launch.<Fn n={1} k="b" /> So this is a console story.</p>
        <p>Sony's own numbers put a PlayStation 5 at 197 to 219 watts (W) while you play.<Fn n={5} /> An Xbox Series X is 154 W.<Fn n={6} /> I've called it {f.console_w} W for the console and thrown in {f.tv_w} W for the screen, so {f.watts} W a player.</p>
        <p>That looked like a lot to me, so I checked it twice. It is right, and the reason is that homes use less than you'd think. A typical household gets through {fmt(f.tdcv_kwh)} kilowatt hours (kWh) a year, which works out at about {f.home_avg_w} W on average across the day and night.<Fn n={7} /> So a console and a TV really do about double what the house is drawing while they are on.</p>
        <p>I've assumed play comes in three-hour loops, which is about the stretch between snacks and life I can just about handle. One loop is {fmt(f.loop_kwh, 1)} kWh. Take the day off, fit in three, and you add {fmt(f.day_kwh, 1)} kWh to a home that normally uses {fmt(f.home_kwh, 2)} kWh a day, so {f.home_uplift_pct}% more. OK, on average that's only {f.cost_p}p per day, so maybe this isn't the whale at the domestic level.<Fn n={8} /></p>
      </Prose>
      <Wide><HomeChart /></Wide>

      <Section title={`Launch night adds ${fmt(f.added_peak_mw)} MW to the grid`} />
      <Prose>
        <p>However, what if we scale this up! I've assumed the {f.leave_pct}% with leave, about {fmt(f.leave_players)} people, play three loops from 09:00. Everyone else gets one in after work, starting somewhere between 19:00 and 20:30.</p>
        <p>By {f.added_peak_time} all {fmt(f.players / 1e6, 1)} million are on, {fmt(f.gb_players / 1e6, 2)} million of them in Great Britain (Northern Ireland has its own grid), and at {f.watts} W each those add {fmt(f.added_peak_mw)} megawatts (MW). National demand at {f.added_peak_time} last Thursday, 12 November, was {fmt(f.eve_gw, 1)} gigawatts (GW), so the launch adds {fmt(f.added_peak_pct, 1)}%.<Fn n={9} /> During the working day the people on leave add {fmt(f.added_day_mw)} MW, or {fmt(f.added_day_pct, 1)}% of demand.</p>
      </Prose>
      <Wide><NationalChart /></Wide>
      <Prose>
        <p>If you are squinting at that chart trying to find the difference, that is the answer.</p>
        <p>Television has had bigger days of impact on the grid. The biggest TV pickup on NESO's list is 2,800 MW, after a missed penalty in England's 1990 World Cup semi-final. Half-time in the Euro 2024 final was 1,300 MW and the 1966 final 600 MW.<Fn n={10} /> The thing with a TV pickup is that it all lands at once, when everyone gets up at half-time to put the kettle on. My GTA crowd drifts in over an hour and a half as people get home from work, which I'd guess makes for a much calmer evening in the control room.</p>
        <p>If all {fmt(f.plan_to_play / 1e6, 1)} million played at the same moment it would be {fmt(f.all_mw)} MW across the UK, which would beat the 1990 record. Luckily some of them have work in the morning.</p>
      </Prose>

      <Section title="London has the most players for its size" />
      <Prose>
        <p>I shared the players out across the 14 grid supply point (GSP) groups, which are the regions the electricity market settles in. I used two things: how many 18 to 34 year olds live in each one, and how many adults there have a console at home.<Fn n={11} /></p>
      </Prose>
      <Wide><PlayersMap h={620} /></Wide>
      <Prose>
        <p>London is the odd one, because Ofcom found only 37% of adults in the capital have a console at home, against 47% in the North East and the North West.<Fn n={12} /> But {fmt(f.top.young, 1)}% of people in London's group are aged 18 to 34 and nowhere else gets above {fmt(f.others_young[1], 1)}%, so it still comes top at {fmt(f.top.per1000)} players for every 1,000 residents, with {f.second.name} next on {fmt(f.second.per1000)}.</p>
      </Prose>
      <Wide><GroupTable /></Wide>

      <Section title="Nobody has missed the whale" />
      <Prose>
        <p>Sadly there is no game-changing impact on the grid, because at national level the {fmt(f.added_peak_pct, 1)}% the launch adds at {f.added_peak_time} is about the size of the error the published day-ahead forecast makes on average, which I measured at 2.42% of demand. The whale is in there, but so is everything else.</p>
        <p>But someone who takes the day off, and has a shrewd eye for domestic demand, could see something like three spiking periods on their own meter, if their gaming stamina is anything like mine and three hours is an absolute cap on game-time attention.</p>
        <p>I'll find out on the night, when Elexon publishes its first estimate of demand as each half hour ends, which means the {f.added_peak_time} number will be out at 21:00 on Thursday.<Fn n={9} k="b" /></p>
        <p>So my gaming calls are no better than they were. I picked Final Fantasy over the series that went on to change the world, and this year I went looking for a whale and found a minnow. Group correction factors, the weather and electric cars can have my attention back. If, like me, you have Thursday booked off, enjoy it: nine hours of play will cost you about {f.cost_p}p in electricity, and the grid will barely know you were there.</p>
      </Prose>

      <Footnotes notes={[
        <>Rockstar Games, <a href="https://www.rockstargames.com/VI" {...ext}>Grand Theft Auto VI</a>, which lists the date and two platforms, PlayStation 5 and Xbox Series X|S, read 16 November 2026.</>,
        <>Uswitch, <a href="https://www.uswitch.com/media-centre/2026/11/gt-delay-gta-vi-warning-for-13-5-million-brits-download-could-take-more-than-two-days-in-slowest-broadband-areas/" {...ext}>GTA VI warning for 13.5 million Brits</a>, updated 9 November 2026. Opinium surveyed 2,000 UK adults from 3 to 6 November 2026. OnePoll surveyed 1,000 employed UK adults who play video games from 22 to 29 September 2026, and put the time-off questions to the 438 who plan to play.</>,
        <>BrightHR, <a href="https://www.brighthr.com/blog/holidays/gta-vi-is-coming-are-your-staff-planning-a-getaway/" {...ext}>GTA VI is coming: are your staff planning a getaway?</a>, 9 November 2026. The estimate covers November and December and is scaled up from absence records for more than 1.2 million employees at 70,000 businesses.</>,
        <>Virgin Media O2, <a href="https://news.virginmediao2.co.uk/?p=11832" {...ext}>GTA VI breaks Virgin Media broadband records as fans rush to pre-load game</a>, 11 November 2026.</>,
        <>Sony Interactive Entertainment, <a href="https://www.playstation.com/en-ie/legal/ecodesign/" {...ext}>Ecodesign for energy-related products</a>: active gaming, three-game average, from 196.9 W (CFI-1016A) to 219.2 W (CFI-71 with disc drive).</>,
        <>Microsoft, <a href="https://learn.microsoft.com/en-us/gaming/sustainability/lab-platform-baselines" {...ext}>Gaming Sustainability Lab platform baselines</a>: active gameplay averaged across more than 200 titles, 154 W on the Xbox Series X and 74 W on the Series S. The {f.tv_w} W for the television is my allowance, not a measurement.</>,
        <>Ofgem's typical household uses {fmt(f.tdcv_kwh)} kWh of electricity a year from 1 July 2026: Energy UK, <a href="https://www.energy-uk.org.uk/publications/energy-uk-explains-typical-domestic-consumption-values-2/" {...ext}>Typical Domestic Consumption Values</a>, 1 July 2026. Spread over the 8,760 hours in a year that is {f.home_avg_w} W. The ordinary day's shape is illustrative.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/information-consumers/energy-advice-households/standing-charge-electricity-and-gas" {...ext}>Energy price cap unit rates and standing charges</a>: {f.unit_p}p a kWh for electricity paid by direct debit, 1 October to 31 December 2026.</>,
        <>Elexon, <a href="https://bmrs.elexon.co.uk/api-documentation/endpoint/demand/outturn" {...ext}>initial national demand outturn</a> for 12 November 2026, each half hour published as it ends. The launch-day line adds {f.watts} W for every player in Great Britain: three loops starting between 09:00 and 10:30 for players on leave, one loop starting between 19:00 and 20:30 for the rest. Televisions that would have been on anyway are not taken off.</>,
        <>NESO, <a href="https://www.neso.energy/news/neso-ready-record-electricity-demand-during-biggest-ever-fifa-world-cup" {...ext}>NESO ready for record electricity demand during biggest ever FIFA World Cup</a>, 8 June 2026.</>,
        <>Boundaries are NESO's <a href="https://www.neso.energy/data-portal/gis-boundaries-gb-dno-license-areas" {...ext}>GIS Boundaries for GB DNO Licence Areas</a>, 3 May 2024. Population is the ONS mid-{f.pop_year} estimate for each local authority, from <a href="https://www.nomisweb.co.uk/datasets/pestsyoala" {...ext}>Nomis</a>, with each authority placed in the group that contains its centre point. Northern Ireland is outside the GB market, which leaves {fmt(f.gb_players / 1e6, 2)} million players on the map.</>,
        <>Ofcom, <a href="https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/data/statistics/2026/technology-tracker/technology-tracker-2026---data-tables-core.xlsx?v=423917" {...ext}>Technology Tracker 2026</a>, table 42: adults with a games console at home, by nation and English region, from a survey of 4,033 UK adults.</>,
      ]} />
    </Article>
  );
}
