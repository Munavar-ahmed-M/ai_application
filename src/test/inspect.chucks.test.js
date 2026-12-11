import fs from "node:fs/promises";

const data = await fs.readFile(
  new URL("../../data/chunks.json", import.meta.url),
  "utf-8",
);

const chunks = JSON.parse(data);

const results = chunks.filter(
  (chunk) =>
    chunk.source === "04_return_policy.pdf" ||
    chunk.source === "05_refund_policy.pdf",
);

for (const chunk of results) {
  console.log("-------------------------");
  console.log("ID:", chunk.id);
  console.log("Source:", chunk.source);
  console.log("Page:", chunk.page);
  console.log("Text:", chunk.text);
}
