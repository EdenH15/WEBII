import React, { useState } from 'react';
import {
    Alert,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import BaseEditor, { BlockCard, BlockShell, styles } from './BaseEditor';
import TitleBlock from './blocks/TitleBlock';



type QuestionKind = 'yes_no' | 'single_choice' | 'multi_choice' | 'free_text' | 'rating';
type TitleAlign = 'left' | 'center' | 'right';

type TitleStyle = {
  bold: boolean;
  fontSize: number;
  color: string;
  align: TitleAlign;
  border: boolean; 
};


type Block =
  | { id: string; type: 'title'; text: string; style: TitleStyle }
  | {
      id: string;
      type: 'question';
      kind: QuestionKind;
      label: string;
      options?: string[];
      required: boolean;
    };


type AllowedBlock = 'title' | 'question' | 'image' | 'links';

const TEMPLATE_ALLOWED: Record<string, AllowedBlock[]> = {
  // Surveys
  s_basic: ['title', 'question'],
  s_media: ['title', 'question', 'image', 'links'],

  // Landings (לא רלוונטי פה, אבל נשאר כדי שלא ישבר אם יעבור templateId לא נכון)
  l_classic: ['title', 'image', 'links'],
  l_gallery: ['title', 'image', 'links'],
};

export default function SurveyEditor({ templateId }: { templateId: string }) {
  const allowedBlocks = TEMPLATE_ALLOWED[String(templateId ?? '')] ?? ['title'];

  const [blocks, setBlocks] = useState<Block[]>([]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [isPreview, setIsPreview] = useState(false);

  /** הוספת Title */
  const addTitleBlock = () => {
  setBlocks((prev) => [
    ...prev,
    {
      id: Date.now().toString(),
      type: 'title',
      text: '',
      style: { bold: true, fontSize: 24, color: '#111111', align: 'center', border: true },
    },
  ]);
  setShowAddMenu(false);
};


const updateTitleStyle = (id: string, patch: Partial<TitleStyle>) => {
  setBlocks((prev) =>
    prev.map((b) => {
      if (b.id !== id || b.type !== 'title') return b;
      return { ...b, style: { ...b.style, ...patch } };
    })
  );
};



  /** הוספת Question */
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
      },
    ]);

    setShowAddMenu(false);
  };

  /** עדכון Title */
  const updateTitle = (id: string, text: string) => {
    setBlocks((prev) => prev.map((b) => (b.id === id && b.type === 'title' ? { ...b, text } : b)));
  };

  /** מחיקת בלוק */
  const deleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  /** Required toggle */
  const toggleRequired = (blockId: string) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== blockId || b.type !== 'question') return b;
        return { ...b, required: !b.required };
      })
    );
  };

  /** עדכון אופציה */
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

  /** הוספת אופציה */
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

  /** מחיקת אופציה */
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

  // ✅ כמו שיש לך היום: גרירה בתוך הבלוק + אין פח כפול
  const renderQuestionCard = (
    block: Extract<Block, { type: 'question' }>,
    isActive?: boolean,
    dragFn?: (() => void) | undefined
  ) => {
    return (
      <View style={[surveyStyles.qCard, isActive ? { opacity: 0.85 } : null]}>
        {!isPreview && (
          <>
            <BlockShell
  isPreview={isPreview}
  isActive={!!isActive}
  dragFn={dragFn}
  onDelete={() => deleteBlock(block.id)}
  confirmTitle="Delete question?"
>
  <Text style={surveyStyles.qKind}>
    {block.kind === 'yes_no'
      ? 'Yes / No'
      : block.kind === 'single_choice'
      ? 'Single choice'
      : block.kind === 'multi_choice'
      ? 'Multiple choice'
      : block.kind === 'free_text'
      ? 'Free text'
      : 'Rating'}
  </Text>
</BlockShell>


            <View style={surveyStyles.qToolsRow}>
              <TouchableOpacity
                onPress={() => toggleRequired(block.id)}
                activeOpacity={0.9}
                style={[
                  surveyStyles.qRequiredPill,
                  block.required ? surveyStyles.qRequiredPillOn : surveyStyles.qRequiredPillOff,
                ]}
              >
                <Text style={surveyStyles.qRequiredText}>
                  {block.required ? 'Required ✓' : 'Optional'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {isPreview ? (
          <Text style={surveyStyles.previewQuestion}>
            {block.label?.trim() ? block.label : 'Question'}
            {block.required ? <Text style={{ color: '#7B2EFF' }}> *</Text> : null}
          </Text>
        ) : (
          <TextInput
            placeholder={block.required ? 'Type your question... *' : 'Type your question...'}
            placeholderTextColor="#999"
            value={block.label}
            onChangeText={(t) =>
              setBlocks((prev) =>
                prev.map((b) =>
                  b.id === block.id && b.type === 'question' ? { ...b, label: t } : b
                )
              )
            }
            style={surveyStyles.qInput}
          />
        )}

        {block.kind === 'free_text' ? (
          <View style={surveyStyles.previewFreeTextBox}>
            <Text style={surveyStyles.previewFreeTextHint}>
              {isPreview ? 'User will type here…' : 'Free text answer'}
            </Text>
          </View>
        ) : (
          <View style={{ marginTop: 10, gap: 10 }}>
            {(block.options ?? []).map((opt, idx) => {
              const showRemove =
                !isPreview &&
                (block.kind === 'single_choice' || block.kind === 'multi_choice') &&
                (block.options?.length ?? 0) > 1;

              return (
                <View key={`${block.id}_${idx}`} style={surveyStyles.optionRow}>
                  {isPreview ? (
                    <Text style={surveyStyles.previewOptionText}>{opt}</Text>
                  ) : (
                    <TextInput
                      value={opt}
                      onChangeText={(t) => updateQuestionOption(block.id, idx, t)}
                      style={surveyStyles.optionInput}
                    />
                  )}

                  {showRemove && (
                    <TouchableOpacity
                      onPress={() => removeQuestionOption(block.id, idx)}
                      activeOpacity={0.85}
                      style={surveyStyles.optRemoveBtn}
                    >
                      <Text style={surveyStyles.optRemoveText}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}

            {!isPreview &&
              (block.kind === 'single_choice' || block.kind === 'multi_choice') && (
                <TouchableOpacity
                  onPress={() => addQuestionOption(block.id)}
                  style={surveyStyles.addOptionBtn}
                  activeOpacity={0.9}
                >
                  <Text style={surveyStyles.addOptionText}>+ Add option</Text>
                </TouchableOpacity>
              )}
          </View>
        )}
      </View>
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

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => addQuestionBlock('single_choice')}
            >
              <Text style={styles.modalItemText}>Question • Single choice</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => addQuestionBlock('multi_choice')}
            >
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



    const q = item as Extract<Block, { type: 'question' }>;
    return renderQuestionCard(q, isActive, dragFn);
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
      emptyText="Start building your page"
    />
  );
}

/* ===================== Survey styles (אותו עיצוב מהקובץ שלך) ===================== */

const surveyStyles = {
  titleInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 18,
    fontWeight: '800' as const,
    borderWidth: 1,
    borderColor: '#eee',
    marginBottom: 10,
  },
  previewTitle: {
    fontSize: 22,
    fontWeight: '900' as const,
    textAlign: 'center' as const,
    marginBottom: 6,
  },
  titleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#eee',
  },

  qCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#eee',
  },
  qHeaderRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginBottom: 10,
  },
  qKind: {
    fontWeight: '900' as const,
    color: '#333',
  },

  qToolsRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginBottom: 10,
  },
  qRequiredPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  qRequiredPillOn: {
    backgroundColor: '#F3ECFF',
    borderColor: '#7B2EFF',
  },
  qRequiredPillOff: {
    backgroundColor: '#F6F6F6',
    borderColor: '#ddd',
  },
  qRequiredText: {
    fontWeight: '800' as const,
    color: '#333',
    fontSize: 12,
  },

  previewQuestion: {
    fontSize: 16,
    fontWeight: '800' as const,
    color: '#222',
  },

  qInput: {
    backgroundColor: '#FAFAFA',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#eee',
    fontSize: 14,
    fontWeight: '700' as const,
  },

  optionRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 10,
  },
  optionInput: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#eee',
    fontSize: 14,
    fontWeight: '700' as const,
  },
  previewOptionText: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#FAFAFA',
    fontWeight: '700' as const,
    color: '#444',
  },

  optRemoveBtn: {
    width: 34,
    height: 34,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: 12,
    backgroundColor: '#FFF3F3',
    borderWidth: 1,
    borderColor: '#ffd6d6',
  },
  optRemoveText: { fontWeight: '900' as const, color: '#B00020' },

  addOptionBtn: {
    alignSelf: 'flex-start' as const,
    backgroundColor: '#F3ECFF',
    borderWidth: 1,
    borderColor: '#7B2EFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    marginTop: 2,
  },
  addOptionText: {
    color: '#7B2EFF',
    fontWeight: '900' as const,
  },

  previewFreeTextBox: {
    marginTop: 10,
    backgroundColor: '#FAFAFA',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#eee',
  },
  previewFreeTextHint: {
    color: '#666',
    fontWeight: '700' as const,
  },
};
