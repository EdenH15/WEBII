import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

/*SIGN UP*/

/**
 * Creates a new user with email & password and assigns a unique username.
 * Ensures the username is not already taken before creating the account.
 */
export async function signUpWithUsername(params: {
  username: string;
  email: string;
  password: string;
}) {
  const { username, email, password } = params;
  const usernameKey = username.toLowerCase(); // normalize username for uniqueness

  const usernameRef = doc(db, 'usernames', usernameKey);
  const usernameSnap = await getDoc(usernameRef);
  if (usernameSnap.exists()) {
    throw new Error('Username already exists'); // prevent duplicate usernames
  }

  const cred = await createUserWithEmailAndPassword(auth, email, password); // create Firebase Auth user
  const uid = cred.user.uid;

  await setDoc(doc(db, 'users', uid), {
    uid,
    username,
    email,
    createdAt: serverTimestamp(), // store creation time
  });

  await setDoc(usernameRef, { uid, email }); // map username → user

  return uid;
}

/*EMAIL / USERNAME SIGN IN*/

/**
 * Signs in a user using either email or username.
 * Automatically detects the identifier type.
 */
export async function signInSmart(params: {
  identifier: string;
  password: string;
}) {
  const { identifier, password } = params;

  // Email-based login
  if (identifier.includes('@')) {
    const cred = await signInWithEmailAndPassword(auth, identifier, password);
    return cred.user.uid;
  }

  // Username-based login
  const usernameKey = identifier.toLowerCase();
  const snap = await getDoc(doc(db, 'usernames', usernameKey));

  if (!snap.exists()) {
    throw new Error('User not found'); // username does not exist
  }

  const { email } = snap.data() as { email: string };
  const cred = await signInWithEmailAndPassword(auth, email, password); // sign in using resolved email
  return cred.user.uid;
}

/*GOOGLE SIGN IN*/

/**
 * Signs in a user using a Google ID token.
 * Creates a user document if this is the first login.
 */
export async function signInWithGoogleCredential(idToken: string) {
  const credential = GoogleAuthProvider.credential(idToken); // convert ID token to Firebase credential
  const result = await signInWithCredential(auth, credential);

  const user = result.user;
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      email: user.email,
      createdAt: serverTimestamp(), // create user record on first Google login
    });
  }

  return user.uid;
}

/*PASSWORD RESET*/

/**
 * Sends a password reset email to the given address.
 */
export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email); // Firebase handles email delivery
}
