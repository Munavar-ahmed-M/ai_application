import { generateResponse } from "#src/services/groq.services.js";

try {
  const response = await generateResponse("Explain RAG in simple terms.");

  console.log(response);
} catch (error) {
  console.error(error.message);
}
