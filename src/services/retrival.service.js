import { generateEmbedding } from "#src/services/embedding.service.js";
import { index } from "#src/config/pinecone.js";
import "dotenv/config";

const THRESHOLD = Number(process.env.SIMILARITY_THRESHOLD ?? 0.6);

const TOP_K = Number(process.env.RETRIEVAL_TOP_K ?? 5);

export async function retrieveContext(question) {
  // 1. Generate query embedding
  const embedding = await generateEmbedding(question, true);

  // 2. Search Pinecone
  const response = await index.query({
    vector: embedding,
    topK: TOP_K,
    includeMetadata: true,
    includeValues: false,
  });

  const matches = response.matches ?? [];

  // 3. Filter irrelevant chunks
  const filteredMatches = matches.filter(
    (match) =>
      match.score >= THRESHOLD &&
      typeof match.metadata?.text === "string" &&
      match.metadata.text.trim(),
  );

  // 4. Display retrieval statistics
  console.log("Total retrieved:", matches.length);
  console.log("Accepted:", filteredMatches.length);
  console.log("Rejected:", matches.length - filteredMatches.length);

  // 5. Return relevant chunks
  return filteredMatches.map((match) => ({
    id: match.id,
    score: match.score,
    text: match.metadata.text,
    source: match.metadata.source,
    page: match.metadata.page,
  }));
}
