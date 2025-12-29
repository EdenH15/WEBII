import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DraggableFlatList, { RenderItemParams } from 'react-native-draggable-flatlist';
import { addPage } from '../(tabs)/data/pagesStore';
import PublishFlow from '../../components/PublishFlow';

import TitleBlock from './blocks/TitleBlock';
import type { BlockStyle } from './editorTypes';
import { defaultBlockStyle } from './editorTypes';

export type EditorFinishAction = 'draft' | 'publish';

export type BaseItem = { id: string; type: string };

/* ===================== SHARED HELPERS (NO DUPLICATION) ===================== */

export type TitleBlockItem = {
  id: string;
  type: 'title';
  text: string;
  style: BlockStyle;
};

export const makeTitleBlock = (): TitleBlockItem => ({
  id: Date.now().toString(),
  type: 'title',
  text: '',
  style: { ...defaultBlockStyle(), bold: true, fontSize: 24, align: 'center' },
});

export const appendBlock = <T extends { id: string }>(
  setBlocks: React.Dispatch<React.SetStateAction<T[]>>,
  block: T
) => setBlocks((prev) => [...prev, block]);

export const deleteById = <T extends { id: string }>(
  setBlocks: React.Dispatch<React.SetStateAction<T[]>>,
  id: string
) => setBlocks((prev) => prev.filter((b) => b.id !== id));

export const updateTitleText = <T extends { id: string; type: string }>(
  setBlocks: React.Dispatch<React.SetStateAction<T[]>>,
  id: string,
  text: string
) => {
  setBlocks((prev) => prev.map((b: any) => (b.id === id && b.type === 'title' ? { ...b, text } : b)));
};

export const patchTitleStyle = <T extends { id: string; type: string }>(
  setBlocks: React.Dispatch<React.SetStateAction<T[]>>,
  id: string,
  patch: Partial<BlockStyle>
) => {
  setBlocks((prev) =>
    prev.map((b: any) => (b.id === id && b.type === 'title' ? { ...b, style: { ...b.style, ...patch } } : b))
  );
};

export const renderTitleBlock = <T extends BaseItem>({
  item,
  setBlocks,
  isPreview,
  isActive,
  drag,
  onDelete,
}: {
  item: TitleBlockItem;
  setBlocks: React.Dispatch<React.SetStateAction<T[]>>;
  isPreview: boolean;
  isActive: boolean;
  drag: () => void;
  onDelete: () => void;
}) => {
  const dragFn = !isPreview ? drag : undefined;

  return (
    <BlockCard isActive={isActive}>
      <BlockShell isPreview={isPreview} isActive={isActive} dragFn={dragFn} onDelete={onDelete} confirmTitle="Delete title?">
        <TitleBlock
          isPreview={isPreview}
          title={item.text}
          style={item.style}
          onChangeTitle={(t) => updateTitleText(setBlocks, item.id, t)}
          onChangeStyle={(patch) => patchTitleStyle(setBlocks, item.id, patch)}
        />
      </BlockShell>
    </BlockCard>
  );
};

/* ===================== BASE EDITOR ===================== */

type Props<TItem extends BaseItem> = {
  blocks: TItem[];
  setBlocks: React.Dispatch<React.SetStateAction<TItem[]>>;

  isPreview: boolean;
  setIsPreview: React.Dispatch<React.SetStateAction<boolean>>;

  showAddMenu: boolean;
  setShowAddMenu: React.Dispatch<React.SetStateAction<boolean>>;

  showFinishModal: boolean;
  setShowFinishModal: React.Dispatch<React.SetStateAction<boolean>>;

  renderItem: (args: { item: TItem; drag: () => void; isActive: boolean; isPreview: boolean }) => React.ReactElement;
  renderAddMenu: (close: () => void) => React.ReactElement;

  emptyText?: string;

  pageType: 'survey' | 'landing';
  pageTitle?: string;
  publishedUrl?: string;

  onFinish?: (action: EditorFinishAction) => void;
};

export default function BaseEditor<TItem extends BaseItem>({
  blocks,
  setBlocks,
  isPreview,
  setIsPreview,
  showAddMenu,
  setShowAddMenu,
  showFinishModal,
  setShowFinishModal,
  renderItem,
  renderAddMenu,
  emptyText = 'Start building your page',
  pageType,
  pageTitle,
  publishedUrl,
  onFinish,
}: Props<TItem>) {
  const router = useRouter();
  const [publishOpen, setPublishOpen] = React.useState(false);
  const [shareOpen, setShareOpen] = React.useState(false);
  const [shareValue, setShareValue] = React.useState<string | null>(null);

  const keyboardOffset = Platform.select({ ios: 90, android: 0, default: 0 });

  const reorderBlocks = (newBlocks: TItem[]) => setBlocks(newBlocks);

  const publishViaLink = () => {
    const link = 'https://webii.app/demo/' + Date.now();
    setPublishOpen(false);
    setShareValue(link);
    setShareOpen(true);
  };

  const publishViaQR = () => {
    const qr = 'WEBII-QR-DEMO:' + Date.now();
    setPublishOpen(false);
    setShareValue(qr);
    setShareOpen(true);
  };

  const confirmPublish = () => {
    addPage({
      title: pageTitle?.trim() || 'Untitled Page',
      type: pageType,
      status: 'published',
      url: shareValue ?? undefined,
    });

    setShareOpen(false);
    setShareValue(null);
    router.replace('/dashboard');
  };

  const onCopy = async () => {
    if (!shareValue) return;
    await Clipboard.setStringAsync(shareValue);
    Alert.alert('Copied', 'Copied to clipboard');
  };

  const closeShare = () => {
    setShareOpen(false);
    setShareValue(null);
  };

  const handleFinish = (action: EditorFinishAction) => {
    setShowFinishModal(false);

    if (onFinish) {
      onFinish(action);
      return;
    }

    addPage({
      title: pageTitle?.trim() || 'Untitled Page',
      type: pageType,
      status: action === 'draft' ? 'draft' : 'published',
      url: action === 'publish' ? publishedUrl ?? 'https://example.com/webii/' + Date.now() : undefined,
    });

    router.replace(action === 'draft' ? '/drafts' : '/published');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={keyboardOffset}
    >
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.logoText}>
            <Text style={styles.web}>WEB</Text>
            <Text style={styles.ii}>II</Text>
          </Text>

          {!isPreview && (
            <TouchableOpacity style={styles.addTopButton} onPress={() => setShowAddMenu(true)} activeOpacity={0.9}>
              <Text style={styles.addTopButtonText}>+ Add block</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* CANVAS */}
        {blocks.length === 0 ? (
          <View style={[styles.canvas, styles.canvasContent]}>
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>{emptyText}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.canvas}>
            <View style={styles.board}>
              <DraggableFlatList<TItem>
                data={blocks}
                keyExtractor={(item) => item.id}
                onDragEnd={({ data }) => reorderBlocks(data)}
                activationDistance={8}
                scrollEnabled={true}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.canvasContent}
                renderItem={({ item, drag, isActive }: RenderItemParams<TItem>) => renderItem({ item, drag, isActive, isPreview })}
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

          <TouchableOpacity style={styles.primaryBtn} onPress={() => setShowFinishModal(true)} activeOpacity={0.9}>
            <Text style={styles.primaryBtnText}>Finish</Text>
          </TouchableOpacity>
        </View>

        {/* ADD BLOCK MODAL */}
        <Modal transparent animationType="fade" visible={showAddMenu}>
          <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowAddMenu(false)} activeOpacity={1}>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              keyboardVerticalOffset={keyboardOffset}
              style={{ width: '100%' }}
            >
              <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
                <View style={styles.modalBox}>
                  <Text style={styles.modalTitle}>Add a block</Text>
                  {renderAddMenu(() => setShowAddMenu(false))}
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </TouchableOpacity>
        </Modal>

        {/* FINISH MODAL */}
        <Modal transparent animationType="fade" visible={showFinishModal}>
          <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowFinishModal(false)} activeOpacity={1}>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              keyboardVerticalOffset={keyboardOffset}
              style={{ width: '100%' }}
            >
              <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
                <View style={styles.modalBox}>
                  <Text style={styles.modalTitle}>What would you like to do?</Text>

                  <TouchableOpacity style={styles.modalItem} onPress={() => handleFinish('draft')}>
                    <Text style={styles.modalItemText}>Save as Draft</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.modalItem}
                    onPress={() => {
                      setShowFinishModal(false);
                      setPublishOpen(true);
                    }}
                  >
                    <Text style={styles.modalItemText}>Publish</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </TouchableOpacity>
        </Modal>

        <PublishFlow
          publishVisible={publishOpen}
          shareVisible={shareOpen}
          shareValue={shareValue}
          onClosePublish={() => setPublishOpen(false)}
          onPublishViaLink={publishViaLink}
          onPublishViaQR={publishViaQR}
          onCopy={onCopy}
          onShare={() => shareValue && Share.share({ message: shareValue })}
          onConfirm={confirmPublish}
          onCloseShare={closeShare}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

/* ===================== Shared UI: BlockCard & BlockShell ===================== */

export function BlockCard({ isActive, children }: { isActive: boolean; children: React.ReactNode }) {
  return <View style={[styles.blockCard, isActive ? { opacity: 0.85 } : null]}>{children}</View>;
}

export function BlockShell({
  isPreview,
  isActive,
  dragFn,
  onDelete,
  confirmDelete = true,
  confirmTitle = 'Delete block?',
  confirmMessage = 'This cannot be undone.',
  children,
}: {
  isPreview: boolean;
  isActive: boolean;
  dragFn?: (() => void) | undefined;
  onDelete: () => void;
  confirmDelete?: boolean;
  confirmTitle?: string;
  confirmMessage?: string;
  children: React.ReactNode;
}) {
  const handleDelete = () => {
    if (!confirmDelete) {
      onDelete();
      return;
    }

    Alert.alert(confirmTitle, confirmMessage, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);
  };

  return (
    <View style={isActive ? { opacity: 0.85 } : null}>
      {!isPreview && (
        <View style={styles.rowBetween}>
          <TouchableOpacity onLongPress={dragFn} delayLongPress={120} style={styles.dragHandle} activeOpacity={0.9}>
            <Text style={styles.dragHandleText}>≡</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleDelete} activeOpacity={0.85} style={styles.qDeleteBtn}>
            <Text style={styles.qDeleteText}>🗑️</Text>
          </TouchableOpacity>
        </View>
      )}

      {children}
    </View>
  );
}

/* ===================== STYLES ===================== */

export const styles = StyleSheet.create({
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
    paddingBottom: 140,
  },
  canvasContent: {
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
  blockCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#eee',
  },
  blockCardBorderless: {
    borderWidth: 0,
  },
});
