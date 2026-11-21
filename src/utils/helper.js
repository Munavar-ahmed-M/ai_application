import fs from "node:fs";
import { parse } from "csv-parse";

export async function readCSV(filepath) {
  const records = [];
  const parser = fs.createReadStream(filepath).pipe(
    parse({
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true,
      cast: true,
    }),
  );
  for await (const record of parser) {
    // Process each row as it streams in
    records.push(record);
  }
  return records;
}
