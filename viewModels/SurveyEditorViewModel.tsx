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
import QuestionBlock from "../app/editor/blocks/QuestionBlock";
import TitleBlock from "../app/editor/blocks/TitleBlock";

import { BlockCard, BlockShell } from "../app/editor/BaseEditor";

/* TYPES */

export type QuestionKind =
  | "yes_no"
  | "single_choice"
  | "multi_choice"
  | "free_text"
  | "rating";

export type SurveyBlock =
  | { id: string; type: "title"; text: string; style: BlockStyle }
  | { id: string; type: "content"; text: string; style: BlockStyle }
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
      scale: number; // 🔑 תיקון 1: הוספת scale להגדרת הבלוק
    }
  | {
      id: string;
      type: "links";
      links: LinkItem[];
    }
  | {
      id: string;
      type: "question";
      kind: QuestionKind;
      label: string;
      options?: string[];
      required: boolean;
      style: BlockStyle;
    };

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

  const [stablePageId] = useState(
    page?.id ??
      globalThis.crypto?.randomUUID?.() ??
      Math.random().toString(36).slice(2),
  );

  const [blocks, setBlocks] = useState<SurveyBlock[]>([]);
  const [showAddMenu, setShowAddMenu] = useState<boolean>(false);
  const [openStyleForId, setOpenStyleForId] = useState<string | null>(null);

  useEffect(() => {
    if (page?.blocks && Array.isArray(page.blocks)) {
      setBlocks(page.blocks as SurveyBlock[]);
    }
  }, [page]);

  const updateBlock = (id: string, patch: any) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    );
  };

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

  const addBlock = (b: Omit<SurveyBlock, "id">) => {
    setBlocks((prev) => [
      ...prev,
      { id: Date.now().toString(), ...(b as any) },
    ]);
    setShowAddMenu(false);
  };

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
      scale: 1, // 🔑 תיקון 2: אתחול עם scale: 1
    } as any);
  };

  const addLinksBlock = () => {
    addBlock({ type: "links", links: [] } as any);
  };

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

  const deleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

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
          scale={item.scale} // 🔑 תיקון 3: העברת scale ב-Preview
          onChangeMedia={() => {}}
        />
      );
    }
    if (item.type === "links")
      return <LinksBlock isPreview links={item.links} onChange={() => {}} />;
    return null;
  };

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
          scale={item.scale} // 🔑 תיקון 4: העברת scale בעריכה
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
