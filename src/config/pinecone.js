import { Pinecone } from "@pinecone-database/pinecone";
import "dotenv/config";

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

const description = await pc.indexes.describe(process.env.PINECONE_INDEX);

console.log("Connected index:", description.name);

export const index = pc.index({
  host: description.host,
  namespace: process.env.PINECONE_NAMESPACE,
});
