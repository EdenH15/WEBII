import { auth } from "@/services/firebase";
import { savePage } from "@/services/pagesService";

export type PageStatus = "draft" | "published";
export type PageType = "survey" | "landing";

/**
 * Model representing a summary of a page for list displays
 */
export type PageItem = {
  id: string;
  title: string;
  type: PageType;
  status: PageStatus;
  updatedAt: string;
  url?: string;
};

// Internal state for the pages store
let pages: PageItem[] = [];

// Helpers for timestamp and ID generation
const nowStamp = () => new Date().toISOString().slice(0, 10);
const makeId = () => Math.random().toString(36).slice(2, 9);

/**
 * Returns a copy of the current pages list
 */
export function getPages(): PageItem[] {
  return [...pages];
}

/**
 * Creates a new page, saves it to the database, and updates the local store
 */
export function addPage(input: {
  title: string;
  type: PageType;
  status: PageStatus;
  url?: string;
}) {
  const newPage: PageItem = {
    id: makeId(),
    title: input.title,
    type: input.type,
    status: input.status,
    updatedAt: nowStamp(),
    url: input.url,
  };

  const user = auth.currentUser;
  if (user) {
    // Save to Firestore background-style (no await to keep UI fast)
    savePage({
      id: newPage.id,
      userId: user.uid,
      title: newPage.title,
      type: newPage.type,
      status: newPage.status,
      blocks: [],
    }).catch(() => {});
  }

  pages = [newPage, ...pages];
  notify();
  return newPage;
}

/**
 * Updates a page status to published and generates a public URL
 */
export function publishPage(id: string) {
  pages = pages.map((p) =>
    p.id === id
      ? {
          ...p,
          status: "published",
          updatedAt: nowStamp(),
          url: p.url ?? "https://example.com/webii/" + p.id,
        }
      : p,
  );
  notify();
}

/**
 * Reverts a published page back to draft status
 */
export function moveToDraft(id: string) {
  pages = pages.map((p) =>
    p.id === id
      ? { ...p, status: "draft", updatedAt: nowStamp(), url: undefined }
      : p,
  );
  notify();
}

/**
 * Deletes a page from the local store
 */
export function removePage(id: string) {
  pages = pages.filter((p) => p.id !== id);
  notify();
}

// Subscription logic for UI components
type Listener = () => void;
const listeners = new Set<Listener>();

/**
 * Notifies all subscribers that the pages list has changed
 */
function notify() {
  listeners.forEach((l) => l());
}

/**
 * Allows components to subscribe to store changes (returns an unsubscribe function)
 */
export function subscribePages(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPageById(id: string) {
  return pages.find((p) => p.id === id);
}

/**
 * Updates the title of an existing page
 */
export function renamePage(id: string, newTitle: string) {
  const t = newTitle.trim();
  if (!t) return;

  pages = pages.map((p) =>
    p.id === id ? { ...p, title: t, updatedAt: nowStamp() } : p,
  );
  notify();
}

/**
 * Creates a copy of an existing page with a new unique ID
 */
export function duplicatePage(id: string) {
  const original = pages.find((p) => p.id === id);
  if (!original) return;

  const copy: PageItem = {
    ...original,
    id: makeId(),
    title: `${original.title} (Copy)`,
    updatedAt: nowStamp(),
    url: original.status === "published" ? original.url : undefined,
  };

  pages = [copy, ...pages];
  notify();
  return copy;
}

/**
 * Clears the local store (e.g., during logout)
 */
export function resetPagesStore() {
  pages = [];
  notify();
}
