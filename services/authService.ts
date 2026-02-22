import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithCredential,
  signInWithEmailAndPassword,
} from "firebase/auth";

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { auth, db } from "./firebase";

/* -------------------------------------------------------------------------- */
/* PUSH NOTIFICATIONS REGISTRATION                                            */
/* -------------------------------------------------------------------------- */

/**
 * פונקציה לרישום המכשיר לקבלת התראות ושמירת הטוקן ב-Firestore
 */
export async function registerForPushNotificationsAsync(uid: string) {
  let token;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#7B2EFF",
    });
  }

  if (Device.isDevice || Platform.OS !== "web") {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== "granted") {
      console.log("Failed to get push token for push notification!");
      return;
    }

    // שליפת הטוקן מהשרתים של Expo
    token = (await Notifications.getExpoPushTokenAsync()).data;
    console.log("Push Token Generated:", token);

    // שמירת הטוקן במסד הנתונים
    if (token) {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, { pushToken: token });
    }
  } else {
    console.log("Must use physical device for Push Notifications");
  }

  return token;
}

/* -------------------------------------------------------------------------- */
/* USER PREFERENCES                                                           */
/* -------------------------------------------------------------------------- */

export async function getUserPreferences(uid: string) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return snap.data() as {
      notificationsEnabled?: boolean;
      pushToken?: string;
      username?: string;
    };
  }
  return null;
}

export async function updateUserPreferences(
  uid: string,
  data: {
    notificationsEnabled?: boolean;
    pushToken?: string;
  },
) {
  const ref = doc(db, "users", uid);
  await updateDoc(ref, data);
}

/* -------------------------------------------------------------------------- */
/* AUTH & SIGN UP                                                            */
/* -------------------------------------------------------------------------- */

export async function signUpWithUsername(params: {
  username: string;
  email: string;
  password: string;
}) {
  const { username, email, password } = params;
  const usernameKey = username.toLowerCase();
  const usernameRef = doc(db, "usernames", usernameKey);

  const usernameSnap = await getDoc(usernameRef);
  if (usernameSnap.exists()) {
    throw new Error("Username already exists");
  }

  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const uid = cred.user.uid;

  await setDoc(doc(db, "users", uid), {
    uid,
    username,
    email,
    notificationsEnabled: true,
    createdAt: serverTimestamp(),
  });

  // לאחר ההרשמה - ננסה לרשום את המכשיר להתראות
  await registerForPushNotificationsAsync(uid);

  await setDoc(usernameRef, { uid, email });
  return uid;
}

export async function signInWithGoogleCredential(idToken: string) {
  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, credential);
  const user = result.user;
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      email: user.email,
      notificationsEnabled: true,
      createdAt: serverTimestamp(),
    });
  }

  // רישום/עדכון טוקן בכל כניסה
  await registerForPushNotificationsAsync(user.uid);

  return user.uid;
}

export async function signInSmart(params: {
  identifier: string;
  password: string;
}) {
  const { identifier, password } = params;
  let uid;
  if (identifier.includes("@")) {
    const cred = await signInWithEmailAndPassword(auth, identifier, password);
    uid = cred.user.uid;
  } else {
    const usernameKey = identifier.toLowerCase();
    const snap = await getDoc(doc(db, "usernames", usernameKey));
    if (!snap.exists()) throw new Error("User not found");
    const { email } = snap.data() as { email: string };
    const cred = await signInWithEmailAndPassword(auth, email, password);
    uid = cred.user.uid;
  }

  // רישום טוקן בכניסה חכמה
  await registerForPushNotificationsAsync(uid);
  return uid;
}

/* -------------------------------------------------------------------------- */
/* REMAINING METHODS                                                          */
/* -------------------------------------------------------------------------- */

export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email);
}
export async function signInAsWorker() {
  const result = await signInAnonymously(auth);
  return result.user;
}

export async function findOwnerByInviteCode(inviteCode: string) {
  const q = query(
    collection(db, "owners"),
    where("inviteCode", "==", inviteCode),
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) throw new Error("Invalid invite code");
  return {
    ownerId: snapshot.docs[0].data().ownerId,
    ownerDocId: snapshot.docs[0].id,
  };
}

export async function createWorkerSession(params: {
  workerUid: string;
  ownerId: string;
  displayName: string;
}) {
  const { workerUid, ownerId, displayName } = params;
  await addDoc(collection(db, "sessions"), {
    uid: workerUid,
    ownerId,
    role: "worker",
    displayName,
    createdAt: Timestamp.now(),
  });
}

export async function ensureOwnerInviteCode(ownerId: string) {
  const ownerRef = doc(db, "owners", ownerId);
  const snap = await getDoc(ownerRef);
  if (snap.exists()) return snap.data().inviteCode as string;
  const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  await setDoc(ownerRef, { ownerId, inviteCode, createdAt: serverTimestamp() });
  return inviteCode;
}

export async function getSessionForUser(uid: string) {
  const q = query(collection(db, "sessions"), where("uid", "==", uid));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return snap.docs[0].data() as {
    ownerId: string;
    role: "worker";
    displayName: string;
  };
}
