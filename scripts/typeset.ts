// Vite plugin: the source keeps the quotes a keyboard types, and the page prints the ones a typesetter would:
// curly quotes and apostrophes, and a space that can't break between a number and its unit.
// A note mark hides the end of its paragraph from text-wrap: pretty, so the word before one is tied to the word before it.
// Check: node scripts/typeset.ts
import ts from "typescript";

const APOSTROPHE = /(?<=[\p{L}\d])'(?=\p{L})/gu, PLURAL = /(?<=\p{L})'(?=[\s.,;:!?)]|$)/gu;
const UNIT = /(?<=\d|^) (?=(?:°C|°|GWh?|MWh?|TWh?|kWh?|km|bn|b\/d|px|p)(?![\p{L}\d]))/gu;

function prose(s: string) {
  return s.replace(APOSTROPHE, "’").replace(PLURAL, "’").replace(/(?<=^|[\s(\[])'(?=\p{L})/gu, "‘")
    // a quote mark closes when something stands before it or nothing follows it, and opens otherwise
    .replace(/"/g, (_, i: number, all: string) => (/[^\s(\[]/.test(all[i - 1] ?? " ") || (i === 0 && /[\s.,;:)]/.test(all[1] ?? "")) ? "”" : "“"))
    .replace(UNIT, "\u00a0");
}

/** Strings can hold code as well as words, so only the marks that can't be code change. */
function string(s: string) {
  if (/:\/\/|^[/#]|^\.[^\s]/.test(s)) return s;
  return (/(^|[\s(,])'/.test(s) ? s : s.replace(PLURAL, "’")).replace(APOSTROPHE, "’").replace(UNIT, "\u00a0");
}

export function typeset(code: string, file: string) {
  const src = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const edits: [number, number, string][] = [];
  const visit = (n: ts.Node) => {
    if (ts.isImportDeclaration(n)) return;
    const f = ts.isJsxText(n) ? prose : ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddleOrTemplateTail(n) ? string : null;
    if (f) {
      // a string's own delimiters stay as they are; JSX text has none
      const a = ts.isJsxText(n) ? n.pos : n.getStart(src) + 1, tail = ts.isTemplateHead(n) || n.kind === ts.SyntaxKind.TemplateMiddle ? 2 : ts.isJsxText(n) ? 0 : 1;
      const kids = ts.isJsxText(n) ? (n.parent as ts.JsxElement).children : undefined, next = kids?.[kids.indexOf(n as ts.JsxText) + 1];
      const noted = next && ts.isJsxSelfClosingElement(next) && next.tagName.getText(src) === "Fn";
      const was = code.slice(a, n.end - tail), now = noted ? f(was).replace(/ (?=\S{1,14}$)/, "\u00a0") : f(was);
      if (now !== was) edits.push([a, n.end - tail, now]);
    }
    ts.forEachChild(n, visit);
  };
  visit(src);
  return edits.sort((x, y) => y[0] - x[0]).reduce((s, [a, b, t]) => s.slice(0, a) + t + s.slice(b), code);
}

export default function plugin() {
  return {
    name: "typeset", enforce: "pre" as const,
    transform(code: string, id: string) {
      if (/\/src\/(App|(articles|pages|components)\/.*)\.tsx?$/.test(id)) return { code: typeset(code, id), map: null };
    },
  };
}

if (process.argv[1]?.endsWith("typeset.ts")) {
  const { strict: assert } = await import("node:assert");
  const t = (s: string) => typeset(s, "x.tsx");
  assert.equal(t(`<p>It's "good", {a} GW at 5 °C, the "{b}% accurate" kind (the customers' "own")</p>`), `<p>It’s “good”, {a}\u00a0GW at 5\u00a0°C, the “{b}% accurate” kind (the customers’ “own”)</p>`);
  assert.equal(t(`const a = "Storm Amy's", b = \`\${x} GWh of Steven's\`, c = "'Geist', sans-serif", d = "https://a.b/it's", e = 'x' + "M0 0H7", f = \`\${x}. The day's low\`;`),
    `const a = "Storm Amy’s", b = \`\${x}\u00a0GWh of Steven’s\`, c = "'Geist', sans-serif", d = "https://a.b/it's", e = 'x' + "M0 0H7", f = \`\${x}. The day’s low\`;`);
  assert.equal(t(`<a title="it's" className="p on">{"a"}</a>`), `<a title="it’s" className="p on">{"a"}</a>`);
  assert.equal(t(`<p>It ran on old systems.<Fn n={1} /> Then <b>it</b> stopped.</p>`), `<p>It ran on old\u00a0systems.<Fn n={1} /> Then <b>it</b> stopped.</p>`);
  console.log("typeset ok");
}
