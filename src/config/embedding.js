import { pipeline } from "@huggingface/transformers";

let extractorPromise;

// Load model only once per process
export function getEmbeddingModel() {
  if (!extractorPromise) {
    extractorPromise = pipeline(
      "feature-extraction",
      "Xenova/bge-base-en-v1.5",
      {
        device: "cpu",
        dtype: "q8",
      },
    );
  }

  return extractorPromise;
}
