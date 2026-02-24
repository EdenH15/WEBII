import React, { useState } from "react";
import { Text, TouchableOpacity } from "react-native";

import { getAllowedBlocks, TemplateId } from "../../data/templates";
import BaseEditor, { BlockCard, BlockShell, styles } from "./BaseEditor";

import ContentBlock from "./blocks/ContentBlock";
import LinksBlock, { LinkItem } from "./blocks/LinksBlock";
import MediaBlock, { MediaKind, MediaShape } from "./blocks/MediaBlock";
import QuestionBlock from "./blocks/QuestionBlock";
import TitleBlock from "./blocks/TitleBlock";

import { makePublicPageUrl } from "@/utils/publicLinks";
import { useRouter } from "expo-router";
import { Alert } from "react-native";
import { auth } from "../../services/firebase";
import { Page, savePage } from "../../services/pagesService";
import type { BlockStyle } from "./editorTypes";
import { defaultBlockStyle } from "./editorTypes";

/*Types*/

type QuestionKind =
  | "yes_no"
  | "single_choice"
  | "multi_choice"
  | "free_text"
  | "rating";

type Block =
  | { id: string; type: "title"; text: string; style: BlockStyle }
  | { id: string; type: "content"; text: string; style: BlockStyle }
  | {
      id: string;
      type: "question";
      kind: QuestionKind;
      label: string;
      options?: string[];
      required: boolean;
      style: BlockStyle;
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
      scale: number;
    }
  | {
      id: string;
      type: "links";
      links: LinkItem[];
    };

export default function SurveyEditor({
  page,
  templateId,
  startPreview = false,
  readOnly = false,
}: {
  page?: any;
  templateId: string;
  startPreview?: boolean;
  readOnly?: boolean;
}) {
  const id = String(templateId) as TemplateId;
  const allowedBlocks = getAllowedBlocks(id);

  const [stablePageId] = React.useState(
    page?.id ??
      globalThis.crypto?.randomUUID?.() ??
      Math.random().toString(36).slice(2),
  );

  const [blocks, setBlocks] = useState<Block[]>([]);
  React.useEffect(() => {
    if (page?.blocks && Array.isArray(page.blocks)) {
      setBlocks(page.blocks as Block[]);
    }
  }, [page]);

  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [isPreview, setIsPreview] = useState(startPreview);
  const effectivePreview = isPreview || readOnly;
  const [openStyleForId, setOpenStyleForId] = useState<string | null>(null);
  const router = useRouter();

  const pageTitle =
    blocks.find((b) => b.type === "title")?.text?.trim() || "Untitled Survey";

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

  /*Add blocks*/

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

  const addContentBlock = () => {
    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: "content",
        text: "",
        style: { ...defaultBlockStyle(), fontSize: 16, align: "right" },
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
        scale: 1,
      },
    ]);
    setShowAddMenu(false);
  };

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

  const addQuestionBlock = (kind: QuestionKind) => {
    const baseOptions =
      kind === "yes_no"
        ? ["Yes", "No"]
        : kind === "rating"
          ? ["1", "2", "3", "4", "5"]
          : kind === "single_choice" || kind === "multi_choice"
            ? ["Option 1", "Option 2"]
            : undefined;

    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: "question",
        kind,
        label: "",
        options: baseOptions,
        required: false,
        style: { ...defaultBlockStyle(), bold: true, fontSize: 16 },
      },
    ]);
    setShowAddMenu(false);
  };

  const deleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  /*Add menu*/

  const renderAddMenu = () => (
    <>
      {allowedBlocks.includes("title") && (
        <TouchableOpacity style={styles.modalItem} onPress={addTitleBlock}>
          <Text style={styles.modalItemText}>Title</Text>
        </TouchableOpacity>
      )}

      {allowedBlocks.includes("content") && (
        <TouchableOpacity style={styles.modalItem} onPress={addContentBlock}>
          <Text style={styles.modalItemText}>Content</Text>
        </TouchableOpacity>
      )}

      {allowedBlocks.includes("media") && (
        <TouchableOpacity style={styles.modalItem} onPress={addMediaBlock}>
          <Text style={styles.modalItemText}>Media</Text>
        </TouchableOpacity>
      )}

      {allowedBlocks.includes("links") && (
        <TouchableOpacity style={styles.modalItem} onPress={addLinksBlock}>
          <Text style={styles.modalItemText}>Links</Text>
        </TouchableOpacity>
      )}

      {allowedBlocks.includes("question") && (
        <>
          <TouchableOpacity
            style={styles.modalItem}
            onPress={() => addQuestionBlock("yes_no")}
          >
            <Text style={styles.modalItemText}>Question • Yes / No</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalItem}
            onPress={() => addQuestionBlock("single_choice")}
          >
            <Text style={styles.modalItemText}>Question • Single choice</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalItem}
            onPress={() => addQuestionBlock("multi_choice")}
          >
            <Text style={styles.modalItemText}>Question • Multiple choice</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalItem}
            onPress={() => addQuestionBlock("free_text")}
          >
            <Text style={styles.modalItemText}>Question • Free text</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalItem}
            onPress={() => addQuestionBlock("rating")}
          >
            <Text style={styles.modalItemText}>Question • Rating (1–5)</Text>
          </TouchableOpacity>
        </>
      )}
    </>
  );

  /*Render item*/

  const renderItem = ({ item, drag, isActive, isPreview }: any) => {
    const dragFn = !isPreview ? drag : undefined;

    if (item.type === "title") {
      // ===== PREVIEW =====
      if (isPreview) {
        return (
          <TitleBlock
            isPreview={true}
            title={item.text}
            style={item.style}
            onChangeTitle={() => {}}
            onChangeStyle={() => {}}
          />
        );
      }

      // ===== EDIT =====
      return (
        <BlockCard isActive={isActive}>
          <BlockShell
            isPreview={false}
            isActive={isActive}
            dragFn={dragFn}
            onDelete={() => deleteBlock(item.id)}
          >
            <TitleBlock
              isPreview={false}
              title={item.text}
              style={item.style}
              onChangeTitle={(t) =>
                setBlocks((prev) =>
                  prev.map((b) => (b.id === item.id ? { ...b, text: t } : b)),
                )
              }
              onChangeStyle={(p) =>
                setBlocks((prev) =>
                  prev.map((b) =>
                    b.id === item.id && "style" in b
                      ? { ...b, style: { ...b.style, ...p } }
                      : b,
                  ),
                )
              }
            />
          </BlockShell>
        </BlockCard>
      );
    }

    if (item.type === "content") {
      if (isPreview) {
        return (
          <ContentBlock
            isPreview={true}
            content={item.text}
            style={item.style}
            onChangeContent={() => {}}
            onChangeStyle={() => {}}
          />
        );
      }

      return (
        <BlockCard isActive={isActive}>
          <BlockShell
            isPreview={false}
            isActive={isActive}
            dragFn={dragFn}
            onDelete={() => deleteBlock(item.id)}
          >
            <ContentBlock
              isPreview={false}
              content={item.text}
              style={item.style}
              onChangeContent={(t) =>
                setBlocks((prev) =>
                  prev.map((b) => (b.id === item.id ? { ...b, text: t } : b)),
                )
              }
              onChangeStyle={(p) =>
                setBlocks((prev) =>
                  prev.map((b) =>
                    b.id === item.id && "style" in b
                      ? { ...b, style: { ...b.style, ...p } }
                      : b,
                  ),
                )
              }
            />
          </BlockShell>
        </BlockCard>
      );
    }

    if (item.type === "media") {
      if (isPreview) {
        return (
          <MediaBlock
            isPreview={true}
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

      return (
        <BlockCard isActive={isActive}>
          <BlockShell
            isPreview={false}
            isActive={isActive}
            dragFn={dragFn}
            onDelete={() => deleteBlock(item.id)}
          >
            <MediaBlock
              isPreview={false}
              kind={item.kind}
              uri={item.uri}
              width={item.width}
              height={item.height}
              shape={item.shape}
              x={item.x}
              y={item.y}
              onChangeMedia={(patch) =>
                setBlocks((prev) =>
                  prev.map((b) =>
                    b.id === item.id && b.type === "media"
                      ? { ...b, ...patch }
                      : b,
                  ),
                )
              }
            />
          </BlockShell>
        </BlockCard>
      );
    }

    if (item.type === "links") {
      return (
        <BlockCard isActive={isActive}>
          <BlockShell
            isPreview={isPreview}
            isActive={isActive}
            dragFn={dragFn}
            onDelete={() => deleteBlock(item.id)}
          >
            <LinksBlock
              isPreview={isPreview}
              links={item.links}
              onChange={(links) =>
                setBlocks((prev) =>
                  prev.map((b) =>
                    b.id === item.id && b.type === "links"
                      ? { ...b, links }
                      : b,
                  ),
                )
              }
            />
          </BlockShell>
        </BlockCard>
      );
    }

    if (item.type === "question") {
      const isStyleOpen = openStyleForId === item.id;

      return (
        <BlockCard isActive={isActive}>
          <BlockShell
            isPreview={isPreview}
            isActive={isActive}
            dragFn={dragFn}
            onDelete={() => deleteBlock(item.id)}
          >
            <QuestionBlock
              isPreview={isPreview}
              kind={item.kind}
              label={item.label}
              options={item.options}
              required={item.required}
              style={item.style}
              isStyleOpen={isStyleOpen}
              onToggleStyle={() =>
                setOpenStyleForId((cur) => (cur === item.id ? null : item.id))
              }
              onChangeLabel={(label) =>
                setBlocks((prev) =>
                  prev.map((b) =>
                    b.id === item.id && b.type === "question"
                      ? { ...b, label }
                      : b,
                  ),
                )
              }
              onToggleRequired={() =>
                setBlocks((prev) =>
                  prev.map((b) =>
                    b.id === item.id && b.type === "question"
                      ? { ...b, required: !b.required }
                      : b,
                  ),
                )
              }
              onChangeStyle={(patch) =>
                setBlocks((prev) =>
                  prev.map((b) =>
                    b.id === item.id && b.type === "question"
                      ? { ...b, style: { ...b.style, ...patch } }
                      : b,
                  ),
                )
              }
              onChangeOption={(idx, text) =>
                setBlocks((prev) =>
                  prev.map((b) => {
                    if (b.id !== item.id || b.type !== "question") return b;
                    const options = [...(b.options ?? [])];
                    options[idx] = text;
                    return { ...b, options };
                  }),
                )
              }
              onAddOption={() =>
                setBlocks((prev) =>
                  prev.map((b) => {
                    if (b.id !== item.id || b.type !== "question") return b;
                    const options = [...(b.options ?? [])];
                    options.push(`Option ${options.length + 1}`);
                    return { ...b, options };
                  }),
                )
              }
              onRemoveOption={(idx) =>
                setBlocks((prev) =>
                  prev.map((b) => {
                    if (b.id !== item.id || b.type !== "question") return b;
                    const options = [...(b.options ?? [])];
                    options.splice(idx, 1);
                    return { ...b, options };
                  }),
                )
              }
            />
          </BlockShell>
        </BlockCard>
      );
    }

    return null;
  };

  return (
    <BaseEditor<Block>
      blocks={blocks}
      setBlocks={setBlocks}
      readOnly={readOnly}
      showAddMenu={showAddMenu}
      setShowAddMenu={setShowAddMenu}
      renderItem={renderItem as any}
      renderAddMenu={renderAddMenu}
      emptyText="Start building your survey"
      onFinish={onFinish}
      pageId={stablePageId}
    />
  );
}
