import { getEmbeddingModel } from "#src/config/embedding.js";

export async function chunkText(text, chunkSize = 350, overlap = 60) {
  if (chunkSize < 1 || chunkSize > 510) {
    throw new Error("Invalid chunk size");
  }

  if (overlap < 0 || overlap >= chunkSize) {
    throw new Error("Invalid overlap");
  }

  const extractor = await getEmbeddingModel();

  const tokenizer = extractor.tokenizer;

  const words = text.trim().split(/\s+/).filter(Boolean);

  const chunks = [];

  const countTokens = (value) =>
    tokenizer.encode(value, {
      add_special_tokens: false,
    }).length;

  let start = 0;

  while (start < words.length) {
    let end = start;

    // Add words until the token limit is reached
    while (end < words.length) {
      const candidate = words.slice(start, end + 1).join(" ");

      if (countTokens(candidate) > chunkSize) {
        break;
      }

      end++;
    }

    if (end === start) {
      throw new Error("A word exceeds the chunk limit");
    }

    chunks.push(words.slice(start, end).join(" "));

    if (end === words.length) {
      break;
    }

    // Find trailing words for the overlap
    let nextStart = end;

    while (nextStart > start + 1) {
      const candidate = words.slice(nextStart - 1, end).join(" ");

      if (countTokens(candidate) > overlap) {
        break;
      }

      nextStart--;
    }

    start = nextStart;
  }

  return chunks;
}
