const STOP_WORDS = new Set(
  ("a an and are as at be been by can did do does for from had has have in into is it its may more not of on or our " +
    "such than that the their then there these they this to was we were when which while who will with").split(" "),
);

// Standard BM25 settings: how fast repeated words stop helping, and how much long passages are penalised.
const K1 = 1.2;
const B = 0.75;

/** Lowercase words without common ones, and with endings trimmed so "fed diets" matches "diet". */
export function keywords(text) {
  return (text.normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((word) => !STOP_WORDS.has(word))
    .map((word) => {
      if (word.length > 5) return word.replace(/(ations?|ingly|ing|edly|ed|ly|es|s)$/, "");
      return word.length > 3 ? word.replace(/s$/, "") : word;
    });
}

/** Scores every passage against the claim with BM25. Rare words count for more than common ones. */
export function keywordScores(claim, passages) {
  const documents = passages.map((passage) => keywords(passage.text));
  const averageLength = documents.reduce((sum, words) => sum + words.length, 0) / (documents.length || 1);
  const scores = new Array(passages.length).fill(0);

  for (const word of new Set(keywords(claim))) {
    const counts = documents.map((words) => words.filter((w) => w === word).length);
    const containing = counts.filter(Boolean).length;
    const rarity = Math.log(1 + (documents.length - containing + 0.5) / (containing + 0.5));
    counts.forEach((count, i) => {
      if (!count) return;
      const lengthPenalty = 1 - B + (B * documents[i].length) / averageLength;
      scores[i] += (rarity * count * (K1 + 1)) / (count + K1 * lengthPenalty);
    });
  }
  return scores;
}
