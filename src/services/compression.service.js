import {
  splitIntoSentences,
  createSentenceGroups,
} from "#src/utils/compression.function.js";

import { rerankDocuments } from "#src/services/reranker.service.js";

const GROUP_SIZE = 3;
const GROUP_TOP_K = 2;
const MIN_SENTENCES = 9;

export async function compressChunk(question, chunk) {
  const sentences = splitIntoSentences(chunk.text);

  // 1. Avoid compressing short chunks
  if (sentences.length < MIN_SENTENCES) {
    return chunk;
  }

  // 2. Preserve structured policy lists and tables
  if (/^\s*(?:[-*•]|\d+[.)])\s|\|/m.test(chunk.text)) {
    return chunk;
  }

  // 3. Create sentence groups
  const groups = createSentenceGroups(sentences, GROUP_SIZE);

  // 4. Rerank sentence groups
  const rankedGroups = await rerankDocuments(question, groups, GROUP_TOP_K);

  // 5. Fall back if too few groups survive
  if (rankedGroups.length < GROUP_TOP_K) {
    return chunk;
  }

  // 6. Restore original order
  const selectedGroups = rankedGroups.sort((a, b) => a.position - b.position);

  // 7. Combine original passages
  const compressedText = selectedGroups
    .map((group) => group.text.trim())
    .join("\n[Excerpt omitted]\n");

  // 8. Avoid compression if there is no saving
  if (compressedText.length >= chunk.text.length) {
    return chunk;
  }

  return {
    ...chunk,
    originalLength: chunk.text.length,
    compressedLength: compressedText.length,
    compressed: true,
    text: compressedText,
  };
}

export async function compressContext(question, chunks) {
  const results = [];

  for (const chunk of chunks) {
    const compressedChunk = await compressChunk(question, chunk);

    results.push(compressedChunk);
  }

  return results;
}
