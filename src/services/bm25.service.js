import {
  calculateBM25,
  tokenize,
  getIndex,
} from "#src/utils/bm25.functions.js";

// 9. Main keyword search function
export async function keywordSearch(question, topK = 10) {
  const index = await getIndex();

  const keywords = [...new Set(tokenize(question))];

  console.log("Keywords:", keywords);
  const results = [];

  for (const document of index.documents) {
    const score = calculateBM25(keywords, document, index);

    if (score > 0) {
      results.push({
        id: document.id,
        source: document.source,
        page: document.page,
        text: document.text,
        bm25Score: score,
      });
    }
  }

  return results.sort((a, b) => b.bm25Score - a.bm25Score).slice(0, topK);
}
