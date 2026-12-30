import { ANSWER_SCHEMA, INSTRUCTIONS, buildMessage } from "./prompt.js";

const API_URL = "https://api.anthropic.com/v1/messages";
const API_VERSION = "2026-10-21";
const MAX_ATTEMPTS = 4;
const TIMEOUT_MS = 60_000;

/** The model could not give a verdict. `permanent` means that trying again will not help. */
export class VerdictServiceError extends Error {
  constructor(message, { permanent = false, cause } = {}) {
    super(message, { cause });
    this.permanent = permanent;
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Asks Claude for a verdict. Retries when the service is busy or unreachable. */
export async function askClaude(check, { apiKey, model, fetchFn = fetch, retryDelay = 1500 }) {
  const request = {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": API_VERSION },
    body: JSON.stringify({
      model,
      max_tokens: 8000,
      system: INSTRUCTIONS,
      messages: [{ role: "user", content: buildMessage(check) }],
      output_config: { format: { type: "json_schema", schema: ANSWER_SCHEMA } },
    }),
  };

  let lastError;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    if (attempt > 1) await sleep(retryDelay * (attempt - 1));
    let response, body;
    try {
      response = await fetchFn(API_URL, { ...request, signal: AbortSignal.timeout(TIMEOUT_MS) });
      body = await response.json();
    } catch (cause) {
      lastError = new VerdictServiceError("The verdict service could not be reached.", { cause });
      continue;
    }
    if (response.ok) return readAnswer(body);
    lastError = new VerdictServiceError(body.error?.message ?? `The verdict service returned ${response.status}.`);
    if (response.status !== 429 && response.status < 500) {
      lastError.permanent = true;
      break;
    }
  }
  throw lastError;
}

function readAnswer(body) {
  const text = body.content?.filter((block) => block.type === "text").at(-1)?.text;
  // The answer can be cut short or refused, so check the reason before reading it.
  if (body.stop_reason !== "end_turn" || !text) {
    throw new VerdictServiceError(`The model gave no usable answer (${body.stop_reason}).`);
  }
  try {
    return { ...JSON.parse(text), usage: body.usage };
  } catch {
    throw new VerdictServiceError("The model's answer was not valid JSON."); // leaves the text out of the logs
  }
}
