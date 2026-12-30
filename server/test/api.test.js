import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { createChecker } from "../src/checks.js";
import { VerdictServiceError } from "../src/verdicts/claude.js";
import { fakeEmbed, makePdf, mousePaper } from "./helpers.js";

const logs = [];
let server, url, ask;

before(async () => {
  const checkClaim = createChecker({ apiKey: "test-key", model: "test", embedTexts: fakeEmbed, ask: (...args) => ask(...args) });
  server = createApp({ checkClaim, log: (line) => logs.push(line) }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  url = `http://127.0.0.1:${server.address().port}/api/checks`;
});
after(() => server.close());

async function send({ sentence = "A few animals were tested.", sourceName = "Smith (2001)", pdf = mousePaper } = {}) {
  const form = new FormData();
  form.set("sentence", sentence);
  form.set("sourceName", sourceName);
  if (pdf) form.set("source", new Blob([pdf]), "source.pdf");
  const response = await fetch(url, { method: "POST", body: form });
  return { status: response.status, body: await response.json() };
}

test("a check returns the verdict with its passage and page", async () => {
  ask = async () => ({ verdict: "Not supported", claimFound: true, reason: "It was 50 animals.", quote: "We tested 50 animals" });
  const { status, body } = await send();
  assert.equal(status, 200);
  assert.equal(body.verdict, "Not supported");
  assert.equal(body.passage.page, 2);
  assert.ok(!logs.join().includes("animals"), "paper text is never logged");
});

test("bad input is refused with a reason", async () => {
  ask = () => assert.fail("no model call for bad input");
  const cases = [
    [{ sentence: "  " }, 400, /Paste the sentence/],
    [{ sentence: "x".repeat(2001) }, 400, /under 2000/],
    [{ sourceName: "" }, 400, /which source/],
    [{ pdf: null }, 400, /Add the PDF/],
    [{ pdf: Buffer.from("hello") }, 415, /not a PDF/],
    [{ pdf: Buffer.alloc(20 * 1024 * 1024 + 1) }, 413, /over 20 MB/],
    [{ pdf: makePdf([[""]]) }, 422, /Could not read this source/],
  ];
  for (const [input, expected, message] of cases) {
    const { status, body } = await send(input);
    assert.equal(status, expected);
    assert.match(body.error, message);
  }
});

test("a failed model call gives a clear error and no verdict", async () => {
  ask = async () => { throw new VerdictServiceError("busy"); };
  const { status, body } = await send();
  assert.equal(status, 503);
  assert.deepEqual(Object.keys(body), ["error"]);
});

test("without an API key, passages are shown but no verdict", async () => {
  const result = await createChecker({ embedTexts: fakeEmbed })({ sentence: "Animals were tested.", sourceName: "Smith", pdf: mousePaper });
  assert.equal(result.verdict, null);
  assert.ok(result.passages.length > 0);
});

test("the same PDF is only read once", async () => {
  let batches = 0;
  const countingEmbed = (texts) => (texts.length > 1 && batches++, fakeEmbed(texts));
  const checkClaim = createChecker({ embedTexts: countingEmbed });
  const input = { sentence: "Animals were tested.", sourceName: "Smith", pdf: mousePaper };
  await checkClaim(input);
  await checkClaim({ ...input, sentence: "Weight rose." });
  assert.equal(batches, 1);
});
