import express from "express";
import { streamChatController } from "#src/controllers/chat.controller.js";

const router = express.Router();


router.post("/chat", streamChatController);

export default router;
