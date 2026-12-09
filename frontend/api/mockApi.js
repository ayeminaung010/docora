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

// Consultations as the backend lists them; "+15 min" keeps the first one upcoming and joinable soon.
const at = (days, minutes = 0) => {
  const d = addDays(new Date(), days);
  return `${format(d, "yyyy-MM-dd")}T${format(new Date(d.getTime() + minutes * 60000), "HH:mm")}:00.000Z`;
};
const patientSide = { name: "Maya Chen", age: 29, gender: "Female" };
let consultations = [
  { _id: "c1", doctorId: "doc_2", startTime: at(0, 15), consultationType: "Video", status: "PENDING", healthConcerns: { symptoms: "Sore throat" } },
  { _id: "c2", doctorId: "doc_4", startTime: at(2), consultationType: "Chat", status: "PENDING" },
  { _id: "c3", doctorId: "doc_1", startTime: at(-3), consultationType: "Video", status: "COMPLETED",
    consultNotes: { notes: "Blood pressure slightly high. No other findings.", advice: "Less salt; recheck in two weeks.", medications: [{ name: "Amlodipine", amount: "5 mg", times: "Once a day" }] } },
  { _id: "c4", doctorId: "doc_3", startTime: at(-6), consultationType: "Call", status: "PENDING" },
];
const withPeople = (c) => {
  const d = doctors.find((x) => x._id === c.doctorId) || doctors[0];
  return { ...c, patientId: "pat_1", doctorDetails: { name: d.name, specialty: d.specialty }, patientDetails: patientSide };
};
const isUpcoming = (c) => c.status === "PENDING" && new Date(c.startTime) > new Date(Date.now() - 15 * 60000);

// Chat and notifications, kept per user id.
const minsAgo = (m) => new Date(Date.now() - m * 60000).toISOString();
let messages = [
  { _id: "m1", from: "doc_2", to: "pat_1", text: "Hi Maya, how is the sore throat today?", createdAt: minsAgo(90), isRead: false },
  { _id: "m2", from: "pat_1", to: "doc_1", text: "Thanks for the notes, I'll recheck my blood pressure.", createdAt: minsAgo(60 * 30), isRead: true },
];
let notifications = [
  { _id: "n1", userId: "pat_1", notiType: "APPOINTMENT_CONFIRMED", title: "Appointment booked", body: "Your visit with Dr. Amara Okafor today is booked.", isRead: false, createdAt: minsAgo(120) },
  { _id: "n2", userId: "doc_1", notiType: "APPOINTMENT_CONFIRMED", title: "New booking", body: "Maya Chen booked a visit.", isRead: false, createdAt: minsAgo(45) },
];
const notify = (userId, notiType, title, body) =>
  notifications.unshift({ _id: `n${Date.now()}`, userId, notiType, title, body, isRead: false, createdAt: new Date().toISOString() });
const partnersOf = (id) =>
  id === "pat_1" ? [...new Set(consultations.map((c) => c.doctorId))] : consultations.some((c) => c.doctorId === id) ? ["pat_1"] : [];
const personFor = (id) =>
  id === "pat_1" ? { ...users.PATIENT, role: "PATIENT" } : { ...(doctors.find((d) => d._id === id) || {}), role: "DOCTOR" };
const thread = (a, b) => messages.filter((m) => (m.from === a && m.to === b) || (m.from === b && m.to === a));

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

  ["get", /^(patients|doctors)\/consultations\/(upcoming|past)$/, (m) =>
    ok(consultations.filter((c) => isUpcoming(c) === (m[2] === "upcoming")).map(withPeople))],
  ["post", /^patients\/consultations\/booking\/([^/]+)$/, (m, body) => {
    const c = { _id: `c${Date.now()}`, doctorId: m[1], startTime: body?.startTime, consultationType: body?.consultationType, status: "PENDING" };
    consultations = [...consultations, c];
    notify("pat_1", "APPOINTMENT_CONFIRMED", "Appointment booked", "Your visit is booked.");
    return ok(c);
  }],
  ["post", /^(patients|doctors)\/consultation\/cancel\/([^/]+)$/, (m) => {
    consultations = consultations.map((c) => (c._id === m[2] ? { ...c, status: "CANCELLED" } : c));
    return ok({});
  }],
  ["post", /^doctors\/consultation\/note\/create\/([^/]+)$/, (m, body) => {
    consultations = consultations.map((c) => (c._id === m[1] ? { ...c, status: "COMPLETED", consultNotes: body } : c));
    return ok({});
  }],
  ["get", /^(patients|doctors)\/consultation\/note\/([^/]+)$/, (m) => {
    const c = withPeople(consultations.find((x) => x._id === m[2]) || consultations[2]);
    return ok({ ...c, patient: patientSide, doctor: { _id: c.doctorId, ...c.doctorDetails } });
  }],
  ["get", /^patients\/review\/[^/]+$/, () => ok({
    total: 2, averageRating: 4.5,
    distribution: [{ stars: 5, count: 1 }, { stars: 4, count: 1 }, { stars: 3, count: 0 }, { stars: 2, count: 0 }, { stars: 1, count: 0 }],
    reviews: [
      { _id: "r1", rating: 5, comment: "Explained every result in plain words.", reviewTags: ["Explained clearly"], createdAt: at(-4), patientId: { name: "Maya Chen" } },
      { _id: "r2", rating: 4, reviewTags: ["On time"], createdAt: at(-9), patientId: { name: "Tom Ng" } },
    ],
  })],
  ["post", /^patients\/doctorReview$/, () => ok({})],

  ["get", /^chats$/, () => ok(partnersOf(current._id).map((id) => {
    const p = personFor(id);
    const t = thread(current._id, id);
    const last = t[t.length - 1];
    return {
      userId: id, name: p.name, role: p.role, gender: p.gender, lastMessage: last?.text ?? null, lastFromMe: last?.from === current._id,
      lastAt: last?.createdAt ?? null, unread: t.filter((m) => m.to === current._id && !m.isRead).length,
    };
  }).sort((a, b) => new Date(b.lastAt || 0) - new Date(a.lastAt || 0)))],
  ["get", /^chats\/([^/]+)$/, (m) => {
    messages = messages.map((x) => (x.from === m[1] && x.to === current._id ? { ...x, isRead: true } : x));
    return ok(thread(current._id, m[1]));
  }],
  ["post", /^chats\/([^/]+)$/, (m, body) => {
    const msg = { _id: `m${Date.now()}`, from: current._id, to: m[1], text: String(body?.text || "").trim(), createdAt: new Date().toISOString(), isRead: false };
    messages = [...messages, msg];
    return ok(msg);
  }],
  ["get", /^notifications$/, () => ok(notifications.filter((n) => n.userId === current._id))],
  ["patch", /^notifications\/read$/, () => {
    notifications = notifications.map((n) => (n.userId === current._id ? { ...n, isRead: true } : n));
    return ok({});
  }],
  ["get", /^doctors\/user\/details\/([^/]+)$/, () => ok({
    ...users.PATIENT,
    visits: consultations.filter((c) => c.status === "COMPLETED"),
  })],
  ["patch", /^auth\/changePassword$/, () => ok({})],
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
