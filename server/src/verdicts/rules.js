/** Letters and digits only, so line breaks, hyphens and quote marks cannot cause a false mismatch. */
const plain = (text) => text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/** Finds the passage that contains the quote, or returns undefined. */
export function findQuote(quote, passages) {
  const wanted = plain(quote);
  return wanted ? passages.find((passage) => plain(passage.text).includes(wanted)) : undefined;
}

/**
 * Applies our own rules to the model's answer. The model never has the last word:
 * a verdict that relies on words we cannot find in the source becomes "Unclear".
 */
export function applyRules(answer, passages) {
  const proof = findQuote(answer.quote, passages);
  const result = {
    verdict: answer.verdict,
    claimFound: answer.claimFound,
    reason: answer.reason,
    quote: proof ? answer.quote : "",
    passage: proof ?? passages[0], // with no proof, show the closest passage (D11)
  };
  const needsProof = answer.verdict === "Supported" || (answer.verdict === "Not supported" && answer.claimFound);
  if (needsProof && !(proof && answer.claimFound)) {
    result.verdict = "Unclear";
    result.reason = "The words this verdict relied on could not be found in the source, so please check it yourself.";
  }
  return { ...result, explanation: explain(result) };
}

/** The one-line explanations from FR04. */
function explain({ verdict, claimFound }) {
  if (verdict === "Supported") return "The source says the same thing.";
  if (verdict === "Unclear") return "The source covers this topic but does not settle the claim.";
  return claimFound
    ? "The source says something different or weaker."
    : "We did not find this claim in the source. This is the closest passage.";
}
