import React, { useState } from 'react';
import { Alert, Text, TouchableOpacity } from 'react-native';

import { getAllowedBlocks, TemplateId } from '../data/templates';
import BaseEditor, { BlockCard, BlockShell, styles } from './BaseEditor';

import ContentBlock from './blocks/ContentBlock';
import MediaBlock from './blocks/MediaBlock';
import QuestionBlock from './blocks/QuestionBlock';
import TitleBlock from './blocks/TitleBlock';

import type { BlockStyle } from './editorTypes';
import { defaultBlockStyle } from './editorTypes';

type QuestionKind = 'yes_no' | 'single_choice' | 'multi_choice' | 'free_text' | 'rating';
type MediaKind = 'image' | 'video';

type Block =
  | { id: string; type: 'title'; text: string; style: BlockStyle }
  | { id: string; type: 'content'; text: string; style: BlockStyle }
  | {
      id: string;
      type: 'question';
      kind: QuestionKind;
      label: string;
      options?: string[];
      required: boolean;
      style: BlockStyle;
    }
  | { id: string; type: 'media'; kind: MediaKind; uri: string | null; style: BlockStyle };

export default function SurveyEditor({ templateId }: { templateId: string }) {
  const id = String(templateId) as TemplateId;
  const allowedBlocks = getAllowedBlocks(id);

  const [blocks, setBlocks] = useState<Block[]>([]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [isPreview, setIsPreview] = useState(false);

  const [openStyleForId, setOpenStyleForId] = useState<string | null>(null);

  const addTitleBlock = () => {
    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'title',
        text: '',
        style: { ...defaultBlockStyle(), bold: true, fontSize: 24, align: 'center' },
      },
    ]);
    setShowAddMenu(false);
  };

  const addContentBlock = () => {
    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'content',
        text: '',
        style: { ...defaultBlockStyle(), fontSize: 16, align: 'right' },
      },
    ]);
    setShowAddMenu(false);
  };

  const addQuestionBlock = (kind: QuestionKind) => {
    const base =
      kind === 'yes_no'
        ? ['Yes', 'No']
        : kind === 'rating'
        ? ['1', '2', '3', '4', '5']
        : kind === 'single_choice' || kind === 'multi_choice'
        ? ['Option 1', 'Option 2']
        : undefined;

    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'question',
        kind,
        label: '',
        options: base,
        required: false,
        style: { ...defaultBlockStyle(), bold: true, fontSize: 16, align: 'right' },
      },
    ]);

    setShowAddMenu(false);
  };

  const addMediaBlock = () => {
    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'media',
        kind: 'image',
        uri: null,
        style: { ...defaultBlockStyle(), borderOn: false },
      },
    ]);
    setShowAddMenu(false);
  };

  const deleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    setOpenStyleForId((cur) => (cur === id ? null : cur));
  };

  const updateText = (id: string, patch: Partial<Pick<Block, 'text'>>) => {
    setBlocks((prev) => prev.map((b) => (b.id === id && 'text' in b ? { ...b, ...patch } : b)));
  };

  const patchStyle = (id: string, patch: Partial<BlockStyle>) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        if (!('style' in b)) return b;
        return { ...b, style: { ...b.style, ...patch } };
      })
    );
  };

  const toggleRequired = (id: string) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id && b.type === 'question' ? { ...b, required: !b.required } : b))
    );
  };

  const updateQuestionOption = (blockId: string, idx: number, text: string) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== blockId || b.type !== 'question') return b;
        const options = [...(b.options ?? [])];
        options[idx] = text;
        return { ...b, options };
      })
    );
  };

  const addQuestionOption = (blockId: string) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== blockId || b.type !== 'question') return b;
        const options = [...(b.options ?? [])];
        options.push(`Option ${options.length + 1}`);
        return { ...b, options };
      })
    );
  };

  const removeQuestionOption = (blockId: string, idx: number) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== blockId || b.type !== 'question') return b;
        const options = [...(b.options ?? [])];
        options.splice(idx, 1);
        return { ...b, options };
      })
    );
  };

  const renderAddMenu = (close: () => void) => (
    <>
      {allowedBlocks.includes('title') && (
        <TouchableOpacity style={styles.modalItem} onPress={addTitleBlock}>
          <Text style={styles.modalItemText}>Title</Text>
        </TouchableOpacity>
      )}

      {allowedBlocks.includes('content') && (
        <TouchableOpacity style={styles.modalItem} onPress={addContentBlock}>
          <Text style={styles.modalItemText}>Content</Text>
        </TouchableOpacity>
      )}

      {allowedBlocks.includes('media') && (
        <TouchableOpacity style={styles.modalItem} onPress={addMediaBlock}>
          <Text style={styles.modalItemText}>Media (Image/Video)</Text>
        </TouchableOpacity>
      )}

      {allowedBlocks.includes('question') && (
        <>
          <TouchableOpacity style={styles.modalItem} onPress={() => addQuestionBlock('yes_no')}>
            <Text style={styles.modalItemText}>Question • Yes / No</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.modalItem} onPress={() => addQuestionBlock('single_choice')}>
            <Text style={styles.modalItemText}>Question • Single choice</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.modalItem} onPress={() => addQuestionBlock('multi_choice')}>
            <Text style={styles.modalItemText}>Question • Multiple choice</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.modalItem} onPress={() => addQuestionBlock('free_text')}>
            <Text style={styles.modalItemText}>Question • Free text</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.modalItem} onPress={() => addQuestionBlock('rating')}>
            <Text style={styles.modalItemText}>Question • Rating (1–5)</Text>
          </TouchableOpacity>
        </>
      )}

      {allowedBlocks.includes('links') && (
        <TouchableOpacity
          style={styles.modalItem}
          onPress={() => {
            close();
            Alert.alert('Soon', 'Links block will be added next');
          }}
        >
          <Text style={styles.modalItemText}>Links (soon)</Text>
        </TouchableOpacity>
      )}
    </>
  );

  const renderItem = ({
    item,
    drag,
    isActive,
    isPreview: preview,
  }: {
    item: Block;
    drag: () => void;
    isActive: boolean;
    isPreview: boolean;
  }) => {
    const dragFn = !preview ? drag : undefined;

    if (item.type === 'title') {
      return (
        <BlockCard isActive={isActive}>
          <BlockShell isPreview={preview} isActive={isActive} dragFn={dragFn} onDelete={() => deleteBlock(item.id)}>
            <TitleBlock
              isPreview={preview}
              title={item.text}
              style={item.style}
              onChangeTitle={(t) => updateText(item.id, { text: t })}
              onChangeStyle={(patch) => patchStyle(item.id, patch)}
            />
          </BlockShell>
        </BlockCard>
      );
    }

    if (item.type === 'content') {
      return (
        <BlockCard isActive={isActive}>
          <BlockShell isPreview={preview} isActive={isActive} dragFn={dragFn} onDelete={() => deleteBlock(item.id)}>
            <ContentBlock
              isPreview={preview}
              content={item.text}
              style={item.style}
              onChangeContent={(t) => updateText(item.id, { text: t })}
              onChangeStyle={(patch) => patchStyle(item.id, patch)}
            />
          </BlockShell>
        </BlockCard>
      );
    }

    if (item.type === 'media') {
      return (
        <BlockCard isActive={isActive}>
          <BlockShell isPreview={preview} isActive={isActive} dragFn={dragFn} onDelete={() => deleteBlock(item.id)}>
            <MediaBlock
              isPreview={preview}
              kind={item.kind}
              uri={item.uri}
              style={item.style}
              onChangeStyle={(patch) => patchStyle(item.id, patch)}
              onChangeMedia={(patch) =>
                setBlocks((prev) => prev.map((b) => (b.id === item.id && b.type === 'media' ? { ...b, ...patch } : b)))
              }
            />
          </BlockShell>
        </BlockCard>
      );
    }

    // question
    const q = item;
    const isStyleOpen = openStyleForId === q.id;

    return (
      <BlockCard isActive={isActive}>
        <BlockShell isPreview={preview} isActive={isActive} dragFn={dragFn} onDelete={() => deleteBlock(q.id)}>
          <QuestionBlock
            isPreview={preview}
            kind={q.kind}
            label={q.label}
            options={q.options}
            required={q.required}
            style={q.style}
            isStyleOpen={isStyleOpen}
            onToggleStyle={() => setOpenStyleForId((cur) => (cur === q.id ? null : q.id))}
            onChangeLabel={(t) =>
              setBlocks((prev) => prev.map((b) => (b.id === q.id && b.type === 'question' ? { ...b, label: t } : b)))
            }
            onToggleRequired={() => toggleRequired(q.id)}
            onChangeStyle={(patch) => patchStyle(q.id, patch)}
            onChangeOption={(idx, t) => updateQuestionOption(q.id, idx, t)}
            onAddOption={() => addQuestionOption(q.id)}
            onRemoveOption={(idx) => removeQuestionOption(q.id, idx)}
          />
        </BlockShell>
      </BlockCard>
    );
  };

  const pageTitle = blocks.find((b) => b.type === 'title')?.text?.trim() || 'Untitled Survey';

  return (
    <BaseEditor<Block>
      blocks={blocks}
      setBlocks={setBlocks}
      isPreview={isPreview}
      setIsPreview={setIsPreview}
      showAddMenu={showAddMenu}
      setShowAddMenu={setShowAddMenu}
      showFinishModal={showFinishModal}
      setShowFinishModal={setShowFinishModal}
      renderItem={renderItem}
      renderAddMenu={renderAddMenu}
      pageType="survey"
      pageTitle={pageTitle}
      emptyText="Start building your page"
    />
  );
}
