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
import { getSessionForUser } from '../../services/authService';
import { auth } from '../../services/firebase';
import { deletePage, loadPagesForUser } from '../../services/pagesService';

/**
 * PublishedScreen
 * Displays all published pages for the current creator or worker.
 * Workers cannot delete pages and only see the owner's pages.
 */
export default function PublishedScreen() {
  const router = useRouter();

  /* UI state */
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareValue, setShareValue] = useState<string | null>(null);

  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isWorker, setIsWorker] = useState(false);

  /**
   * Returns only pages with status = published.
   */
  const published = useMemo(
    () => pages.filter((p) => p.status === 'published'),
    [pages]
  );

  /**
   * Loads pages depending on whether the logged-in user
   * is a creator or a worker.
   */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setLoading(true);

      if (!user) {
        setPages([]);
        setLoading(false);
        return;
      }

      try {
        const session = await getSessionForUser(user.uid);
        const ownerId = session ? session.ownerId : user.uid;

        setIsWorker(!!session);

        const userPages = await loadPagesForUser(ownerId);
        setPages(userPages);
      } finally {
        setLoading(false);
      }
    });

    return unsub;
  }, []);

  /**
   * Opens the context menu for a specific page.
   */
  const openMenu = (id: string) => {
    setSelectedId(id);
    setMenuOpen(true);
  };

  /**
   * Closes the context menu.
   */
  const closeMenu = () => {
    setMenuOpen(false);
  };

  /**
   * Opens the share method selector.
   */
  const onSharePress = () => {
    if (!selectedId) return;
    closeMenu();
    setPublishOpen(true);
  };

  /** Closes publish method modal. */
  const closePublishChoice = () => setPublishOpen(false);

  /**
   * Closes the share dialog and resets share state.
   */
  const closeShare = () => {
    setShareOpen(false);
    setShareValue(null);
    setSelectedId(null);
  };

  /**
   * Share via direct link.
   */
  const publishViaLink = () => {
    if (!selectedId) return;
    const link = `https://webii.app/demo/${selectedId}`;
    closePublishChoice();
    setShareValue(link);
    setShareOpen(true);
  };

  /**
   * Share via QR (same link).
   */
  const publishViaQR = () => {
    if (!selectedId) return;
    const link = `https://webii.app/demo/${selectedId}`;
    closePublishChoice();
    setShareValue(link);
    setShareOpen(true);
  };

  /**
   * Copies the share value to the clipboard.
   */
  const onCopy = async () => {
    if (!shareValue) return;
    await Clipboard.setStringAsync(shareValue);
    Alert.alert('Copied', 'Copied to clipboard');
  };

  /**
   * Opens native OS share dialog.
   */
  const onShare = async () => {
    if (!shareValue) return;
    try {
      await Share.share({ message: shareValue });
    } catch (e) {
      Alert.alert('Share failed', String(e));
    }
  };

  /** Confirms share and closes the dialog. */
  const onConfirmShare = () => {
    closeShare();
  };

  /**
   * Deletes a published page (creator only).
   */
  const onDelete = () => {
    if (!selectedId) return;
    const id = selectedId;

    closeMenu();

    Alert.alert('Delete published page?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deletePage(id);
          setPages((prev) => prev.filter((p) => p.id !== id));
        },
      },
    ]);
  };

  /**
   * Opens preview from the menu.
   */
  const onPreview = () => {
    if (!selectedId) return;
    closeMenu();

    router.push({
      pathname: '/create-page/editor',
      params: { pageId: selectedId, preview: '1', from: 'published' },
    });
  };

  /**
   * Opens preview from tapping a card.
   */
  const openPreviewById = (id: string) => {
    router.push({
      pathname: '/create-page/editor',
      params: { pageId: id, preview: '1' },
    });
  };

  /**
   * Opens analytics (placeholder).
   */
  const onAnalytics = () => {
    if (!selectedId) return;
    closeMenu();
    Alert.alert('Analytics', 'Analytics screen will be added soon.');
  };

  /** Navigates back to dashboard. */
  const goBackToDashboard = () => router.push('/dashboard');

  /**
   * Renders a single published page card.
   */
  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.title}
        </Text>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{String(item.type).toUpperCase()}</Text>
          </View>

          <TouchableOpacity
            onPress={() => openMenu(item.id)}
            activeOpacity={0.8}
            style={styles.kebabBtn}
          >
            <Text style={styles.kebabText}>⋯</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.cardSub}>
        Last updated:{' '}
        {item.updatedAt?.seconds
          ? new Date(item.updatedAt.seconds * 1000).toLocaleString()
          : '—'}
      </Text>

      <View style={styles.cardFooter}>
        <Text style={styles.statusPill}>LIVE</Text>
      </View>
    </View>
  );

  /* ---------- UI ---------- */
  return (
    <View style={styles.container}>
      {/* Back */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={goBackToDashboard}
        activeOpacity={0.85}
      >
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      {/* Logo */}
      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      {/* Header */}
      <View style={styles.titleBar}>
        <Text style={styles.titleBarText}>Published</Text>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>Loading…</Text>
          <Text style={styles.emptyText}>Fetching your published pages</Text>
        </View>
      ) : published.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>No published pages yet</Text>
          <Text style={styles.emptyText}>
            When you publish a page, it will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={published}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Context menu */}
      <Modal transparent animationType="fade" visible={menuOpen}>
        <View style={styles.menuOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={closeMenu}
          />

          <View style={styles.menuBox}>
            <TouchableOpacity style={styles.menuItem} onPress={onSharePress}>
              <Text style={styles.menuItemText}>Share</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={onPreview}>
              <Text style={styles.menuItemText}>Preview</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={onAnalytics}>
              <Text style={styles.menuItemText}>View analytics</Text>
            </TouchableOpacity>

            {!isWorker && (
              <TouchableOpacity
                style={[styles.menuItem, { borderBottomWidth: 0 }]}
                onPress={onDelete}
              >
                <Text style={[styles.menuItemText, { color: '#B00020' }]}>
                  Delete
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {/* Publish / Share flow */}
      <PublishFlow
        publishVisible={publishOpen}
        shareVisible={shareOpen}
        shareValue={shareValue}
        onClosePublish={closePublishChoice}
        onPublishViaLink={publishViaLink}
        onPublishViaQR={publishViaQR}
        onCopy={onCopy}
        onShare={onShare}
        onConfirm={onConfirmShare}
        onCloseShare={closeShare}
      />
    </View>
  );
}

/* ----------------------------- Styles ----------------------------- */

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
  },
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
  badgeText: {
    color: '#4B1DB3',
    fontWeight: '900',
    fontSize: 12,
  },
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
    backgroundColor: 'rgba(123,46,255,0.15)',
    color: '#4B1DB3',
    fontWeight: '900',
    fontSize: 12,
  },
  actionHint: { color: '#666', fontWeight: '700' },
  urlText: {
    marginTop: 6,
    color: '#4B1DB3',
    fontWeight: '700',
  },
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
