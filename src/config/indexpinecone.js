import { Pinecone } from "@pinecone-database/pinecone";
import "dotenv/config";

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

async function createIndex() {
  const result = await pc.indexes.create({
    name: "ecommerce-rag-vectors",

    schema: {
      fields: {
        _values: {
          type: "dense_vector",
          dimension: 768,
          metric: "cosine",
        },
      },
    },

    deployment: {
      deploymentType: "managed",
      cloud: "aws",
      region: "us-east-1",
    },

    waitUntilReady: true,
  });

  console.log(result);
}

createIndex().catch(console.error);
