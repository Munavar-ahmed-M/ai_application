import { readAllPDFs } from "#src/helper/readPdf.js";
import { chunkText } from "#src/helper/chunker.js";
import { generateEmbedding } from "#src/services/embedding.service.js";
import { index } from "#src/config/pinecone.js";

async function ingestDocuments() {
  const documents = await readAllPDFs("./documents");

  const records = [];

  for (const document of documents) {
    const chunks = await chunkText(document.text, 350, 60);

    for (let i = 0; i < chunks.length; i++) {
      const text = chunks[i];

      const embedding = await generateEmbedding(text);

      records.push({
        id: `${document.source}-p${document.page}-c${i}`,

        values: embedding,

        metadata: {
          source: document.source,
          page: document.page,
          chunkIndex: i,
          text,
        },
      });

      console.log(
        `Embedded: ${document.source} | Page ${document.page} | Chunk ${i}`,
      );
    }
  }

  console.log(`Total records to upload: ${records.length}`);
  // Upload records in batches

  const batchSize = 50;

  for (let i = 0; i < records.length; i += batchSize) {
    const batch = records.slice(i, i + batchSize);

    await index.upsert({
      records: batch,
    });

    console.log(`Uploaded ${batch.length} records`);
  }

  console.log("Ingestion completed");
  console.log("Total vectors:", records.length);
}

ingestDocuments().catch(console.error);
