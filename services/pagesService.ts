import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import { db } from './firebase';
export type PageStatus = 'draft' | 'published';
export type PageType = 'landing' | 'survey';

export interface Page {
  id: string;
  userId: string;
  title: string;
  type: PageType;
  status: PageStatus;
  blocks: any[];
  templateId?: string;   
  createdAt?: any;
  updatedAt?: any;
}

export async function savePage(page: Page) {
  const ref = doc(db, 'pages', page.id);

  await setDoc(
    ref,
    {
      ...page,
      updatedAt: serverTimestamp(),
      createdAt: page.createdAt ?? serverTimestamp(),
    },
    { merge: true }
  );
}

export async function publishPage(pageId: string, url: string) {
  const ref = doc(db, 'pages', pageId);
  await updateDoc(ref, {
    status: 'published',
    url,
    updatedAt: serverTimestamp(),
  });
}

export async function loadPage(pageId: string): Promise<Page | null> {
  const ref = doc(db, 'pages', pageId);
  const snap = await getDoc(ref);

  if (!snap.exists()) return null;
   return {
    id: snap.id,
    ...(snap.data() as Omit<Page, 'id'>),
  };
}

export async function loadPagesForUser(userId: string): Promise<Page[]> {
  const q = query(
    collection(db, 'pages'),
    where('userId', '==', userId)
  );

  const snapshot = await getDocs(q);
   return snapshot.docs.map(d => ({
    id: d.id,
    ...(d.data() as Omit<Page, 'id'>),
  }));
}

export async function deletePage(pageId: string) {
  const ref = doc(db, 'pages', pageId);
  await deleteDoc(ref);
}

export async function renamePage(pageId: string, newTitle: string) {
  const ref = doc(db, 'pages', pageId);
  await updateDoc(ref, { title: newTitle });
}

export async function duplicatePage(page: Page): Promise<Page> {
  // נותנים לפיירבייס לייצר ID תקין
  const ref = doc(collection(db, 'pages'));

  const newPage: Page = {
    ...page,
    id: ref.id,
    title: `${page.title} (copy)`,
    status: 'draft',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(ref, newPage);
  return newPage;
}




