import { index } from "#src/config/pinecone.js";

const stats = await index.describeIndexStats();

console.log(JSON.stringify(stats, null, 2));
