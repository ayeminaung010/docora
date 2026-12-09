import { Response } from "express";
import { ChatService } from "../../../services/chat.service";
import { ApiResponse } from "../../../utils/ApiResponse";
import { asyncHandler } from "../../../utils/asyncHandler";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

export const getConversations = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await ChatService.listConversations(req.user!.userId);
  return res.status(200).json(new ApiResponse(200, data, "Conversations retrieved successfully"));
});

export const getMessages = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await ChatService.getMessages(req.user!.userId, req.params.userId);
  return res.status(200).json(new ApiResponse(200, data, "Messages retrieved successfully"));
});

export const sendMessage = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await ChatService.sendMessage(req.user!.userId, req.params.userId, req.body?.text);
  return res.status(201).json(new ApiResponse(201, data, "Message sent"));
});
