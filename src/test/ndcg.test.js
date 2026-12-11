import assert from "node:assert/strict";

import { ndcgAtK } from "#src/evalution/retrival.metrics.js";

const relevant = ["A", "B", "C"];

const searchA = ["A", "B", "X", "C", "Y"];

const searchB = ["A", "X", "Y", "B", "C"];

const ideal = ["A", "B", "C", "X", "Y"];

const irrelevant = ["X", "Y", "Z"];

console.table({
  searchA: ndcgAtK(searchA, relevant, 5),
  searchB: ndcgAtK(searchB, relevant, 5),
  ideal: ndcgAtK(ideal, relevant, 5),
  irrelevant: ndcgAtK(irrelevant, relevant, 5),
});

assert.equal(ndcgAtK(ideal, relevant, 5), 1);

assert.equal(ndcgAtK(irrelevant, relevant, 5), 0);

assert.ok(ndcgAtK(searchA, relevant, 5) > ndcgAtK(searchB, relevant, 5));

console.log("All NDCG tests passed");
