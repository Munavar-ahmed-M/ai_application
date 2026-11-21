import { generateEmbedding } from "#src/services/local.embedding.service.js";

async function test() {
  const text = "A science fiction movie about space exploration";

  console.time("First embedding");

  const embedding = await generateEmbedding(text);

  console.timeEnd("First embedding");

  console.log("Dimensions:", embedding.length);
  console.log("Embedding:", embedding.slice(0, 10));

  console.time("Second embedding");

  await generateEmbedding("An astronaut travelling to Mars");

  console.timeEnd("Second embedding");
}

test().catch(console.error);
