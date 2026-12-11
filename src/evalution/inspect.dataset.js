import fs from "node:fs/promises";

const dataset = JSON.parse(
  await fs.readFile(new URL("./dataset.json", import.meta.url), "utf-8"),
);

const chunks = JSON.parse(
  await fs.readFile(
    new URL("../../data/chunks.json", import.meta.url),
    "utf-8",
  ),
);

const questionId = process.argv[2];

const item = dataset.find((q) => q.id === questionId);

if (!item) {
  throw new Error("Question ID not found");
}

console.log("Question:", item.question);
console.log("Expected answer:", item.expectedAnswer);
console.log("Policy IDs:", item.policyIds);

const candidates = chunks.filter((chunk) =>
  item.expectedSources.includes(chunk.source),
);

for (const chunk of candidates) {
  console.log("--------------------------");
  console.log("ID:", chunk.id);
  console.log("Source:", chunk.source);
  console.log("Page:", chunk.page);
  console.log("Text:", chunk.text);
}
