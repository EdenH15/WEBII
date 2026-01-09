import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithCredential,
  signInWithEmailAndPassword
} from 'firebase/auth';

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
  where
} from 'firebase/firestore';

import { auth, db } from './firebase';

/* -------------------------------------------------------------------------- */
/*                                SIGN UP                                     */
/* -------------------------------------------------------------------------- */

/**
 * Creates a new user with email/password and a unique username.
 * Ensures the username is not already taken.
 */
export async function signUpWithUsername(params: {
  username: string;
  email: string;
  password: string;
}) {
  const { username, email, password } = params;

  const usernameKey = username.toLowerCase();
  const usernameRef = doc(db, 'usernames', usernameKey);

  const usernameSnap = await getDoc(usernameRef);
  if (usernameSnap.exists()) {
    throw new Error('Username already exists');
  }

  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const uid = cred.user.uid;

  await setDoc(doc(db, 'users', uid), {
    uid,
    username,
    email,
    createdAt: serverTimestamp(),
  });

  await setDoc(usernameRef, { uid, email });

  return uid;
}

/* -------------------------------------------------------------------------- */
/*                        EMAIL / USERNAME SIGN IN                            */
/* -------------------------------------------------------------------------- */

/**
 * Signs in a user using either email or username.
 * Automatically resolves the identifier type.
 */
export async function signInSmart(params: {
  identifier: string;
  password: string;
}) {
  const { identifier, password } = params;

  // Email login
  if (identifier.includes('@')) {
    const cred = await signInWithEmailAndPassword(auth, identifier, password);
    return cred.user.uid;
  }

  // Username login
  const usernameKey = identifier.toLowerCase();
  const snap = await getDoc(doc(db, 'usernames', usernameKey));

  if (!snap.exists()) {
    throw new Error('User not found');
  }

  const { email } = snap.data() as { email: string };
  const cred = await signInWithEmailAndPassword(auth, email, password);

  return cred.user.uid;
}

/* -------------------------------------------------------------------------- */
/*                               GOOGLE SIGN IN                               */
/* -------------------------------------------------------------------------- */

/**
 * Signs in a user using a Google ID token.
 * Creates a user document on first login.
 */
export async function signInWithGoogleCredential(idToken: string) {
  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, credential);

  const user = result.user;
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      email: user.email,
      createdAt: serverTimestamp(),
    });
  }

  return user.uid;
}

/* -------------------------------------------------------------------------- */
/*                                PASSWORD RESET                               */
/* -------------------------------------------------------------------------- */

/**
 * Sends a password reset email to the provided address.
 */
export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email);
}

/* -------------------------------------------------------------------------- */
/*                                WORKER LOGIN                                 */
/* -------------------------------------------------------------------------- */

/**
 * Signs in a worker using anonymous Firebase auth.
 */
export async function signInAsWorker() {
  const result = await signInAnonymously(auth);
  return result.user;
}

/**
 * Finds the owner record that matches a given invite code.
 */
export async function findOwnerByInviteCode(inviteCode: string) {
  const q = query(
    collection(db, 'owners'),
    where('inviteCode', '==', inviteCode)
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    throw new Error('Invalid invite code');
  }

  const ownerDoc = snapshot.docs[0];

  return {
    ownerId: ownerDoc.data().ownerId,
    ownerDocId: ownerDoc.id,
  };
}

/**
 * Creates a worker session associated with an owner account.
 */
export async function createWorkerSession(params: {
  workerUid: string;
  ownerId: string;
  displayName: string;
}) {
  const { workerUid, ownerId, displayName } = params;

  await addDoc(collection(db, 'sessions'), {
    uid: workerUid,
    ownerId,
    role: 'worker',
    displayName,
    createdAt: Timestamp.now(),
  });
}

/* -------------------------------------------------------------------------- */
/*                           OWNER INVITE CODE                                 */
/* -------------------------------------------------------------------------- */

/**
 * Ensures the owner has an invite code.
 * Generates one if none exists yet.
 */
export async function ensureOwnerInviteCode(ownerId: string) {
  const ownerRef = doc(db, 'owners', ownerId);
  const snap = await getDoc(ownerRef);

  if (snap.exists()) {
    return snap.data().inviteCode as string;
  }

  const inviteCode = Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase();

  await setDoc(ownerRef, {
    ownerId,
    inviteCode,
    createdAt: serverTimestamp(),
  });

  return inviteCode;
}

/* -------------------------------------------------------------------------- */
/*                           SESSION LOOKUP                                    */
/* -------------------------------------------------------------------------- */

/**
 * Retrieves the worker session for a given UID.
 * Returns `null` when the user is a creator.
 */
export async function getSessionForUser(uid: string) {
  const q = query(collection(db, 'sessions'), where('uid', '==', uid));
  const snap = await getDocs(q);

  if (snap.empty) {
    return null;
  }

  return snap.docs[0].data() as {
    ownerId: string;
    role: 'worker';
    displayName: string;
  };
}
