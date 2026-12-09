import { Types } from "mongoose";
import { Consultation } from "../models/Consultation.model";
import { Message } from "../models/Message.model";
import { User } from "../models/User.model";
import { ApiError } from "../utils/ApiError";

const toId = (id: string) => {
  if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "Invalid user id");
  return new Types.ObjectId(id);
};

const between = (a: Types.ObjectId, b: Types.ObjectId) => ({
  $or: [{ from: a, to: b }, { from: b, to: a }],
});

// Only a patient and a doctor who share a booking may message each other.
const assertCanChat = async (me: Types.ObjectId, other: Types.ObjectId) => {
  const linked = await Consultation.exists({
    $or: [
      { patientId: me, doctorId: other },
      { patientId: other, doctorId: me },
    ],
  });
  if (!linked) throw new ApiError(403, "You can only message people you have a booking with");
};

export class ChatService {
  // Everyone you have booked with, newest message first; people with no messages yet come last.
  static async listConversations(userId: string) {
    const me = toId(userId);
    const [bookings, threads] = await Promise.all([
      Consultation.find({ $or: [{ patientId: me }, { doctorId: me }] }).select("patientId doctorId").lean(),
      Message.aggregate([
        { $match: { $or: [{ from: me }, { to: me }] } },
        { $sort: { createdAt: -1 } },
        {
          $group: {
            _id: { $cond: [{ $eq: ["$from", me] }, "$to", "$from"] },
            last: { $first: "$$ROOT" },
            unread: { $sum: { $cond: [{ $and: [{ $eq: ["$to", me] }, { $eq: ["$isRead", false] }] }, 1, 0] } },
          },
        },
      ]),
    ]);

    const ids = new Set(threads.map((t) => String(t._id)));
    bookings.forEach((b) => ids.add(String(b.patientId.equals(me) ? b.doctorId : b.patientId)));
    const users = await User.find({ _id: { $in: [...ids] } }).select("name profileUrl role gender").lean();
    const byId = new Map(threads.map((t) => [String(t._id), t]));

    return users
      .map((u) => {
        const thread = byId.get(String(u._id));
        return {
          userId: u._id,
          name: u.name,
          profileUrl: u.profileUrl,
          role: u.role,
          gender: u.gender,
          lastMessage: thread?.last.text ?? null,
          lastFromMe: thread ? thread.last.from.equals(me) : false,
          lastAt: thread?.last.createdAt ?? null,
          unread: thread?.unread ?? 0,
        };
      })
      .sort((a, b) => new Date(b.lastAt ?? 0).getTime() - new Date(a.lastAt ?? 0).getTime());
  }

  // shortcut: returns the whole thread, add paging if threads grow past a few hundred messages.
  static async getMessages(userId: string, otherId: string) {
    const me = toId(userId);
    const other = toId(otherId);
    await assertCanChat(me, other);
    await Message.updateMany({ from: other, to: me, isRead: false }, { $set: { isRead: true } });
    return Message.find(between(me, other)).sort({ createdAt: 1 }).lean();
  }

  static async sendMessage(userId: string, otherId: string, text: unknown) {
    const me = toId(userId);
    const other = toId(otherId);
    const body = typeof text === "string" ? text.trim() : "";
    if (!body) throw new ApiError(400, "Message text is required");
    if (body.length > 1000) throw new ApiError(400, "Messages can be at most 1000 characters");
    await assertCanChat(me, other);
    return Message.create({ from: me, to: other, text: body });
  }
}
