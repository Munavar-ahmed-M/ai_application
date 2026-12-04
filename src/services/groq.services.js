import groq from "#src/config/groq.js";
import { SYSTEM_PROMPT } from "#src/prompts/system.prompt.js";

export async function generateResponse(question, context = "", history = []) {
  const response = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL,

    messages: [
      {
        role: "system",
        content: SYSTEM_PROMPT,
      },

      ...history,

      {
        role: "user",
        content: `
          Retrieved policy context:
          ${context}

          Customer question:
          ${question}
        `,
      },
    ],

    temperature: 0.1,
    max_completion_tokens: 512,
    reasoning_effort: "none",
  });

  return response.choices[0].message.content;
}
