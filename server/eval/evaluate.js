// Measures passage search and verdicts on the hand-made claim sets in claims.json.
//   npm run evaluate -- <folder with the source PDFs>              search only, free
//   npm run evaluate -- <folder with the source PDFs> --verdicts   also asks Claude, needs ANTHROPIC_API_KEY
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { findPassages, readSource } from "../src/passages/index.js";
import { askClaude } from "../src/verdicts/claude.js";
import { applyRules, findQuote } from "../src/verdicts/rules.js";

const PASS_MARK = { search: 0.835, verdicts: 0.8 };

const [folder, ...flags] = process.argv.slice(2);
const withVerdicts = flags.includes("--verdicts");
const apiKey = process.env.ANTHROPIC_API_KEY;
const model = process.env.CLAUDE_MODEL || "claude-haiku-5-5";

if (!folder) stop("Say which folder holds the source PDFs: npm run evaluate -- ../../citation-test");
if (withVerdicts && !apiKey) stop("Set ANTHROPIC_API_KEY in server/.env first.");

const sets = JSON.parse(readFileSync(new URL("./claims.json", import.meta.url), "utf8"));
const missing = [...new Set(sets.flatMap((s) => s.claims.map((c) => c.file)))].filter((f) => !existsSync(join(folder, f)));
if (missing.length) stop(`These PDFs are missing from ${folder}: ${missing.join(", ")}`);

const report = [];
const summary = [];
for (const set of sets) {
  console.log(`\n${set.paper}\nVerdicts by: ${set.judge}. ${set.note}`);
  const sources = new Map();
  const rows = [];
  for (const claim of set.claims) {
    if (!sources.has(claim.file)) sources.set(claim.file, await readSource(readFileSync(join(folder, claim.file))));
    const passages = await findPassages(claim.sentence, sources.get(claim.file));
    const found = passages.findIndex((passage) => claim.evidence.some((words) => findQuote(words, [passage])));
    const row = { no: claim.no, expected: claim.verdict, rank: claim.evidence.length ? found + 1 : null };
    if (withVerdicts) {
      const answer = await askClaude({ ...claim, passages }, { apiKey, model });
      Object.assign(row, applyRules(answer, passages), { claim: answer.claim, usage: answer.usage });
    }
    rows.push(row);
    console.log(`  No. ${row.no}: ${describe(row)}`);
  }
  report.push({ set: set.id, model: withVerdicts ? model : null, rows });
  summary.push(...summarise(set, rows));
}
console.log("\n" + summary.join("\n"));

mkdirSync(new URL("./results/", import.meta.url), { recursive: true });
writeFileSync(new URL("./results/latest.json", import.meta.url), JSON.stringify({ summary, report }, null, 2));
console.log("\nDetails are in eval/results/latest.json");

function describe({ rank, verdict, expected }) {
  const search = rank === null ? "no passage to find" : rank ? `passage found, place ${rank}` : "passage NOT found";
  if (!verdict) return search;
  return `${search}; ${verdict}${verdict === expected ? "" : ` (expected ${expected})`}`;
}

function summarise(set, rows) {
  const searchable = rows.filter((row) => row.rank !== null);
  const lines = [scoreLine(`${set.id} search`, searchable.filter((row) => row.rank).length, searchable.length, PASS_MARK.search)];
  if (!withVerdicts) return lines;
  const wrong = rows.filter((row) => row.verdict === "Supported" && row.expected === "Not supported");
  lines.push(scoreLine(`${set.id} verdicts`, rows.filter((row) => row.verdict === row.expected).length, rows.length, PASS_MARK.verdicts, !wrong.length));
  lines.push(`  Wrong claims called Supported: ${wrong.map((row) => `No. ${row.no}`).join(", ") || "none"}`);
  return lines;
}

function scoreLine(name, right, total, mark, otherRule = true) {
  const passed = right / total >= mark && otherRule;
  return `${name}: ${right} of ${total} (${Math.round((100 * right) / total)}%). ${passed ? "PASS" : "FAIL"}`;
}

function stop(message) {
  console.error(message);
  process.exit(1);
}
