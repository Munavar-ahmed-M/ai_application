import { generateEmbedding } from "#src/services/embedding.service.js";
import { index } from "#src/config/pinecone.js";

export async function retrieveContext(question) {
  const embedding = await generateEmbedding(question, true);

  const response = await index.query({
    vector: embedding,
    topK: 5,
    includeMetadata: true,
    includeValues: false,
  });
  console.log("Retrieved context:", response.matches);
}
