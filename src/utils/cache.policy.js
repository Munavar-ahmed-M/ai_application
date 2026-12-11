import { normalizeQuestion } from "#src/utils/cache.function.js";

const PUBLIC_QUESTIONS = new Set([
  "what is the standard return period?",
  "what is the return period?",
  "how many days do customers have to return a product?",
  "what is the return pickup charge?",
  "how much does return pickup cost?",
  "what is the standard refund processing time?",
]);

export function isCacheable(question, history) {
  // Avoid caching conversations with personal context
  if (history.length > 0) {
    return false;
  }

  return PUBLIC_QUESTIONS.has(normalizeQuestion(question));
}
