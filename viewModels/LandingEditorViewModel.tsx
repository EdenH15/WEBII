import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert } from "react-native";

import { makePublicPageUrl } from "@/utils/publicLinks";
import { getAllowedBlocks, TemplateId } from "../data/templates";
import { auth } from "../services/firebase";
import { Page, savePage } from "../services/pagesService";

import type { BlockStyle } from "../app/editor/editorTypes";
import { defaultBlockStyle } from "../app/editor/editorTypes";

import ContentBlock from "../app/editor/blocks/ContentBlock";
import LinksBlock, { LinkItem } from "../app/editor/blocks/LinksBlock";
import MediaBlock, {
  MediaKind,
  MediaShape,
} from "../app/editor/blocks/MediaBlock";
import TitleBlock from "../app/editor/blocks/TitleBlock";

import { BlockCard, BlockShell } from "../app/editor/BaseEditor";
import LocationBlock, {
  LocationValue,
} from "../app/editor/blocks/LocationBlock";

/* TYPES */

/**
 * Union type for all Landing Page blocks.
 * Landing pages support only title, content, media and links.
 */
export type LandingBlock =
  | { id: string; type: "title"; text: string; style: BlockStyle }
  | { id: string; type: "content"; text: string; style: BlockStyle }
  | {
      id: string;
      type: "location";
      value: LocationValue;
    }
  | {
      id: string;
      type: "media";
      kind: MediaKind;
      uri: string | null;
      width: number;
      height: number;
      shape: MediaShape;
      x: number;
      y: number;
    }
  | {
      id: string;
      type: "links";
      links: LinkItem[];
    };

/**
 * Main ViewModel for the Landing Page editor.
 * Manages state, block creation, deletion, page saving,
 * and rendering logic for edit/preview modes.
 */
export function useLandingEditorViewModel({
  page,
  templateId,
}: {
  page?: any;
  templateId: string;
}) {
  const router = useRouter();

  // Allowed block types based on the template
  const id = String(templateId) as TemplateId;
  const allowedBlocks = getAllowedBlocks(id);

  /* ----------- STATES ----------- */

  /**
   * Stable page identifier used across edits.
   * Generated once when creating a new page.
   */
  const [stablePageId] = useState(
    page?.id ??
      globalThis.crypto?.randomUUID?.() ??
      Math.random().toString(36).slice(2),
  );

  // All blocks displayed in the editor
  const [blocks, setBlocks] = useState<LandingBlock[]>([]);

  // Controls visibility of "Add Block" menu
  const [showAddMenu, setShowAddMenu] = useState<boolean>(false);

  /**
   * Loads existing page blocks if the user is editing an existing page.
   */
  useEffect(() => {
    if (page?.blocks && Array.isArray(page.blocks)) {
      setBlocks(page.blocks as LandingBlock[]);
    }
  }, [page]);

  /* ----------- FINISH ----------- */

  /**
   * Saves the page as a draft or publishes it.
   */
  const onFinish = async (action: "draft" | "publish") => {
    const userId = auth.currentUser?.uid;
    if (!userId) {
      Alert.alert("Error", "User not logged in");
      return;
    }

    // Extracts title block text or sets a fallback title
    const pageTitle =
      blocks.find((b) => b.type === "title")?.text?.trim() ||
      "Untitled Landing";

    // Public URL only if publishing
    const url =
      action === "publish" ? makePublicPageUrl(stablePageId) : undefined;

    // Page object to save to Firestore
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
    console.log("🟢 savePage finished for:", stablePageId);
    if (action === "draft") {
      router.replace("/dashboard");
    }
  };

  /* ----------- ADD BLOCKS ----------- */

  /**
   * Creates a title block and appends it to the block list.
   */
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

  /**
   * Creates a content block.
   */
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

  /**
   * Creates a media block (image/video).
   */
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
      },
    ]);
    setShowAddMenu(false);
  };

  /**
   * Creates a links block.
   */
  const addLinksBlock = () => {
    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: "links",
        links: [],
      },
    ]);
    setShowAddMenu(false);
  };

  /**
   * Removes a block by its ID.
   */
  const deleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  /* ---------------- ADD MENU ---------------- */

  /**
   * Dynamically builds the "Add Block" menu based on template rules.
   */
  const addMenuItems: Array<{
    key: string;
    label: string;
    onPress: () => void;
  }> = [];

  if (allowedBlocks.includes("title")) {
    addMenuItems.push({ key: "title", label: "Title", onPress: addTitleBlock });
  }
  if (allowedBlocks.includes("content")) {
    addMenuItems.push({
      key: "content",
      label: "Content",
      onPress: addContentBlock,
    });
  }
  if (allowedBlocks.includes("media")) {
    addMenuItems.push({
      key: "media",
      label: "Media (Image / Video)",
      onPress: addMediaBlock,
    });
  }
  if (allowedBlocks.includes("links")) {
    addMenuItems.push({ key: "links", label: "Links", onPress: addLinksBlock });
  }
  if (allowedBlocks.includes("location")) {
    addMenuItems.push({
      key: "location",
      label: "Location",
      onPress: addLocationBlock,
    });
  }

  /* ---------------- RENDER ITEM ---------------- */

  /**
   * Decides whether to render a block in preview or edit mode.
   */
  const renderItem = ({
    item,
    drag,
    isActive,
    isPreview,
  }: {
    item: LandingBlock;
    drag: () => void;
    isActive: boolean;
    isPreview: boolean;
  }) => {
    if (isPreview) return renderPreviewItem(item);
    return renderEditItem(item, drag, isActive);
  };

  /**
   * Renders blocks as they appear in preview mode (read-only).
   */
  const renderPreviewItem = (item: LandingBlock) => {
    if (item.type === "title") {
      return (
        <TitleBlock
          isPreview
          title={item.text}
          style={item.style}
          onChangeTitle={() => {}}
          onChangeStyle={() => {}}
        />
      );
    }
    if (item.type === "content") {
      return (
        <ContentBlock
          isPreview
          content={item.text}
          style={item.style}
          onChangeContent={() => {}}
          onChangeStyle={() => {}}
        />
      );
    }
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
          onChangeMedia={() => {}}
        />
      );
    }
    if (item.type === "links") {
      return <LinksBlock isPreview links={item.links} onChange={() => {}} />;
    }
    if (item.type === "location") {
      return <LocationBlock isPreview value={item.value} onChange={() => {}} />;
    }

    return null;
  };

  /**
   * Wraps blocks inside a BlockCard + BlockShell when editing.
   */
  const renderEditItem = (
    item: LandingBlock,
    drag: () => void,
    isActive: boolean,
  ) => {
    return (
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
  };

  /**
   * Renders editable block components depending on block type.
   */
  const renderEditableBlock = (item: LandingBlock) => {
    if (item.type === "title") {
      return (
        <TitleBlock
          isPreview={false}
          title={item.text}
          style={item.style}
          onChangeTitle={(text) => updateBlock(item.id, { text })}
          onChangeStyle={(style) =>
            updateBlock(item.id, {
              style: { ...item.style, ...style },
            })
          }
        />
      );
    }

    if (item.type === "content") {
      return (
        <ContentBlock
          isPreview={false}
          content={item.text}
          style={item.style}
          onChangeContent={(text) => updateBlock(item.id, { text })}
          onChangeStyle={(style) =>
            updateBlock(item.id, {
              style: { ...item.style, ...style },
            })
          }
        />
      );
    }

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
          onChangeMedia={(patch) => updateBlock(item.id, { ...patch })}
        />
      );
    }

    if (item.type === "links") {
      return (
        <LinksBlock
          isPreview={false}
          links={item.links}
          onChange={(links) => updateBlock(item.id, { links })}
        />
      );
    }
    if (item.type === "location") {
      return (
        <LocationBlock
          isPreview={false}
          value={item.value}
          onChange={(patch) =>
            updateBlock(item.id, { value: { ...item.value, ...patch } })
          }
        />
      );
    }
    return null;
  };

  /**
   * Updates a block by merging the provided patch object.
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
