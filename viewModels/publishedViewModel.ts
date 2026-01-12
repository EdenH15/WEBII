import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Share } from 'react-native';

import { getSessionForUser } from '@/services/authService';
import { auth } from '@/services/firebase';
import { deletePage, loadPagesForUser } from '@/services/pagesService';
import { makePublicPageUrl } from "@/utils/publicLinks";


export type PublishedPage = {
  id: string;
  title: string;
  type: string;
  updatedAt?: { seconds: number };
};


/**
 * ViewModel for PublishedScreen
 * Contains ALL logic with zero UI.
 */
export function usePublishedViewModel(onPreview: (id: string) => void, goBack: () => void) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareValue, setShareValue] = useState<string | null>(null);

  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isWorker, setIsWorker] = useState(false);

  const published = useMemo(
    () => pages.filter((p) => p.status === 'published'),
    [pages]
  );

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (user) => {
      setLoading(true);

      if (!user) {
        setPages([]);
        setLoading(false);
        return;
      }

      try {
        const session = await getSessionForUser(user.uid);
        const ownerId = session ? session.ownerId : user.uid;

        setIsWorker(!!session);

        const userPages = await loadPagesForUser(ownerId);
        setPages(userPages);
      } finally {
        setLoading(false);
      }
    });

    return unsub;
  }, []);

  const openMenu = (id: string) => {
    setSelectedId(id);
    setMenuOpen(true);
  };

  const closeMenu = () => setMenuOpen(false);

  const onSharePress = () => {
    if (!selectedId) return;
    closeMenu();
    setPublishOpen(true);
  };

  const closePublishChoice = () => setPublishOpen(false);

  const closeShare = () => {
    setShareOpen(false);
    setShareValue(null);
    setSelectedId(null);
  };

  const publishViaLink = () => {
    if (!selectedId) return;
    const link = makePublicPageUrl(selectedId);
    closePublishChoice();
    setShareValue(link);
    setShareOpen(true);
  };

  const publishViaQR = publishViaLink;

  const onCopy = async () => {
    if (!shareValue) return;
    await Clipboard.setStringAsync(shareValue);
    Alert.alert('Copied', 'Copied to clipboard');
  };

  const onShare = async () => {
    if (!shareValue) return;
    try {
      await Share.share({ message: shareValue });
    } catch (e) {
      Alert.alert('Share failed', String(e));
    }
  };

  const onConfirmShare = () => closeShare();

  const onDelete = () => {
    if (!selectedId) return;
    const id = selectedId;

    closeMenu();

    Alert.alert('Delete published page?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deletePage(id);
          setPages((prev) => prev.filter((p) => p.id !== id));
        },
      },
    ]);
  };

  const previewFromMenu = () => {
    if (!selectedId) return;
    closeMenu();
    onPreview(selectedId);
  };

  const previewFromCard = (id: string) => onPreview(id);

  return {
    menuOpen,
    selectedId,
    publishOpen,
    shareOpen,
    shareValue,
    pages,
    loading,
    isWorker,

    published,

    openMenu,
    closeMenu,
    onSharePress,
    closePublishChoice,
    closeShare,
    publishViaLink,
    publishViaQR,
    onCopy,
    onShare,
    onConfirmShare,
    onDelete,
    previewFromMenu,
    previewFromCard,
    goBack,
  };
}
