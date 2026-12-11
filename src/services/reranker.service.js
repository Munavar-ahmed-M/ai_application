import { getReranker } from "#src/config/reranker.js";
import "dotenv/config";

export async function rerankDocuments(question, chunks, topK = 5) {
  if (chunks.length === 0) return [];

  // 1. Load cross-encoder
  const { tokenizer, model } = await getReranker();

  // 2. Prepare question-document pairs
  const questions = chunks.map(() => question);

  const documents = chunks.map((chunk) => chunk.text);

  // 3. Tokenize pairs
  const inputs = tokenizer(questions, {
    text_pair: documents,
    padding: true,
    truncation: true,
    max_length: 512,
  });

  // 4. Generate relevance scores
  const output = await model(inputs);

  const scores = Array.from(output.logits.data);

  // Validate model output
  if (scores.length !== chunks.length || !scores.every(Number.isFinite)) {
    throw new Error("Invalid reranking scores");
  }

  // 5. Assign scores
  const rankedChunks = chunks.map((chunk, index) => ({
    ...chunk,
    rerankScore: scores[index],
  }));

  // 6. Sort and return best chunks
  return rankedChunks
    .sort((a, b) => b.rerankScore - a.rerankScore)
    .slice(0, topK);
}
