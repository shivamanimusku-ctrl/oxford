import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  getDocs,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import { auth, db } from "./firebase";
import { HOMEWORK, BASE_NOTIFICATIONS, type Homework, type Notification, type Role } from "./erp/data";

export interface HomeworkDoc extends Homework {
  createdAt?: number;
}

/**
 * Ensure user is authenticated with Firebase (anonymously or via auth)
 */
export async function ensureFirebaseAuth(): Promise<User | null> {
  if (auth.currentUser) return auth.currentUser;
  try {
    const cred = await signInAnonymously(auth);
    return cred.user;
  } catch (e) {
    console.warn("Anonymous auth not enabled in Firebase Console, proceeding as guest:", e);
    return null;
  }
}

/**
 * Seed initial data to Firestore if collection is empty
 */
export async function seedInitialFirestoreData() {
  try {
    await ensureFirebaseAuth();
    const hwSnap = await getDocs(collection(db, "homeworks"));
    if (hwSnap.empty) {
      console.log("Seeding initial homeworks to Firestore...");
      for (const hw of HOMEWORK) {
        await setDoc(doc(db, "homeworks", hw.id), {
          ...hw,
          createdAt: Date.now(),
        });
      }
    }

    const notifSnap = await getDocs(collection(db, "notifications"));
    if (notifSnap.empty) {
      console.log("Seeding initial notifications to Firestore...");
      for (const n of BASE_NOTIFICATIONS) {
        await setDoc(doc(db, "notifications", n.id), {
          ...n,
          createdAt: Date.now(),
        });
      }
    }
  } catch (err) {
    console.warn("Firestore seed note (rules may require read/write permission in Firebase Console):", err);
  }
}

/**
 * Subscribe to real-time homework updates from Firestore
 */
export function subscribeHomeworks(onUpdate: (homeworks: Homework[]) => void) {
  const q = query(collection(db, "homeworks"));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Homework[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as HomeworkDoc;
        items.push({
          id: docSnap.id,
          classId: data.classId || "8A",
          subject: data.subject || "General",
          title: data.title || "Untitled",
          description: data.description || "",
          assigned: data.assigned || new Date().toISOString().slice(0, 10),
          due: data.due || new Date().toISOString().slice(0, 10),
          teacher: data.teacher || "Teacher",
          submitted: data.submitted ?? 0,
          pending: data.pending ?? 30,
          late: data.late ?? 0,
          attachment: data.attachment || "",
        });
      });

      // Sort by assigned or document creation
      items.sort((a, b) => b.id.localeCompare(a.id));
      onUpdate(items);
    },
    (err) => {
      console.warn("Firestore listener note:", err?.message || err);
    }
  );
}

/**
 * Assign / add new homework to Firestore database
 * Automatically creates real-time notification for all students
 */
export async function addHomeworkToFirestore(hwData: Omit<Homework, "id">) {
  const customId = `hw-${Date.now()}`;
  const newHw: Homework = {
    ...hwData,
    id: customId,
  };

  try {
    await ensureFirebaseAuth();

    // Add document to Firestore "homeworks" collection
    await setDoc(doc(db, "homeworks", customId), {
      ...newHw,
      createdAt: Date.now(),
    });

    // Add real-time notification for students to Firestore "notifications" collection
    const notifId = `n-hw-${Date.now()}`;
    const notifData: Omit<Notification, "id"> & { id: string; createdAt: number } = {
      id: notifId,
      title: `📚 New Homework: ${hwData.title}`,
      description: `Class ${hwData.classId} (${hwData.subject}) assignment by ${hwData.teacher}. Due: ${hwData.due}`,
      time: "Just now",
      unread: true,
      tag: "homework",
      createdAt: Date.now(),
    };

    await setDoc(doc(db, "notifications", notifId), notifData);
  } catch (err: any) {
    if (err?.code === "permission-denied" || err?.message?.includes("permissions")) {
      console.warn("Firestore write permission error:", err);
      // Re-throw with user-friendly message & fallback guidance
      throw new Error(
        "PERMISSION_DENIED: Firebase Firestore Rules are locked. Please set rules to test mode in Firebase Console (allow read, write: if true;)."
      );
    }
    throw err;
  }

  return newHw;
}

/**
 * Remove homework document from Firestore
 */
export async function deleteHomeworkFromFirestore(id: string) {
  try {
    await ensureFirebaseAuth();
    await deleteDoc(doc(db, "homeworks", id));
  } catch (err: any) {
    if (err?.code === "permission-denied" || err?.message?.includes("permissions")) {
      console.warn("Firestore delete permission error:", err);
      throw new Error("PERMISSION_DENIED");
    }
    throw err;
  }
}

/**
 * Subscribe to real-time notification updates from Firestore
 */
export function subscribeNotifications(onUpdate: (notifications: Notification[]) => void) {
  const q = query(collection(db, "notifications"));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Notification[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Notification;
        items.push({
          id: docSnap.id,
          title: data.title,
          description: data.description,
          time: data.time || "Recently",
          unread: data.unread ?? true,
          tag: data.tag || "general",
        });
      });

      items.sort((a, b) => b.id.localeCompare(a.id));
      onUpdate(items);
    },
    (err) => {
      console.warn("Firestore notifications listener note:", err?.message || err);
    }
  );
}

/**
 * Authenticate with Firebase Auth
 */
export async function loginWithFirebase(email: string, pass: string): Promise<User | null> {
  try {
    const res = await signInWithEmailAndPassword(auth, email, pass);
    return res.user;
  } catch (err: any) {
    // If account doesn't exist yet, auto-create to allow seamless authentication
    if (
      err.code === "auth/user-not-found" ||
      err.code === "auth/invalid-credential" ||
      err.code === "auth/invalid-email"
    ) {
      try {
        const res = await createUserWithEmailAndPassword(auth, email, pass);
        return res.user;
      } catch (createErr) {
        console.warn("Firebase email sign-up fallback to anonymous:", createErr);
        return ensureFirebaseAuth();
      }
    }
    return ensureFirebaseAuth();
  }
}

/**
 * Sign out from Firebase
 */
export async function logoutFirebase() {
  await signOut(auth).catch(() => {});
}

/**
 * Listen to Firebase Auth state
 */
export function listenAuth(onUser: (user: User | null) => void) {
  return onAuthStateChanged(auth, onUser);
}
