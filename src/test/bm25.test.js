import { keywordSearch } from "#src/services/bm25.service.js";

const question = "Can I return my shoes after 25 days?";

const results = await keywordSearch(question, 5);

console.table(
  results.map((chunk) => ({
    id: chunk.id,
    source: chunk.source,
    page: chunk.page,
    score: chunk.bm25Score.toFixed(4),
  })),
);

console.log("\nBest matching chunk:");

console.log(results[0]?.text);
