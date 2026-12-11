import fs from "node:fs/promises";

const questionBank = JSON.parse(
  await fs.readFile(new URL("./question-bank.json", import.meta.url), "utf-8"),
);

const dataset = questionBank.map((item) => ({
  id: item.id,
  question: item.question,
  expectedAnswer: item.expected_answer,
  expectedSources: item.source_documents ?? [],
  expectedPages: item.source_pages ?? [],
  policyIds: item.policy_ids ?? [],
  answerable: item.type !== "unanswerable",

  relevantChunkIds: [],

  reviewed: false,
}));

await fs.writeFile(
  new URL("./dataset.json", import.meta.url),
  JSON.stringify(dataset, null, 2),
  "utf-8",
);

console.log("Total questions:", dataset.length);

console.log("Answerable:", dataset.filter((item) => item.answerable).length);

console.log("Unanswerable:", dataset.filter((item) => !item.answerable).length);
