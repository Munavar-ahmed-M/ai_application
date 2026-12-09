import fs from "node:fs/promises";
const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "i",
  "my",
  "you",
  "your",
  "can",
  "what",
  "how",
  "to",
  "of",
  "in",
  "for",
  "and",
]);

function tokenize(text) {
  const words =
    text.toLowerCase().match(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu) || [];

  return words.filter((word) => !STOP_WORDS.has(word));
}

function getTermFrequency(tokens) {
  const frequency = new Map();

  for (const token of tokens) {
    const count = frequency.get(token) || 0;

    frequency.set(token, count + 1);
  }

  return frequency;
}

function getDocumentFrequency(chunks) {
  const frequency = new Map();

  for (const chunk of chunks) {
    const tokens = tokenize(chunk.text);

    const uniqueWords = new Set(tokens);

    for (const word of uniqueWords) {
      const count = frequency.get(word) || 0;

      frequency.set(word, count + 1);
    }
  }

  return frequency;
}

function calculateIDF(totalDocuments, df) {
  return Math.log(1 + (totalDocuments - df + 0.5) / (df + 0.5));
}

function getAverageDocumentLength(chunks) {
  if (chunks.length === 0) return 0;

  let totalLength = 0;

  for (const chunk of chunks) {
    const tokens = tokenize(chunk.text);

    totalLength += tokens.length;
  }

  return totalLength / chunks.length;
}

function calculateAdjustedTF(tf, docLength, avgLength) {
  if (tf === 0 || avgLength === 0) return 0;

  const k1 = 1.2;
  const b = 0.75;

  // Compare current length with average length
  const lengthRatio = docLength / avgLength;

  // Calculate length adjustment
  const lengthAdjustment = 1 - b + b * lengthRatio;

  // Calculate numerator
  const numerator = tf * (k1 + 1);

  // Calculate denominator
  const denominator = tf + k1 * lengthAdjustment;

  return numerator / denominator;
}

async function loadChunks() {
  const data = await fs.readFile(
    new URL("../../data/chunks.json", import.meta.url),
    "utf-8",
  );

  return JSON.parse(data);
}
async function buildIndex() {
  const chunks = await loadChunks();

  const documentFrequency = new Map();

  let totalLength = 0;

  const documents = chunks.map((chunk) => {
    const tokens = tokenize(chunk.text);

    const termFrequency = getTermFrequency(tokens);

    totalLength += tokens.length;

    // Calculate document frequency
    for (const word of termFrequency.keys()) {
      const count = documentFrequency.get(word) || 0;

      documentFrequency.set(word, count + 1);
    }

    return {
      ...chunk,
      length: tokens.length,
      termFrequency,
    };
  });

  const totalDocuments = documents.length;

  const avgLength = totalDocuments > 0 ? totalLength / totalDocuments : 0;

  console.log("BM25 index initialized");
  console.log("Total chunks:", totalDocuments);
  console.log("Average document length:", avgLength);

  return {
    documents,
    documentFrequency,
    totalDocuments,
    avgLength,
  };
}

// Cache the index
let indexPromise;

function getIndex() {
  if (!indexPromise) {
    indexPromise = buildIndex().catch((error) => {
      indexPromise = undefined;
      throw error;
    });
  }

  return indexPromise;
}
function calculateBM25(keywords, document, index) {
  let score = 0;

  for (const keyword of keywords) {
    const tf = document.termFrequency.get(keyword) || 0;

    if (tf === 0) continue;

    const df = index.documentFrequency.get(keyword) || 0;

    const idf = calculateIDF(index.totalDocuments, df);

    const adjustedTF = calculateAdjustedTF(
      tf,
      document.length,
      index.avgLength,
    );

    score += idf * adjustedTF;
  }

  return score;
}
export { calculateBM25, tokenize, getIndex };
