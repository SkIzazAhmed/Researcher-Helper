import express from "express";
import multer from "multer";
import { UnreadableSourceError } from "./passages/index.js";
import { VerdictServiceError } from "./verdicts/claude.js";

const MAX_PDF_MB = 20; // FR01
const MAX_SENTENCE = 2000;
const MAX_SOURCE_NAME = 300;

/** An error that the user can fix. The message is shown to them. */
class InputError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function readInput({ body = {}, file }) {
  const sentence = body.sentence?.trim();
  const sourceName = body.sourceName?.trim();
  if (!sentence) throw new InputError(400, "Paste the sentence you want to check.");
  if (sentence.length > MAX_SENTENCE) throw new InputError(400, `Keep the sentence under ${MAX_SENTENCE} characters.`);
  if (!sourceName) throw new InputError(400, "Say which source the sentence cites, such as Xiao et al. (2017).");
  if (sourceName.length > MAX_SOURCE_NAME) throw new InputError(400, `Keep the source name under ${MAX_SOURCE_NAME} characters.`);
  if (!file) throw new InputError(400, "Add the PDF of the cited source.");
  // The file name and type come from the browser, so look at the contents instead.
  if (!file.buffer.subarray(0, 1024).includes("%PDF-")) throw new InputError(415, "That file is not a PDF.");
  return { sentence, sourceName, pdf: file.buffer };
}

export function createApp({ checkClaim, log = console.log }) {
  const app = express();
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_PDF_MB * 1024 * 1024, files: 1 } });

  app.post("/api/checks", upload.single("source"), async (req, res) => {
    const input = readInput(req);
    const started = Date.now();
    const result = await checkClaim(input);
    log(`check done: ${result.verdict ?? "passages only"}, ${Date.now() - started} ms`); // never log paper text
    res.json(result);
  });

  app.use("/api", (req, res) => res.status(404).json({ error: "Not found." }));

  // Express recognises an error handler by its four arguments.
  app.use((error, req, res, next) => {
    const [status, message] = describeError(error);
    if (status >= 500) log(`check failed: ${error.name}: ${error.message}`);
    res.status(status).json({ error: message });
  });

  return app;
}

function describeError(error) {
  if (error instanceof InputError) return [error.status, error.message];
  if (error.code === "LIMIT_FILE_SIZE") return [413, `That PDF is over ${MAX_PDF_MB} MB. Try a smaller file.`];
  if (error instanceof multer.MulterError) return [400, "The upload was not understood. Send one PDF."];
  if (error instanceof UnreadableSourceError) {
    return [422, "Could not read this source. It may be a scan or a damaged file. Try another PDF of the same paper."];
  }
  if (error instanceof VerdictServiceError) {
    return error.permanent
      ? [502, "The verdict service refused the request. Check the API key and credit on the server."]
      : [503, "Could not finish the check. Try again in a minute."];
  }
  return [500, "Something went wrong on our side. Try again."];
}
