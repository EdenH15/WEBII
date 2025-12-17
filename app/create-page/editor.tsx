import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import DraggableFlatList, { RenderItemParams } from 'react-native-draggable-flatlist';

type QuestionKind = 'yes_no' | 'single_choice' | 'multi_choice' | 'free_text' | 'rating';

type Block =
  | { id: string; type: 'title'; text: string }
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

  // Landings (נפתח בהמשך)
  l_classic: ['title', 'image', 'links'],
  l_gallery: ['title', 'image', 'links'],
};

export default function PageEditorScreen() {
  const router = useRouter();
  const { templateId } = useLocalSearchParams();

  const allowedBlocks = TEMPLATE_ALLOWED[String(templateId ?? '')] ?? ['title'];

  const [blocks, setBlocks] = useState<Block[]>([]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);

  // ✅ Preview state
  const [isPreview, setIsPreview] = useState(false);

  /** הוספת Title */
  const addTitleBlock = () => {
    setBlocks((prev) => [...prev, { id: Date.now().toString(), type: 'title', text: '' }]);
    setShowAddMenu(false);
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

  /** Finish */
  const handleFinish = (action: 'draft' | 'publish') => {
    setShowFinishModal(false);

    Alert.alert(
      action === 'draft' ? 'Saved as draft' : 'Published',
      'This is a demo – no backend yet.',
      [
        {
          text: 'OK',
          onPress: () => router.replace('/dashboard'),
        },
      ]
    );
  };

  const reorderBlocks = (newBlocks: Block[]) => {
    setBlocks(newBlocks);
  };

  // ✅ שינינו רק פה: הוספנו dragFn כדי לשים את האייקון בתוך בלוק השאלה
  const renderQuestionCard = (
    block: Extract<Block, { type: 'question' }>,
    isActive?: boolean,
    dragFn?: (() => void) | undefined
  ) => {
    return (
      <View style={[styles.qCard, isActive ? { opacity: 0.85 } : null]}>
        {/* Edit tools: רק ב-Edit */}
        {!isPreview && (
          <>
            <View style={styles.qHeaderRow}>
              {/* ✅ drag handle נכנס פנימה לתוך הבלוק של השאלה */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <TouchableOpacity
                  onLongPress={dragFn}
                  delayLongPress={120}
                  style={styles.dragHandle}
                  activeOpacity={0.9}
                >
                  <Text style={styles.dragHandleText}>≡</Text>
                </TouchableOpacity>

                <Text style={styles.qKind}>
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
              </View>

              {/* ✅ נשאר רק הפח הזה (אין יותר פח חיצוני) */}
              <TouchableOpacity
                onPress={() =>
                  Alert.alert('Delete question?', 'This cannot be undone.', [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Delete',
                      style: 'destructive',
                      onPress: () => deleteBlock(block.id),
                    },
                  ])
                }
                activeOpacity={0.85}
                style={styles.qDeleteBtn}
              >
                <Text style={styles.qDeleteText}>🗑️</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.qToolsRow}>
              <TouchableOpacity
                onPress={() => toggleRequired(block.id)}
                activeOpacity={0.9}
                style={[
                  styles.qRequiredPill,
                  block.required ? styles.qRequiredPillOn : styles.qRequiredPillOff,
                ]}
              >
                <Text style={styles.qRequiredText}>
                  {block.required ? 'Required ✓' : 'Optional'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Question label */}
        {isPreview ? (
          <Text style={styles.previewQuestion}>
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
            style={styles.qInput}
          />
        )}

        {/* Options / preview answers */}
        {block.kind === 'free_text' ? (
          <View style={styles.previewFreeTextBox}>
            <Text style={styles.previewFreeTextHint}>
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
                <View key={`${block.id}_${idx}`} style={styles.optionRow}>
                  {isPreview ? (
                    <Text style={styles.previewOptionText}>{opt}</Text>
                  ) : (
                    <TextInput
                      value={opt}
                      onChangeText={(t) => updateQuestionOption(block.id, idx, t)}
                      style={styles.optionInput}
                    />
                  )}

                  {showRemove && (
                    <TouchableOpacity
                      onPress={() => removeQuestionOption(block.id, idx)}
                      activeOpacity={0.85}
                      style={styles.optRemoveBtn}
                    >
                      <Text style={styles.optRemoveText}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}

            {!isPreview &&
              (block.kind === 'single_choice' || block.kind === 'multi_choice') && (
                <TouchableOpacity
                  onPress={() => addQuestionOption(block.id)}
                  style={styles.addOptionBtn}
                  activeOpacity={0.9}
                >
                  <Text style={styles.addOptionText}>+ Add option</Text>
                </TouchableOpacity>
              )}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.logoText}>
          <Text style={styles.web}>WEB</Text>
          <Text style={styles.ii}>II</Text>
        </Text>

        {/* Add block רק ב-Edit */}
        {!isPreview && (
          <TouchableOpacity
            style={styles.addTopButton}
            onPress={() => setShowAddMenu(true)}
            activeOpacity={0.9}
          >
            <Text style={styles.addTopButtonText}>+ Add block</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* CANVAS */}
      {blocks.length === 0 ? (
        <View style={[styles.canvas, styles.canvasContent]}>
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Start building your page</Text>
          </View>
        </View>
      ) : (
        <View style={styles.canvas}>
          <View style={styles.board}>
            <DraggableFlatList<Block>
              data={blocks}
              keyExtractor={(item) => item.id}
              onDragEnd={({ data }) => reorderBlocks(data)}
              activationDistance={8}
              scrollEnabled={true}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.canvasContent}
              renderItem={({ item, drag, isActive }: RenderItemParams<Block>) => {
                const dragFn = !isPreview ? drag : undefined;

                // TITLE (נשאר כמו שהיה אצלך)
                if (item.type === 'title') {
                  return (
                    <View style={[styles.titleCard, isActive && { opacity: 0.85 }]}>
                      {!isPreview && (
                        <View style={styles.rowBetween}>
                          <TouchableOpacity
                            onLongPress={dragFn}
                            delayLongPress={120}
                            style={styles.dragHandle}
                            activeOpacity={0.9}
                          >
                            <Text style={styles.dragHandleText}>≡</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            onPress={() => deleteBlock(item.id)}
                            activeOpacity={0.85}
                            style={styles.qDeleteBtn}
                          >
                            <Text style={styles.qDeleteText}>🗑️</Text>
                          </TouchableOpacity>
                        </View>
                      )}

                      {isPreview ? (
                        <Text style={styles.previewTitle}>
                          {item.text?.trim() ? item.text : 'Untitled'}
                        </Text>
                      ) : (
                        <TextInput
                          placeholder="Click to edit title"
                          placeholderTextColor="#999"
                          value={item.text}
                          onChangeText={(t) => updateTitle(item.id, t)}
                          style={styles.titleInput}
                        />
                      )}
                    </View>
                  );
                }

                // QUESTION ✅ אין שורת כלים חיצונית יותר -> אין פח כפול
                const q = item as Extract<Block, { type: 'question' }>;
                return renderQuestionCard(q, isActive, dragFn);
              }}
            />
          </View>
        </View>
      )}

      {/* BOTTOM BAR */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.secondaryBtn, isPreview && styles.secondaryBtnActive]}
          onPress={() => setIsPreview((p) => !p)}
          activeOpacity={0.9}
        >
          <Text style={styles.secondaryBtnText}>{isPreview ? 'Back to Edit' : 'Preview'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => setShowFinishModal(true)}
          activeOpacity={0.9}
        >
          <Text style={styles.primaryBtnText}>Finish</Text>
        </TouchableOpacity>
      </View>

      {/* ADD BLOCK MODAL */}
      <Modal transparent animationType="fade" visible={showAddMenu}>
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setShowAddMenu(false)}
          activeOpacity={1}
        >
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add a block</Text>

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

                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => addQuestionBlock('free_text')}
                >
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
                onPress={() => Alert.alert('Soon', 'Image block will be added next')}
              >
                <Text style={styles.modalItemText}>Image (soon)</Text>
              </TouchableOpacity>
            )}

            {allowedBlocks.includes('links') && (
              <TouchableOpacity
                style={styles.modalItem}
                onPress={() => Alert.alert('Soon', 'Links block will be added next')}
              >
                <Text style={styles.modalItemText}>Links (soon)</Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* FINISH MODAL */}
      <Modal transparent animationType="fade" visible={showFinishModal}>
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setShowFinishModal(false)}
          activeOpacity={1}
        >
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>What would you like to do?</Text>

            <TouchableOpacity style={styles.modalItem} onPress={() => handleFinish('draft')}>
              <Text style={styles.modalItemText}>Save as Draft</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.modalItem} onPress={() => handleFinish('publish')}>
              <Text style={styles.modalItemText}>Publish</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

/* ===================== STYLES ===================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFEFFF',
    paddingTop: 28,
  },

  header: {
    marginTop: 6,
    marginBottom: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoText: {
    fontSize: 35,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
    transform: [{ translateY: -20 }],
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 3,
  },

  web: { color: '#FFD84D' },
  ii: { color: '#7B2EFF' },

  addTopButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#7B2EFF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 18,
    marginTop: -10,
  },
  addTopButtonText: {
    color: '#7B2EFF',
    fontWeight: '800',
  },

  canvas: {
    flex: 1,
    paddingHorizontal: 16,
  },
  canvasContent: {
    paddingBottom: 120,
    gap: 12,
  },

  emptyState: {
    marginTop: 80,
    alignItems: 'center',
  },
  emptyText: {
    color: '#777',
    fontSize: 16,
    fontWeight: '600',
  },

  titleInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 18,
    fontWeight: '800',
    borderWidth: 1,
    borderColor: '#eee',
    marginBottom: 10,
  },
  previewTitle: {
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 6,
  },

  qCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#eee',
  },
  qHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  qKind: {
    fontWeight: '900',
    color: '#333',
  },
  qDeleteBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#FFF3F3',
    borderWidth: 1,
    borderColor: '#ffd6d6',
  },
  qDeleteText: {
    fontSize: 14,
  },

  qToolsRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontWeight: '800',
    color: '#333',
    fontSize: 12,
  },

  previewQuestion: {
    fontSize: 16,
    fontWeight: '800',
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
    fontWeight: '700',
  },

  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontWeight: '700',
  },
  previewOptionText: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#FAFAFA',
    fontWeight: '700',
    color: '#444',
  },

  optRemoveBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#FFF3F3',
    borderWidth: 1,
    borderColor: '#ffd6d6',
  },
  optRemoveText: { fontWeight: '900', color: '#B00020' },

  addOptionBtn: {
    alignSelf: 'flex-start',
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
    fontWeight: '900',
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
    fontWeight: '700',
  },

  dragHint: {
    marginTop: 12,
    textAlign: 'center',
    color: '#888',
    fontSize: 12,
    fontWeight: '700',
  },

  bottomBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 18,
    flexDirection: 'row',
    gap: 12,
  },

  secondaryBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#7B2EFF',
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryBtnActive: {
    backgroundColor: '#F3ECFF',
  },
  secondaryBtnText: {
    color: '#7B2EFF',
    fontWeight: '900',
  },

  primaryBtn: {
    flex: 1,
    backgroundColor: '#7B2EFF',
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '900',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    padding: 20,
  },
  modalBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#eee',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#eee',
    marginTop: 10,
  },
  modalItemText: {
    fontWeight: '800',
    color: '#333',
    textAlign: 'center',
  },
  board: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: '#eee',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  dragHandle: {
    width: 38,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#F6F6F6',
    borderWidth: 1,
    borderColor: '#E6E6E6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  dragHandleText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#777',
  },

  titleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#eee',
  },
});
