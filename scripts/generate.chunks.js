import { readAllPDFs } from "#src/helper/readPdf.js";
import { chunkText } from "#src/helper/chunker.js";
import fs from "node:fs/promises";

async function generateChunks() {
  const documents = await readAllPDFs("./documents");

  const records = [];

  for (const document of documents) {
    const chunks = await chunkText(document.text, 350, 60);

    for (let i = 0; i < chunks.length; i++) {
      records.push({
        id: `${document.source}-p${document.page}-c${i}`,
        source: document.source,
        page: document.page,
        chunkIndex: i,
        text: chunks[i],
      });
    }
  }

  await fs.mkdir("./data", {
    recursive: true,
  });

  await fs.writeFile(
    "./data/chunks.json",
    JSON.stringify(records, null, 2),
    "utf-8",
  );

  console.log("Chunks generated successfully");
  console.log("Total chunks:", records.length);
}

generateChunks().catch(console.error);
