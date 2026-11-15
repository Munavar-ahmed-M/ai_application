import {
  generateAIStream,
  saveAIResponse,
} from "#src/services/gemini.services.js";

export async function streamChatController(req, res) {
  const { chatId, message } = req.body;

  if (!chatId || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      error: "chatId and message are required",
    });
  }

  let fullResponse = "";

  try {
    const { stream, history } = await generateAIStream(chatId, message);

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();
    let chunkNumber = 0;
    for await (const chunk of stream) {
      const text = chunk.text || "";

      chunkNumber++;
      console.log({
        chunk: chunkNumber,
        time: new Date().toISOString(),
        characters: text.length,
      });
      if (!text) continue;

      fullResponse += text;

      if (!res.destroyed) {
        res.write(text);
      }
    }

    saveAIResponse(chatId, history, fullResponse);

    if (!res.destroyed) {
      res.end();
    }
  } catch (error) {
    console.error("Stream error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        error: "Failed to generate response",
      });
    }

    if (!res.destroyed) {
      res.end("\n\n[Response interrupted]");
    }
  }
}
