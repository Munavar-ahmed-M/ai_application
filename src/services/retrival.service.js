import { generateEmbedding } from "#src/services/embedding.service.js";
import { index } from "#src/config/pinecone.js";
import { keywordSearch } from "#src/services/bm25.service.js";
import { reciprocalRankFusion } from "#src/services/fusion.service.js";

import "dotenv/config";

const THRESHOLD = Number(process.env.SIMILARITY_THRESHOLD ?? 0.6);

const SEMANTIC_TOP_K = Number(process.env.SEMANTIC_TOP_K ?? 10);

const KEYWORD_TOP_K = Number(process.env.KEYWORD_TOP_K ?? 10);

const FINAL_TOP_K = Number(process.env.RETRIEVAL_TOP_K ?? 5);

// 1. Semantic search
export async function semanticSearch(question) {
  const embedding = await generateEmbedding(question, true);

  const response = await index.query({
    vector: embedding,
    topK: SEMANTIC_TOP_K,
    includeMetadata: true,
    includeValues: false,
  });

  const matches = response.matches ?? [];

  return matches
    .filter(
      (match) =>
        match.score >= THRESHOLD &&
        typeof match.metadata?.text === "string" &&
        match.metadata.text.trim(),
    )
    .map((match) => ({
      id: match.id,
      score: match.score,
      text: match.metadata.text,
      source: match.metadata.source,
      page: match.metadata.page,
    }))
    .sort((a, b) => b.score - a.score);
}

// 2. Hybrid search
export async function retrieveContext(question) {
  const [semanticResults, keywordResults] = await Promise.all([
    semanticSearch(question),
    keywordSearch(question, KEYWORD_TOP_K),
  ]);

  // 3. Combine results
  const finalResults = reciprocalRankFusion(
    semanticResults,
    keywordResults,
    FINAL_TOP_K,
  );

  console.log("Semantic matches:", semanticResults.length);
  console.log("Keyword matches:", keywordResults.length);
  console.log("Final matches:", finalResults.length);

  console.table(
    finalResults.map((chunk) => ({
      source: chunk.source,
      page: chunk.page,
      semantic: chunk.semanticScore,
      bm25: chunk.bm25Score,
      fusion: chunk.fusionScore,
    })),
  );

  return finalResults;
}
