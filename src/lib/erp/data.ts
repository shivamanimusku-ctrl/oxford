// Deterministic demo dataset for the Oxford High School ERP demo.
// Everything is generated from a fixed seed so charts, tables and profiles
// stay consistent across renders and reloads.

export type Role = "admin" | "principal" | "teacher" | "parent" | "student";

export type AttendanceStatus = "present" | "absent" | "late" | "halfday";

export interface Student {
  id: string;
  roll: number;
  admissionNo: string;
  name: string;
  className: string;
  section: string;
  classId: string;
  gender: "Male" | "Female";
  photo: string;
  attendance: number;
  performance: number;
  phone: string;
  parentName: string;
  parentPhone: string;
  parentOccupation: string;
  status: "Active" | "On Leave" | "Alumni Track";
  bloodGroup: string;
  address: string;
  dob: string;
  house: string;
  busRoute: string;
  emergencyContact: string;
  medicalNotes: string;
  homeworkCompletion: number;
  marks: Record<string, number>;
  behaviour: number;
  feeStatus: "Paid" | "Partial" | "Due";
  feeDue: number;
}

export interface Teacher {
  id: string;
  empId: string;
  name: string;
  subject: string;
  photo: string;
  classTeacherOf: string | null;
  experience: number;
  phone: string;
  email: string;
  rating: number;
  attendance: number;
  status: "Present" | "Late" | "Leave";
  checkIn: string;
  checkOut: string;
  classesToday: number;
}

export const SUBJECTS = ["English", "Maths", "Science", "Social", "Hindi", "Computer"] as const;
export type Subject = (typeof SUBJECTS)[number];

export const SCHOOL = {
  name: "Oxford High School",
  tagline: "Excellence • Integrity • Curiosity",
  address: "17 Kensington Road, Bengaluru 560045",
  principal: "Dr. Meera Raghavan",
  session: "Academic Year 2025–26",
};

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const FIRST_M = [
  "Rahul",
  "Aarav",
  "Vivaan",
  "Aditya",
  "Arjun",
  "Kabir",
  "Ishaan",
  "Reyansh",
  "Dhruv",
  "Karan",
  "Nikhil",
  "Rohan",
  "Siddharth",
  "Tanmay",
  "Yash",
  "Manav",
  "Aryan",
  "Devansh",
  "Harsh",
  "Om",
];
const FIRST_F = [
  "Ananya",
  "Diya",
  "Ishita",
  "Kavya",
  "Meera",
  "Nitya",
  "Priya",
  "Riya",
  "Saanvi",
  "Tara",
  "Aditi",
  "Bhavya",
  "Charvi",
  "Esha",
  "Gauri",
  "Ira",
  "Janvi",
  "Keya",
  "Lavanya",
  "Myra",
];
const LAST = [
  "Kumar",
  "Sharma",
  "Nair",
  "Iyer",
  "Reddy",
  "Menon",
  "Patel",
  "Verma",
  "Joshi",
  "Rao",
  "Bose",
  "Chatterjee",
  "Gupta",
  "Desai",
  "Pillai",
  "Malhotra",
  "Singh",
  "Kapoor",
  "Shetty",
  "Bhat",
];
export const BLOOD = ["A+", "B+", "O+", "AB+", "A-", "O-"];
export const HOUSES = ["Newton (Blue)", "Curie (Green)", "Tagore (Red)", "Kalam (Gold)"];
const OCCUPATIONS = [
  "Software Engineer",
  "Doctor",
  "Chartered Accountant",
  "Business Owner",
  "Bank Manager",
  "Architect",
  "Civil Servant",
  "Professor",
  "Pharmacist",
  "Interior Designer",
];
const STREETS = [
  "Jayanagar 4th Block",
  "Indiranagar 12th Main",
  "Whitefield Gardens",
  "HSR Layout Sector 2",
  "Koramangala 6th Block",
  "Malleshwaram 8th Cross",
  "Banashankari Stage II",
  "RT Nagar Park Road",
];
const MEDICAL = [
  "No known conditions",
  "Mild dust allergy — keep inhaler in bag",
  "Spectacles — front row seating advised",
  "Lactose intolerant",
  "Peanut allergy — EpiPen with school nurse",
  "No known conditions",
];

export const GRADES = ["6", "7", "8", "9", "10"] as const;
export const SECTIONS = ["A", "B"] as const;

export interface ClassRoom {
  id: string;
  grade: string;
  section: string;
  label: string;
  room: string;
  classTeacher: string;
  strength: number;
}

function buildClasses(): ClassRoom[] {
  const out: ClassRoom[] = [];
  let i = 0;
  for (const g of GRADES) {
    for (const s of SECTIONS) {
      out.push({
        id: `${g}${s}`,
        grade: g,
        section: s,
        label: `Class ${g}${s}`,
        room: `Block ${s} • Room ${100 + i * 3}`,
        classTeacher: "",
        strength: 30,
      });
      i++;
    }
  }
  return out;
}

export const CLASSES = buildClasses();

const TEACHER_SUBJECTS: Subject[] = ["English", "Maths", "Science", "Social", "Hindi", "Computer"];

function buildTeachers(): Teacher[] {
  const rng = makeRng(20260801);
  const out: Teacher[] = [];
  for (let i = 0; i < 25; i++) {
    const female = i % 2 === 0;
    const name = `${(female ? FIRST_F : FIRST_M)[i % 20]} ${LAST[(i * 7) % 20]}`;
    const status: Teacher["status"] = i === 6 ? "Leave" : i === 13 ? "Late" : "Present";
    out.push({
      id: `t-${i + 1}`,
      empId: `OHS-T-${(1001 + i).toString()}`,
      name,
      subject: TEACHER_SUBJECTS[i % 6],
      photo: `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(name)}&backgroundColor=dbeafe,e0e7ff,dcfce7`,
      classTeacherOf: i < 10 ? CLASSES[i].id : null,
      experience: 2 + Math.floor(rng() * 18),
      phone: `+91 98${(4000000 + i * 13337).toString().slice(0, 8)}`,
      email: `${name.split(" ")[0].toLowerCase()}.${name.split(" ")[1].toLowerCase()}@oxfordhigh.edu.in`,
      rating: Number((3.8 + rng() * 1.2).toFixed(1)),
      attendance: Number((90 + rng() * 9).toFixed(1)),
      status,
      checkIn:
        status === "Leave"
          ? "—"
          : status === "Late"
            ? "08:41 AM"
            : `07:${(45 + Math.floor(rng() * 12)).toString().padStart(2, "0")} AM`,
      checkOut:
        status === "Leave"
          ? "—"
          : `03:${(30 + Math.floor(rng() * 25)).toString().padStart(2, "0")} PM`,
      classesToday: 3 + Math.floor(rng() * 4),
    });
  }
  return out;
}

export const TEACHERS = buildTeachers();
CLASSES.forEach((c) => {
  const t = TEACHERS.find((x) => x.classTeacherOf === c.id);
  c.classTeacher = t ? t.name : TEACHERS[0].name;
});

function buildStudents(): Student[] {
  const rng = makeRng(7654321);
  const out: Student[] = [];
  let idx = 0;
  for (const c of CLASSES) {
    for (let r = 1; r <= 30; r++) {
      const female = (idx + r) % 2 === 0;
      const first = (female ? FIRST_F : FIRST_M)[(idx * 3 + r) % 20];
      const last = LAST[(idx * 5 + r * 2) % 20];
      const name = `${first} ${last}`;
      const attendance = Number((78 + rng() * 21).toFixed(1));
      const performance = Math.round(48 + rng() * 50);
      const marks: Record<string, number> = {};
      for (const s of SUBJECTS) {
        marks[s] = Math.max(32, Math.min(99, Math.round(performance + (rng() - 0.5) * 26)));
      }
      const feeRoll = rng();
      out.push({
        id: `s-${idx * 30 + r}`,
        roll: r,
        admissionNo: `OHS/${2019 + (idx % 5)}/${(1200 + idx * 30 + r).toString()}`,
        name,
        className: `Class ${c.grade}`,
        section: c.section,
        classId: c.id,
        gender: female ? "Female" : "Male",
        photo: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name + r)}&backgroundColor=c7d2fe,bfdbfe,bbf7d0,fde68a`,
        attendance,
        performance,
        phone: `+91 90${(1000000 + (idx * 30 + r) * 977).toString().slice(0, 8)}`,
        parentName: `${(female ? FIRST_M : FIRST_F)[(idx + r * 3) % 20]} ${last}`,
        parentPhone: `+91 99${(2000000 + (idx * 30 + r) * 613).toString().slice(0, 8)}`,
        parentOccupation: OCCUPATIONS[(idx + r) % OCCUPATIONS.length],
        status: rng() > 0.97 ? "On Leave" : "Active",
        bloodGroup: BLOOD[(idx + r) % BLOOD.length],
        address: `${((r * 7) % 90) + 1}, ${STREETS[(idx + r) % STREETS.length]}, Bengaluru`,
        dob: `${(r % 28) + 1} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][(idx + r) % 12]} ${2026 - (Number(c.grade) + 5)}`,
        house: HOUSES[(idx + r) % 4],
        busRoute: `Route ${((idx + r) % 8) + 1}`,
        emergencyContact: `+91 88${(3000000 + (idx * 30 + r) * 431).toString().slice(0, 8)}`,
        medicalNotes: MEDICAL[(idx + r) % MEDICAL.length],
        homeworkCompletion: Math.round(58 + rng() * 42),
        marks,
        behaviour: Math.round(70 + rng() * 30),
        feeStatus: feeRoll > 0.85 ? "Due" : feeRoll > 0.7 ? "Partial" : "Paid",
        feeDue: feeRoll > 0.7 ? Math.round(5 + rng() * 40) * 1000 : 0,
      });
    }
    idx++;
  }
  return out;
}

export const STUDENTS = buildStudents();

export function studentsOf(classId: string) {
  return STUDENTS.filter((s) => s.classId === classId);
}

export function studentById(id: string) {
  return STUDENTS.find((s) => s.id === id);
}

export function gradeOf(pct: number) {
  if (pct >= 91) return "A1";
  if (pct >= 81) return "A2";
  if (pct >= 71) return "B1";
  if (pct >= 61) return "B2";
  if (pct >= 51) return "C1";
  if (pct >= 41) return "C2";
  return "D";
}

export function cgpaOf(pct: number) {
  return Math.min(10, Math.max(4, Number((pct / 9.5).toFixed(1))));
}

export const MONTHS = [
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
  "Jan",
  "Feb",
  "Mar",
];

export function attendanceTrend() {
  const rng = makeRng(4242);
  return MONTHS.slice(0, 9).map((m, i) => ({
    month: m,
    attendance: Number((92 + Math.sin(i / 1.7) * 3 + rng() * 1.6).toFixed(1)),
    target: 95,
  }));
}

export function weeklyAttendance() {
  return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => ({
    day: d,
    present: 276 + ((i * 5) % 17),
    absent: 24 - ((i * 5) % 17),
  }));
}

export function classPerformance() {
  const rng = makeRng(9182);
  return CLASSES.map((c) => {
    const list = studentsOf(c.id);
    const avg = list.reduce((a, s) => a + s.performance, 0) / list.length;
    const att = list.reduce((a, s) => a + s.attendance, 0) / list.length;
    return {
      className: c.id,
      average: Number(avg.toFixed(1)),
      attendance: Number(att.toFixed(1)),
      pass: Number((88 + rng() * 11).toFixed(1)),
    };
  });
}

export function subjectAverages() {
  return SUBJECTS.map((s) => {
    const avg = STUDENTS.reduce((a, st) => a + st.marks[s], 0) / STUDENTS.length;
    return { subject: s, school: Number(avg.toFixed(1)) };
  });
}

export function feeCollection() {
  return MONTHS.slice(0, 9).map((m, i) => ({
    month: m,
    collected: 1800000 + i * 42000 + (i % 3) * 90000,
    pending: 320000 - i * 12000,
  }));
}

export interface CalendarEvent {
  date: string; // YYYY-MM-DD
  title: string;
  type: "Exam" | "Holiday" | "PTM" | "Sports" | "Event";
}

export const EVENTS: CalendarEvent[] = [
  { date: "2026-08-04", title: "Unit Test II — Mathematics", type: "Exam" },
  { date: "2026-08-07", title: "Inter-house Football Finals", type: "Sports" },
  { date: "2026-08-12", title: "Parent Teacher Meeting (Grades 6–8)", type: "PTM" },
  { date: "2026-08-15", title: "Independence Day — Holiday", type: "Holiday" },
  { date: "2026-08-19", title: "Science Exhibition", type: "Event" },
  { date: "2026-08-22", title: "Unit Test II — Science", type: "Exam" },
  { date: "2026-08-26", title: "Annual Day Rehearsal", type: "Event" },
  { date: "2026-08-29", title: "Athletics Meet", type: "Sports" },
  { date: "2026-09-05", title: "Teachers' Day Celebration", type: "Event" },
  { date: "2026-09-10", title: "Mid-term Examinations Begin", type: "Exam" },
];

export interface Homework {
  id: string;
  classId: string;
  subject: Subject;
  title: string;
  description: string;
  assigned: string;
  due: string;
  teacher: string;
  submitted: number;
  pending: number;
  late: number;
  attachment: string;
}

export const HOMEWORK: Homework[] = [
  {
    id: "hw-1",
    classId: "8A",
    subject: "Maths",
    title: "Linear Equations — Worksheet 4",
    description: "Solve Q1–Q18 from worksheet 4. Show all steps for word problems.",
    assigned: "2026-07-31",
    due: "2026-08-03",
    teacher: TEACHERS[1].name,
    submitted: 22,
    pending: 6,
    late: 2,
    attachment: "worksheet-4-linear-equations.pdf",
  },
  {
    id: "hw-2",
    classId: "8A",
    subject: "Science",
    title: "Cell Structure Diagram",
    description: "Draw and label a plant and animal cell. Add a 5-line comparison.",
    assigned: "2026-07-30",
    due: "2026-08-04",
    teacher: TEACHERS[2].name,
    submitted: 18,
    pending: 11,
    late: 1,
    attachment: "cell-structure-reference.pdf",
  },
  {
    id: "hw-3",
    classId: "8A",
    subject: "English",
    title: "Essay — My Role Model",
    description: "300 words, handwritten, submitted in the composition notebook.",
    assigned: "2026-07-29",
    due: "2026-08-02",
    teacher: TEACHERS[0].name,
    submitted: 27,
    pending: 2,
    late: 1,
    attachment: "essay-rubric.pdf",
  },
  {
    id: "hw-4",
    classId: "9A",
    subject: "Social",
    title: "Map Work — Indian Rivers",
    description: "Mark 12 major rivers and their tributaries on the outline map.",
    assigned: "2026-07-31",
    due: "2026-08-05",
    teacher: TEACHERS[3].name,
    submitted: 14,
    pending: 15,
    late: 1,
    attachment: "outline-map.pdf",
  },
  {
    id: "hw-5",
    classId: "10A",
    subject: "Computer",
    title: "Python — Loops Practice",
    description: "Complete the 10 loop exercises and upload the .py files.",
    assigned: "2026-07-28",
    due: "2026-08-01",
    teacher: TEACHERS[5].name,
    submitted: 25,
    pending: 3,
    late: 2,
    attachment: "loops-practice.zip",
  },
  {
    id: "hw-6",
    classId: "7B",
    subject: "Hindi",
    title: "व्याकरण — संधि अभ्यास",
    description: "पाठ 6 के सभी प्रश्न पूरे करें।",
    assigned: "2026-07-30",
    due: "2026-08-04",
    teacher: TEACHERS[4].name,
    submitted: 20,
    pending: 9,
    late: 1,
    attachment: "sandhi-abhyas.pdf",
  },
];

export interface ClassSummary {
  id: string;
  classId: string;
  date: string;
  teacher: string;
  topics: string[];
  activities: string[];
  assignments: string[];
  announcements: string;
}

export const SUMMARIES: ClassSummary[] = [
  {
    id: "cs-1",
    classId: "8A",
    date: "2026-08-01",
    teacher: TEACHERS[4].name,
    topics: [
      "Maths — Linear equations in one variable",
      "Science — Plant cell organelles",
      "English — Descriptive writing",
    ],
    activities: ["Group problem-solving relay", "Microscope lab observation"],
    assignments: ["Worksheet 4 (Maths) due Mon", "Cell diagram (Science) due Tue"],
    announcements: "Science exhibition team selections on Wednesday. Bring lab coats.",
  },
  {
    id: "cs-2",
    classId: "8A",
    date: "2026-07-31",
    teacher: TEACHERS[4].name,
    topics: ["Maths — Revision of algebraic identities", "Social — The Mughal administration"],
    activities: ["Timeline poster making", "Peer quiz — 20 questions"],
    assignments: ["Read pages 88–94 (Social)"],
    announcements: "PTM slots for Grade 8 open on 12 August.",
  },
  {
    id: "cs-3",
    classId: "9A",
    date: "2026-08-01",
    teacher: TEACHERS[3].name,
    topics: ["Social — Physical features of India", "Computer — Nested loops"],
    activities: ["Map marking practice"],
    assignments: ["Map work due 5 August"],
    announcements: "Field trip consent forms due Friday.",
  },
];

export interface BusRoute {
  id: string;
  number: string;
  driver: string;
  driverPhone: string;
  attendant: string;
  route: string;
  stops: number;
  students: number;
  status: "Moving" | "Stopped" | "Reached";
  location: string;
  eta: string;
  speed: number;
  occupancy: number;
}

export const BUSES: BusRoute[] = [
  {
    id: "b1",
    number: "KA-01-EF-4412",
    driver: "Suresh Naik",
    driverPhone: "+91 98860 41122",
    attendant: "Lakshmi B",
    route: "Route 1 • Jayanagar ↔ School",
    stops: 12,
    students: 38,
    status: "Moving",
    location: "Near South End Circle",
    eta: "8 min",
    speed: 34,
    occupancy: 79,
  },
  {
    id: "b2",
    number: "KA-01-EF-4418",
    driver: "Ramesh Gowda",
    driverPhone: "+91 98860 41188",
    attendant: "Nandini R",
    route: "Route 2 • Indiranagar ↔ School",
    stops: 10,
    students: 32,
    status: "Reached",
    location: "School Main Gate",
    eta: "Arrived",
    speed: 0,
    occupancy: 66,
  },
  {
    id: "b3",
    number: "KA-01-EF-4425",
    driver: "Imran Pasha",
    driverPhone: "+91 98860 41255",
    attendant: "Shalini M",
    route: "Route 3 • Whitefield ↔ School",
    stops: 14,
    students: 41,
    status: "Stopped",
    location: "Stop 7 — Marathahalli Bridge",
    eta: "19 min",
    speed: 0,
    occupancy: 85,
  },
  {
    id: "b4",
    number: "KA-01-EF-4431",
    driver: "Prakash Kumar",
    driverPhone: "+91 98860 41311",
    attendant: "Deepa S",
    route: "Route 4 • HSR Layout ↔ School",
    stops: 11,
    students: 36,
    status: "Moving",
    location: "Agara Junction",
    eta: "12 min",
    speed: 28,
    occupancy: 75,
  },
  {
    id: "b5",
    number: "KA-01-EF-4437",
    driver: "Anil Shetty",
    driverPhone: "+91 98860 41377",
    attendant: "Rekha P",
    route: "Route 5 • Malleshwaram ↔ School",
    stops: 9,
    students: 29,
    status: "Moving",
    location: "Sankey Tank Road",
    eta: "15 min",
    speed: 41,
    occupancy: 60,
  },
];

export interface Complaint {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  type: string;
  note: string;
  raisedBy: string;
  date: string;
  severity: "Low" | "Medium" | "High";
  status: "Open" | "Parent Notified" | "Resolved";
}

export const COMPLAINTS: Complaint[] = [
  {
    id: "c1",
    studentId: STUDENTS[124].id,
    studentName: STUDENTS[124].name,
    classId: STUDENTS[124].classId,
    type: "Late to class",
    note: "Arrived 15 minutes late to the first period for the third time this week.",
    raisedBy: TEACHERS[1].name,
    date: "2026-07-31",
    severity: "Low",
    status: "Parent Notified",
  },
  {
    id: "c2",
    studentId: STUDENTS[131].id,
    studentName: STUDENTS[131].name,
    classId: STUDENTS[131].classId,
    type: "Homework incomplete",
    note: "Maths worksheet not submitted for two consecutive assignments.",
    raisedBy: TEACHERS[1].name,
    date: "2026-07-30",
    severity: "Medium",
    status: "Open",
  },
  {
    id: "c3",
    studentId: STUDENTS[142].id,
    studentName: STUDENTS[142].name,
    classId: STUDENTS[142].classId,
    type: "Discipline issue",
    note: "Disruptive behaviour during the science lab session.",
    raisedBy: TEACHERS[2].name,
    date: "2026-07-28",
    severity: "High",
    status: "Resolved",
  },
  {
    id: "c4",
    studentId: STUDENTS[97].id,
    studentName: STUDENTS[97].name,
    classId: STUDENTS[97].classId,
    type: "Uniform violation",
    note: "Repeated non-compliance with the sports uniform on PT days.",
    raisedBy: TEACHERS[7].name,
    date: "2026-07-27",
    severity: "Low",
    status: "Resolved",
  },
  {
    id: "c5",
    studentId: STUDENTS[210].id,
    studentName: STUDENTS[210].name,
    classId: STUDENTS[210].classId,
    type: "Homework incomplete",
    note: "Computer lab assignment pending since last Thursday.",
    raisedBy: TEACHERS[5].name,
    date: "2026-07-26",
    severity: "Medium",
    status: "Parent Notified",
  },
];

export interface Award {
  id: string;
  title: string;
  icon: string;
  description: string;
  tone: "gold" | "emerald" | "blue" | "violet" | "orange";
}

export const AWARDS: Award[] = [
  {
    id: "a1",
    title: "Gold Medal",
    icon: "medal",
    description: "Ranked 1st in the quarterly assessment",
    tone: "gold",
  },
  {
    id: "a2",
    title: "Star Student",
    icon: "star",
    description: "Consistent excellence across all subjects",
    tone: "violet",
  },
  {
    id: "a3",
    title: "Perfect Attendance",
    icon: "calendar-check",
    description: "100% attendance for the term",
    tone: "emerald",
  },
  {
    id: "a4",
    title: "Top Performer",
    icon: "trending-up",
    description: "Highest improvement in class average",
    tone: "blue",
  },
  {
    id: "a5",
    title: "Sports Champion",
    icon: "trophy",
    description: "Inter-house athletics gold",
    tone: "orange",
  },
  {
    id: "a6",
    title: "Science Winner",
    icon: "flask",
    description: "Winner — Annual Science Exhibition",
    tone: "emerald",
  },
  {
    id: "a7",
    title: "Behaviour Award",
    icon: "heart-handshake",
    description: "Exemplary conduct and peer support",
    tone: "blue",
  },
];

export interface Remark {
  teacher: string;
  subject: string;
  text: string;
  date: string;
}

export function remarksFor(s: Student): Remark[] {
  return [
    {
      teacher: TEACHERS[1].name,
      subject: "Maths",
      text:
        s.marks.Maths > 70
          ? "Strong grasp of algebraic reasoning. Encourage olympiad-level practice."
          : "Needs additional practice with word problems. Recommend the weekly remedial slot.",
      date: "2026-07-29",
    },
    {
      teacher: TEACHERS[0].name,
      subject: "English",
      text: "Vocabulary and comprehension have improved noticeably this term.",
      date: "2026-07-24",
    },
    {
      teacher: TEACHERS[2].name,
      subject: "Science",
      text:
        s.homeworkCompletion < 75
          ? "Lab records are frequently incomplete. Please follow up at home."
          : "Excellent lab discipline and curiosity during experiments.",
      date: "2026-07-18",
    },
  ];
}

export function monthlyProgress(s: Student) {
  const rng = makeRng(s.roll * 31 + s.classId.charCodeAt(0));
  return MONTHS.slice(0, 8).map((m, i) => ({
    month: m,
    score: Math.max(
      35,
      Math.min(99, Math.round(s.performance + (i - 4) * 1.4 + (rng() - 0.5) * 9)),
    ),
    classAvg: 72 + ((i * 3) % 6),
  }));
}

export function attendanceHistory(s: Student) {
  const rng = makeRng(s.roll * 17 + 5);
  return MONTHS.slice(0, 8).map((m) => ({
    month: m,
    pct: Math.max(60, Math.min(100, Number((s.attendance + (rng() - 0.5) * 9).toFixed(1)))),
  }));
}

export function heatmapDays(seed: number) {
  const rng = makeRng(seed);
  return Array.from({ length: 35 }, (_, i) => {
    const r = rng();
    const weekend = i % 7 === 6;
    return {
      day: i + 1,
      value: weekend ? -1 : r > 0.93 ? 78 : r > 0.8 ? 90 : r > 0.4 ? 96 : 100,
    };
  });
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  time: string;
  type: "attendance" | "homework" | "exam" | "circular" | "result" | "event" | "fee";
  unread: boolean;
}

export const BASE_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    title: "Homework uploaded",
    body: "Maths — Linear Equations Worksheet 4 assigned to Class 8A, due 3 Aug.",
    time: "12 min ago",
    type: "homework",
    unread: true,
  },
  {
    id: "n2",
    title: "Attendance marked",
    body: "Class 9A attendance submitted by Kavya Iyer — 28 present, 2 absent.",
    time: "38 min ago",
    type: "attendance",
    unread: true,
  },
  {
    id: "n3",
    title: "Exam schedule published",
    body: "Unit Test II timetable is now available for Grades 6–10.",
    time: "2 hours ago",
    type: "exam",
    unread: true,
  },
  {
    id: "n4",
    title: "Circular #114",
    body: "Revised bus timings effective from Monday, 4 August.",
    time: "5 hours ago",
    type: "circular",
    unread: false,
  },
  {
    id: "n5",
    title: "Result published",
    body: "Quarterly report cards for Grade 10 are ready for download.",
    time: "Yesterday",
    type: "result",
    unread: false,
  },
  {
    id: "n6",
    title: "Holiday notice",
    body: "School will remain closed on 15 August for Independence Day.",
    time: "Yesterday",
    type: "event",
    unread: false,
  },
  {
    id: "n7",
    title: "Fee reminder",
    body: "Term 2 fee window closes on 10 August. 41 pending payments.",
    time: "2 days ago",
    type: "fee",
    unread: false,
  },
];

export const TIMETABLE = [
  {
    period: "08:00 – 08:45",
    Mon: "Maths",
    Tue: "English",
    Wed: "Science",
    Thu: "Maths",
    Fri: "Social",
    Sat: "Computer",
  },
  {
    period: "08:45 – 09:30",
    Mon: "English",
    Tue: "Maths",
    Wed: "Social",
    Thu: "Science",
    Fri: "Hindi",
    Sat: "Library",
  },
  {
    period: "09:30 – 09:50",
    Mon: "Break",
    Tue: "Break",
    Wed: "Break",
    Thu: "Break",
    Fri: "Break",
    Sat: "Break",
  },
  {
    period: "09:50 – 10:35",
    Mon: "Science",
    Tue: "Social",
    Wed: "Maths",
    Thu: "Hindi",
    Fri: "English",
    Sat: "Sports",
  },
  {
    period: "10:35 – 11:20",
    Mon: "Hindi",
    Tue: "Computer",
    Wed: "English",
    Thu: "Computer",
    Fri: "Maths",
    Sat: "Sports",
  },
  {
    period: "11:20 – 12:05",
    Mon: "Social",
    Tue: "Science",
    Wed: "Hindi",
    Thu: "English",
    Fri: "Science",
    Sat: "Assembly",
  },
  {
    period: "12:05 – 12:45",
    Mon: "Lunch",
    Tue: "Lunch",
    Wed: "Lunch",
    Thu: "Lunch",
    Fri: "Lunch",
    Sat: "—",
  },
  {
    period: "12:45 – 13:30",
    Mon: "Computer",
    Tue: "Hindi",
    Wed: "Computer",
    Thu: "Social",
    Fri: "Computer",
    Sat: "—",
  },
  {
    period: "13:30 – 14:15",
    Mon: "Games",
    Tue: "Art",
    Wed: "Music",
    Thu: "Games",
    Fri: "Club",
    Sat: "—",
  },
];

export const ADMISSIONS = MONTHS.slice(0, 9).map((m, i) => ({
  month: m,
  admissions: 6 + ((i * 5) % 11),
  enquiries: 18 + ((i * 7) % 15),
}));

export function inr(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}
