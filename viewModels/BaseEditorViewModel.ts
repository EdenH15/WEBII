import type { BaseItem, EditorFinishAction } from "@/app/editor/editorTypes";
import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { Share } from "react-native";

/**
 * ViewModel for BaseEditor — handles all logic + state,
 * with 0% UI and 100% clean MVVM.
 */
export function useBaseEditorViewModel<TItem extends BaseItem>(params: {
  onFinish?: (action: EditorFinishAction) => void;
  setBlocks: React.Dispatch<React.SetStateAction<TItem[]>>;
  onCopySuccess?: () => void;   
}) {
  const { onFinish, setBlocks, onCopySuccess } = params;



  // PREVIEW
  const [isPreview, setIsPreview] = useState(false);
  const mode = isPreview ? "preview" : "edit";


  // FINISH MODAL
  const [showFinishModal, setShowFinishModal] = useState(false);

  // PUBLISH + SHARE FLOW
  const [publishOpen, setPublishOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareValue, setShareValue] = useState<string | null>(null);

  /** Reorder blocks after drag */
  const reorderBlocks = (newBlocks: TItem[]) => {
    setBlocks(newBlocks);
  };

  /** PREVIEW toggle */
  const togglePreview = () => setIsPreview((p) => !p);

  /** FINISH actions */
  const openFinish = () => setShowFinishModal(true);
  const closeFinish = () => setShowFinishModal(false);

  const handleFinish = (action: EditorFinishAction) => {
    closeFinish();
    onFinish?.(action);
  };

  /** PUBLISH */
  const publishViaLink = () => {
    const link = "https://webii.app/demo/" + Date.now();
    setPublishOpen(false);
    setShareValue(link);
    setShareOpen(true);
  };

  const publishViaQR = () => {
    const qr = "WEBII-QR-DEMO:" + Date.now();
    setPublishOpen(false);
    setShareValue(qr);
    setShareOpen(true);
  };

  const confirmPublish = () => {
    setShareOpen(false);
    setShareValue(null);
    onFinish?.("publish");
  };

  /** SHARE */
const onCopy = async () => {
  if (!shareValue) return;
  await Clipboard.setStringAsync(shareValue);

  onCopySuccess?.();
};

const openPublishChoices = () => {
  setPublishOpen(true);
};

const closePublishChoices = () => {
  setPublishOpen(false);
};



  const onShare = () => {
    if (!shareValue) return;
    Share.share({ message: shareValue });
  };

  const closeShare = () => {
    setShareOpen(false);
    setShareValue(null);
  };

  return {
    // STATE
    isPreview,
    showFinishModal,
    publishOpen,
    shareOpen,
    shareValue,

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
    mode,

  };
}
