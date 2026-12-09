import { Types } from "mongoose";
import { Notification, NotificationType } from "../models/Notification.model";

export class NotificationService {
  // Never throws: a failed notification must not undo the booking or cancel that triggered it.
  static async notify(
    userId: Types.ObjectId | string,
    notiType: NotificationType,
    title: string,
    body: string,
    metaData: Record<string, any> = {}
  ) {
    try {
      await Notification.create({ userId, notiType, title, body, metaData });
    } catch (error: any) {
      console.log("Notification failed:", error?.message);
    }
  }

  static list(userId: string) {
    return Notification.find({ userId }).sort({ createdAt: -1 }).limit(100).lean();
  }

  static markAllRead(userId: string) {
    return Notification.updateMany({ userId, isRead: false }, { $set: { isRead: true } });
  }
}
