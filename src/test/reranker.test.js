import { rerankDocuments } from "#src/services/reranker.service.js";

const question = "Can I return a bag that I purchased yesterday?";

const chunks = [
  {
    id: "A",
    text: "Bags can be returned within 30 days of delivery.",
  },
  {
    id: "B",
    text: "Customers can return eligible unused products within 30 days.",
  },
  {
    id: "C",
    text: "Bags are available in different colours.",
  },
  {
    id: "D",
    text: "Express delivery costs INR 199.",
  },
  {
    id: "E",
    text: "The capital of India is New Delhi.",
  },
];

const results = await rerankDocuments(question, chunks, 5);

console.table(
  results.map((chunk) => ({
    id: chunk.id,
    text: chunk.text,
    score: chunk.rerankScore,
  })),
);
