import * as Clipboard from "expo-clipboard";
import { useEffect, useMemo, useState } from "react";
import { Alert, Share } from "react-native";

import { getSessionForUser } from "@/services/authService";
import { auth } from "@/services/firebase";
import { deletePage, loadPagesForUser } from "@/services/pagesService";
import { makePublicPageUrl } from "@/utils/publicLinks";

export type PublishedPage = {
  id: string;
  title: string;
  type: string;
  updatedAt?: { seconds: number };
};

/**
 * ViewModel for the Published screen.
 * Handles fetching pages, sharing, deleting, and previewing.
 * Keeps UI simple by holding all logic here.
 */
export function usePublishedViewModel(
  onPreview: (id: string) => void,
  goBack: () => void,
) {
  // Menu state (open/closed)
  const [menuOpen, setMenuOpen] = useState(false);

  // Stores ID of the selected published page
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Controls the publish/share choice modal
  const [publishOpen, setPublishOpen] = useState(false);

  // Controls the share screen
  const [shareOpen, setShareOpen] = useState(false);

  // Holds the public URL that will be shared
  const [shareValue, setShareValue] = useState<string | null>(null);

  // All pages for the owner
  const [pages, setPages] = useState<any[]>([]);

  // Loading state
  const [loading, setLoading] = useState(true);

  // True if user is a worker (not the owner)
  const [isWorker, setIsWorker] = useState(false);

  const [shareMode, setShareMode] = useState<"link" | "qr">("link");

  /**
   * Computed list of published pages only.
   */
  const published = useMemo(
    () => pages.filter((p) => p.status === "published"),
    [pages],
  );

  /**
   * Loads pages for the authenticated user.
   * If the user is a worker, loads owner pages.
   */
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

  /* ---------------- Menu Logic ---------------- */

  /**
   * Opens the menu for a specific published page.
   */
  const openMenu = (id: string) => {
    setSelectedId(id);
    setMenuOpen(true);
  };

  /**
   * Closes the menu (does not clear the ID automatically).
   */
  const closeMenu = () => setMenuOpen(false);

  /* ---------------- Share Options ---------------- */

  /**
   * Opens the publish/share choices from the menu.
   */
  const onSharePress = () => {
    if (!selectedId) return;
    closeMenu();
    setPublishOpen(true);
  };

  /** Close publish choice panel */
  const closePublishChoice = () => setPublishOpen(false);

  /** Close share screen and reset values */
  const closeShare = () => {
    setShareOpen(false);
    setShareValue(null);
    setSelectedId(null);
  };

  /* ---------------- Share via Link / QR ---------------- */

  /**
   * Builds a public link for the page and opens the share screen.
   */
  const publishViaLink = () => {
    if (!selectedId) return;
    const link = makePublicPageUrl(selectedId);
    setShareMode("link");
    closePublishChoice();
    setShareValue(link);
    setShareOpen(true);
  };

  const publishViaQR = () => {
    if (!selectedId) return;
    const link = makePublicPageUrl(selectedId);
    setShareMode("qr");
    closePublishChoice();
    setShareValue(link);
    setShareOpen(true);
  };

  /**
   * Copies the share link to clipboard.
   */
  const onCopy = async () => {
    if (!shareValue) return;
    await Clipboard.setStringAsync(shareValue);
    Alert.alert("Copied", "Copied to clipboard");
  };

  /**
   * Opens native share dialog for the public link.
   */
  const onShare = async () => {
    if (!shareValue) return;
    try {
      await Share.share({ message: shareValue });
    } catch (e) {
      Alert.alert("Share failed", String(e));
    }
  };

  /**
   * Confirms the share flow and closes the panel.
   */
  const onConfirmShare = () => closeShare();

  /* ---------------- Delete Published Page ---------------- */

  /**
   * Deletes a published page after confirmation.
   */
  const onDelete = () => {
    if (!selectedId) return;
    const id = selectedId;

    closeMenu();

    Alert.alert("Delete published page?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deletePage(id);
          setPages((prev) => prev.filter((p) => p.id !== id));
        },
      },
    ]);
  };

  /* ---------------- Preview ---------------- */

  /**
   * Opens preview from the menu.
   */
  const previewFromMenu = () => {
    if (!selectedId) return;
    closeMenu();
    onPreview(selectedId);
  };

  /**
   * Opens preview directly from the card.
   */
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
    shareMode,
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
