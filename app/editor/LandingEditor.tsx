import React, { useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import BaseEditor, { BlockCard, BlockShell, styles } from './BaseEditor';
import TitleBlock from './blocks/TitleBlock';




type TitleAlign = 'left' | 'center' | 'right';

type TitleStyle = {
  bold: boolean;
  fontSize: number;
  color: string;
  align: TitleAlign;
  border: boolean;
};

type LandingBlock =
  | { id: string; type: 'title'; text: string; subtitle: string; style: TitleStyle }
  | { id: string; type: 'image' }
  | { id: string; type: 'links' };


type AllowedBlock = 'title' | 'question' | 'image' | 'links';

const TEMPLATE_ALLOWED: Record<string, AllowedBlock[]> = {
  // Surveys
  s_basic: ['title', 'question'],
  s_media: ['title', 'question', 'image', 'links'],

  // Landings
  l_classic: ['title', 'image', 'links'],
  l_gallery: ['title', 'image', 'links'],
};

export default function LandingEditor({ templateId }: { templateId: string }) {
  const allowedBlocks = TEMPLATE_ALLOWED[String(templateId ?? '')] ?? ['title'];

  const [blocks, setBlocks] = useState<LandingBlock[]>([]);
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
      subtitle: '',
      style: { bold: true, fontSize: 24, color: '#111111', align: 'center', border: true },

    },
  ]);
  setShowAddMenu(false);
};
const updateSubtitle = (id: string, subtitle: string) => {
  setBlocks((prev) =>
    prev.map((b) => (b.id === id && b.type === 'title' ? { ...b, subtitle } : b))
  );
};

const updateTitleStyle = (id: string, patch: Partial<TitleStyle>) => {
  setBlocks((prev) =>
    prev.map((b) => {
      if (b.id !== id || b.type !== 'title') return b;
      return { ...b, style: { ...b.style, ...patch } };
    })
  );
};



  const deleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const updateTitle = (id: string, text: string) => {
    setBlocks((prev) => prev.map((b) => (b.id === id && b.type === 'title' ? { ...b, text } : b)));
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
    <BlockCard isActive={isActive} borderless={!item.style.border}>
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
    />
  );
}
