import { redis } from "#src/config/redis.js";

const MAX_MESSAGES = Number(process.env.MEMORY_MAX_MESSAGES ?? 10);

const TTL = Number(process.env.MEMORY_TTL_SECONDS ?? 86400);

if (
  !Number.isInteger(MAX_MESSAGES) ||
  MAX_MESSAGES < 2 ||
  MAX_MESSAGES % 2 !== 0 ||
  !Number.isInteger(TTL) ||
  TTL <= 0
) {
  throw new Error("Invalid memory configuration");
}

// 1. Generate session key
function getKey(sessionId) {
  return `rag:chat:${sessionId}`;
}

// 2. Retrieve conversation history
export async function getHistory(sessionId) {
  const key = getKey(sessionId);

  const messages = await redis.lRange(key, -MAX_MESSAGES, -1);

  return messages.map((message) => JSON.parse(message));
}

// 3. Store complete conversation exchange
export async function saveConversation(sessionId, question, answer) {
  const key = getKey(sessionId);

  const messages = [
    JSON.stringify({
      role: "user",
      content: question,
    }),

    JSON.stringify({
      role: "assistant",
      content: answer,
    }),
  ];

  await redis
    .multi()
    .rPush(key, messages)
    .lTrim(key, -MAX_MESSAGES, -1)
    .expire(key, TTL)
    .exec();
}

// 4. Clear conversation
export async function clearHistory(sessionId) {
  await redis.del(getKey(sessionId));
}

// 5. Get remaining session lifetime
export async function getSessionTTL(sessionId) {
  return redis.ttl(getKey(sessionId));
}
