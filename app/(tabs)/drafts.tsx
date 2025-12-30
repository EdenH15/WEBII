import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import PublishFlow from '../../components/PublishFlow';
import { auth } from '../../services/firebase';
import { deletePage, duplicatePage, loadPagesForUser, publishPage, renamePage } from '../../services/pagesService';

export default function DraftsScreen() {
  const router = useRouter();

  // All pages (drafts + published) loaded from Firebase for the current user
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Controls the kebab (⋯) menu for a selected draft
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Controls the publish flow modal (link / QR publishing)
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishId, setPublishId] = useState<string | null>(null);

  // Share modal state (used for copying / sharing publish links)
  const [shareOpen, setShareOpen] = useState(false);
  const [shareValue, setShareValue] = useState<string | null>(null);

  // Opens the actions menu (three dots) for a specific draft
  const openMenu = (id: string) => {
    setSelectedId(id);
    setMenuOpen(true);
  };

  // Closes the draft actions menu and clears the selected draft
  const closeMenu = () => {
    setMenuOpen(false);
    setSelectedId(null);
  };

  // Opens the publish options modal for the selected draft
  const openPublishChoice = (id: string) => {
    setPublishId(id);
    setPublishOpen(true);
  };

  // Closes the publish options modal
  const closePublishChoice = () => {
    setPublishOpen(false);
  };

  // Navigates to the editor screen to continue editing the selected draft
  const onContinueEditing = () => {
    if (!selectedId) return;
    closeMenu();
    router.push({
      pathname: '/create-page/editor',
      params: { pageId: selectedId },
    });
  };

  // Deletes the selected draft from Firebase after user confirmation
  const onDelete = () => {
    if (!selectedId) return;
    const id = selectedId;
    closeMenu();

    Alert.alert('Delete draft?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deletePage(id);
          setPages((prev) => prev.filter((p) => p.id !== id));
          router.replace('/dashboard');
        },
      },
    ]);
  };

  // Renames the selected draft both in Firebase and locally in state
  const onRename = () => {
  if (!selectedId) return;

  Alert.prompt(
    'Rename draft',
    'Enter a new name',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Save',
        onPress: async (text?: string) => {
          if (!text) return;

          await renamePage(selectedId, text);

          // Update local state immediately so the UI reflects the change without reloading
          setPages((prev) =>
            prev.map((p) =>
              p.id === selectedId ? { ...p, title: text } : p
            )
          );

          closeMenu();
        },
      },
    ],
    'plain-text'
  );
};

// Creates a copy of the selected draft with a new ID and "(copy)" suffix
const onDuplicate = async () => {
  if (!selectedId) return;

  const original = pages.find((p) => p.id === selectedId);
  if (!original) return;

  closeMenu();
  
  const newPage = await duplicatePage(original);
  setPages((prev) => [newPage, ...prev]);
};

  // Opens the publish options menu for the selected draft
  const onPublish = () => {
    if (!selectedId) return;
    closeMenu();
    openPublishChoice(selectedId);
  };

  const onConfirmPublish = async () => {
    if (!publishId || !shareValue) return;
  
    try {
      await publishPage(publishId, shareValue);
  
      // update local UI immediately
      setPages((prev) =>
        prev.map((p) =>
          p.id === publishId ? { ...p, status: 'published', url: shareValue } : p
        )
      );
  
      closeShare();               // closes modal + clears ids
      router.replace('/published'); // go see it
    } catch (e) {
      Alert.alert('Publish failed', String(e));
    }
  };

  // Generates a public demo link for the draft and opens the share modal
  const publishViaLink = () => {
    if (!publishId) return;
    const link = `https://webii.app/demo/${publishId}`;
    closePublishChoice();
    setShareValue(link);
    setShareOpen(true);
  };

  // Generates a QR-based demo value for the draft and opens the share modal
 const publishViaQR = () => {
    if (!publishId) return;
    const link = `https://webii.app/demo/${publishId}`;
    closePublishChoice();
    setShareValue(link);    
    setShareOpen(true);
  };

  // Copies the generated publish link or QR value to the clipboard
  const onCopy = async () => {
    if (!shareValue) return;
    await Clipboard.setStringAsync(shareValue);
    Alert.alert('Copied', 'Copied to clipboard');
  };

  // Shares the publish link or QR value using the device's native share dialog
  const onShare = async () => {
    if (!shareValue) return;
    try {
      await Share.share({ message: shareValue });
    } catch (e) {
      Alert.alert('Share failed', String(e));
    }
  };

  const closeShare = () => {
    setShareOpen(false);
    setShareValue(null);
    setPublishId(null);
  };

  // Filter only draft pages to be displayed on this screen
  const drafts = useMemo(
    () => pages.filter((p) => p.status === 'draft'),
    [pages]
  );

  // Listen to authentication changes and load all pages for the logged-in user
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      if (!user) {
        setPages([]);
        setLoading(false);
        return;
      }
      try {
        // Fetch all pages (drafts & published) that belong to the current user
        const userPages = await loadPagesForUser(user.uid);
        setPages(userPages);
      } finally {
        setLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  // Renders a single draft card with title, last edited time, type, and actions menu
  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity activeOpacity={0.9} style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.title}
        </Text>

        <TouchableOpacity
          onPress={() => openMenu(item.id)}
          activeOpacity={0.8}
          style={styles.kebabBtn}
        >
          <Text style={styles.kebabText}>⋯</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.cardSub}>
        Last edited:{' '}
        {item.updatedAt?.seconds
          ? new Date(item.updatedAt.seconds * 1000).toLocaleString()
          : '—'}
      </Text>

      <View style={styles.cardFooter}>
        <Text style={styles.statusPill}>DRAFT</Text>
        <Text style={styles.actionHint}>
          {item.type === 'survey' ? 'Survey' : 'Landing page'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.replace('/dashboard')}
        activeOpacity={0.85}
      >
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      <View style={styles.titleBar}>
        <Text style={styles.titleBarText}>Drafts</Text>
      </View>

      {drafts.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>No drafts yet</Text>
          <Text style={styles.emptyText}>
            Start by creating your first landing page or survey.
          </Text>
        </View>
      ) : (
        <FlatList
          data={drafts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal transparent animationType="fade" visible={menuOpen}>
        <View style={styles.menuOverlay}>
          {/* tap outside closes */}
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={closeMenu}
          />

          <View style={styles.menuBox}>
            <TouchableOpacity style={styles.menuItem} onPress={onContinueEditing}>
              <Text style={styles.menuItemText}>Continue Editing</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={onRename}>
              <Text style={styles.menuItemText}>Rename</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={onDuplicate}>
              <Text style={styles.menuItemText}>Duplicate</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={onPublish}>
              <Text style={styles.menuItemText}>Publish</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.menuItem, { borderBottomWidth: 0 }]}
              onPress={onDelete}
            >
              <Text style={[styles.menuItemText, { color: '#B00020' }]}>
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Publish flow modal: allows publishing via link or QR (backend pending) */}
      <PublishFlow
        publishVisible={publishOpen}
        shareVisible={shareOpen}
        shareValue={shareValue}
        onClosePublish={closePublishChoice}
        onPublishViaLink={publishViaLink}
        onPublishViaQR={publishViaQR}
        onCopy={onCopy}
        onShare={onShare}
        onConfirm={onConfirmPublish}
        onCloseShare={closeShare}
      />
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFEFFF',
    paddingTop: 52,
  },

  backButton: {
    position: 'absolute',
    top: 52,
    left: 18,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.25)',
    zIndex: 10,
  },
  backText: {
    color: '#4B1DB3',
    fontWeight: '800',
    fontSize: 14,
  },

  logoText: {
    fontSize: 34,
    fontWeight: '800',
    marginBottom: 14,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
    marginTop: 8,
  },
  web: { color: '#FFD84D' },
  ii: { color: '#7B2EFF' },

  titleBar: {
    width: '100%',
    backgroundColor: '#7B2EFF',
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  titleBarText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  emptyWrap: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    color: '#444',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
    marginBottom: 14,
  },

  primaryButton: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#9B6BFF',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#fff', fontSize: 15, fontWeight: '900' },

  card: {
    marginHorizontal: 24,
    padding: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.18)',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', flex: 1 },
  cardSub: { marginTop: 8, color: '#555' },

  badge: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(123,46,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.18)',
  },
  badgeText: { color: '#4B1DB3', fontWeight: '900', fontSize: 12 },

  cardFooter: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  statusPill: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,216,77,0.35)',
    color: '#6A4E00',
    fontWeight: '900',
    fontSize: 12,
  },
  actionHint: { color: '#666', fontWeight: '700' },

  kebabBtn: {
    width: 34,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.20)',
  },
  kebabText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#4B1DB3',
    marginTop: -6,
  },

  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  menuBox: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.22)',
    overflow: 'hidden',
  },
  menuItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2D1B69',
  },

});