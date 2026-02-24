import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "./firebase";
export type PageStatus = "draft" | "published";
export type PageType = "landing" | "survey";

export interface Page {
  id: string;
  userId: string;
  title: string;
  type: PageType;
  status: PageStatus;
  blocks: any[];
  templateId?: string;
  url?: string;
  createdAt?: any;
  updatedAt?: any;
}

function stripUndefined(obj: Record<string, any>) {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  );
}

export async function savePage(page: Page) {
  const ref = doc(db, "pages", page.id);

  const payload = stripUndefined({
    ...page,
    updatedAt: serverTimestamp(),
    createdAt: page.createdAt ?? serverTimestamp(),
  });

  await setDoc(ref, payload, { merge: true });
}

export async function publishPage(pageId: string, url: string) {
  const ref = doc(db, "pages", pageId);
  await updateDoc(ref, {
    status: "published",
    url,
    updatedAt: serverTimestamp(),
  });
}

export async function submitSurveyResponse(params: {
  pageId: string;
  answers: any;
}) {
  const { pageId, answers } = params;

  const respRef = doc(collection(db, "pages", pageId, "responses"));
  await setDoc(respRef, {
    answers,
    createdAt: serverTimestamp(),
  });

  return respRef.id;
}

export async function loadPage(pageId: string): Promise<Page | null> {
  const ref = doc(db, "pages", pageId);
  const snap = await getDoc(ref);

  if (!snap.exists()) return null;
  return {
    id: snap.id,
    ...(snap.data() as Omit<Page, "id">),
  };
}

export async function loadPagesForUser(userId: string): Promise<Page[]> {
  const q = query(collection(db, "pages"), where("userId", "==", userId));

  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Page, "id">),
  }));
}

export function listenPagesForUser(
  userId: string,
  onChange: (pages: Page[]) => void,
  onError?: (err: any) => void,
): () => void {
  const q = query(collection(db, "pages"), where("userId", "==", userId));

  const unsub = onSnapshot(
    q,
    (snapshot) => {
      const pages = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Page, "id">),
      }));
      onChange(pages);
    },
    (err) => {
      onError?.(err);
    },
  );

  return unsub;
}

export async function deletePage(pageId: string) {
  const ref = doc(db, "pages", pageId);
  await deleteDoc(ref);
}

export async function renamePage(pageId: string, newTitle: string) {
  const ref = doc(db, "pages", pageId);
  await updateDoc(ref, { title: newTitle });
}

export async function duplicatePage(page: Page): Promise<Page> {
  const ref = doc(collection(db, "pages"));

  const newPage: Page = {
    ...page,
    id: ref.id,
    title: `${page.title} (copy)`,
    status: "draft",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(ref, newPage);
  return newPage;
}

export async function getPageDoc(pageId: string): Promise<any | null> {
  const ref = doc(db, "pages", pageId);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export async function incrementViews(pageId: string) {
  const ref = doc(db, "pages", pageId);
  await updateDoc(ref, {
    viewsCount: increment(1),
  });
}
// pagesService.ts
export async function loadSurveyResponses(pageId: string, max = 200) {
  const q = query(
    collection(db, "pages", pageId, "responses"),
    orderBy("createdAt", "desc"),
    limit(max),
  );

  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as any),
  }));
}
export async function uploadImageToStorage(
  uri: string,
  pageId: string,
): Promise<string> {
  // המרת ה-URI ל-Blob (נדרש עבור Firebase ב-React Native)
  const response = await fetch(uri);
  const blob = await response.blob();

  // יצירת נתיב ייחודי לתמונה בתוך ה-Storage
  const imageRef = ref(storage, `pages/${pageId}/images/${Date.now()}.jpg`);

  // העלאה
  await uploadBytes(imageRef, blob);

  // קבלת הקישור הציבורי שכולם יוכלו לראות
  return await getDownloadURL(imageRef);
}
// incrementPageViews - להוסיף את הפונקציה הזאת כאן
// submitSurveyResponse ששומר תת־קולקציה responses ומעדכן responsesCount
