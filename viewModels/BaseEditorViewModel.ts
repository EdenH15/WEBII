import type { BaseItem, EditorFinishAction } from "@/app/editor/editorTypes";
import { auth } from "@/services/firebase";
import { makePublicPageUrl } from "@/utils/publicLinks";
import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { Share } from "react-native";

/**
 * ViewModel for BaseEditor.
 * Handles all editor logic, state transitions, publish/share flow,
 * and block management,completely UI-free (pure MVVM).
 */
export function useBaseEditorViewModel<TItem extends BaseItem>(params: {
  pageId?: string;
  onFinish?: (action: EditorFinishAction) => void;
  setBlocks: React.Dispatch<React.SetStateAction<TItem[]>>;
  onCopySuccess?: () => void;
}) {
  const { pageId, onFinish, setBlocks, onCopySuccess } = params;

  /* --------------- PREVIEW MODE --------------- */

  /** true = preview mode, false = edit mode */
  const [isPreview, setIsPreview] = useState(false);

  /** Computed mode string for the UI layer */
  const mode = isPreview ? "preview" : "edit";

  /* --------------- FINISH MODAL --------------- */

  /** Controls the visibility of the Finish modal */
  const [showFinishModal, setShowFinishModal] = useState(false);

  /* --------------- PUBLISH + SHARE FLOW --------------- */

  /** Controls the "Publish options" menu state (open/close) */
  const [publishOpen, setPublishOpen] = useState(false);

  /**Controls whether the Share screen is open */
  const [shareOpen, setShareOpen] = useState(false);

  /** Holds the generated public link that will be copied/shared */
  const [shareValue, setShareValue] = useState<string | null>(null);

  const [shareMode, setShareMode] = useState<"link" | "qr">("link");

  /* --------------- BLOCK MANAGEMENT --------------- */

  /**
   * Reorder blocks after drag event.
   * Accepts the full reordered array and replaces state.
   */
  const reorderBlocks = (newBlocks: TItem[]) => {
    setBlocks(newBlocks);
  };

  /* --------------- PREVIEW --------------- */

  /** Toggles between edit mode <-> preview mode */
  const togglePreview = () => setIsPreview((p) => !p);

  /* --------------- FINISH --------------- */

  /** Opens the Finish modal */
  const openFinish = () => setShowFinishModal(true);

  /** Closes the Finish modal */
  const closeFinish = () => setShowFinishModal(false);

  /**
   * Handles publish/draft selection from Finish modal.
   * Forwards action into parent view (Landing/Survey VM).
   */
  const handleFinish = (action: EditorFinishAction) => {
    closeFinish();
    onFinish?.(action);
  };

  /* --------------- PUBLISH --------------- */

  /**
   * Generates a public link and opens the Share dialog.
   */
  const publishViaLink = () => {
    console.log("🔵 publishViaLink clicked");
    console.log("🔵 pageId from params:", pageId);
    if (!pageId) return;

    const link = makePublicPageUrl(pageId);

    setShareMode("link"); // ✅ חדש
    setPublishOpen(false);
    setShareValue(link);
    setShareOpen(true);
  };

  const publishViaQR = () => {
    if (!pageId) return;

    const link = makePublicPageUrl(pageId);

    setShareMode("qr"); // ✅ חדש
    setPublishOpen(false);
    setShareValue(link);
    setShareOpen(true);
  };

  /**
   * Confirms publish after the user has copied/shared the link.
   */
  const confirmPublish = () => {
    console.log("🟣 confirmPublish clicked");
    console.log("🟣 pageId:", pageId);
    console.log("🟣 shareValue:", shareValue);
    setShareOpen(false);
    setShareValue(null);
    console.log("🟣 auth currentUser uid:", auth.currentUser?.uid);
    onFinish?.("publish");
  };

  /* --------------- SHARE --------------- */

  /**
   * Copies the share link to the clipboard.
   */
  const onCopy = async () => {
    if (!shareValue) return;
    await Clipboard.setStringAsync(shareValue);

    onCopySuccess?.(); // triggers checkmark animation, toast, etc.
  };

  /** Opens the publish choices modal */
  const openPublishChoices = () => {
    setPublishOpen(true);
  };

  /** Closes the publish choices modal */
  const closePublishChoices = () => {
    setPublishOpen(false);
  };

  /** Native share dialog (iOS/Android) */
  const onShare = () => {
    if (!shareValue) return;
    Share.share({ message: shareValue });
  };

  /** Closes the share dialog and clears the link */
  const closeShare = () => {
    setShareOpen(false);
    setShareValue(null);
  };

  /* ------------- RETURN ---------------- */

  return {
    // STATE
    isPreview,
    showFinishModal,
    publishOpen,
    shareOpen,
    shareValue,
    shareMode,

    // BLOCKS
    reorderBlocks,

    // PREVIEW
    togglePreview,

    // FINISH
    openFinish,
    closeFinish,
    handleFinish,

    // PUBLISH + SHARE
    setPublishOpen,
    publishViaLink,
    publishViaQR,
    confirmPublish,
    onCopy,
    onShare,
    closeShare,
    openPublishChoices,
    closePublishChoices,

    // MODE (edit / preview)
    mode,
  };
}
