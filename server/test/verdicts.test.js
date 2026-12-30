import test from "node:test";
import assert from "node:assert/strict";
import { VerdictServiceError, askClaude } from "../src/verdicts/claude.js";
import { applyRules } from "../src/verdicts/rules.js";

const passages = [
  { page: 4, text: "We tested 50 animals in three groups." },
  { page: 9, text: "Weight rose in high-\nfat groups." },
];
const answer = (changes) => ({ verdict: "Supported", claimFound: true, reason: "Same number.", quote: "50 animals", ...changes });

test("a verdict with a real quote is kept and shows the passage it came from", () => {
  const result = applyRules(answer({ quote: "high-fat groups" }), passages);
  assert.equal(result.verdict, "Supported");
  assert.equal(result.passage.page, 9);
  assert.equal(result.explanation, "The source says the same thing.");
});

test("a quote that is not in the source turns the verdict into Unclear", () => {
  for (const verdict of ["Supported", "Not supported"]) {
    const result = applyRules(answer({ verdict, quote: "33 animals" }), passages);
    assert.equal(result.verdict, "Unclear");
    assert.equal(result.quote, "");
  }
});

test("Supported is never shown when the claim was not found", () => {
  assert.equal(applyRules(answer({ claimFound: false }), passages).verdict, "Unclear");
});

test("a claim that was not found shows the closest passage and says so", () => {
  const result = applyRules(answer({ verdict: "Not supported", claimFound: false, quote: "" }), passages);
  assert.equal(result.verdict, "Not supported");
  assert.equal(result.passage.page, 4);
  assert.match(result.explanation, /^We did not find this claim/);
});

const reply = (status, body) => new Response(JSON.stringify(body), { status });
const goodReply = () =>
  reply(200, { stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(answer()) }], usage: {} });
const check = { sentence: "A few animals were tested.", sourceName: "Smith (2001)", passages };

test("a busy service is tried again", async () => {
  const replies = [reply(429, {}), reply(529, {}), goodReply()];
  const result = await askClaude(check, { apiKey: "k", model: "m", retryDelay: 0, fetchFn: async () => replies.shift() });
  assert.equal(result.verdict, "Supported");
  assert.equal(replies.length, 0);
});

test("a rejected key is not tried again", async () => {
  let calls = 0;
  const fetchFn = async () => (calls++, reply(401, { error: { message: "invalid x-api-key" } }));
  await assert.rejects(askClaude(check, { apiKey: "k", model: "m", retryDelay: 0, fetchFn }), { permanent: true });
  assert.equal(calls, 1);
});

test("an answer that was cut short is an error, not a verdict", async () => {
  const fetchFn = async () => reply(200, { stop_reason: "max_tokens", content: [{ type: "text", text: "{" }] });
  await assert.rejects(askClaude(check, { apiKey: "k", model: "m", fetchFn }), VerdictServiceError);
});
