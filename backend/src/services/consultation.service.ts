import { PipelineStage, Types } from "mongoose";
import { Consultation, Medication } from "../models/Consultation.model";
import { Doctor } from "../models/Doctor.model";
import { Schedule } from "../models/Schedule.model";
import { NotificationType } from "../models/Notification.model";
import { User } from "../models/User.model";
import { ApiError } from "../utils/ApiError";
import { NotificationService } from "./notification.service";

export interface CreateConsultationRequest {
  startTime: Date;
  consultationType: string;
  symptoms: string;
  duration: string;
  currentMedications: Medication[]; // healthConcerns
  attachments: string[];
}

export interface ConsultationNoteRequest {
  medications?: Medication[];
  notes?: string;
  advice?: string;
}

export enum ConsultationStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

const SLOT_MINUTES = 15;
const CANCEL_TYPES = [
  "CANCELLED_BY_PATIENT",
  "CANCELLED_BY_DOCTOR",
  "PATIENT_NO_SHOW",
  "DOCTOR_UNAVAILABLE",
  "SYSTEM_ERROR",
  "OTHER",
];

// Times are stored as the wall-clock reading, so print the UTC fields as-is.
const slotLabel = (d: Date) => `${d.toISOString().slice(0, 10)} ${d.toISOString().slice(11, 16)}`;

// Tells both sides about a new booking, or the other side about a cancellation.
const notifyBooking = async (
  c: { _id: Types.ObjectId; patientId: Types.ObjectId; doctorId: Types.ObjectId; startTime: Date },
  cancelledBy?: string
) => {
  const [patient, doctor] = await Promise.all([
    User.findById(c.patientId).select("name").lean(),
    User.findById(c.doctorId).select("name").lean(),
  ]);
  const when = slotLabel(c.startTime);
  const meta = { consultationId: c._id };
  if (!cancelledBy) {
    await Promise.all([
      NotificationService.notify(c.patientId, NotificationType.APPOINTMENT_CONFIRMED, "Appointment booked",
        `Your visit with Dr. ${doctor?.name ?? ""} on ${when} is booked.`, meta),
      NotificationService.notify(c.doctorId, NotificationType.APPOINTMENT_CONFIRMED, "New booking",
        `${patient?.name ?? "A patient"} booked a visit on ${when}.`, meta),
    ]);
    return;
  }
  const byPatient = String(c.patientId) === cancelledBy;
  await NotificationService.notify(
    byPatient ? c.doctorId : c.patientId,
    NotificationType.APPOINTMENT_CANCELED,
    "Appointment canceled",
    byPatient
      ? `${patient?.name ?? "Your patient"} canceled the visit on ${when}.`
      : `Dr. ${doctor?.name ?? ""} canceled your visit on ${when}. Please book another time.`,
    meta
  );
};

// A visit stays "upcoming" until its 15-minute slot is over.
const upcomingCutoff = () => new Date(Date.now() - SLOT_MINUTES * 60 * 1000);

const ownedBy = (userId: string) => ({
  $or: [{ patientId: userId }, { doctorId: userId }],
});

const setSlot = (scheduleId: Types.ObjectId, startTime: Date, booked: boolean) =>
  Schedule.updateOne(
    { _id: scheduleId, "fullTimeSlots.startTime": startTime },
    { $set: { "fullTimeSlots.$.isBooked": booked, "fullTimeSlots.$.disabled": booked } }
  );

// Lists one side's consultations with the other side's details attached.
const listConsultations = (
  match: Record<string, any>,
  viewer: "PATIENT" | "DOCTOR",
  sort: 1 | -1
) => {
  const other = viewer === "PATIENT" ? "doctorId" : "patientId";
  const pipeline: PipelineStage[] = [
    { $match: match },
    { $sort: { startTime: sort } },
    { $lookup: { from: "users", localField: other, foreignField: "_id", as: "userDoc" } },
    { $unwind: { path: "$userDoc", preserveNullAndEmptyArrays: true } },
  ];
  if (viewer === "PATIENT") {
    pipeline.push(
      { $lookup: { from: "doctors", localField: "doctorId", foreignField: "userId", as: "doctorDoc" } },
      { $unwind: { path: "$doctorDoc", preserveNullAndEmptyArrays: true } }
    );
  }
  pipeline.push({
    $project: {
      _id: 1,
      patientId: 1,
      doctorId: 1,
      startTime: 1,
      consultationType: 1,
      status: 1,
      consultNotes: 1,
      healthConcerns: 1,
      [viewer === "PATIENT" ? "doctorDetails" : "patientDetails"]:
        viewer === "PATIENT"
          ? {
              name: "$userDoc.name",
              profileUrl: "$userDoc.profileUrl",
              specialty: "$doctorDoc.specialty",
              yearsOfExperience: "$doctorDoc.yearsOfExperience",
              averageRating: "$doctorDoc.averageRating",
            }
          : {
              name: "$userDoc.name",
              profileUrl: "$userDoc.profileUrl",
              age: "$userDoc.age",
              gender: "$userDoc.gender",
            },
    },
  });
  return Consultation.aggregate(pipeline);
};

const upcomingMatch = (field: "patientId" | "doctorId", userId: string) => ({
  [field]: new Types.ObjectId(userId),
  status: ConsultationStatus.PENDING,
  startTime: { $gte: upcomingCutoff() },
});

// Everything that is not upcoming: completed, cancelled, or pending with its slot over (missed).
const pastMatch = (field: "patientId" | "doctorId", userId: string) => ({
  [field]: new Types.ObjectId(userId),
  $or: [
    { status: { $ne: ConsultationStatus.PENDING } },
    { startTime: { $lt: upcomingCutoff() } },
  ],
});

export class ConsultationService {
  static async viewConsultationDetails(id: string, userId: string) {
    const consultation = await Consultation.findOne({ _id: id, ...ownedBy(userId) })
      .populate("patientId", "name profileUrl age gender");

    if (!consultation) {
      throw new ApiError(404, "Consultation not found");
    }

    return consultation;
  }

  static async createConsultation(
    userId: string,
    doctorId: string,
    req: CreateConsultationRequest
  ) {
    const startTime = new Date(req?.startTime);
    if (isNaN(startTime.getTime())) {
      throw new ApiError(400, "A valid startTime is required");
    }
    if (!req.consultationType) {
      throw new ApiError(400, "consultationType is required");
    }
    if (userId === doctorId) {
      throw new ApiError(400, "You cannot book a consultation with yourself");
    }

    // Atomic claim of the slot: two patients cannot both get it, no transaction needed.
    const schedule = await Schedule.findOneAndUpdate(
      {
        doctorId,
        fullTimeSlots: { $elemMatch: { startTime, isBooked: false, disabled: false } },
      },
      { $set: { "fullTimeSlots.$.isBooked": true, "fullTimeSlots.$.disabled": true } }
    );

    if (!schedule) {
      throw new ApiError(409, "This time slot is not available or has already been booked.");
    }

    let consultation;
    try {
      consultation = await Consultation.create({
        patientId: userId,
        doctorId,
        scheduleId: schedule._id,
        startTime,
        consultationType: req.consultationType,
        status: ConsultationStatus.PENDING,
        healthConcerns: {
          symptoms: req.symptoms,
          duration: req.duration,
          medications: req.currentMedications,
          attachments: req.attachments,
        },
      });
    } catch (error: any) {
      // Give the slot back so a failed booking does not lock it forever.
      await setSlot(schedule._id, startTime, false);
      throw new ApiError(400, "Failed to create consultation: " + (error?.message || "Unknown error"));
    }
    await notifyBooking(consultation).catch((e) => console.log("Notification failed:", e?.message));
    return consultation;
  }

  static async endConsultation(id: string, doctorId: string) {
    const updateConsultation = await Consultation.findOneAndUpdate(
      { _id: id, doctorId, status: ConsultationStatus.PENDING },
      { $set: { endTime: new Date(), status: ConsultationStatus.COMPLETED } },
      { new: true }
    );

    if (!updateConsultation) {
      throw new ApiError(404, "Consultation not found or already closed");
    }

    return updateConsultation;
  }

  static async cancelConsultation(
    id: string,
    userId: string,
    req: { cancellationReason?: string; cancellationType?: string }
  ) {
    const consultation = await Consultation.findOne({
      _id: id,
      status: ConsultationStatus.PENDING,
      ...ownedBy(userId),
    });

    if (!consultation) {
      throw new ApiError(404, "Consultation not found or already closed");
    }

    const byPatient = consultation.patientId.toString() === userId;
    consultation.status = ConsultationStatus.CANCELLED;
    consultation.set("cancelConsultation", {
      cancelledBy: userId,
      cancellationReason: req?.cancellationReason,
      cancellationType: CANCEL_TYPES.includes(req?.cancellationType || "")
        ? req.cancellationType
        : byPatient
        ? "CANCELLED_BY_PATIENT"
        : "CANCELLED_BY_DOCTOR",
    });
    // validateBeforeSave off: the startTime-not-in-the-past rule is for booking only.
    await consultation.save({ validateBeforeSave: false });
    await setSlot(consultation.scheduleId, consultation.startTime, false);
    await notifyBooking(consultation, userId).catch((e) => console.log("Notification failed:", e?.message));

    return consultation;
  }

  // Saving notes closes the visit: the patient sees it as completed with notes.
  static async addNoteToConsultation(id: string, doctorId: string, req: ConsultationNoteRequest) {
    if (!req?.notes?.trim()) {
      throw new ApiError(400, "Notes are required");
    }

    const updateConsultation = await Consultation.findOneAndUpdate(
      { _id: id, doctorId, status: { $ne: ConsultationStatus.CANCELLED } },
      {
        $set: {
          consultNotes: {
            medications: req.medications || [],
            notes: req.notes,
            advice: req.advice,
            createdAt: new Date(),
          },
          status: ConsultationStatus.COMPLETED,
        },
      },
      { new: true }
    );

    if (!updateConsultation) {
      throw new ApiError(404, "Consultation not found");
    }

    return updateConsultation;
  }

  static async viewConsultationNote(id: string, userId: string) {
    const consultation = await Consultation.findOne({ _id: id, ...ownedBy(userId) })
      .populate("patientId", "name profileUrl age gender")
      .populate("doctorId", "name profileUrl")
      .lean<any>();

    if (!consultation) {
      throw new ApiError(404, "Consultation not found");
    }

    const doctor = await Doctor.findOne({ userId: consultation.doctorId?._id })
      .select("specialty")
      .lean();

    return {
      _id: consultation._id,
      startTime: consultation.startTime,
      status: consultation.status,
      consultNotes: consultation.consultNotes,
      patient: consultation.patientId,
      doctor: { ...consultation.doctorId, specialty: doctor?.specialty },
    };
  }

  static async viewConsultation(userId: string, doctorId: string): Promise<any> {
    const [consultationData, userDetails] = await Promise.all([
      Consultation.findOne({ patientId: userId, doctorId: doctorId }).lean(),
      User.findOne({ _id: userId }).select("-password").lean(),
    ]);

    if (!userDetails) {
      throw new ApiError(404, "user not find");
    }
    if (!consultationData) {
      throw new ApiError(404, "Patient details not found");
    }
    return {
      name: userDetails.name,
      profileUrl: userDetails.profileUrl,
      gender: userDetails.gender,
      age: userDetails.age,
      medications: consultationData.consultNotes?.medications,
      notes: consultationData.consultNotes?.notes,
      advice: consultationData.consultNotes?.advice,
    };
  }

  static getUpcomingConsultations(userId: string) {
    return listConsultations(upcomingMatch("patientId", userId), "PATIENT", 1);
  }

  static getPastConsultations(userId: string) {
    return listConsultations(pastMatch("patientId", userId), "PATIENT", -1);
  }

  static getUpcomingConsultationsForDoctor(doctorId: string) {
    return listConsultations(upcomingMatch("doctorId", doctorId), "DOCTOR", 1);
  }

  static getPastConsultationsForDoctor(doctorId: string) {
    return listConsultations(pastMatch("doctorId", doctorId), "DOCTOR", -1);
  }
}
