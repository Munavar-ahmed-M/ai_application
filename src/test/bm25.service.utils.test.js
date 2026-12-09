const chunks = [
  {
    id: "A",
    text: "Return shoes return products",
  },
  {
    id: "B",
    text: "Return headphones",
  },
  {
    id: "C",
    text: "Refund payment",
  },
];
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

const tokens = tokenize(chunks[0].text);

console.log("Tokens:", tokens);

console.log("TF:", getTermFrequency(tokens));

console.log("DF:", getDocumentFrequency(chunks));

function calculateIDF(totalDocuments, df) {
  return Math.log(1 + (totalDocuments - df + 0.5) / (df + 0.5));
}

console.log(calculateIDF(3, 2)); // return
console.log(calculateIDF(3, 1)); // shoes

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

console.log(getAverageDocumentLength(chunks));

function calculateBM25(
  question,
  chunk,
  totalDocuments,
  documentFrequency,
  avgLength,
) {
  const keywords = [...new Set(tokenize(question))];

  const tokens = tokenize(chunk.text);

  const termFrequency = getTermFrequency(tokens);

  let score = 0;

  for (const keyword of keywords) {
    // How many times does the word appear?
    const tf = termFrequency.get(keyword) || 0;

    // Skip if the keyword does not exist
    if (tf === 0) continue;

    // How many chunks contain this keyword?
    const df = documentFrequency.get(keyword) || 0;

    // Calculate word importance
    const idf = calculateIDF(totalDocuments, df);

    // Calculate adjusted word frequency
    const adjustedTF = calculateAdjustedTF(tf, tokens.length, avgLength);

    // Add the keyword score
    score += idf * adjustedTF;
  }

  return score;
}

const question = "Can I return my shoes?";

const documentFrequency = getDocumentFrequency(chunks);

const avgLength = getAverageDocumentLength(chunks);

const results = chunks.map((chunk) => {
  const score = calculateBM25(
    question,
    chunk,
    chunks.length,
    documentFrequency,
    avgLength,
  );

  return {
    id: chunk.id,
    text: chunk.text,
    score,
  };
});

results.sort((a, b) => b.score - a.score);

console.table(results);
