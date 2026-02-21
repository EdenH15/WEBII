import * as Clipboard from "expo-clipboard";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useMemo, useState } from "react";
import { Alert, Share } from "react-native";

import { makePublicPageUrl } from "@/utils/publicLinks";
import { auth } from "../services/firebase";
import {
  deletePage,
  duplicatePage,
  listenPagesForUser,
  publishPage,
  renamePage,
} from "../services/pagesService";

/**
 * ViewModel for the Drafts screen.
 * Moves all logic (loading, actions, publishing, sharing) out of the UI.
 */
export function useDraftsViewModel(
  onNavigateToEditor: (id: string) => void,
  onNavigateToPublished: () => void,
  onNavigateToDashboard: () => void,
) {
  // All pages belonging to the current user
  const [pages, setPages] = useState<any[]>([]);

  // Loading state for initial and realtime data
  const [loading, setLoading] = useState(true);

  // Controls the small item menu (rename, duplicate, delete)
  const [menuOpen, setMenuOpen] = useState(false);

  // Stores ID of the draft currently selected for menu actions
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Controls publish choices visibility
  const [publishOpen, setPublishOpen] = useState(false);

  // Stores the ID of the draft being published
  const [publishId, setPublishId] = useState<string | null>(null);

  // Controls the share panel (open/close)
  const [shareOpen, setShareOpen] = useState(false);

  // Stores the link that will be copied or shared
  const [shareValue, setShareValue] = useState<string | null>(null);

  const [shareMode, setShareMode] = useState<"link" | "qr">("link");

  /* ---------------- Load Pages ------------------ */

  /**
   * Loads user pages in real-time.
   * Reacts to authentication changes.
   */
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setPages([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      // Attach realtime listener for this user's pages
      const unsub = listenPagesForUser(
        user.uid,
        (p) => {
          setPages(p);
          setLoading(false);
        },
        (e) => {
          setLoading(false);
          Alert.alert("Load failed", String(e));
        },
      );

      return () => unsub();
    });

    return () => unsubAuth();
  }, []);

  /* ---------------- Computed ------------------ */

  /**
   * Returns only drafts (status === "draft").
   */
  const drafts = useMemo(
    () => pages.filter((p) => p.status === "draft"),
    [pages],
  );

  /* ---------------- Menu ------------------ */

  /**
   * Opens the small menu for a specific draft.
   */
  const openMenu = (id: string) => {
    setSelectedId(id);
    setMenuOpen(true);
  };

  /**
   * Closes the menu and clears selected draft.
   */
  const closeMenu = () => {
    setMenuOpen(false);
    setSelectedId(null);
  };

  /* ---------------- Actions ------------------ */

  /**
   * Navigates to the editor to continue editing the draft.
   */
  const onContinueEditing = () => {
    if (!selectedId) return;
    closeMenu();
    onNavigateToEditor(selectedId);
  };

  /**
   * Renames a draft using an Alert prompt.
   */
  const onRename = () => {
    if (!selectedId) return;

    Alert.prompt(
      "Rename draft",
      "Enter a new name",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Save",
          onPress: async (text?: string) => {
            if (!text) return;

            await renamePage(selectedId, text);

            // Update UI
            setPages((prev) =>
              prev.map((p) =>
                p.id === selectedId ? { ...p, title: text } : p,
              ),
            );

            closeMenu();
          },
        },
      ],
      "plain-text",
    );
  };

  /**
   * Creates a copy of the draft and adds it to the list.
   */
  const onDuplicate = async () => {
    if (!selectedId) return;

    const original = pages.find((p) => p.id === selectedId);
    if (!original) return;

    closeMenu();

    await duplicatePage(original);
  };

  /**
   * Deletes the selected draft after confirmation.
   */
  const onDelete = () => {
    if (!selectedId) return;

    const id = selectedId;
    closeMenu();

    Alert.alert("Delete draft?", "This cannot be undone.", [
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

  /* ---------------- Publish ------------------ */

  /**
   * Opens the publish options for the selected draft.
   */
  const onPublish = () => {
    if (!selectedId) return;
    closeMenu();
    setPublishId(selectedId);
    setPublishOpen(true);
  };

  /** Closes the publish choice screen */
  const closePublishChoice = () => setPublishOpen(false);

  /**
   * Publishes a draft via link, updates status,
   * and opens the share panel with the generated URL.
   */
  const publishViaLink = async () => {
    if (!publishId) return;
    const link = makePublicPageUrl(publishId);

    try {
      console.log("🔵 publishViaLink clicked");
      console.log("🔵 publishId:", publishId);
      console.log("🔵 auth uid:", auth.currentUser?.uid);
      console.log("🔵 link:", link);
      await publishPage(publishId, link);
      setPages((prev) =>
        prev.map((p) =>
          p.id === publishId ? { ...p, status: "published", url: link } : p,
        ),
      );

      setShareMode("link");
      closePublishChoice();
      setShareValue(link);
      setShareOpen(true);
    } catch (e) {
      Alert.alert("Publish failed", String(e));
    }
  };

  const publishViaQR = async () => {
    if (!publishId) return;
    const link = makePublicPageUrl(publishId);

    try {
      console.log("🔵 publishViaQR clicked");
      console.log("🔵 publishId:", publishId);
      console.log("🔵 auth uid:", auth.currentUser?.uid);
      console.log("🔵 link:", link);
      await publishPage(publishId, link);
      setPages((prev) =>
        prev.map((p) =>
          p.id === publishId ? { ...p, status: "published", url: link } : p,
        ),
      );

      setShareMode("qr");
      closePublishChoice();
      setShareValue(link);
      setShareOpen(true);
    } catch (e) {
      Alert.alert("Publish failed", String(e));
    }
  };

  /**
   * Copies the share link to the clipboard.
   */
  const onCopy = async () => {
    if (!shareValue) return;
    await Clipboard.setStringAsync(shareValue);
    Alert.alert("Copied", "Copied to clipboard");
  };

  /**
   * Opens the system share sheet with the link.
   */
  const onShareLink = async () => {
    if (!shareValue) return;

    try {
      await Share.share({ message: shareValue });
    } catch (e) {
      Alert.alert("Share failed", String(e));
    }
  };

  /**
   * Closes share panel and resets publish state.
   */
  const closeShare = () => {
    setShareOpen(false);
    setShareValue(null);
    setPublishId(null);
  };

  /**
   * Final "publish" confirmation flow when user finishes sharing.
   */
  const onConfirmPublish = async () => {
    if (!publishId || !shareValue) return;

    try {
      console.log("🔵 onConfirmPublish clicked");
      console.log("🔵 publishId:", publishId);
      console.log("🔵 auth uid:", auth.currentUser?.uid);
      console.log("🔵 shareValue:", shareValue);
      await publishPage(publishId, shareValue);

      setPages((prev) =>
        prev.map((p) =>
          p.id === publishId
            ? { ...p, status: "published", url: shareValue }
            : p,
        ),
      );

      closeShare();
      onNavigateToPublished();
    } catch (e) {
      Alert.alert("Publish failed", String(e));
    }
  };

  return {
    drafts,
    loading,
    menuOpen,
    publishOpen,
    shareOpen,
    shareValue,
    shareMode,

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
