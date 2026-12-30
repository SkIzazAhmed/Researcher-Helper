import { readPdfPages } from "./pdfText.js";
import { buildPassages, dropCitations, dropHeaders, overlaps, splitSentences } from "./text.js";
import { keywordScores } from "./keywordSearch.js";
import { embed, meaningScores } from "./meaningSearch.js";

const PASSAGES_TO_KEEP = 5; // D12
const RANK_OFFSET = 60; // the usual setting for reciprocal rank fusion
const MIN_SENTENCES = 5;

export class UnreadableSourceError extends Error {}

/** Turns scores into ranks: the highest score gets rank 1. */
function toRanks(scores) {
  const ranks = [];
  scores
    .map((score, index) => ({ score, index }))
    .sort((a, b) => b.score - a.score)
    .forEach(({ index }, position) => (ranks[index] = position + 1));
  return ranks;
}

/**
 * Combines the two searches by rank, because their scores use different scales.
 * A passage does well if either search ranks it highly, and best if both do.
 */
export function combineScores(byKeyword, byMeaning) {
  const keywordRanks = toRanks(byKeyword);
  const meaningRanks = toRanks(byMeaning);
  return byKeyword.map(
    (score, i) => (score > 0 ? 1 / (RANK_OFFSET + keywordRanks[i]) : 0) + 1 / (RANK_OFFSET + meaningRanks[i]),
  );
}

/** Takes the best passages, skipping any that overlap a better one. */
export function pickBest(passages, scores, count = PASSAGES_TO_KEEP) {
  const best = [];
  const ordered = passages.map((passage, i) => ({ passage, score: scores[i] })).sort((a, b) => b.score - a.score);
  for (const { passage } of ordered) {
    if (best.length === count) break;
    if (!best.some((chosen) => overlaps(chosen, passage))) best.push(passage);
  }
  return best;
}

/** Reads a source PDF into passages and their vectors, or throws UnreadableSourceError. */
export async function readSource(pdf, embedTexts = embed) {
  let pages;
  try {
    pages = await readPdfPages(pdf);
  } catch (error) {
    throw new UnreadableSourceError("The PDF could not be opened.", { cause: error });
  }
  const sentences = splitSentences(dropHeaders(pages));
  if (sentences.length < MIN_SENTENCES) throw new UnreadableSourceError("The PDF has no readable text.");
  const passages = buildPassages(sentences);
  return { passages, vectors: await embedTexts(passages.map((passage) => passage.text)) };
}

/** Finds the passages in a source that are most likely to settle a claim. */
export async function findPassages(claim, { passages, vectors }, embedTexts = embed) {
  const query = dropCitations(claim);
  const scores = combineScores(keywordScores(query, passages), await meaningScores(query, vectors, embedTexts));
  return pickBest(passages, scores).map(({ page, text }) => ({ page, text }));
}
