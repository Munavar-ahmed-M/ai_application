import fs from "node:fs/promises";
import { generateEmbedding } from "#src/services/local.embedding.service.js";
import { readCSV } from "#src/utils/helper.js";
const srcPath = new URL("../data/netflix_titles.csv", import.meta.url);
const embeddingsPath = new URL("../data/embedded.movies.json", import.meta.url);
async function generateMovieEmbeddings() {
  const movies = readCSV(srcPath);
  const moviesList = (await movies).slice(0, 5000);

  const results = [];
  let count = 1;
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  for (const movie of moviesList) {
    const text = `
      id : ${movie.id}
      Title: ${movie.title}
      Genres: ${movie.type}
      Description: ${movie.description}
      cast: ${movie.cast}
      country: ${movie.country}
    `;
    const embedding = await generateEmbedding(text);
    if (count % 100 == 0) console.log("embedding  : ", count);
    count++;
    await sleep(50);
    results.push({
      title: movie.title,
      type: movie.type,
      description: movie.description,
      cast: movie.cast,
      country: movie.country,
      embedding,
    });
  }
  await fs.writeFile(embeddingsPath, JSON.stringify(results, null, 2));
  console.log("All embeddings saved successfully.");
}

generateMovieEmbeddings().catch(console.error);
