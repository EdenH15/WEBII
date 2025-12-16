import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDXQ9I9edKS5SlxbIqRgaGqosImNW0ioiE",
  authDomain: "webii-abbb6.firebaseapp.com",
  projectId: "webii-abbb6",
  storageBucket: "webii-abbb6.firebasestorage.app",
  messagingSenderId: "662861317590",
  appId: "1:662861317590:web:4c62668ad9787bb6699077",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
