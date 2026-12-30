import { createHash } from "node:crypto";
import { findPassages, readSource } from "./passages/index.js";
import { askClaude } from "./verdicts/claude.js";
import { applyRules } from "./verdicts/rules.js";

const SOURCES_TO_REMEMBER = 5;

/**
 * Creates the function that checks one claim against one source PDF.
 * The searches and the model are passed in, so tests can replace them.
 */
export function createChecker({ apiKey, model, embedTexts, ask = askClaude }) {
  const sources = new Map(); // recently read PDFs, in memory only

  function getSource(pdf) {
    const id = createHash("sha256").update(pdf).digest("hex");
    const source = sources.get(id) ?? readSource(pdf, embedTexts);
    sources.delete(id);
    sources.set(id, source); // a Map keeps insertion order, so the oldest is first
    source.catch(() => sources.delete(id)); // do not remember failures
    if (sources.size > SOURCES_TO_REMEMBER) sources.delete(sources.keys().next().value);
    return source;
  }

  return async function checkClaim({ sentence, sourceName, pdf }) {
    const passages = await findPassages(sentence, await getSource(pdf), embedTexts);
    if (!apiKey) return { verdict: null, passages };
    const answer = await ask({ sentence, sourceName, passages }, { apiKey, model });
    return { ...applyRules(answer, passages), passages };
  };
}
