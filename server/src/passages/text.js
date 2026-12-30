const SENTENCES_PER_PASSAGE = 3;

/**
 * Removes headers and footers: short lines that repeat on many pages.
 * Digits are ignored when comparing, so "Page 3 of 12" matches "Page 4 of 12".
 */
export function dropHeaders(pages) {
  const shape = (line) => line.trim().replace(/\d+/g, "#");
  const pagesWithLine = new Map();
  for (const page of pages) {
    for (const line of new Set(page.split("\n").map(shape))) {
      pagesWithLine.set(line, (pagesWithLine.get(line) ?? 0) + 1);
    }
  }
  const limit = Math.max(3, pages.length * 0.3);
  const isHeader = (line) => shape(line) && line.length < 120 && pagesWithLine.get(shape(line)) >= limit;
  return pages.map((page) => page.split("\n").filter((line) => !isHeader(line)).join("\n"));
}

/** Splits pages into sentences with page numbers. Stops at the reference list. */
export function splitSentences(pages) {
  const sentences = [];
  for (const [index, page] of pages.entries()) {
    const refsAt = page.search(/^\s*(references|bibliography|literature cited)\s*$/im);
    // The word can be a line of its own earlier, for example in a contents list.
    const isRefsPage = refsAt >= 0 && index >= pages.length / 3;
    const text = (isRefsPage ? page.slice(0, refsAt) : page)
      .replace(/(\p{L})-\n(\p{Ll})/gu, "$1$2") // rejoin words split across lines
      .replace(/\s+/g, " ")
      .trim();
    for (const sentence of text.split(/(?<=[.!?])\s+(?=[\p{Lu}(])/u)) {
      if (sentence) sentences.push({ text: sentence, page: index + 1 });
    }
    if (isRefsPage) break;
  }
  return sentences;
}

/** Builds overlapping passages of three sentences, so a claim is never cut off from its context. */
export function buildPassages(sentences) {
  const passages = [];
  const last = Math.max(1, sentences.length - SENTENCES_PER_PASSAGE + 1);
  for (let start = 0; start < last && sentences.length; start++) {
    const part = sentences.slice(start, start + SENTENCES_PER_PASSAGE);
    passages.push({ start, page: part[0].page, text: part.map((s) => s.text).join(" ") });
  }
  return passages;
}

export const overlaps = (a, b) => Math.abs(a.start - b.start) < SENTENCES_PER_PASSAGE;

/**
 * Removes citations such as "(Xiao et al., 2017)" and "Xiao et al." from a claim.
 * Author names would otherwise match page headers instead of findings.
 */
export function dropCitations(claim) {
  return claim
    .replace(/\([^()]*\b(19|20)\d\d[a-z]?\)/g, (match) => {
      const yearOnly = /^\((19|20)\d\d[a-z]?\)$/.test(match);
      const nameAndYear = /\p{Lu}\p{L}+.*,\s*(19|20)\d\d/u.test(match);
      return yearOnly || nameAndYear ? " " : match;
    })
    .replace(/\p{Lu}[\p{L}-]+ et al\.?/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
