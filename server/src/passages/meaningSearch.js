import { fileURLToPath } from "node:url";

const MODEL = "Xenova/bge-small-en-v1.5";
const CLAIM_PREFIX = "Represent this sentence for searching relevant passages: "; // this model expects it
const BATCH_SIZE = 16;

let loading;

/** Loads the language model once. The first run downloads it (about 130 MB) into .models. */
function loadModel() {
  loading ??= (async () => {
    const { pipeline, env } = await import("@huggingface/transformers");
    env.cacheDir = process.env.MODEL_DIR || fileURLToPath(new URL("../../.models", import.meta.url));
    return pipeline("feature-extraction", MODEL, { dtype: "fp32" });
  })();
  loading.catch(() => (loading = undefined)); // let the next request try again
  return loading;
}

/** Turns texts into vectors. Texts with similar meanings get vectors that point the same way. */
export async function embed(texts) {
  const model = await loadModel();
  // A batch is padded to its longest text, so grouping similar lengths saves work.
  const byLength = texts.map((_, i) => i).sort((a, b) => texts[a].length - texts[b].length);
  const vectors = [];
  for (let i = 0; i < byLength.length; i += BATCH_SIZE) {
    const batch = byLength.slice(i, i + BATCH_SIZE);
    const output = await model(batch.map((index) => texts[index]), { pooling: "cls", normalize: true });
    output.tolist().forEach((vector, k) => (vectors[batch[k]] = vector));
  }
  return vectors;
}

const dotProduct = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);

/** Scores every passage by how close its meaning is to the claim. */
export async function meaningScores(claim, vectors, embedTexts = embed) {
  const [claimVector] = await embedTexts([CLAIM_PREFIX + claim]);
  return vectors.map((vector) => dotProduct(claimVector, vector));
}
