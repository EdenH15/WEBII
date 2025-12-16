import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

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
      <ScrollView
        style={styles.canvas}
        contentContainerStyle={styles.canvasContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {blocks.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Start building your page</Text>
          </View>
        ) : (
          blocks.map((block) => {
            // ===== TITLE =====
            if (block.type === 'title') {
              return isPreview ? (
                <Text key={block.id} style={styles.previewTitle}>
                  {block.text?.trim() ? block.text : 'Untitled'}
                </Text>
              ) : (
                <TextInput
                  key={block.id}
                  placeholder="Click to edit title"
                  placeholderTextColor="#999"
                  value={block.text}
                  onChangeText={(t) => updateTitle(block.id, t)}
                  style={styles.titleInput}
                />
              );
            }

            // ===== QUESTION =====
            if (block.type === 'question') {
              return (
                <View key={block.id} style={styles.qCard}>
                  {/* Edit tools: רק ב-Edit */}
                  {!isPreview && (
                    <>
                      <View style={styles.qHeaderRow}>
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
                          prev.map((b) => (b.id === block.id ? { ...b, label: t } : b))
                        )
                      }
                      style={styles.qInput}
                    />
                  )}

                  {/* OPTIONS */}
                  {isPreview ? (
                    // Preview: תצוגה בלבד
                    !!block.options?.length && (
                      <View style={{ marginTop: 10, gap: 6 }}>
                        {block.options.map((opt, idx) => (
                          <View key={`${block.id}-${idx}`} style={styles.previewOptionRow}>
                            <View style={styles.qDot} />
                            <Text style={styles.qOptionText}>{opt}</Text>
                          </View>
                        ))}
                      </View>
                    )
                  ) : (
                    // Edit: עריכה מלאה
                    <>
                      {block.kind === 'single_choice' || block.kind === 'multi_choice' ? (
                        <View style={{ marginTop: 10, gap: 10 }}>
                          {(block.options ?? []).map((opt, idx) => (
                            <View key={`${block.id}-${idx}`} style={styles.qOptionEditRow}>
                              <View style={styles.qDot} />

                              <TextInput
                                value={opt}
                                onChangeText={(t) => updateQuestionOption(block.id, idx, t)}
                                placeholder={`Option ${idx + 1}`}
                                placeholderTextColor="#999"
                                style={styles.qOptionInput}
                              />

                              <TouchableOpacity
                                onPress={() => removeQuestionOption(block.id, idx)}
                                activeOpacity={0.8}
                                style={styles.qOptionRemove}
                              >
                                <Text style={styles.qOptionRemoveText}>✕</Text>
                              </TouchableOpacity>
                            </View>
                          ))}

                          <TouchableOpacity
                            style={styles.qAddOptionBtn}
                            onPress={() => addQuestionOption(block.id)}
                            activeOpacity={0.9}
                          >
                            <Text style={styles.qAddOptionText}>+ Add option</Text>
                          </TouchableOpacity>
                        </View>
                      ) : (
                        // yes_no / rating נשארים read-only
                        !!block.options?.length && (
                          <View style={{ marginTop: 10, gap: 6 }}>
                            {block.options.map((opt, idx) => (
                              <View key={`${block.id}-${idx}`} style={styles.qOptionRow}>
                                <View style={styles.qDot} />
                                <Text style={styles.qOptionText}>{opt}</Text>
                              </View>
                            ))}
                          </View>
                        )
                      )}
                    </>
                  )}
                </View>
              );
            }

            return null;
          })
        )}
      </ScrollView>

      {/* PREVIEW FLOATING BUTTON (ימין למטה) */}
      <TouchableOpacity
        style={styles.previewButton}
        onPress={() => setIsPreview((prev) => !prev)}
        activeOpacity={0.9}
      >
        <Text style={styles.previewButtonText}>{isPreview ? 'Edit' : 'Preview'}</Text>
      </TouchableOpacity>

      {/* FINISH BUTTON */}
      <TouchableOpacity
        style={styles.finishButton}
        onPress={() => setShowFinishModal(true)}
        activeOpacity={0.9}
      >
        <Text style={styles.finishButtonText}>Finish</Text>
      </TouchableOpacity>

      {/* ADD BLOCK MODAL */}
      <Modal transparent animationType="fade" visible={showAddMenu}>
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setShowAddMenu(false)}
          activeOpacity={1}
        >
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add block</Text>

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
              <TouchableOpacity style={styles.modalItem} onPress={() => Alert.alert('Soon', 'Image block will be added next')}>
                <Text style={styles.modalItemText}>Image (soon)</Text>
              </TouchableOpacity>
            )}

            {allowedBlocks.includes('links') && (
              <TouchableOpacity style={styles.modalItem} onPress={() => Alert.alert('Soon', 'Links block will be added next')}>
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
    position: 'absolute',
    right: 16,
    top: 22,
    backgroundColor: 'rgba(123,46,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.25)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
  },

  addTopButtonText: {
    color: '#4B1DB3',
    fontWeight: '800',
    fontSize: 13,
  },

  canvas: {
    flex: 1,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 18,
    padding: 20,
    paddingBottom: 90,
    transform: [{ translateY: 16 }],
  },

  canvasContent: {
    paddingBottom: 120,
  },

  emptyState: { paddingVertical: 60, alignItems: 'center' },
  emptyText: { color: '#999', fontSize: 15 },

  titleInput: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111',
    marginBottom: 20,
  },

  previewTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#111',
    marginBottom: 18,
  },

  previewQuestion: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111',
    marginTop: 6,
    marginBottom: 8,
  },

  qCard: {
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.18)',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },

  qHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  qKind: {
    color: '#7B2EFF',
    fontWeight: '800',
    fontSize: 12,
    marginBottom: 8,
  },

  qDeleteBtn: {
    width: 26,
    height: 26,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
  },

  qDeleteText: {
    fontSize: 12,
  },

  qToolsRow: {
    marginTop: 10,
    marginBottom: 6,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },

  qRequiredPill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },

  qRequiredPillOn: {
    backgroundColor: 'rgba(123,46,255,0.16)',
    borderColor: 'rgba(123,46,255,0.28)',
  },

  qRequiredPillOff: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderColor: 'rgba(0,0,0,0.08)',
  },

  qRequiredText: {
    fontWeight: '800',
    fontSize: 12,
    color: '#333',
  },

  qInput: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },

  qOptionRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },

  previewOptionRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },

  qDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(123,46,255,0.45)',
  },

  qOptionText: { color: '#444', fontWeight: '700' },

  qOptionEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  qOptionInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontWeight: '700',
    color: '#222',
  },

  qOptionRemove: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
  },

  qOptionRemoveText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#444',
  },

  qAddOptionBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(123,46,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.18)',
  },

  qAddOptionText: {
    color: '#4B1DB3',
    fontWeight: '800',
  },

  // Buttons
  previewButton: {
    position: 'absolute',
    bottom: 24,
    right: 16,
    backgroundColor: '#7B2EFF',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },

  previewButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },

  finishButton: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    backgroundColor: '#111',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 22,
  },

  finishButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  modalBox: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
  },

  modalItem: {
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    marginBottom: 10,
    alignItems: 'center',
  },

  modalItemText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
