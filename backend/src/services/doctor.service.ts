import { Types } from "mongoose";
import { Consultation } from "../models/Consultation.model";
import { Doctor } from "../models/Doctor.model";
import { Patient } from "../models/Patient.model";
import { User } from "../models/User.model";
import { ApiError } from "../utils/ApiError";

export interface VerifyIdentitiyRequest {
  medicalLicenseNo: string;
  issueCountry: string;
  specialty: string;
  yearsOfExperience: string;
  medicalCertificate: string;
  governmentId: string;
}

export interface UpdateProfileRequest {
  name?: string;
  profile_url?: string;
  email?: string;
  phone?: string;
  address?: string;
  date_of_birth?: Date;
  gender?: string;
  age?: number;
  yearOfExperience?: string;
  specialty?: string;
  workPlace?: string;
  graduateSchool?: string;
  aboutText?: string;
}

export interface patientDataReponse {
  name: string;
  email: string;
  phone: string;
  profileUrl: string;
  gender: string;
  address: string;
  age: number;
  bloodType: string;
  allergies: string[];
  chronicConditions: string[];
  currentMedications: string[];
}

const ageFrom = (dob: Date) => {
  const today = new Date();
  const birth = new Date(dob);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
};

export class DoctorService {
  static async verifyIdentity(
    userId: string,
    req: VerifyIdentitiyRequest
  ): Promise<any> {
    const existingDoctor = await Doctor.findOne({ userId });
    if (existingDoctor) {
      throw new ApiError(403, "You already submitted your identities");
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    // Save the doctor record first: if it fails validation the user must not be left as a DOCTOR without one.
    await new Doctor({
      userId,
      medicalLicenseNo: req.medicalLicenseNo,
      issueCountry: req.issueCountry,
      specialty: req.specialty,
      yearsOfExperience: req.yearsOfExperience,
      medicalCertificate: req.medicalCertificate,
      governmentId: req.governmentId,
      isVerified: true, // no admin panel to approve yet
      submitAt: new Date(),
    }).save();

    user.role = "DOCTOR";
    await user.save();

    // The app replaces its session user with this, so it has the same shape as /auth/me.
    return { user: await User.findById(userId).select("-password") };
  }

  static async updateProfile(
    userId: string,
    profileData: UpdateProfileRequest
  ): Promise<any> {
    const [user, doctor] = await Promise.all([
      User.findById(userId),
      Doctor.findOne({ userId }),
    ]);
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    if (!doctor) {
      throw new ApiError(404, "Doctor not found");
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
    if (p.date_of_birth) {
      user.dateOfBirth = p.date_of_birth;
      user.age = ageFrom(p.date_of_birth);
    } else if (p.age) {
      user.age = Number(p.age);
    }

    if (p.specialty) doctor.specialty = p.specialty;
    if (p.yearOfExperience) doctor.yearsOfExperience = p.yearOfExperience;
    if (p.workPlace) doctor.workPlace = p.workPlace;
    if (p.graduateSchool) doctor.graduateSchool = p.graduateSchool;
    if (p.aboutText !== undefined) doctor.aboutText = p.aboutText;

    await Promise.all([user.save(), doctor.save()]);
    return this.getProfileData(userId);
  }

  static async getPatientDetails(
    doctorId: string,
    patientId: string
  ): Promise<any> {
    if (!Types.ObjectId.isValid(patientId)) {
      throw new ApiError(404, "Patient not found");
    }
    const [userDetails, patientDetails, consultations] = await Promise.all([
      User.findById(patientId).select("-password").lean(),
      Patient.findOne({ userId: patientId }).lean(),
      Consultation.find({ doctorId, patientId })
        .sort({ startTime: -1 })
        .select("startTime status healthConcerns consultNotes")
        .lean(),
    ]);

    // Medical records are only for doctors this patient has booked with.
    if (!consultations.length) {
      throw new ApiError(403, "You can only view patients who booked with you");
    }

    if (!userDetails) {
      throw new ApiError(404, "Patient not found");
    }
    if (!patientDetails) {
      throw new ApiError(404, "Patient details not found");
    }
    return {
      _id: userDetails._id,
      name: userDetails.name,
      email: userDetails.email,
      phoneNumber: userDetails.phoneNumber,
      profileUrl: userDetails.profileUrl,
      gender: userDetails.gender,
      address: userDetails.address,
      age: userDetails.age,
      bloodType: patientDetails.bloodType,
      allergies: patientDetails.allergies,
      chronicConditions: patientDetails.chronicConditions,
      currentMedications: patientDetails.currentMedications,
      visits: consultations.filter((c) => c.status === "COMPLETED"),
    };
  }

  static async getProfileData(userId: string): Promise<any> {
    const [userDetail, doctorDetail] = await Promise.all([
      User.findById(userId).select("-password").lean(),
      Doctor.findOne({ userId: userId }).lean(),
    ]);

    if (!userDetail) {
      throw new ApiError(404, "User not found");
    }
    if (!doctorDetail) {
      throw new ApiError(404, "User details not found");
    }

    return {
      _id: userDetail._id,
      name: userDetail.name,
      email: userDetail.email,
      role: userDetail.role,
      profileUrl: userDetail.profileUrl,
      verifyEmail: userDetail.verifyEmail,
      address: userDetail.address,
      phoneNumber: userDetail.phoneNumber,
      gender: userDetail.gender,
      age: userDetail.age,
      dateOfBirth: userDetail.dateOfBirth,
      specialty: doctorDetail.specialty,
      workPlace: doctorDetail.workPlace,
      graduateSchool: doctorDetail.graduateSchool,
      yearOfExp: doctorDetail.yearsOfExperience,
      aboutText: doctorDetail.aboutText,
      averageRating: doctorDetail.averageRating,
    };
  }
}
