import { reciprocalRankFusion } from "#src/services/fusion.service.js";

const semanticResults = [
  { id: "A", score: 0.85 },
  { id: "B", score: 0.79 },
  { id: "C", score: 0.65 },
];

const keywordResults = [
  { id: "B", bm25Score: 9.5 },
  { id: "D", bm25Score: 7.2 },
  { id: "A", bm25Score: 5.8 },
];

const results = reciprocalRankFusion(semanticResults, keywordResults);

console.table(results);
