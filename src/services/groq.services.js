import groq from "#src/config/groq.js";
import { SYSTEM_PROMPT } from "#src/prompts/system.prompt.js";

// export async function generateResponse(question, context = "", history = []) {
//   const response = await groq.chat.completions.create({
//     model: process.env.GROQ_MODEL,

//     messages: [
//       {
//         role: "system",
//         content: SYSTEM_PROMPT,
//       },

//       ...history,

//       {
//         role: "user",
//         content: `
//           Retrieved policy context:
//           ${context}

//           Customer question:
//           ${question}
//         `,
//       },
//     ],

//     temperature: 0.1,
//     max_completion_tokens: 512,
//     reasoning_effort: "none",
//   });

//   return response.choices[0].message.content;
// }

export async function generateResponse(
  question,
  context = "",
  history = [],
  { onDelta, signal } = {},
) {
  const messages = [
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
  ];

  const options = {
    model: process.env.GROQ_MODEL,
    messages,
    temperature: 0.1,
    max_completion_tokens: 512,
    reasoning_effort: "none",
  };

  // Normal response
  if (!onDelta) {
    const response = await groq.chat.completions.create(options, {
      signal,
    });

    return response.choices[0]?.message?.content || "";
  }

  // Streaming response
  const stream = await groq.chat.completions.create(
    {
      ...options,
      stream: true,
    },
    { signal },
  );

  let fullAnswer = "";

  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content || "";

    if (!text) continue;

    fullAnswer += text;

    onDelta(text);
  }

  return fullAnswer;
}
