import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { auth } from '../../services/firebase';
import { Page, savePage } from '../../services/pagesService';
import BaseEditor, { BlockCard, BlockShell, styles } from './BaseEditor';
import TitleBlock from './blocks/TitleBlock';
import type { BlockStyle } from './editorTypes';
import { defaultBlockStyle } from './editorTypes';

type LandingBlock =
  | { id: string; type: 'title'; text: string; style: BlockStyle }
  | { id: string; type: 'image' }
  | { id: string; type: 'links' };

type AllowedBlock = 'title' | 'image' | 'links';

const TEMPLATE_ALLOWED: Record<string, AllowedBlock[]> = {
  l_classic: ['title', 'image', 'links'],
  l_gallery: ['title', 'image', 'links'],
};

export default function LandingEditor({
  templateId,
  page,
}: {
  templateId?: string;
  page?: Page;
}) {
  const router = useRouter();

  const allowedBlocks = TEMPLATE_ALLOWED[String(templateId ?? '')] ?? ['title'];

  const [blocks, setBlocks] = useState<LandingBlock[]>(
    page?.blocks ?? []
  );

  const pageTitle = blocks.find((b) => b.type === 'title')?.text?.trim() || 'Untitled Landing Page';

  const onFinish = async (action: 'draft' | 'publish') => {
    if (action !== 'draft') return; // publish נשאר ב-BaseEditor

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
      type: 'landing',
      status: 'draft',
      templateId: page?.templateId ?? templateId ?? '',
      blocks,
      createdAt: page?.createdAt,
    };

    await savePage(pageToSave);

    router.replace('/dashboard'); // או '/dashboard' אם זה מה שאת רוצה
  };



  React.useEffect(() => {
    if (page?.blocks && Array.isArray(page.blocks)) {
      setBlocks(page.blocks);
    }
  }, [page]);
  

  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [isPreview, setIsPreview] = useState(false);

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

  const deleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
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

  

  const renderAddMenu = (close: () => void) => {
    return (
      <>
        {allowedBlocks.includes('title') && (
          <TouchableOpacity style={styles.modalItem} onPress={addTitleBlock}>
            <Text style={styles.modalItemText}>Title</Text>
          </TouchableOpacity>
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
    item: LandingBlock;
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

    // placeholders
    return (
      <View
        style={[
          {
            backgroundColor: '#FFFFFF',
            borderRadius: 18,
            padding: 14,
            borderWidth: 1,
            borderColor: '#eee',
          },
          isActive ? { opacity: 0.85 } : null,
        ]}
      >
        <Text style={{ fontWeight: '900', color: '#333' }}>
          {item.type === 'image' ? 'Image (soon)' : 'Links (soon)'}
        </Text>
        <Text style={{ marginTop: 6, color: '#777', fontWeight: '700' }}>
          Placeholder block for landing pages
        </Text>
      </View>
    );
  };


  return (
    <BaseEditor<LandingBlock>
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
      emptyText="Start building your page"
      pageType="landing"
      pageTitle={pageTitle}
      onFinish={onFinish}
    />
  );
}