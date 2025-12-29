import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Text, TouchableOpacity } from 'react-native';
import { auth } from '../../services/firebase';
import { Page, savePage } from '../../services/pagesService';
import BaseEditor, { BlockCard, BlockShell, styles } from './BaseEditor';
import QuestionBlock from './blocks/QuestionBlock';
import TitleBlock from './blocks/TitleBlock';
import type { BlockStyle } from './editorTypes';
import { defaultBlockStyle } from './editorTypes';

type QuestionKind = 'yes_no' | 'single_choice' | 'multi_choice' | 'free_text' | 'rating';

type Block =
  | { id: string; type: 'title'; text: string; style: BlockStyle }
  | {
      id: string;
      type: 'question';
      kind: QuestionKind;
      label: string;
      options?: string[];
      required: boolean;
      style: BlockStyle;
    };

type AllowedBlock = 'title' | 'question' | 'image' | 'links';

const TEMPLATE_ALLOWED: Record<string, AllowedBlock[]> = {
  s_basic: ['title', 'question'],
  s_media: ['title', 'question', 'image', 'links'],
  l_classic: ['title', 'image', 'links'],
  l_gallery: ['title', 'image', 'links'],
};

export default function SurveyEditor({
  templateId,
  page,
}: {
  templateId?: string;
  page?: Page;
}) {
   
  const allowedBlocks = TEMPLATE_ALLOWED[String(templateId ?? '')] ?? ['title'];
  const [blocks, setBlocks] = useState<Block[]>(page?.blocks ?? []);
  
  React.useEffect(() => {
  if (page?.blocks && Array.isArray(page.blocks)) {
    setBlocks(page.blocks);
  }
  }, [page]);

  const router = useRouter();
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [isPreview, setIsPreview] = useState(false);

  // איזה בלוק פתוח לעיצוב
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

  const deleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    setOpenStyleForId((cur) => (cur === id ? null : cur));
  };

  const updateTitle = (id: string, text: string) => {
    setBlocks((prev) => prev.map((b) => (b.id === id && b.type === 'title' ? { ...b, text } : b)));
  };

  const updateTitleStyle = (id: string, patch: Partial<BlockStyle>) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== id || b.type !== 'title') return b;
        return { ...b, style: { ...b.style, ...patch } };
      })
    );
  };

  const updateQuestionLabel = (id: string, label: string) => {
    setBlocks((prev) => prev.map((b) => (b.id === id && b.type === 'question' ? { ...b, label } : b)));
  };

  const updateQuestionStyle = (id: string, patch: Partial<BlockStyle>) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== id || b.type !== 'question') return b;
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

  const renderAddMenu = (close: () => void) => {
    return (
      <>
        {allowedBlocks.includes('title') && (
          <TouchableOpacity style={styles.modalItem} onPress={addTitleBlock}>
            <Text style={styles.modalItemText}>Title</Text>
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

        {allowedBlocks.includes('image') && (
          <TouchableOpacity
            style={styles.modalItem}
            onPress={() => {
              close();
              Alert.alert('Soon', 'Image block will be added next');
            }}
          >
            <Text style={styles.modalItemText}>Image (soon)</Text>
          </TouchableOpacity>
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
  };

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
        <BlockCard isActive={isActive} borderless={!item.style.borderOn}>
          <BlockShell
            isPreview={preview}
            isActive={isActive}
            dragFn={dragFn}
            onDelete={() => deleteBlock(item.id)}
            confirmTitle="Delete title?"
          >
            <TitleBlock
              isPreview={preview}
              title={item.text}
              style={item.style}
              onChangeTitle={(t) => updateTitle(item.id, t)}
              onChangeStyle={(patch) => updateTitleStyle(item.id, patch)}
            />
          </BlockShell>
        </BlockCard>
      );
    }

    const q = item as Extract<Block, { type: 'question' }>;
    const isStyleOpen = openStyleForId === q.id;

    return (
      <BlockCard isActive={isActive} borderless={!q.style.borderOn}>
        <BlockShell
          isPreview={preview}
          isActive={isActive}
          dragFn={dragFn}
          onDelete={() => deleteBlock(q.id)}
          confirmTitle="Delete question?"
        >
          <QuestionBlock
            isPreview={preview}
            kind={q.kind}
            label={q.label}
            options={q.options}
            required={q.required}
            style={q.style}
            isStyleOpen={isStyleOpen}
            onToggleStyle={() => setOpenStyleForId((cur) => (cur === q.id ? null : q.id))}
            onChangeLabel={(t) => updateQuestionLabel(q.id, t)}
            onToggleRequired={() => toggleRequired(q.id)}
            onChangeStyle={(patch) => updateQuestionStyle(q.id, patch)}
            onChangeOption={(idx, t) => updateQuestionOption(q.id, idx, t)}
            onAddOption={() => addQuestionOption(q.id)}
            onRemoveOption={(idx) => removeQuestionOption(q.id, idx)}
          />
        </BlockShell>
      </BlockCard>
    );
  };

  const pageTitle = blocks.find((b) => b.type === 'title')?.text?.trim() || 'Untitled Survey';

  const onFinish = async (action: 'draft' | 'publish') => {
  if (action !== 'draft') return;

  const userId = auth.currentUser?.uid;
  if (!userId) {
    Alert.alert('Error', 'User not logged in');
    return;
  }

  const id =
    page?.id ??
    (globalThis.crypto?.randomUUID?.() ??
      Math.random().toString(36).slice(2));

  const pageToSave: Page = {
    id,
    userId,
    title: pageTitle,
    type: 'survey',
    status: 'draft',
    templateId: page?.templateId ?? templateId ?? '',
    blocks,
    createdAt: page?.createdAt,
  };

  await savePage(pageToSave);

  router.replace('/dashboard');
};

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
      onFinish={onFinish}

    />
  );
}