import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";

// Same project as the legacy client (client/src/utils/firebase.js).
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: "hireox-2a852.firebaseapp.com",
  projectId: "hireox-2a852",
  storageBucket: "hireox-2a852.firebasestorage.app",
  messagingSenderId: "1055372020034",
  appId: "1:1055372020034:web:f5c5f71a318cfda26760db",
};

export function getFirebaseApp(): FirebaseApp {
  return getApps().length ? getApp() : initializeApp(firebaseConfig);
}
