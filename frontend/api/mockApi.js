// Dev-only fake backend. axiosInstance uses it when USE_MOCK_API=true in .env (and never in release builds),
// so every screen can be opened without the real API. State lives in memory and resets on reload.
import { addDays, format } from "date-fns";

// Login persona is picked from the email: "doctor" -> doctor app, "new" -> onboarding, anything else -> patient.
const personaFor = (email = "") => {
  const e = email.toLowerCase();
  if (e.includes("doctor")) return "DOCTOR";
  if (e.includes("new")) return "UNDEFINED";
  return "PATIENT";
};

const doctors = [
  { _id: "doc_1", name: "Ethan Carter", specialty: "Cardiologist", averageRating: 4.8, yearOfExp: "5-10", graduateSchool: "University of Toronto, MD", workPlace: "St. Michael's Hospital", aboutText: "I look after hearts at every stage: palpitations, blood pressure, recovery after a heart attack. I'll explain your results in plain words and agree a plan with you." },
  { _id: "doc_2", name: "Amara Okafor", specialty: "General Physician", averageRating: 4.9, yearOfExp: "3-5", graduateSchool: "McGill University", workPlace: "Riverside Family Clinic", aboutText: "Coughs, fevers, check-ups and everything in between. If you need a specialist, I'll tell you which one and why." },
  { _id: "doc_3", name: "Lucas Moreau", specialty: "Dermatologist", averageRating: 4.6, yearOfExp: "5-10", graduateSchool: "Université de Montréal", workPlace: "Clearskin Dermatology" },
  { _id: "doc_4", name: "Priya Raman", specialty: "Pediatrician", averageRating: 4.9, yearOfExp: "5-10", graduateSchool: "University of British Columbia", workPlace: "BC Children's Hospital", aboutText: "Babies to teenagers. Parents are welcome to join the call and ask anything." },
  { _id: "doc_5", name: "Daniel Kim", specialty: "Psychiatrist", averageRating: 4.7, yearOfExp: "3-5", graduateSchool: "Queen's University", workPlace: "Lakeview Mental Health" },
  { _id: "doc_6", name: "Sofia Alvarez", specialty: "Dentist", averageRating: 4.5, yearOfExp: "1-3", graduateSchool: "University of Alberta", workPlace: "Bright Smile Dental" },
].map((d) => ({ ...d, userId: { _id: d._id } }));

const users = {
  PATIENT: {
    _id: "pat_1", name: "Maya Chen", email: "maya@docora.test", role: "PATIENT", verifyEmail: true,
    age: 29, gender: "Female", phoneNumber: "+1 416 555 0182", address: "88 Queen Street West, Toronto",
    bloodType: "O+", allergies: ["Penicillin"], chronicConditions: ["Asthma"], currentMedications: "Salbutamol inhaler as needed",
  },
  DOCTOR: {
    _id: "doc_1", name: "Ethan Carter", email: "doctor@docora.test", role: "DOCTOR", verifyEmail: true,
    age: 41, gender: "Male", phoneNumber: "+1 647 555 0147", address: "30 Bond Street, Toronto",
    specialty: "Cardiologist", yearOfExp: "5-10", workPlace: "St. Michael's Hospital", graduateSchool: "University of Toronto, MD",
  },
  UNDEFINED: { _id: "new_1", name: "Sam Rivera", email: "new@docora.test", role: "UNDEFINED", verifyEmail: true },
};
let current = users.PATIENT;

// Four days of 15-minute slots, starting tomorrow; every third slot is already booked.
const schedule = () =>
  [1, 2, 3, 4].map((offset) => {
    const day = format(addDays(new Date(), offset), "yyyy-MM-dd");
    const times = ["09:00", "09:15", "09:45", "10:30", "11:00", "13:00", "13:30", "14:15", "15:00", "17:00", "17:30", "18:15"];
    return {
      date: `${day}T12:00:00.000Z`,
      fullTimeSlots: times.map((t, i) => ({ startTime: `${day}T${t}:00.000Z`, isBooked: (i + offset) % 3 === 0, available: true })),
    };
  });

const ok = (data) => ({ success: true, data });
// Same renames the backend's profile update services do.
const fromForm = ({ phone, profile_url, yearOfExperience, ...rest } = {}) => ({
  ...rest,
  ...(phone && { phoneNumber: phone }),
  ...(profile_url && { profileUrl: profile_url }),
  ...(yearOfExperience && { yearOfExp: yearOfExperience }),
});
const byName = (term = "") => doctors.filter((d) => d.name.toLowerCase().includes(String(term).toLowerCase()));

// [method, path pattern, handler(match, body, params, headers)]
const routes = [
  ["post", /^auth\/login$/, (m, body) => {
    current = { ...users[personaFor(body?.email)], email: body?.email };
    return ok({ token: `mock-${current._id}`, user: current });
  }],
  // after a reload the token (mock-<userId>) says who is logged in
  ["get", /^auth\/me$/, (m, b, p, headers) => {
    const auth = String(headers?.Authorization || headers?.authorization || "");
    current = Object.values(users).find((u) => auth.includes(`mock-${u._id}`)) || current;
    return ok(current);
  }],
  ["post", /^auth\/(signup|verifyOTP|sendSignUpOTP|forgotPassword|resetPassword|changePassword|logout)$/, () => ok({})],

  ["get", /^patients\/profile$/, () => ok(users.PATIENT)],
  ["patch", /^patients\/info\/update$/, (m, body) => ok(Object.assign(users.PATIENT, fromForm(body)))],
  ["post", /^patients\/patientDetailForm$/, (m, body) => {
    current = Object.assign(users.PATIENT, body, { name: current.name, email: current.email });
    return ok({ user: current });
  }],
  ["get", /^(patients|doctors)\/popularDoctors$/, () => ok(doctors)],
  ["get", /^patients\/search\/doctors\/name$/, (m, b, params) => ok(byName(params?.searchTerm))],
  ["get", /^patients\/search\/([^/]+)\/name$/, (m, b, params) =>
    ok(byName(params?.searchTerm).filter((d) => d.specialty === decodeURIComponent(m[1])))],
  ["get", /^patients\/search\/([^/]+)$/, (m) => ok(doctors.filter((d) => d.specialty === decodeURIComponent(m[1])))],
  ["get", /^patients\/doctorProfile\/([^/]+)$/, (m) => ok(doctors.find((d) => d._id === m[1]) || doctors[0])],

  ["get", /^doctors\/profile$/, () => ok(users.DOCTOR)],
  ["patch", /^doctors\/profile\/update$/, (m, body) => ok(Object.assign(users.DOCTOR, fromForm(body)))],
  ["post", /^doctors\/verifyIdentity$/, (m, body) => {
    current = Object.assign(users.DOCTOR, { specialty: body?.specialty || users.DOCTOR.specialty, name: current.name, email: current.email });
    return ok({ user: current });
  }],
  ["get", /^doctors\/schedule\/[^/]+$/, () => ok(schedule())],
];

export default async function mockAdapter(config) {
  const path = String(config.url || "").replace(config.baseURL || "", "").replace(/^\/+/, "").split("?")[0];
  const method = (config.method || "get").toLowerCase();
  const body = typeof config.data === "string" ? JSON.parse(config.data || "{}") : config.data;
  await new Promise((r) => setTimeout(r, 350)); // long enough to see loading states

  for (const [m, pattern, handler] of routes) {
    const match = method === m && path.match(pattern);
    if (match) return { data: handler(match, body, config.params, config.headers), status: 200, statusText: "OK", headers: {}, config };
  }
  const error = new Error(`No mock for ${method.toUpperCase()} /${path}`);
  error.response = { status: 404, data: { message: error.message }, config };
  throw error;
}
