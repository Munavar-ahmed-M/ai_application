import { redis, connectRedis } from "#src/config/redis.js";

import {
  getHistory,
  saveConversation,
  clearHistory,
  getSessionTTL,
} from "#src/services/memory.service.js";

await connectRedis();

const sessionId = "redis-test-001";

try {
  await clearHistory(sessionId);

  await saveConversation(
    sessionId,
    "Can I return my bag?",
    "Eligible bags can be returned within 30 days.",
  );

  await saveConversation(
    sessionId,
    "How much will it cost?",
    "Return pickup costs INR 99.",
  );

  const history = await getHistory(sessionId);

  console.table(history);

  console.log("TTL:", await getSessionTTL(sessionId));
} finally {
  await redis.close();
}
