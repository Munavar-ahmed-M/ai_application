import groq from "#src/config/groq.js";
import { REWRITE_PROMPT } from "#src/prompts/rewrite.prompt.js";

export async function rewriteQuery(question, history = []) {
  // Skip rewriting for the first message
  if (history.length === 0) {
    return question;
  }

  const response = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL,

    messages: [
      {
        role: "system",
        content: REWRITE_PROMPT,
      },
      {
        role: "user",
        content: JSON.stringify({
          conversationHistory: history,
          currentQuestion: question,
        }),
      },
    ],

    temperature: 0,
    max_completion_tokens: 256,
    reasoning_effort: "none",
  });

  const rewrittenQuery = response.choices[0]?.message?.content?.trim();

  return rewrittenQuery || question;
}
