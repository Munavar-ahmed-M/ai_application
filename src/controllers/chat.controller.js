import { generateResponse } from "#src/services/groq.services.js";
import { retrieveContext } from "#src/services/retrival.service.js";
import { getHistory, addMessage } from "#src/services/memory.service.js";
import { routeQuery } from "#src/services/router.service.js";

export async function chatController(req, res) {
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

    // 3. Get conversation history
    const history = getHistory(sessionId).slice(-10);

    // 4. Classify intent and rewrite query
    const { route, rewrittenQuery } = await routeQuery(question, history);

    console.log("Route:", route);
    console.log("Original query:", question);
    console.log("Rewritten query:", rewrittenQuery);

    let answer;
    let sources = [];

    // 5. Execute the appropriate pipeline
    switch (route) {
      case "rag": {
        const chunks = await retrieveContext(rewrittenQuery);

        // No relevant documents found
        if (chunks.length === 0) {
          answer =
            "I couldn't find enough relevant information in our policy documents to answer your question. Could you provide more details?";

          break;
        }

        // Construct the context
        const context = chunks
          .map(
            (chunk, i) => `
                Source ${i + 1}: ${chunk.source}
                Page: ${chunk.page}
                Content: ${chunk.text}
              `,
          )
          .join("\n\n");

        // Generate grounded response
        answer = await generateResponse(question, context, history);

        sources = chunks.map((chunk) => ({
          id: chunk.id,
          source: chunk.source,
          page: chunk.page,
          semanticScore: chunk.semanticScore,
          bm25Score: chunk.bm25Score,
          fusionScore: chunk.fusionScore,
        }));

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

    // 6. Store conversation
    addMessage(sessionId, "user", question);
    addMessage(sessionId, "assistant", answer);

    // 7. Return response
    return res.status(200).json({
      success: true,
      sessionId,
      question,
      route,
      rewrittenQuery,
      answer,
      sources,
    });
  } catch (error) {
    console.error("Chat error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate response",
    });
  }
}
