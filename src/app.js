import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getRecommendationsRoute,
  searchRecommendationsRoute,
} from "#src/routes/recommandation.routes.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));
app.use("/recommend", getRecommendationsRoute);
app.use("/search", searchRecommendationsRoute);

export default app;
