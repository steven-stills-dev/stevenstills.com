import { Article, Section, Wide } from "../../components/Article";
import { SharedWater } from "./Figures";
import "./equity.css";

const ext = { target: "_blank", rel: "noopener" };

export default function Page() {
  return (
    <Article slug="equity">
      <p>At a supplier I worked for, as at plenty of companies, the only way up for a technical person was to manage other people. The rule was the same for everyone, so on paper it was fair. It suited someone like me, since managing people is the way I went. It was no use to a very good analyst who wanted to carry on being a very good analyst. So I worked with HR to set up a second path beside the management one, where you could be promoted for the analysis itself.</p>

      <Section title="What I mean by equity" />
      <p>Equality, the way I'm using it, means giving everyone the same thing. Equity means working out what each person needs to have the same chance (which mostly comes down to asking them) and being comfortable when the answers come out different. The ground under the analysts was uneven, as it is under these glasses.</p>
      <Wide><SharedWater /></Wide>
      <p>The water has to come from somewhere, so one glass gives some up. The second path took nothing away from anyone on the first.</p>

      <Section title="Two ways to be promoted" />
      <p>Two senior analysts at the same company went on to be managers. I trained them and gave them small projects to try managing on before each of them had a team of their own. The second path was there for the people who'd rather be promoted for their analysis. The two paths aren't the same, but I'd call that fair.</p>

      <Section title="The rules that suit me" />
      <p>My mentor, <a href="https://www.optability.co.uk/" {...ext}>Ali Archbold</a>, writes about <a href="https://www.linkedin.com/posts/ali-archbold_strong-relationships-start-with-attention-activity-7439279334634356736-Lugx" {...ext}>paying attention</a> to how someone likes to communicate and what matters to them. What I find hardest to notice is a rule that suits me and doesn't suit someone else, because it never gets in my way.</p>
    </Article>
  );
}
