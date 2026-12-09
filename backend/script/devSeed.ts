// Local dev data with known logins. Safe to re-run: updates the same accounts and refreshes their open slots.
// Run: npm run db:seed:dev
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../src/config/database";
import { Doctor } from "../src/models/Doctor.model";
import { Patient } from "../src/models/Patient.model";
import { Schedule } from "../src/models/Schedule.model";
import { User } from "../src/models/User.model";

const PASSWORD = "password123";
const SLOTS = ["09:00", "09:15", "09:30", "10:00", "10:30", "11:00", "13:00", "13:30", "14:00", "15:00", "16:00", "17:00"];

const doctors = [
  { name: "Ethan Carter", email: "doctor@docora.test", gender: "Male", specialty: "Cardiologist", workPlace: "St. Michael's Hospital", graduateSchool: "University of Toronto" },
  { name: "Amara Okafor", email: "amara@docora.test", gender: "Female", specialty: "General Physician", workPlace: "Riverside Family Clinic", graduateSchool: "McGill University" },
  { name: "Priya Raman", email: "priya@docora.test", gender: "Female", specialty: "Pediatrician", workPlace: "BC Children's Hospital", graduateSchool: "University of British Columbia" },
];

// Upsert by email; save() so the password hook hashes it.
const account = async (data: Record<string, any>) => {
  const user = (await User.findOne({ email: data.email })) || new User();
  user.set({ ...data, password: PASSWORD, verifyEmail: true });
  return user.save();
};

const run = async () => {
  await connectDB();
  if (!process.env.MONGODB_URI?.includes("localhost") && !process.env.MONGODB_URI?.includes("127.0.0.1")) {
    throw new Error("devSeed only runs against a local MongoDB");
  }

  const patient = await account({ name: "Maya Chen", email: "patient@docora.test", role: "PATIENT", gender: "Female", age: 29, phoneNumber: "+66800000001", address: "88 Sukhumvit Rd, Bangkok" });
  await Patient.updateOne(
    { userId: patient._id },
    { $set: { bloodType: "O", allergies: ["Penicillin"], chronicConditions: ["Asthma"], currentMedications: ["Salbutamol inhaler"] } },
    { upsert: true }
  );

  for (const [i, d] of doctors.entries()) {
    const user = await account({ name: d.name, email: d.email, role: "DOCTOR", gender: d.gender, age: 40 + i });
    await Doctor.updateOne(
      { userId: user._id },
      {
        $set: {
          specialty: d.specialty, yearsOfExperience: "5-10", medicalLicenseNo: `MD-DEV-${i + 1}`, issueCountry: "Thailand",
          medicalCertificate: "dev", governmentId: "dev", isVerified: true, workPlace: d.workPlace, graduateSchool: d.graduateSchool,
          aboutText: `${d.specialty} at ${d.workPlace}.`,
        },
      },
      { upsert: true }
    );

    // Next 5 days; slot times are stored as wall-clock UTC, like the app writes them. Booked slots are kept.
    for (let day = 1; day <= 5; day++) {
      const date = new Date();
      date.setUTCDate(date.getUTCDate() + day);
      date.setUTCHours(0, 0, 0, 0);
      if (await Schedule.exists({ doctorId: user._id, date })) continue;
      await Schedule.create({
        doctorId: user._id,
        date,
        fullTimeSlots: SLOTS.map((s) => {
          const start = new Date(date);
          start.setUTCHours(Number(s.slice(0, 2)), Number(s.slice(3)));
          return { startTime: start, endTime: new Date(+start + 15 * 60000), isBooked: false, disabled: false };
        }),
      });
    }
  }

  console.log(`\n✅ Seeded. Password for all: ${PASSWORD}`);
  console.log(`   patient@docora.test (patient)\n   ${doctors.map((d) => d.email).join(", ")} (doctors)`);
};

run()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
