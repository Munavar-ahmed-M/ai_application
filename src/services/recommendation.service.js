import fs from "node:fs/promises";
import { cosineSimilarity } from "#src/utils/cosineSimilarity.js";
import { generateEmbedding } from "#src/services/local.embedding.service.js";
const movies = JSON.parse(
  await fs.readFile(
    new URL("../data/embedded.movies.json", import.meta.url),
    "utf8",
  ),
);
const results = [];
const id = 1;
export async function searchRecommedations(movieName, listLimit = 10) {
  const searchEmbedding = await generateEmbedding(movieName);
  for (const movie of movies) {
    results.push({
      id: movie.id,
      title: movie.title,
      type: movie.type,
      description: movie.description,
      cast: movie.cast,
      country: movie.country,
      similarity: cosineSimilarity(searchEmbedding, movie.embedding),
    });
  }
  results.sort((a, b) => b.similarity - a.similarity);
  return results.slice(0, listLimit);
}

export function recommendMovies(movieName, limit = 5) {
  const selectedMovie = movies.find((movie) => movie.title === movieName);

  if (!selectedMovie) {
    throw new Error("Movie not found");
  }

  const recommendations = movies
    .filter((movie) => movie.id !== movieId)
    .map((movie) => ({
      id: movie.id,
      title: movie.title,
      genres: movie.genres,
      description: movie.description,
      similarity: cosineSimilarity(selectedMovie.embedding, movie.embedding),
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);

  return recommendations;
}
