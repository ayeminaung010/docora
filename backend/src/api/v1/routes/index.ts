import { Router } from "express";
import userRouter from "./user.routes";
import authRouter from "./auth.routes";
import patientRouter from './patient.route';
import doctorRouter from "./doctor.routes";
import chatRouter from "./chat.routes";
import notificationRouter from "./notification.routes";

const router = Router();
router.use("/auth",authRouter);
router.use("/users",userRouter);
router.use("/patients", patientRouter);
router.use("/doctors", doctorRouter);
router.use("/chats", chatRouter);
router.use("/notifications", notificationRouter);

export default router;