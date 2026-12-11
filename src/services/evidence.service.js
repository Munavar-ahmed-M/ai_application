import groq from "#src/config/groq.js";
import { EVIDENCE_PROMPT } from "#src/prompts/evidence.prompt.js";

export async function validateEvidence(question, chunks) {
  // 1. Check whether documents exist
  if (chunks.length === 0) {
    return {
      sufficient: false,
      reason: "No documents retrieved",
    };
  }

  // 2. Prepare context
  const context = chunks.map((chunk) => ({
    id: chunk.id,
    source: chunk.source,
    page: chunk.page,
    text: chunk.text,
  }));

  // 3. Send question and context to Groq
  const response = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL,

    messages: [
      {
        role: "system",
        content: EVIDENCE_PROMPT,
      },
      {
        role: "user",
        content: JSON.stringify({
          question,
          context,
        }),
      },
    ],

    temperature: 0,
    max_completion_tokens: 512,

    response_format: {
      type: "json_object",
    },
  });

  // 4. Extract response
  const content = response.choices[0]?.message?.content;

  if (!content) {
    throw new Error("Empty evidence validation response");
  }

  // 5. Convert JSON string into an object
  const result = JSON.parse(content);

  // 6. Validate the response structure
  if (
    typeof result?.sufficient !== "boolean" ||
    typeof result?.reason !== "string"
  ) {
    throw new Error("Invalid evidence validation response");
  }

  return {
    sufficient: result.sufficient,
    reason: result.reason,
  };
}
