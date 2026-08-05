import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  CLASSES,
  BASE_NOTIFICATIONS,
  STUDENTS,
  TEACHERS,
  type AttendanceStatus,
  type Notification,
  type Role,
  type Student,
} from "./data";
import {
  seedInitialFirestoreData,
  subscribeNotifications,
  logoutFirebase,
} from "../firebaseService";
import { toast } from "sonner";

export interface Session {
  role: Role;
  name: string;
  email: string;
  photo: string;
  subtitle: string;
  studentId?: string;
}

export interface AttendanceRecord {
  classId: string;
  date: string;
  marks: Record<string, AttendanceStatus>;
  submittedBy: string;
  submittedAt: string;
}

interface ErpState {
  session: Session | null;
  login: (role: Role, email?: string) => void;
  logout: () => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  records: AttendanceRecord[];
  saveAttendance: (r: AttendanceRecord) => void;
  recordFor: (classId: string, date: string) => AttendanceRecord | undefined;
  notifications: Notification[];
  pushNotification: (n: Omit<Notification, "id" | "time" | "unread">) => void;
  markAllRead: () => void;
  demoStudentId: string;
  students: Student[];
  addStudent: (studentData: Omit<Student, "id">) => Student;
  getStudentById: (id: string) => Student | undefined;
  isAddStudentOpen: boolean;
  addStudentClassId: string;
  openAddStudentModal: (classId?: string) => void;
  closeAddStudentModal: () => void;
}

const Ctx = createContext<ErpState | null>(null);

export const ROLE_PROFILES: Record<Role, Omit<Session, "role">> = {
  admin: {
    name: "Arun Deshpande",
    email: "admin@oxfordhigh.edu.in",
    subtitle: "System Administrator",
    photo: "https://api.dicebear.com/7.x/notionists/svg?seed=ArunAdmin&backgroundColor=dbeafe",
  },
  principal: {
    name: "Dr. Meera Raghavan",
    email: "principal@oxfordhigh.edu.in",
    subtitle: "Principal",
    photo: "https://api.dicebear.com/7.x/notionists/svg?seed=MeeraPrincipal&backgroundColor=e0e7ff",
  },
  teacher: {
    name: TEACHERS[4].name,
    email: TEACHERS[4].email,
    subtitle: "Class Teacher • 8A",
    photo: TEACHERS[4].photo,
  },
  parent: {
    name: STUDENTS[124].parentName,
    email: "parent@oxfordhigh.edu.in",
    subtitle: `Parent of ${STUDENTS[124].name}`,
    photo: "https://api.dicebear.com/7.x/notionists/svg?seed=ParentOHS&backgroundColor=dcfce7",
    studentId: STUDENTS[124].id,
  },
  student: {
    name: STUDENTS[124].name,
    email: "student@oxfordhigh.edu.in",
    subtitle: `Class 8A • Roll ${STUDENTS[124].roll}`,
    photo: STUDENTS[124].photo,
    studentId: STUDENTS[124].id,
  },
};

export function ErpProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>(BASE_NOTIFICATIONS);
  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const raw = localStorage.getItem("ohs-students");
      if (raw) return JSON.parse(raw) as Student[];
    } catch {
      /* demo storage is best-effort */
    }
    return STUDENTS;
  });

  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [addStudentClassId, setAddStudentClassId] = useState<string>("8A");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("ohs-session");
      if (raw) setSession(JSON.parse(raw) as Session);
      const t = localStorage.getItem("ohs-theme");
      if (t === "dark") setTheme("dark");
      const r = localStorage.getItem("ohs-records");
      if (r) setRecords(JSON.parse(r) as AttendanceRecord[]);
    } catch {
      /* demo storage is best-effort */
    }
  }, []);

  // Firebase Firestore initial seed & real-time notification listener
  useEffect(() => {
    seedInitialFirestoreData();

    let initialLoad = true;
    const unsub = subscribeNotifications((notifs) => {
      if (!initialLoad && notifs.length > 0) {
        const latest = notifs[0];
        if (latest.unread && latest.tag === "homework") {
          toast.info(latest.title, {
            description: latest.description,
            duration: 5000,
          });
        }
      }
      initialLoad = false;
      setNotifications(notifs);
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("ohs-theme", theme);
  }, [theme]);

  const login = useCallback((role: Role, email?: string) => {
    const profile = ROLE_PROFILES[role];
    const next: Session = { role, ...profile, ...(email ? { email } : {}) };
    setSession(next);
    localStorage.setItem("ohs-session", JSON.stringify(next));
  }, []);

  const logout = useCallback(() => {
    logoutFirebase().catch(() => {});
    setSession(null);
    localStorage.removeItem("ohs-session");
  }, []);

  const saveAttendance = useCallback((r: AttendanceRecord) => {
    setRecords((prev) => {
      const next = [...prev.filter((x) => !(x.classId === r.classId && x.date === r.date)), r];
      localStorage.setItem("ohs-records", JSON.stringify(next));
      return next;
    });
  }, []);

  const recordFor = useCallback(
    (classId: string, date: string) =>
      records.find((r) => r.classId === classId && r.date === date),
    [records],
  );

  const pushNotification = useCallback((n: Omit<Notification, "id" | "time" | "unread">) => {
    setNotifications((prev) => [
      { ...n, id: `n-${Date.now()}-${prev.length}`, time: "Just now", unread: true },
      ...prev,
    ]);
  }, []);

  const markAllRead = useCallback(
    () => setNotifications((prev) => prev.map((n) => ({ ...n, unread: false }))),
    [],
  );

  const openAddStudentModal = useCallback((classId?: string) => {
    if (classId && classId !== "all") {
      setAddStudentClassId(classId);
    }
    setIsAddStudentOpen(true);
  }, []);

  const closeAddStudentModal = useCallback(() => {
    setIsAddStudentOpen(false);
  }, []);

  const addStudent = useCallback((newStudentData: Omit<Student, "id">) => {
    const newStudent: Student = {
      ...newStudentData,
      id: `s-${Date.now()}`,
    };
    setStudents((prev) => {
      const updated = [newStudent, ...prev];
      try {
        localStorage.setItem("ohs-students", JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    return newStudent;
  }, []);

  const getStudentById = useCallback((id: string) => students.find((s) => s.id === id), [students]);

  const value = useMemo<ErpState>(
    () => ({
      session,
      login,
      logout,
      theme,
      toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
      records,
      saveAttendance,
      recordFor,
      notifications,
      pushNotification,
      markAllRead,
      demoStudentId: STUDENTS[124].id,
      students,
      addStudent,
      getStudentById,
      isAddStudentOpen,
      addStudentClassId,
      openAddStudentModal,
      closeAddStudentModal,
    }),
    [
      session,
      login,
      logout,
      theme,
      records,
      saveAttendance,
      recordFor,
      notifications,
      pushNotification,
      markAllRead,
      students,
      addStudent,
      getStudentById,
      isAddStudentOpen,
      addStudentClassId,
      openAddStudentModal,
      closeAddStudentModal,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useErp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useErp must be used inside ErpProvider");
  return ctx;
}

export const TODAY = "2026-08-01";
