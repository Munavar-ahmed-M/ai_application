import groq from "#src/config/groq.js";
import { ROUTER_PROMPT } from "#src/prompts/router.prompt.js";

const VALID_ROUTES = ["rag", "greeting", "memory", "out_of_scope", "action"];

export async function routeQuery(question, history = []) {
  const response = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL,

    messages: [
      {
        role: "system",
        content: ROUTER_PROMPT,
      },
      {
        role: "user",
        content: JSON.stringify({
          history,
          question,
        }),
      },
    ],

    temperature: 0,
    max_completion_tokens: 256,
    reasoning_effort: "none",

    response_format: {
      type: "json_object",
    },
  });

  const content = response.choices[0]?.message?.content;

  try {
    const result = JSON.parse(content);

    // Validate the route
    if (!VALID_ROUTES.includes(result?.route)) {
      throw new Error("Invalid route");
    }

    const rewrittenQuery =
      typeof result.rewrittenQuery === "string"
        ? result.rewrittenQuery.trim()
        : "";

    return {
      route: result.route,
      rewrittenQuery: rewrittenQuery || question,
    };
  } catch (error) {
    console.error("Router parsing error:", error.message);

    // Fall back to standard RAG
    return {
      route: "rag",
      rewrittenQuery: question,
    };
  }
}
