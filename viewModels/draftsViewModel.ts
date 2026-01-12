import * as Clipboard from 'expo-clipboard';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Share } from 'react-native';

import { makePublicPageUrl } from "@/utils/publicLinks";
import { auth } from '../services/firebase';
import { deletePage, duplicatePage, listenPagesForUser, publishPage, renamePage } from '../services/pagesService';


/**
 * Drafts ViewModel
 * Extracts all logic from the UI screen.
 */
export function useDraftsViewModel(
  onNavigateToEditor: (id: string) => void,
  onNavigateToPublished: () => void,
  onNavigateToDashboard: () => void
) {
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [publishOpen, setPublishOpen] = useState(false);
  const [publishId, setPublishId] = useState<string | null>(null);

  const [shareOpen, setShareOpen] = useState(false);
  const [shareValue, setShareValue] = useState<string | null>(null);

  /* ---------------- Load Pages ------------------ */
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) { setPages([]); setLoading(false); return; }
      setLoading(true);
      const unsub = listenPagesForUser(user.uid, (p) => {
        setPages(p);
        setLoading(false);
      }, (e) => {
        setLoading(false);
        Alert.alert("Load failed", String(e));
      });
      return () => unsub();
    });
    return () => unsubAuth();
  }, []);

  /* ---------------- Computed ------------------ */
  const drafts = useMemo(
    () => pages.filter((p) => p.status === 'draft'),
    [pages]
  );

  /* ---------------- Menu ------------------ */

  const openMenu = (id: string) => {
    setSelectedId(id);
    setMenuOpen(true);
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setSelectedId(null);
  };

  /* ---------------- Actions ------------------ */

  const onContinueEditing = () => {
    if (!selectedId) return;
    closeMenu();
    onNavigateToEditor(selectedId);
  };

  const onRename = () => {
    if (!selectedId) return;

    Alert.prompt(
      'Rename draft',
      'Enter a new name',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: async (text?: string) => {
            if (!text) return;

            await renamePage(selectedId, text);

            setPages((prev) =>
              prev.map((p) =>
                p.id === selectedId ? { ...p, title: text } : p
              )
            );

            closeMenu();
          },
        },
      ],
      'plain-text'
    );
  };

  const onDuplicate = async () => {
    if (!selectedId) return;

    const original = pages.find((p) => p.id === selectedId);
    if (!original) return;

    closeMenu();

    const newPage = await duplicatePage(original);
    setPages((prev) => [newPage, ...prev]);
  };

  const onDelete = () => {
    if (!selectedId) return;

    const id = selectedId;
    closeMenu();

    Alert.alert('Delete draft?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deletePage(id);
          setPages((prev) => prev.filter((p) => p.id !== id));
          onNavigateToDashboard();
        },
      },
    ]);
  };

  /* ---------------- Publish ------------------ */

  const onPublish = () => {
    if (!selectedId) return;
    closeMenu();
    setPublishId(selectedId);
    setPublishOpen(true);
  };

  const closePublishChoice = () => setPublishOpen(false);

  const publishViaLink = async () => {
    if (!publishId) return;
    const link = makePublicPageUrl(publishId);
  
    try {
      await publishPage(publishId, link); // <-- publish first
      setPages((prev) =>
        prev.map((p) =>
          p.id === publishId ? { ...p, status: "published", url: link } : p
        )
      );
  
      closePublishChoice();
      setShareValue(link);
      setShareOpen(true);
    } catch (e) {
      Alert.alert("Publish failed", String(e));
    }
  };
  
  const publishViaQR = publishViaLink;

  const onCopy = async () => {
    if (!shareValue) return;
    await Clipboard.setStringAsync(shareValue);
    Alert.alert('Copied', 'Copied to clipboard');
  };

  const onShareLink = async () => {
    if (!shareValue) return;

    try {
      await Share.share({ message: shareValue });
    } catch (e) {
      Alert.alert('Share failed', String(e));
    }
  };

  const closeShare = () => {
    setShareOpen(false);
    setShareValue(null);
    setPublishId(null);
  };

  const onConfirmPublish = async () => {
    if (!publishId || !shareValue) return;

    try {
      await publishPage(publishId, shareValue);

      setPages((prev) =>
        prev.map((p) =>
          p.id === publishId ? { ...p, status: 'published', url: shareValue } : p
        )
      );

      closeShare();
      onNavigateToPublished();
    } catch (e) {
      Alert.alert('Publish failed', String(e));
    }
  };

  return {
    drafts,
    loading,
    menuOpen,
    publishOpen,
    shareOpen,
    shareValue,

    openMenu,
    closeMenu,
    onContinueEditing,
    onRename,
    onDuplicate,
    onDelete,
    onPublish,

    publishViaLink,
    publishViaQR,

    onCopy,
    onShareLink,
    onConfirmPublish,
    closePublishChoice,
    closeShare,
  };
}
