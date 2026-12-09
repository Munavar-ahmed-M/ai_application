export function reciprocalRankFusion(
  semanticResults,
  keywordResults,
  topK = 5,
) {
  const k = 60;
  const results = new Map();

  function addResults(items, searchType) {
    items.forEach((item, index) => {
      const rank = index + 1;

      const points = 1 / (k + rank);

      // Get existing chunk or create a new one
      const document = results.get(item.id) || {
        ...item,
        semanticScore: null,
        bm25Score: null,
        fusionScore: 0,
      };

      // Add RRF points
      document.fusionScore += points;

      // Preserve original scores
      if (searchType === "semantic") {
        document.semanticScore = item.score;
      }

      if (searchType === "keyword") {
        document.bm25Score = item.bm25Score;
      }

      results.set(item.id, document);
    });
  }

  addResults(semanticResults, "semantic");
  addResults(keywordResults, "keyword");

  return [...results.values()]
    .sort((a, b) => b.fusionScore - a.fusionScore)
    .slice(0, topK);
}
