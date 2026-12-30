import test from "node:test";
import assert from "node:assert/strict";
import { UnreadableSourceError, combineScores, findPassages, pickBest, readSource } from "../src/passages/index.js";
import { keywordScores, keywords } from "../src/passages/keywordSearch.js";
import { buildPassages, dropCitations, dropHeaders, splitSentences } from "../src/passages/text.js";
import { fakeEmbed, makePdf, mousePaper } from "./helpers.js";

test("headers that repeat on many pages are removed", () => {
  const pages = ["Page 1 of 3\nFirst text.", "Page 2 of 3\nMore text.", "Page 3 of 3\nLast text."];
  assert.deepEqual(dropHeaders(pages), ["First text.", "More text.", "Last text."]);
});

test("sentences keep their page, rejoin split words and stop at the references", () => {
  const sentences = splitSentences(["One here.", "It took sev-\nen days. Then it ended.\nReferences\nSmith 2001."]);
  assert.deepEqual(sentences, [
    { text: "One here.", page: 1 },
    { text: "It took seven days.", page: 2 },
    { text: "Then it ended.", page: 2 },
  ]);
});

test("citations are removed from a claim, but other brackets stay", () => {
  assert.equal(dropCitations("Mice (10 per diet) gained weight (Xiao et al., 2017; Li, 2015)."), "Mice (10 per diet) gained weight .");
  assert.equal(dropCitations("A study by Xiao et al. (2017) used mice."), "A study by used mice.");
});

test("keyword search ignores common words and prefers rare matches", () => {
  assert.deepEqual(keywords("The mice were feeding"), ["mice", "feed"]);
  const passages = [{ text: "Mice ate food." }, { text: "Mice ate indomethacin." }, { text: "Mice slept." }];
  const scores = keywordScores("mice given indomethacin", passages);
  assert.equal(scores.indexOf(Math.max(...scores)), 1);
});

test("a passage that both searches like beats one that only one search likes", () => {
  const scores = combineScores([9, 8, 0, 0, 0], [0.1, 0.8, 0.9, 0.3, 0.2]);
  assert.equal(scores.indexOf(Math.max(...scores)), 1);
});

test("the best passages do not overlap", () => {
  const passages = buildPassages("abcdefgh".split("").map((text) => ({ text, page: 1 })));
  assert.deepEqual(pickBest(passages, [1, 9, 8, 7, 6, 5], 5).map((p) => p.start), [1, 4]);
});

test("the right passage is found in a real PDF, with its page number", async () => {
  const source = await readSource(mousePaper, fakeEmbed);
  const [best] = await findPassages("A few animals were tested on a high-fat diet for seven days.", source, fakeEmbed);
  assert.equal(best.page, 2);
  assert.match(best.text, /50 animals in three groups\. Each animal ate a high-fat diet for seven days\./);
  assert.ok(!source.passages.some((p) => /Journal of Mice|Smith/.test(p.text)), "headers and references are left out");
});

test("a damaged or empty PDF is reported as unreadable", async () => {
  await assert.rejects(readSource(Buffer.from("%PDF-1.4 broken"), fakeEmbed), UnreadableSourceError);
  await assert.rejects(readSource(makePdf([[""]]), fakeEmbed), UnreadableSourceError);
});
