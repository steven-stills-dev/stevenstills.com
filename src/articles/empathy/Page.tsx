import { Article, Fn, Footnotes, Section, Wide } from "../../components/Article";
import { Pairs, Readings } from "./Figures";

export default function Page() {
  return (
    <Article slug="empathy">
      <p>My first job in energy was on the phones at a household supplier, taking 40 to 60 calls a shift, and people don't tend to ring their energy supplier to say how well it's all going. There is always a story behind the face, and on the phones you don't even get the face.</p>
      <p>These days I lead technical teams, so the empathy is supposed to come from me, and the best way I have of explaining it is something I was trained to sort out on those calls: a meter reading that's wrong.</p>

      <Section title="Two ways to misread someone" />
      <p>One way for a bill to go wrong is an estimated reading. Nobody has looked at the meter, so the supplier works out what you've probably used from what you used before.<Fn n={1} /> Another is a crossed meter, where the readings are perfectly good and belong to the house next door.<Fn n={2} /></p>
      <p>People get misread in the same two ways when, say, someone good goes quiet and their work starts to land late. The estimated reading is that they were like this last spring and it passed. The crossed one is remembering the last time you went quiet yourself, which was because you were bored, and deciding they must be bored too. You've read your own meter and sent them the bill.</p>
      <Wide><Readings /></Wide>
      <p>Neither mistake feels like a guess while you're making it, and nobody rings up to dispute the reading the way a customer would.</p>

      <Section title="How to check you've understood someone" />
      <p>The psychologist Carl Rogers defined empathy as seeing someone else's world "as if" it were yours, without ever losing the "as if".<Fn n={3} /> That's the rule that keeps the meters from crossing, because you can know how heavy their week is without carrying it home as your own. He came to think of empathy as a process, and much of the process is checking: you say what you think is going on, and you let the person put you right.</p>
      <p>He gives the example of a man who keeps making vaguely negative remarks about his father. The person listening wonders whether he's angry. He doesn't think so. Dissatisfied, possibly? Well, perhaps. Disappointed? That was it, and he'd been disappointed in his father since he was a boy. One in three is a poor record for a forecaster, but it was plenty here, because every guess was offered as a guess.</p>
      <p>Rogers also says not to judge, and not to go digging for feelings the person hasn't noticed themselves, which I find a relief. When solving problems is your job, it's hard not to solve this one straight away. Late work looks so fixable that you can be three solutions in before you notice nobody asked for one.</p>

      <Section title="What research says about listening and performance" />
      <p>The best number I can find comes from a 2023 study that pooled the research on feeling listened to at work, whether by a manager, a salesperson or a doctor.<Fn n={4} /> Pick two working relationships at random, and the one with the better listening also has the better work about 57 times in 100. A coin would manage 50. I trust it more for being modest, though it can't say which way round things go: people may do better work because they're listened to, or get listened to because they do good work.</p>
      <Wide><Pairs /></Wide>
      <p>Google went looking as well, starting from the idea that managers might not matter, and found that teams with very good ones got better results, were happier and lost fewer people.<Fn n={5} /> On its list of what those managers do, being a good coach comes first and technical skills come eighth of ten. I've put a lot of years into number eight.</p>
      <p>Better still, a manager can learn to be one of the good ones. Once Google's managers had seen their scores, the ones at the bottom improved the most.<Fn n={6} /> Some of that will be the usual drift back to the middle, but the middle went up too, from 83% approval by their staff in 2010 to 88% in 2012.</p>
      <p>My mentor, <a href="https://www.optability.co.uk/" target="_blank" rel="noopener">Ali Archbold</a>, sometimes asks leaders <a href="https://www.linkedin.com/feed/update/urn:li:activity:7437774651772227584/" target="_blank" rel="noopener">who they find easiest to work with, and why</a>. The answer is nearly always the same: someone who listens, who's open and honest, and who does what they said they would. None of that arrives with the job title, she says. People learn it and practise it.</p>

      <Section title="How to ask someone about their week" />
      <p>Pick the person on your team whose week you know least about. Tell them in a sentence what you think it's been like, and ask how close you are. You'll probably be a bit out, and that's fine, because a supplier usually only finds a crossed meter when the customer disputes the bill.<Fn n={2} k="b" /> Let them dispute it. You don't need to do 40 to 60 of these a shift, either. One will do, and you'll even get to see the face.</p>

      <Footnotes notes={[
        <>Citizens Advice, <a href="https://www.citizensadvice.org.uk/consumer/energy/energy-supply/problems-with-your-energy-bill/energy-bill-too-high/" target="_blank" rel="noopener">If you think you've been charged too much for your energy</a>, last reviewed 19 January 2024.</>,
        <>Ofgem, <a href="https://www.ofgem.gov.uk/sites/default/files/docs/2011/05/cp10-190-d_0.pdf" target="_blank" rel="noopener">Process for the resolution of crossed meters</a>, 19 May 2011. It describes gas meters.</>,
        <>Carl Rogers, <a href="https://clinica.ispa.pt/sites/default/files/83._carl_rogers_empathic.pdf" target="_blank" rel="noopener">Empathic: An Unappreciated Way of Being</a>, The Counseling Psychologist, 1975. The "as if" definition is his from 1959, and he quotes it there.</>,
        <>Avraham Kluger and six co-authors, <a href="https://link.springer.com/article/10.1007/s10869-023-09897-5" target="_blank" rel="noopener">A Meta-analytic Systematic Review and Theory of the Effects of Perceived Listening on Work Outcomes</a>, Journal of Business and Psychology, 17 July 2023. I've used its cautious figure for performance, which leaves out results that rest on one person filling in a questionnaire: a correlation of 0.21, where 0 is no link and 1 a perfect one, with a 95% range of 0.13 to 0.29. Turning that into 57 pairs in 100 is my estimate and assumes bell curves. The range gives 54 to 59.</>,
        <>Google, <a href="https://rework.withgoogle.com/intl/en/guides/following-the-data-the-research-behind-great-managers" target="_blank" rel="noopener">Following the data: the research behind great managers</a>, August 2025.</>,
        <>David Garvin, <a href="https://hbr.org/2013/12/how-google-sold-its-engineers-on-management" target="_blank" rel="noopener">How Google Sold Its Engineers on Management</a>, Harvard Business Review, December 2013. The managers' scores came with comments, suggestions and training.</>,
      ]} />
    </Article>
  );
}
