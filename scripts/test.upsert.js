import { index } from "#src/config/pinecone.js";
const embedding = Array(768).fill(0.1);

await index.upsert({
  records: [
    {
      id: "test-001",
      values: embedding,
      metadata: {
        text: "Customers can return shoes within 30 days.",
        source: "test.pdf",
        page: 1,
      },
    },
  ],
});

console.log("Vector uploaded successfully!");
