import { auth } from '@/services/firebase';
import { savePage } from '@/services/pagesService';

export type PageStatus = 'draft' | 'published';
export type PageType = 'survey' | 'landing';

export type PageItem = {
  id: string;
  title: string;
  type: PageType;
  status: PageStatus;
  updatedAt: string;
  url?: string;
};

let pages: PageItem[] = [];

const nowStamp = () => new Date().toISOString().slice(0, 10);
const makeId = () => Math.random().toString(36).slice(2, 9);

export function getPages(): PageItem[] {
  return [...pages];
}

export function addPage(input: { title: string; type: PageType; status: PageStatus; url?: string }) {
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

export function publishPage(id: string) {
  pages = pages.map((p) =>
    p.id === id
      ? {
          ...p,
          status: 'published',
          updatedAt: nowStamp(),
          url: p.url ?? 'https://example.com/webii/' + p.id,
        }
      : p
  );
  notify();
}

export function moveToDraft(id: string) {
  pages = pages.map((p) =>
    p.id === id ? { ...p, status: 'draft', updatedAt: nowStamp(), url: undefined } : p
  );
  notify();
}

export function removePage(id: string) {
  pages = pages.filter((p) => p.id !== id);
  notify();
}

type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((l) => l());
}

export function subscribePages(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener); 
    };
  }

  export function getPageById(id: string) {
    return pages.find((p) => p.id === id);
  }
  
  export function renamePage(id: string, newTitle: string) {
    const t = newTitle.trim();
    if (!t) return;
  
    pages = pages.map((p) => (p.id === id ? { ...p, title: t, updatedAt: nowStamp() } : p));
    notify();
  }
  
  export function duplicatePage(id: string) {
    const original = pages.find((p) => p.id === id);
    if (!original) return;
  
    const copy: PageItem = {
      ...original,
      id: makeId(),
      title: `${original.title} (Copy)`,
      updatedAt: nowStamp(),
      // if it's published, keep url OR clear it - your choice:
      url: original.status === 'published' ? original.url : undefined,
    };
  
    pages = [copy, ...pages];
    notify();
    return copy;
  }

  export function resetPagesStore() {
  pages = [];
  notify();
}
