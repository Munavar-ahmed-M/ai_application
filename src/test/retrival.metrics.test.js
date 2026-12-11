import assert from "node:assert/strict";

import { evaluateRetrieval } from "#src/evalution/retrival.metrics.js";

const relevant = ["A", "B", "C", "D"];

const retrieved = ["A", "X", "B", "Y", "C"];

const results = evaluateRetrieval(retrieved, relevant, 5);

console.table(results);

assert.equal(results.precision, 0.6);
assert.equal(results.recall, 0.75);
assert.equal(results.hit, 1);
assert.equal(results.reciprocalRank, 1);

console.log("All evaluation tests passed");
