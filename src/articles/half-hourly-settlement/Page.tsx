import { Article, Fn, Footnotes, Wide } from "../../components/Article";
import { Planner } from "./Figures";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="half-hourly-settlement">
      <p>I've spent years working with settlement, the industry's way of working out, after the event, how much electricity each supplier's customers used in every half hour and what the supplier owes, or is owed. Much of it starts as an estimate and is redone as meter readings come in, so a single day of electricity gets billed five times. For whatever you use today, 18 May 2026, your supplier settles its first bill around 16 June and its last around 13 July 2027.<Fn n={1} /></p>
      <p>Half-hourly settlement swaps those estimates for the meter's own readings, one for every half hour, wherever there's a smart meter to send them. The public case for it is usually the tariffs, with cheap hours to charge a car or run a wash, but the billing calendar changes too. The last bill was set fourteen months out so that every meter could be read at least once.<Fn n={2} /> A meter that sends its own readings doesn't need that long. Under a plan that's out for consultation until 26 May, the last bill moves to seven months for electricity used from October and to four months from April 2027.<Fn n={3} /></p>
      <p>I don't think many suppliers will miss the other ten months, because in 2024 Britain's total only moved by about 0.1% between the four-month bill and the last one. For the meters still settled on estimates I make it about half a percent of what they used.<Fn n={4} /> One supplier's total can move by more than the whole market's does, so check your own customers first, but there's no need to wait for the new timetable. The four-month bill already exists and I'd say it's good enough to mark a forecast against.</p>
      <Wide><Planner /></Wide>
      <Footnotes notes={[
        <>My dates, counting 20, 39, 84, 154 and 292 working days to each payment: Elexon, <a href="https://bscdocs.elexon.co.uk/bsc-procedures/bscp-01-overview-of-trading-arrangements/v-30-0/id-6925bcc7825ab886c42f2240" {...ext}>BSCP01, overview of trading arrangements</a>, November 2025, sections 4.1 and 4.2. A disputed day can be settled again after that.</>,
        <>Elexon for Ofgem, <a href="https://www.ofgem.gov.uk/sites/default/files/docs/2014/06/1_4_settlement_timetable_0.pdf" {...ext}>Settlement timetable</a>, June 2014, paragraph 4.11.</>,
        <>MHHS Programme, <a href="https://mhhs-prod-webapp.azurewebsites.net/uploads/5afb6ff7-7f6d-45ba-9663-5a7f66075f97/MHHS-DEL4484_Settlement_Timetable_Consultation_on_RF_Reductions_v1.0.pdf" {...ext}>Settlement timetable consultation</a>, 29 April 2026. Both steps wait on a decision in October 2026, while the step to four months also waits on a final one in March 2027.</>,
        <>MHHS Programme, <a href="https://mhhs-prod-webapp.azurewebsites.net/uploads/de5b2788-dc75-4b8a-a6f2-aa8dc60ccd86/MHHS_Settlement_Timetable_consultation_v1.0.pdf" {...ext}>Settlement timetable webinar</a>, 29 April 2026, slide 20, which covers January to December 2024. The half a percent is Measurement Class A, the meters still settled on estimates, over the four quarters.</>,
      ]} />
    </Article>
  );
}
