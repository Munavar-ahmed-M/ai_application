import { pipeline, env } from "@huggingface/transformers";
import { fileURLToPath } from "node:url";

env.cacheDir = fileURLToPath(new URL("../../.model-cache/", import.meta.url));

const MODEL = "Xenova/all-MiniLM-L6-v2";

let extractorPromise;

async function getExtractor() {
  if (!extractorPromise) {
    console.log("Loading embedding model...");

    extractorPromise = pipeline("feature-extraction", MODEL, {
      device: "cpu",
      dtype: "q8",
    }).catch((error) => {
      extractorPromise = undefined;
      throw error;
    });
  }

  return extractorPromise;
}

export async function generateEmbedding(text) {
  const extractor = await getExtractor();

  const output = await extractor(text, {
    pooling: "mean",
    normalize: true,
  });

  return Array.from(output.data);
}
