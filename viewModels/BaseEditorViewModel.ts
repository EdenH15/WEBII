import type { BaseItem, EditorFinishAction } from "@/app/editor/editorTypes";
import { makePublicPageUrl } from "@/utils/publicLinks";
import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { Share } from "react-native";

/**
 * ViewModel for BaseEditor — handles all logic + state,
 * with 0% UI and 100% clean MVVM.
 */
export function useBaseEditorViewModel<TItem extends BaseItem>(params: {
  pageId?: string;
  onFinish?: (action: EditorFinishAction) => void;
  setBlocks: React.Dispatch<React.SetStateAction<TItem[]>>;
  onCopySuccess?: () => void;   
}) {
  const { pageId, onFinish, setBlocks, onCopySuccess } = params;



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
    if (!pageId) return; 
    const link = makePublicPageUrl(pageId);
    setPublishOpen(false);
    setShareValue(link);
    setShareOpen(true);
  };

  const publishViaQR = () => {
    if (!pageId) return; 
    const link = makePublicPageUrl(pageId);
    setPublishOpen(false);
    setShareValue(link);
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
