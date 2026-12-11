import { generateResponse } from "#src/services/groq.services.js";
import { retrieveContext } from "#src/services/retrival.service.js";
import { getHistory, saveConversation } from "#src/services/memory.service.js";
import { routeQuery } from "#src/services/router.service.js";
import { validateEvidence } from "#src/services/evidence.service.js";
import { compressContext } from "#src/services/compression.service.js";
import { initializeSSE } from "#src/utils/sse.function.js";
import { findCachedAnswer, cacheAnswer } from "#src/services/cache.service.js";
import { isCacheable } from "#src/utils/cache.policy.js";
export async function chatController(req, res) {
  let sse = null;
  let streamed = false;
  try {
    const { question, sessionId } = req.body;

    // 1. Validate question
    if (typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }

    // 2. Validate session ID
    if (typeof sessionId !== "string" || !sessionId.trim()) {
      return res.status(400).json({
        success: false,
        message: "Session ID is required",
      });
    }

    // Setup the Stremming Server-Sent Events (SSE)
    const wantsStreaming = req.get("accept")?.includes("text/event-stream");

    if (wantsStreaming) {
      sse = initializeSSE(res);

      sse.send("status", {
        stage: "processing",
      });
    }
    // 3. Get conversation history
    const history = await getHistory(sessionId);
    console.log("History:", history);
    console.log("Is array:", Array.isArray(history));
    // 4. Classify intent and rewrite query
    const { route, rewrittenQuery } = await routeQuery(question, history);

    console.log("Route:", route);
    console.log("Original query:", question);
    console.log("Rewritten query:", rewrittenQuery);

    let answer;
    let sources = [];
    let cacheStatus = "bypass";
    // 5. Execute the appropriate pipeline
    switch (route) {
      case "rag": {
        const cacheable = isCacheable(question, history);

        let cacheResult = null;

        if (cacheable) {
          sse?.send("status", {
            stage: "checking_cache",
          });

          try {
            cacheResult = await findCachedAnswer(question);

            cacheStatus = cacheResult.type;
          } catch (error) {
            console.error("Cache lookup failed:", error.message);
          }
        }

        if (sse?.signal.aborted) {
          return;
        }

        // Return cached answer if available
        if (cacheResult?.entry) {
          answer = cacheResult.entry.answer;

          sources = cacheResult.entry.sources;

          console.log("Cache hit:", cacheResult.type);

          break;
        }

        console.log("Cache status:", cacheStatus);

        sse?.send("status", {
          stage: "retrieving",
        });

        // 1. Hybrid search + Reranking
        const chunks = await retrieveContext(rewrittenQuery);

        // 2. Check retrieved chunks
        if (chunks.length === 0) {
          answer =
            "I couldn't find enough information in our policy documents.";

          break;
        }
        sse?.send("status", {
          stage: "compressing",
        });
        // 1. Compress the retrieved chunks
        let finalChunks = await compressContext(rewrittenQuery, chunks);

        sse?.send("status", {
          stage: "validating",
        });
        // 2. Evidence validation
        let validation = await validateEvidence(rewrittenQuery, finalChunks);

        console.log("Evidence validation:", validation);

        // 3. Check whether compression occurred
        const wasCompressed = finalChunks.some(
          (chunk) => chunk.compressed === true,
        );

        // 4. Fall back to original context if necessary
        if (!validation.sufficient && wasCompressed) {
          console.log(
            "Compressed evidence insufficient. Using original chunks.",
          );

          finalChunks = chunks;

          validation = await validateEvidence(rewrittenQuery, finalChunks);
        }
        // 4. Check whether evidence is sufficient
        if (!validation.sufficient) {
          answer =
            "I couldn't verify this information from our available policy documents. Please contact customer support.";

          break;
        }

        // 5. Build context
        const context = finalChunks
          .map(
            (chunk, index) => `
              Source ${index + 1}: ${chunk.source}
              Page: ${chunk.page}
              Content: ${chunk.text}
            `,
          )
          .join("\n\n");
        sse?.send("status", {
          stage: "generating",
        });

        if (sse?.signal.aborted) {
          return;
        }
        // 6. Generate final answer
        answer = await generateResponse(question, context, history, {
          signal: sse?.signal,

          onDelta: sse
            ? (text) => {
                streamed = true;
                sse.send("token", { text });
              }
            : undefined,
        });

        // 7. Prepare sources
        sources = chunks.map((chunk) => ({
          id: chunk.id,
          source: chunk.source,
          page: chunk.page,
          semanticScore: chunk.semanticScore,
          bm25Score: chunk.bm25Score,
          fusionScore: chunk.fusionScore,
          rerankScore: chunk.rerankScore,
        }));
        if (
          cacheable &&
          cacheResult?.type === "miss" &&
          cacheResult.embedding &&
          typeof answer === "string" &&
          answer.trim() &&
          !sse?.signal.aborted
        ) {
          try {
            await cacheAnswer(question, answer, sources, cacheResult.embedding);

            console.log("Answer cached successfully");
          } catch (error) {
            console.error("Cache write failed:", error.message);
          }
        }
        break;
      }

      case "greeting": {
        answer =
          "Happy to help! I'm ShopHarbor's customer support assistant. Let me know if you have any questions about our store.";

        break;
      }

      case "memory": {
        answer = await generateResponse(question, "", history);

        break;
      }

      case "out_of_scope": {
        answer =
          "I'm here to help with ShopHarbor-related questions, including shipping, returns, refunds and other store policies.";

        break;
      }

      case "action": {
        answer =
          "I cannot directly perform order operations at the moment, but I can explain the relevant policies and guide you through the process.";

        break;
      }

      default: {
        answer = "Could you please clarify your question?";
      }
    }
    if (sse?.signal.aborted) {
      return;
    }
    // 6. Store conversation
    await saveConversation(sessionId, question, answer);

    // 7. Return response
    const payload = {
      success: true,
      sessionId,
      question,
      route,
      rewrittenQuery,
      answer,
      sources,
      cache: cacheStatus,
    };

    if (sse) {
      // For greetings, fallback messages and other
      // responses that were not streamed
      if (!streamed) {
        sse.send("token", {
          text: answer,
        });
      }

      sse.send("done", payload);

      return res.end();
    }

    return res.status(200).json(payload);
  } catch (error) {
    if (sse?.signal.aborted) {
      return;
    }

    console.error("Chat error:", error);

    if (sse) {
      sse.send("error", {
        message: "Unable to complete the response.",
      });

      return res.end();
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
