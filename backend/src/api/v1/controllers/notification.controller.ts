import { Response } from "express";
import { NotificationService } from "../../../services/notification.service";
import { ApiResponse } from "../../../utils/ApiResponse";
import { asyncHandler } from "../../../utils/asyncHandler";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

export const getNotifications = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await NotificationService.list(req.user!.userId);
  return res.status(200).json(new ApiResponse(200, data, "Notifications retrieved successfully"));
});

export const markAllNotificationsRead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  await NotificationService.markAllRead(req.user!.userId);
  return res.status(200).json(new ApiResponse(200, {}, "Notifications marked as read"));
});
