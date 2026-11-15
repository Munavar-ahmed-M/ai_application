import express from "express";
import chatRoutes from "./routes/chat.routes.js";
import path from "node:path";

const app = express();
app.use(express.json());
app.use(express.static(path.resolve("public")));
app.use("/api", chatRoutes);

export default app;
