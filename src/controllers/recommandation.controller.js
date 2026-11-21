import {
  recommendMovies,
  searchRecommedations,
} from "#src/services/recommendation.service.js";

export async function postSearchRecommendations(req, res) {
  try {
    console.log("search is called...");
    const movieName = req.params.movieName;
    const recommendations = await searchRecommedations(movieName, 20);
    return res.json({
      recommendMovies: recommendations,
      success: true,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

export function getRecommendations(req, res) {
  try {
  } catch (error) {
    return res.status(error.message === "Movie not found" ? 404 : 500).json({
      success: false,
      message: error.message,
    });
  }
}
