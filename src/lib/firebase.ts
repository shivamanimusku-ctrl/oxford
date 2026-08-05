import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

export const firebaseConfig = {
  apiKey: "AIzaSyD3nl8QzEkyQrpCuBSmSycc7fUY62sknNg",
  authDomain: "oxford-c4bc5.firebaseapp.com",
  projectId: "oxford-c4bc5",
  storageBucket: "oxford-c4bc5.firebasestorage.app",
  messagingSenderId: "677483408256",
  appId: "1:677483408256:web:22be036548b552ad072f65",
  measurementId: "G-51FBYYFZ34",
};

// Initialize Firebase
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);

if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      getAnalytics(app);
    }
  });
}
