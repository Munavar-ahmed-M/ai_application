import fs from "node:fs/promises";
import path from "node:path";
import { PDFParse } from "pdf-parse";

export async function readAllPDFs(folderPath) {
  const files = await fs.readdir(folderPath);

  const pdfFiles = files.filter((file) => file.toLowerCase().endsWith(".pdf"));

  const documents = [];

  for (const file of pdfFiles) {
    const filePath = path.join(folderPath, file);

    const buffer = await fs.readFile(filePath);

    const parser = new PDFParse({
      data: buffer,
    });

    try {
      const result = await parser.getText();

      for (const page of result.pages) {
        if (!page.text.trim()) continue;

        documents.push({
          source: file,
          page: page.num,
          text: page.text,
        });
      }

      console.log(`Extracted: ${file}`);
    } finally {
      await parser.destroy();
    }
  }

  return documents;
}
