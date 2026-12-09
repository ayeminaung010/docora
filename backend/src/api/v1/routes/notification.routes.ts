import { Router } from "express";
import { getNotifications, markAllNotificationsRead } from "../controllers/notification.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();
router.use(authenticate);
router.get("/", getNotifications);
router.patch("/read", markAllNotificationsRead);

export default router;
