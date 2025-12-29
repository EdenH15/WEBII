import {
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

/**
 * Register a new user
 * UI: username + password + email
 * Firebase: email + password
 */
export async function signUpWithUsername(params: {
  username: string;
  email: string;
  password: string;
}) {
  const { username, email, password } = params;
  const usernameKey = username.toLowerCase();

  // 1) Check if username already exists
  const usernameRef = doc(db, "usernames", usernameKey);
  const usernameSnap = await getDoc(usernameRef);
  if (usernameSnap.exists()) {
    throw new Error("Username already exists");
  }

  // 2) Create Firebase Auth user (email+password)
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const uid = cred.user.uid;

  // 3) Save user profile
  await setDoc(doc(db, "users", uid), {
    uid,
    username,
    email,
    createdAt: serverTimestamp(),
  });

  // 4) Save username -> (uid,email) mapping
  await setDoc(usernameRef, {
    uid,
    email,
  });

  return uid;
}

/**
 * Login with username + password (UI)
 * Behind the scenes: lookup email by username, then Firebase sign-in
 */
export async function signInWithUsername(params: { username: string; password: string }) {
  const { username, password } = params;
  const usernameKey = username.toLowerCase();

  // 1) Find email by username
  const usernameRef = doc(db, "usernames", usernameKey);
  const usernameSnap = await getDoc(usernameRef);
  if (!usernameSnap.exists()) {
    throw new Error("User not found");
  }

  const { email } = usernameSnap.data() as { email: string };

  // 2) Firebase sign-in with email+password
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user.uid;
}

/**
 * Forgot password (by email)
 */
export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email);
}
