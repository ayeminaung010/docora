import { Types } from "mongoose";
import { userRole } from "../enum/userRole";
import { Consultation } from "../models/Consultation.model";
import { Doctor } from "../models/Doctor.model";
import { Patient } from "../models/Patient.model";
import { Review } from "../models/Review.model";
import { User } from "../models/User.model";
import { ApiError } from "../utils/ApiError";

export interface detailFormRequest {
  bloodType: string;
  allergies?: string[];
  chronicConditions?: string[];
  // currentMedications?: string[];
  gender?: string;
  dateOfBirth?: Date;
}
export interface updatePatientRequest {
  name?: string;
  profile_url?: string;
  email?: string;
  phone?: string;
  address?: string;
  dateOfBirth?: Date;
  gender?: string;
  age?: number;
  bloodType?: string;
  allergies?: string[];
  chronicConditions?: string[];
  currentMedications?: string[];
}
export interface reviewRequest {
  consultationId: string;
  rating: number;
  comment?: string;
  reviewTags?: string[];
}

const escapeRegex = (text: string) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const ageFrom = (dob: Date) => {
  const today = new Date();
  const birth = new Date(dob);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
};

// The profile screen edits medications as one comma-separated line.
const toList = (value: string[] | string) =>
  Array.isArray(value) ? value : String(value).split(",").map((v) => v.trim()).filter(Boolean);

// One shape for every doctor list, so the app's cards can link with userId._id and show name/profileUrl.
const toDoctorCard = (doctor: any) => ({
  _id: doctor._id,
  userId: doctor.userId,
  specialty: doctor.specialty,
  averageRating: doctor.averageRating,
  yearsOfExperience: doctor.yearsOfExperience ?? null,
  name: doctor.userId?.name ?? null,
  profileUrl: doctor.userId?.profileUrl ?? null,
});

const findDoctors = async (filter: Record<string, any>, nameTerm?: string, limit = 50) => {
  const doctors = await Doctor.find({ isVerified: true, userId: { $ne: null }, ...filter })
    .populate({
      path: "userId",
      select: "name profileUrl",
      ...(nameTerm ? { match: { name: new RegExp(escapeRegex(nameTerm), "i") } } : {}),
    })
    .sort({ averageRating: -1, yearsOfExperience: -1 })
    .limit(limit)
    .select("specialty averageRating yearsOfExperience userId")
    .lean();
  // populate leaves userId null when the name does not match or the user is gone
  return doctors.filter((d: any) => d.userId).map(toDoctorCard);
};

export class PatientService {
  static async getProfilePatient(userId: string): Promise<any> {
    const [user, patient] = await Promise.all([
      User.findById(userId),
      Patient.findOne({ userId }),
    ]);
    if (!user) {
      throw new ApiError(404, "Patient data not found");
    }
    return {
      _id: user._id,
      name: user.name,
      role: user.role,
      profileUrl: user.profileUrl,
      email: user.email,
      phoneNumber: user.phoneNumber,
      address: user.address,
      dateOfBirth: user.dateOfBirth,
      gender: user.gender,
      age: user.age,
      verifyEmail: user.verifyEmail,
      bloodType: patient?.bloodType,
      allergies: patient?.allergies,
      chronicConditions: patient?.chronicConditions,
      currentMedications: patient?.currentMedications,
    };
  }

  static async patientDetailForm(
    userId: string,
    req: detailFormRequest
  ): Promise<any> {
    const [existPatient, user] = await Promise.all([
      Patient.findOne({ userId }),
      User.findById(userId),
    ]);

    if (!user) {
      throw new ApiError(404, "User not found");
    }
    if (existPatient) {
      throw new ApiError(403, "Patient data already submitted");
    }

    // Save the patient record first: if it fails validation the user must not be left as a PATIENT without one.
    const savedPatient = await new Patient({
      userId: userId,
      bloodType: req.bloodType,
      allergies: req.allergies,
      chronicConditions: req.chronicConditions,
    }).save();

    if (req.dateOfBirth) {
      user.dateOfBirth = req.dateOfBirth;
      user.age = ageFrom(req.dateOfBirth);
    }
    user.role = userRole.PATIENT;
    user.gender = req.gender;
    await user.save();

    // The app replaces its session user with this, so it has the same shape as /auth/me.
    return {
      patient: savedPatient,
      user: await User.findById(userId).select("-password"),
    };
  }

  static async patientProfileUpdate(
    userId: string,
    profileData: updatePatientRequest
  ): Promise<any> {
    const [user, patient] = await Promise.all([
      User.findById(userId),
      Patient.findOne({ userId }),
    ]);

    if (!user) {
      throw new ApiError(404, "User not found");
    }
    if (!patient) {
      throw new ApiError(
        404,
        "Patient data not found. Please submit initial patient details first."
      );
    }

    const p = profileData || {};
    if (p.email && p.email.toLowerCase() !== user.email) {
      const existingUser = await User.findOne({ email: p.email.toLowerCase() });
      if (existingUser && existingUser._id.toString() !== userId) {
        throw new ApiError(400, "Email is already in use");
      }
      user.email = p.email;
      user.verifyEmail = false;
    }
    if (p.name) user.name = p.name;
    if (p.phone) user.phoneNumber = p.phone;
    if (p.address) user.address = p.address;
    if (p.gender) user.gender = p.gender;
    if (p.profile_url) user.profileUrl = p.profile_url;
    if (p.dateOfBirth) {
      user.dateOfBirth = p.dateOfBirth;
      user.age = ageFrom(p.dateOfBirth);
    } else if (p.age) {
      user.age = Number(p.age);
    }

    if (p.bloodType) patient.bloodType = p.bloodType;
    if (p.allergies) patient.allergies = toList(p.allergies);
    if (p.chronicConditions) patient.chronicConditions = toList(p.chronicConditions);
    if (p.currentMedications) patient.currentMedications = toList(p.currentMedications);

    await Promise.all([user.save(), patient.save()]);
    return this.getProfilePatient(userId);
  }

  static popularDoctors(limit: number = 10): Promise<any> {
    return findDoctors({}, undefined, limit);
  }

  static filterDoctorBySpecialty(givenSpecialty: string): Promise<any> {
    return findDoctors({ specialty: new RegExp(`^${escapeRegex(givenSpecialty)}$`, "i") });
  }

  static searchDoctorsByName(searchTerm: string): Promise<any> {
    return findDoctors({}, searchTerm);
  }

  static searchDoctorsByNameAndSpecialty(searchTerm: string, specialty: string): Promise<any> {
    return findDoctors({ specialty: new RegExp(`^${escapeRegex(specialty)}$`, "i") }, searchTerm);
  }

  static async getDoctorDetails(
    userId: string,
    doctorId: string
  ): Promise<any> {
    const [userDetails, doctorDetails] = await Promise.all([
      User.findById(doctorId).select("-password").lean(),
      Doctor.findOne({ userId: doctorId }).lean(),
    ]);

    if (!userDetails) {
      throw new ApiError(404, "Doctor not found");
    }
    if (!doctorDetails) {
      throw new ApiError(404, "Doctor details not found");
    }

    return {
      _id: userDetails._id,
      name: userDetails.name,
      profileUrl: userDetails.profileUrl,
      workPlace: doctorDetails.workPlace,
      graduateSchool: doctorDetails.graduateSchool,
      specialty: doctorDetails.specialty,
      yearsOfExperience: doctorDetails.yearsOfExperience,
      averageRating: doctorDetails.averageRating,
      consultationType: doctorDetails.consultationType,
      aboutText: doctorDetails.aboutText,
    };
  }

  // A patient rates a visit they had; the doctor comes from that consultation, not from the request.
  static async giveDoctorReview(
    userId: string,
    req: reviewRequest
  ): Promise<any> {
    const rating = Number(req?.rating);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      throw new ApiError(400, "Rating must be between 1 and 5");
    }
    if (!req?.consultationId) {
      throw new ApiError(400, "consultationId is required");
    }

    const consultation = await Consultation.findOne({
      _id: req.consultationId,
      patientId: userId,
      status: "COMPLETED",
    });
    if (!consultation) {
      throw new ApiError(404, "Completed consultation not found");
    }
    if (await Review.exists({ consultationId: consultation._id })) {
      throw new ApiError(409, "You already rated this visit");
    }

    const review = await new Review({
      doctorId: consultation.doctorId,
      consultationId: consultation._id,
      patientId: userId,
      rating,
      comment: req.comment,
      reviewTags: req.reviewTags || [],
    }).save();

    const [stats] = await Review.aggregate([
      { $match: { doctorId: consultation.doctorId } },
      { $group: { _id: null, avg: { $avg: "$rating" } } },
    ]);
    await Doctor.updateOne(
      { userId: consultation.doctorId },
      { $set: { averageRating: Math.round(stats.avg * 10) / 10 } }
    );

    return review;
  }

  static async getDoctorReviews(doctorId: string): Promise<any> {
    if (!Types.ObjectId.isValid(doctorId)) {
      throw new ApiError(400, "Invalid doctor id");
    }
    const doctorObjectId = new Types.ObjectId(doctorId);
    const [counts, reviews] = await Promise.all([
      Review.aggregate([
        { $match: { doctorId: doctorObjectId } },
        { $group: { _id: { $round: ["$rating", 0] }, count: { $sum: 1 }, sum: { $sum: "$rating" } } },
      ]),
      Review.find({ doctorId: doctorObjectId })
        .populate("patientId", "name profileUrl")
        .sort({ createdAt: -1 })
        .limit(50) // shortcut: newest 50 only, add paging when a doctor has more
        .lean(),
    ]);

    const total = counts.reduce((n, c) => n + c.count, 0);
    const sum = counts.reduce((n, c) => n + c.sum, 0);
    return {
      total,
      averageRating: total ? Math.round((sum / total) * 10) / 10 : null,
      distribution: [5, 4, 3, 2, 1].map((stars) => ({
        stars,
        count: counts.find((c) => c._id === stars)?.count || 0,
      })),
      reviews,
    };
  }
}
