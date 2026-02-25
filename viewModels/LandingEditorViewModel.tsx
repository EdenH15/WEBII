import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert } from "react-native";

import { makePublicPageUrl } from "@/utils/publicLinks";
import { getAllowedBlocks, TemplateId } from "../data/templates";
import { auth } from "../services/firebase";
import { Page, savePage } from "../services/pagesService";

// Import model types only
import { LandingBlock } from "../models/Block";
import { defaultBlockStyle } from "../models/BlockStyles";

// Import view components
import { BlockCard, BlockShell } from "../app/editor/BaseEditor";
import ContentBlock from "../app/editor/blocks/ContentBlock";
import LinksBlock from "../app/editor/blocks/LinksBlock";
import LocationBlock from "../app/editor/blocks/LocationBlock";
import MediaBlock from "../app/editor/blocks/MediaBlock";
import TitleBlock from "../app/editor/blocks/TitleBlock";

/**
 * Custom hook to manage the business logic for creating and editing landing pages
 */
export function useLandingEditorViewModel({
  page,
  templateId,
}: {
  page?: any;
  templateId: string;
}) {
  const router = useRouter();
  const id = String(templateId) as TemplateId;
  const allowedBlocks = getAllowedBlocks(id);

  // Initialize a stable page ID to prevent ID changes during the session
  const [stablePageId] = useState(
    page?.id ??
      globalThis.crypto?.randomUUID?.() ??
      Math.random().toString(36).slice(2),
  );

  const [blocks, setBlocks] = useState<LandingBlock[]>([]);
  const [showAddMenu, setShowAddMenu] = useState<boolean>(false);

  // Sync existing page data into local state when the component mounts
  useEffect(() => {
    if (page?.blocks && Array.isArray(page.blocks)) {
      setBlocks(page.blocks as LandingBlock[]);
    }
  }, [page]);

  /**
   * Saves the current blocks to Firestore as either a draft or a published page
   */
  const onFinish = async (action: "draft" | "publish") => {
    const userId = auth.currentUser?.uid;
    if (!userId) {
      Alert.alert("Error", "User not logged in");
      return;
    }

    const pageTitle =
      blocks.find((b) => b.type === "title")?.text?.trim() ||
      "Untitled Landing";

    const url =
      action === "publish" ? makePublicPageUrl(stablePageId) : undefined;

    const pageToSave: Page = {
      id: stablePageId,
      userId,
      title: page?.title ?? pageTitle,
      type: "landing",
      status: action === "publish" ? "published" : "draft",
      url,
      templateId: page?.templateId ?? templateId,
      blocks,
      createdAt: page?.createdAt,
    };

    await savePage(pageToSave);
    if (action === "draft") {
      router.replace("/dashboard");
    }
  };

  /* ---------- Block Creation Methods ---------- */

  const addTitleBlock = () => {
    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: "title",
        text: "",
        style: {
          ...defaultBlockStyle(),
          bold: true,
          fontSize: 24,
          align: "center",
        },
      },
    ]);
    setShowAddMenu(false);
  };

  const addLocationBlock = () => {
    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: "location",
        value: {
          title: "",
          address: "",
          latitude: undefined,
          longitude: undefined,
        },
      },
    ]);
    setShowAddMenu(false);
  };

  const addContentBlock = () => {
    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: "content",
        text: "",
        style: { ...defaultBlockStyle(), fontSize: 16 },
      },
    ]);
    setShowAddMenu(false);
  };

  const addMediaBlock = () => {
    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: "media",
        kind: "image",
        uri: null,
        width: 260,
        height: 180,
        shape: "rect",
        x: 0,
        y: 0,
        scale: 1, // Start with default scale
      },
    ]);
    setShowAddMenu(false);
  };

  const addLinksBlock = () => {
    setBlocks((prev) => [
      ...prev,
      { id: Date.now().toString(), type: "links", links: [] },
    ]);
    setShowAddMenu(false);
  };

  /**
   * Deletes a specific block from the current list
   */
  const deleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  // Build the list of available actions for the "Add Block" menu
  const addMenuItems: Array<{
    key: string;
    label: string;
    onPress: () => void;
  }> = [];
  if (allowedBlocks.includes("title"))
    addMenuItems.push({ key: "title", label: "Title", onPress: addTitleBlock });
  if (allowedBlocks.includes("content"))
    addMenuItems.push({
      key: "content",
      label: "Content",
      onPress: addContentBlock,
    });
  if (allowedBlocks.includes("media"))
    addMenuItems.push({ key: "media", label: "Media", onPress: addMediaBlock });
  if (allowedBlocks.includes("links"))
    addMenuItems.push({ key: "links", label: "Links", onPress: addLinksBlock });
  if (allowedBlocks.includes("location"))
    addMenuItems.push({
      key: "location",
      label: "Location",
      onPress: addLocationBlock,
    });

  /**
   * Decides which version of the block to render (Edit vs Preview)
   */
  const renderItem = ({ item, drag, isActive, isPreview }: any) => {
    if (isPreview) return renderPreviewItem(item);
    return renderEditItem(item, drag, isActive);
  };

  /**
   * Renders a static version of the block for preview mode
   */
  const renderPreviewItem = (item: LandingBlock) => {
    if (item.type === "title")
      return (
        <TitleBlock
          isPreview
          title={item.text}
          style={item.style}
          onChangeTitle={() => {}}
          onChangeStyle={() => {}}
        />
      );
    if (item.type === "content")
      return (
        <ContentBlock
          isPreview
          content={item.text}
          style={item.style}
          onChangeContent={() => {}}
          onChangeStyle={() => {}}
        />
      );
    if (item.type === "media") {
      return (
        <MediaBlock
          isPreview
          kind={item.kind}
          uri={item.uri}
          width={item.width}
          height={item.height}
          shape={item.shape}
          x={item.x}
          y={item.y}
          scale={item.scale} // Passing zoom scale for preview
          onChangeMedia={() => {}}
        />
      );
    }
    if (item.type === "links")
      return <LinksBlock isPreview links={item.links} onChange={() => {}} />;
    if (item.type === "location")
      return <LocationBlock isPreview value={item.value} onChange={() => {}} />;
    return null;
  };

  /**
   * Wraps the editable block with shell controls (Drag/Delete)
   */
  const renderEditItem = (
    item: LandingBlock,
    drag: () => void,
    isActive: boolean,
  ) => (
    <BlockCard isActive={isActive}>
      <BlockShell
        isPreview={false}
        isActive={isActive}
        dragFn={drag}
        onDelete={() => deleteBlock(item.id)}
      >
        {renderEditableBlock(item)}
      </BlockShell>
    </BlockCard>
  );

  /**
   * Returns the specific editable UI for each block type
   */
  const renderEditableBlock = (item: LandingBlock) => {
    if (item.type === "title")
      return (
        <TitleBlock
          isPreview={false}
          title={item.text}
          style={item.style}
          onChangeTitle={(text) => updateBlock(item.id, { text })}
          onChangeStyle={(style) =>
            updateBlock(item.id, { style: { ...item.style, ...style } })
          }
        />
      );
    if (item.type === "content")
      return (
        <ContentBlock
          isPreview={false}
          content={item.text}
          style={item.style}
          onChangeContent={(text) => updateBlock(item.id, { text })}
          onChangeStyle={(style) =>
            updateBlock(item.id, { style: { ...item.style, ...style } })
          }
        />
      );
    if (item.type === "media") {
      return (
        <MediaBlock
          isPreview={false}
          kind={item.kind}
          uri={item.uri}
          width={item.width}
          height={item.height}
          shape={item.shape}
          x={item.x}
          y={item.y}
          scale={item.scale} // Passing scale during editing
          onChangeMedia={(patch) => updateBlock(item.id, { ...patch })}
        />
      );
    }
    if (item.type === "links")
      return (
        <LinksBlock
          isPreview={false}
          links={item.links}
          onChange={(links) => updateBlock(item.id, { links })}
        />
      );
    if (item.type === "location")
      return (
        <LocationBlock
          isPreview={false}
          value={item.value}
          onChange={(patch) =>
            updateBlock(item.id, { value: { ...item.value, ...patch } })
          }
        />
      );
    return null;
  };

  /**
   * Updates a specific block's properties based on its ID
   */
  const updateBlock = (id: string, patch: any) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    );
  };

  return {
    blocks,
    setBlocks,
    showAddMenu,
    setShowAddMenu,
    addMenuItems,
    renderItem,
    onFinish,
    pageId: stablePageId,
  };
}
