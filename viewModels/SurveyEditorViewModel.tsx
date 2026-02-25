// 1. Libraries and Hooks
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert } from "react-native";

// 2. Services and Data
import { makePublicPageUrl } from "@/utils/publicLinks";
import { getAllowedBlocks, TemplateId } from "../data/templates";
import { auth } from "../services/firebase";
import { Page, savePage } from "../services/pagesService";

// 3. Models
import { SurveyBlock } from "../models/Block"; // Unified import
import { defaultBlockStyle } from "../models/BlockStyles";
import { QuestionKind } from "../models/Question";

// 4. View Components
import { BlockCard, BlockShell } from "../app/editor/BaseEditor";
import ContentBlock from "../app/editor/blocks/ContentBlock";
import LinksBlock from "../app/editor/blocks/LinksBlock";
import MediaBlock from "../app/editor/blocks/MediaBlock";
import QuestionBlock from "../app/editor/blocks/QuestionBlock";
import TitleBlock from "../app/editor/blocks/TitleBlock";

/**
 * Custom hook to manage the business logic for creating and editing surveys
 */
export function useSurveyEditorViewModel({
  page,
  templateId,
}: {
  page?: any;
  templateId: string;
}) {
  const router = useRouter();
  const id = String(templateId) as TemplateId;
  const allowedBlocks = getAllowedBlocks(id);

  // Initialize a stable page ID to prevent ID changes during the editing session
  const [stablePageId] = useState(
    page?.id ??
      globalThis.crypto?.randomUUID?.() ??
      Math.random().toString(36).slice(2),
  );

  const [blocks, setBlocks] = useState<SurveyBlock[]>([]);
  const [showAddMenu, setShowAddMenu] = useState<boolean>(false);
  const [openStyleForId, setOpenStyleForId] = useState<string | null>(null);

  // Sync existing page data into local state when the component mounts
  useEffect(() => {
    if (page?.blocks && Array.isArray(page.blocks)) {
      setBlocks(page.blocks as SurveyBlock[]);
    }
  }, [page]);

  /**
   * Helper function to update specific block properties by ID
   */
  const updateBlock = (id: string, patch: any) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    );
  };

  /**
   * Saves the current survey to Firestore and navigates back to the dashboard
   */
  const onFinish = async (action: "draft" | "publish") => {
    const userId = auth.currentUser?.uid;
    if (!userId) {
      Alert.alert("Error", "User not logged in");
      return;
    }

    const pageTitle =
      blocks.find((b) => b.type === "title")?.type === "title"
        ? (blocks.find((b) => b.type === "title") as any).text?.trim()
        : "Untitled Survey";

    const url =
      action === "publish" ? makePublicPageUrl(stablePageId) : undefined;

    const pageToSave: Page = {
      id: stablePageId,
      userId,
      title: page?.title ?? pageTitle,
      type: "survey",
      status: action === "publish" ? "published" : "draft",
      url,
      templateId: page?.templateId ?? templateId,
      blocks,
      createdAt: page?.createdAt,
    };

    await savePage(pageToSave);
    router.replace("/dashboard");
  };

  /**
   * Internal helper to add a new block to the list with a unique ID
   */
  const addBlock = (b: Omit<SurveyBlock, "id">) => {
    setBlocks((prev) => [
      ...prev,
      { id: Date.now().toString(), ...(b as any) },
    ]);
    setShowAddMenu(false);
  };

  /* ---------- Block Creation Methods ---------- */

  const addTitleBlock = () => {
    addBlock({
      type: "title",
      text: "",
      style: {
        ...defaultBlockStyle(),
        bold: true,
        fontSize: 24,
        align: "center",
      },
    } as any);
  };

  const addContentBlock = () => {
    addBlock({
      type: "content",
      text: "",
      style: { ...defaultBlockStyle(), fontSize: 16 },
    } as any);
  };

  const addMediaBlock = () => {
    addBlock({
      type: "media",
      kind: "image",
      uri: null,
      width: 260,
      height: 180,
      shape: "rect",
      x: 0,
      y: 0,
      scale: 1, // Initialize with default zoom
    } as any);
  };

  const addLinksBlock = () => {
    addBlock({ type: "links", links: [] } as any);
  };

  /**
   * Adds a question block with default options based on the question type
   */
  const addQuestionBlock = (kind: QuestionKind) => {
    const baseOptions =
      kind === "yes_no"
        ? ["Yes", "No"]
        : kind === "rating"
          ? ["1", "2", "3", "4", "5"]
          : kind === "single_choice" || kind === "multi_choice"
            ? ["Option 1", "Option 2"]
            : undefined;

    addBlock({
      type: "question",
      kind,
      label: "",
      options: baseOptions,
      required: false,
      style: { ...defaultBlockStyle(), bold: true, fontSize: 16 },
    } as SurveyBlock);
  };

  /**
   * Removes a specific block from the local state
   */
  const deleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  // Build the list of actions for the "Add" button menu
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
    addMenuItems.push({
      key: "media",
      label: "Media (Image / Video)",
      onPress: addMediaBlock,
    });
  if (allowedBlocks.includes("links"))
    addMenuItems.push({ key: "links", label: "Links", onPress: addLinksBlock });
  if (allowedBlocks.includes("question")) {
    addMenuItems.push(
      {
        key: "q_yes_no",
        label: "Question • Yes / No",
        onPress: () => addQuestionBlock("yes_no"),
      },
      {
        key: "q_single",
        label: "Question • Single choice",
        onPress: () => addQuestionBlock("single_choice"),
      },
      {
        key: "q_multi",
        label: "Question • Multiple choice",
        onPress: () => addQuestionBlock("multi_choice"),
      },
      {
        key: "q_free",
        label: "Question • Free text",
        onPress: () => addQuestionBlock("free_text"),
      },
      {
        key: "q_rating",
        label: "Question • Rating (1–5)",
        onPress: () => addQuestionBlock("rating"),
      },
    );
  }

  /**
   * Renders a non-interactive preview of the block
   */
  const renderPreviewItem = (item: SurveyBlock) => {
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
          scale={item.scale} // Pass zoom level for preview
          onChangeMedia={() => {}}
        />
      );
    }
    if (item.type === "links")
      return <LinksBlock isPreview links={item.links} onChange={() => {}} />;
    return null;
  };

  /**
   * Renders the interactive editor version of the block
   */
  const renderEditableBlock = (item: SurveyBlock) => {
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
          scale={item.scale} // Pass scale during editing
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
    if (item.type === "question") {
      return (
        <QuestionBlock
          isPreview={false}
          kind={item.kind}
          label={item.label}
          options={item.options}
          required={item.required}
          style={item.style}
          isStyleOpen={openStyleForId === item.id}
          onToggleStyle={() =>
            setOpenStyleForId((cur) => (cur === item.id ? null : item.id))
          }
          onChangeLabel={(label) => updateBlock(item.id, { label })}
          onToggleRequired={() =>
            updateBlock(item.id, { required: !item.required })
          }
          onChangeStyle={(stylePatch) =>
            updateBlock(item.id, { style: { ...item.style, ...stylePatch } })
          }
          onChangeOption={(idx, text) => {
            const options = [...(item.options ?? [])];
            options[idx] = text;
            updateBlock(item.id, { options });
          }}
          onAddOption={() => {
            const options = [...(item.options ?? [])];
            options.push(`Option ${options.length + 1}`);
            updateBlock(item.id, { options });
          }}
          onRemoveOption={(idx) => {
            const options = [...(item.options ?? [])];
            options.splice(idx, 1);
            updateBlock(item.id, { options });
          }}
        />
      );
    }
    return null;
  };

  /**
   * Wraps the editable block with shell controls like Drag and Delete
   */
  const renderEditItem = (
    item: SurveyBlock,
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
   * Main router function to decide which version of the block to render
   */
  const renderItem = ({ item, drag, isActive, isPreview }: any) => {
    if (isPreview) return renderPreviewItem(item);
    return renderEditItem(item, drag, isActive);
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
