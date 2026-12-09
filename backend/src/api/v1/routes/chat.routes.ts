import { Router } from "express";
import { getConversations, getMessages, sendMessage } from "../controllers/chat.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();
router.use(authenticate);
router.get("/", getConversations);
router.get("/:userId", getMessages);
router.post("/:userId", sendMessage);

export default router;
