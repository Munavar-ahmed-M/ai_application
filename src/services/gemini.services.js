import ai from "#src/config/gemini.js";

const conversations = new Map();

const systemPrompt = `
You are a helpful AI assistant.

Rules:
- Give clear and simple answers.
- Explain difficult concepts with examples.
- Remember the conversation context.
`;

export async function generateAIStream(chatId, message) {
  // Get existing history or create a new one
  const history = conversations.get(chatId) || [];

  // Add the new user message
  history.push({
    role: "user",
    parts: [{ text: message }],
  });

  const stream = await ai.models.generateContentStream({
    model: "gemini-3.5-flash-lite",
    contents: history,
    config: {
      systemInstruction: systemPrompt,
    },
  });

  return { stream, history };
}

export function saveAIResponse(chatId, history, responseText) {
  history.push({
    role: "model",
    parts: [{ text: responseText }],
  });

  conversations.set(chatId, history);
}
