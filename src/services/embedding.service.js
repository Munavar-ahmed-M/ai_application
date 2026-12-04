import { getEmbeddingModel } from "#src/config/embedding.js";

export async function generateEmbedding(text, isQuery = false) {
  const extractor = await getEmbeddingModel();

  const input = isQuery
    ? `Represent this sentence for searching relevant passages: ${text}`
    : text;

  const output = await extractor(input, {
    pooling: "cls",
    normalize: true,
  });

  const embedding = Array.from(output.data);

  if (embedding.length !== 768) {
    throw new Error("Invalid embedding dimension");
  }

  return embedding;
}
