import { generateEmbedding } from "#src/services/embedding.service.js";

const vector = await generateEmbedding("Can I return my shoes?", true);

console.log("Dimensions:", vector.length);
console.log("Sample:", vector.slice(0, 5));
