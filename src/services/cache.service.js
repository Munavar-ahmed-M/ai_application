import { createHash } from "node:crypto";

import { redis } from "#src/config/redis.js";

import { generateEmbedding } from "#src/services/embedding.service.js";

import {
  cosineSimilarity,
  normalizeQuestion,
} from "#src/utils/cache.function.js";

import { validateCacheMatch } from "#src/services/cache-validation.service.js";

const TTL = Number(process.env.CACHE_TTL_SECONDS ?? 3600);

const THRESHOLD = Number(process.env.CACHE_SIMILARITY_THRESHOLD ?? 0.92);

const MAX_ENTRIES = Number(process.env.CACHE_MAX_ENTRIES ?? 100);

const VERSION = process.env.CACHE_VERSION ?? "v1";

const PREFIX = `rag:cache:${VERSION}`;

const INDEX_KEY = `${PREFIX}:index`;

// Generate an exact-match Redis key
function getCacheKey(question) {
  const hash = createHash("sha256")
    .update(normalizeQuestion(question))
    .digest("hex");

  return `${PREFIX}:answer:${hash}`;
}

// 1. Find a cached answer
export async function findCachedAnswer(question) {
  // Exact cache lookup
  const key = getCacheKey(question);

  const exactMatch = await redis.get(key);

  if (exactMatch) {
    return {
      type: "exact",
      entry: JSON.parse(exactMatch),
    };
  }

  // Generate query embedding
  const embedding = Array.from(await generateEmbedding(question, true));

  // Retrieve recent cache entry keys
  const keys = await redis.lRange(INDEX_KEY, 0, MAX_ENTRIES - 1);

  if (keys.length === 0) {
    return {
      type: "miss",
      embedding,
    };
  }

  // Fetch cached entries in one operation
  const values = await redis.mGet(keys);

  let bestMatch = null;
  let bestScore = -Infinity;

  for (const value of values) {
    // Ignore expired cache entries
    if (!value) continue;

    const entry = JSON.parse(value);

    const similarity = cosineSimilarity(embedding, entry.embedding);

    if (similarity > bestScore) {
      bestScore = similarity;
      bestMatch = entry;
    }
  }

  console.log("Best cache similarity:", bestScore);

  // Check semantic similarity
  if (bestMatch && bestScore >= THRESHOLD) {
    const equivalent = await validateCacheMatch(
      question,
      bestMatch.question,
      bestMatch.answer,
    );

    if (equivalent) {
      return {
        type: "semantic",
        similarity: bestScore,
        entry: bestMatch,
      };
    }
  }

  return {
    type: "miss",
    embedding,
  };
}

// 2. Save an answer
export async function cacheAnswer(question, answer, sources, embedding) {
  const key = getCacheKey(question);

  const entry = {
    question,
    answer,
    sources,
    embedding,
    createdAt: Date.now(),
  };

  await redis
    .multi()
    .set(key, JSON.stringify(entry), { EX: TTL })
    .lRem(INDEX_KEY, 0, key)
    .lPush(INDEX_KEY, key)
    .lTrim(INDEX_KEY, 0, MAX_ENTRIES - 1)
    .expire(INDEX_KEY, TTL)
    .exec();
}
