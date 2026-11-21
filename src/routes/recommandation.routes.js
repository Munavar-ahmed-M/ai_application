import { Router } from "express";
import {
  getRecommendations,
  postSearchRecommendations,
} from "#src/controllers/recommandation.controller.js";

const router = Router();

const getRecommendationsRoute = router.get("/:movieId", getRecommendations);
const searchRecommendationsRoute = router.post(
  "/:movieName",
  postSearchRecommendations,
);
export { getRecommendationsRoute, searchRecommendationsRoute };
