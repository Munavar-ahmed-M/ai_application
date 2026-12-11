import fs from "node:fs/promises";
import { performance } from "node:perf_hooks";

import { semanticSearch } from "#src/services/retrival.service.js";

import { keywordSearch } from "#src/services/bm25.service.js";

import { reciprocalRankFusion } from "#src/services/fusion.service.js";

import { rerankDocuments } from "#src/services/reranker.service.js";

import { evaluateRetrieval } from "#src/evalution/retrival.metrics.js";

const TOP_K = 5;
const CANDIDATE_K = 10;

const dataset = JSON.parse(
  await fs.readFile(new URL("./dataset.json", import.meta.url), "utf-8"),
);
console.log("Total questions:", dataset.length);

console.log(
  "Answerable questions:",
  dataset.filter((item) => item.answerable).length,
);

console.log(
  "Reviewed questions:",
  dataset.filter((item) => item.reviewed).length,
);

console.log(
  "Labelled questions:",
  dataset.filter((item) => item.relevantChunkIds.length > 0).length,
);
// 1. Select manually labelled questions
const testCases = dataset.filter(
  (item) =>
    item.answerable && item.reviewed && item.relevantChunkIds.length > 0,
);

if (testCases.length === 0) {
  throw new Error("No labelled evaluation questions");
}

console.log(`Evaluating ${testCases.length} answerable questions`);

// 2. Hybrid search without reranking
async function hybridSearch(question, topK) {
  const [semantic, keywords] = await Promise.all([
    semanticSearch(question),
    keywordSearch(question, CANDIDATE_K),
  ]);

  return reciprocalRankFusion(semantic, keywords, topK);
}

// 3. Define the retrieval methods
const methods = {
  semantic: async (question) => {
    return semanticSearch(question);
  },

  bm25: async (question) => {
    return keywordSearch(question, TOP_K);
  },

  hybrid: async (question) => {
    return hybridSearch(question, TOP_K);
  },

  reranking: async (question) => {
    const candidates = await hybridSearch(question, CANDIDATE_K);

    return rerankDocuments(question, candidates, TOP_K);
  },
};

// 4. Warm up models before measuring latency
for (const search of Object.values(methods)) {
  await search("What is the return policy?");
}

// 5. Store individual evaluation results
const results = [];

for (const test of testCases) {
  console.log("Evaluating:", test.id);

  for (const [method, search] of Object.entries(methods)) {
    const start = performance.now();

    const chunks = await search(test.question);

    const latency = performance.now() - start;

    const retrievedIds = chunks.map((chunk) => chunk.id);

    const metrics = evaluateRetrieval(
      retrievedIds,
      test.relevantChunkIds,
      TOP_K,
    );

    results.push({
      questionId: test.id,
      method,
      retrievedIds,
      ...metrics,
      latency,
    });
  }
}

// 6. Calculate average metrics
function average(rows, field) {
  return rows.reduce((sum, row) => sum + row[field], 0) / rows.length;
}

const summary = Object.keys(methods).map((method) => {
  const rows = results.filter((result) => result.method === method);

  return {
    method,
    questions: rows.length,

    precision: average(rows, "precision").toFixed(4),
    recall: average(rows, "recall").toFixed(4),
    hitRate: average(rows, "hit").toFixed(4),

    mrr: average(rows, "reciprocalRank").toFixed(4),

    ndcg: average(rows, "ndcg").toFixed(4),

    latencyMs: average(rows, "latency").toFixed(2),
  };
});

console.table(summary);

// 7. Save the evaluation report
await fs.writeFile(
  new URL("./retrieval.report.json", import.meta.url),
  JSON.stringify({ summary, results }, null, 2),
);

console.log("Evaluation report generated");
