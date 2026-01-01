import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Modal, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import PublishFlow from '../../components/PublishFlow';
import { auth } from '../../services/firebase';
import { deletePage, loadPagesForUser } from '../../services/pagesService';

/**
 * PublishedScreen
 * Displays all published pages of the current user
 * and allows sharing, previewing and deleting them.
 */
export default function PublishedScreen() {
  const router = useRouter();

  /*UI state*/
  const [menuOpen, setMenuOpen] = useState(false);      
  const [selectedId, setSelectedId] = useState<string | null>(null); // active page id

  const [publishOpen, setPublishOpen] = useState(false);   // publish method chooser
  const [shareOpen, setShareOpen] = useState(false);       // share dialog
  const [shareValue, setShareValue] = useState<string | null>(null); // link / QR value

  const [pages, setPages] = useState<any[]>([]);           // all user pages
  const [loading, setLoading] = useState(true);            // loading indicator

  /**
   * Memoized list of published pages only.
   * Recomputed only when pages array changes.
   */
  const published = useMemo(
    () => pages.filter((p) => p.status === 'published'),
    [pages]
  );

  /**
   * Listen to Firebase auth changes
   * and load pages for the logged-in user.
   */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setLoading(true);

      if (!user) {
        setPages([]);           // clear data on logout
        setLoading(false);
        return;
      }

      try {
        const userPages = await loadPagesForUser(user.uid); // fetch user pages
        setPages(userPages);
      } finally {
        setLoading(false);      // always stop loading
      }
    });

    return unsub; // cleanup auth listener
  }, []);

 
  const openMenu = (id: string) => {
    setSelectedId(id);
    setMenuOpen(true);
  };

  
  const closeMenu = () => {
    setMenuOpen(false);
  };

  /**
   * Start share flow (choose link / QR).
   */
  const onSharePress = () => {
    if (!selectedId) return;
    closeMenu();
    setPublishOpen(true);
  };

  /** Close publish method selection */
  const closePublishChoice = () => setPublishOpen(false);

  /**
   * Close share modal and reset state.
   */
  const closeShare = () => {
    setShareOpen(false);
    setShareValue(null);
    setSelectedId(null);
  };

  /**
   * Generate and share page via link.
   */
  const publishViaLink = () => {
    if (!selectedId) return;
    const link = `https://webii.app/demo/${selectedId}`;
    closePublishChoice();
    setShareValue(link);
    setShareOpen(true);
  };

  /**
   * Generate and share page via QR (same URL for now).
   */
  const publishViaQR = () => {
    if (!selectedId) return;
    const link = `https://webii.app/demo/${selectedId}`;
    closePublishChoice();
    setShareValue(link);
    setShareOpen(true);
  };

  /**
   * Copy share value to clipboard.
   */
  const onCopy = async () => {
    if (!shareValue) return;
    await Clipboard.setStringAsync(shareValue);
    Alert.alert('Copied', 'Copied to clipboard');
  };

  /**
   * Open native OS share dialog.
   */
  const onShare = async () => {
    if (!shareValue) return;
    try {
      await Share.share({ message: shareValue });
    } catch (e) {
      Alert.alert('Share failed', String(e));
    }
  };

  /** Confirm share and close dialog */
  const onConfirmShare = () => {
    closeShare();
  };

  /**
   * Delete a published page after confirmation.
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
          await deletePage(id); // delete from DB
          setPages((prev) => prev.filter((p) => p.id !== id)); // update UI
        },
      },
    ]);
  };

  /**
   * Preview published page in editor (read-only).
   */
  const onPreview = () => {
    if (!selectedId) return;
    closeMenu();
    router.push({
      pathname: '/create-page/editor',
      params: { pageId: selectedId, preview: '1' }, // preview flag
    });
  };

  /**
   * Open preview directly from card tap.
   */
  const openPreviewById = (id: string) => {
    router.push({
      pathname: '/create-page/editor',
      params: { pageId: id, preview: '1' },
    });
  };

  /**
   * Placeholder for analytics screen.
   */
  const onAnalytics = () => {
    if (!selectedId) return;
    closeMenu();
    Alert.alert('Analytics', 'Analytics screen will be added soon.');
  };

  /** Navigate back to dashboard */
  const goBackToDashboard = () => router.replace('/dashboard');

  /**
   * Render a single published page card.
   */
  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.card}
      onPress={() => openPreviewById(item.id)} // open preview on tap
    >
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
          ? new Date(item.updatedAt.seconds * 1000).toLocaleString() // Firestore timestamp
          : '—'}
      </Text>

      {item.url ? (
        <Text style={styles.urlText} numberOfLines={1}>
          {item.url}
        </Text>
      ) : null}

      <View style={styles.cardFooter}>
        <Text style={styles.statusPill}>LIVE</Text>
        <Text style={styles.actionHint}>Tap for details</Text>
      </View>
    </TouchableOpacity>
  );

  /* ---------- UI ---------- */
  return (
    <View style={styles.container}>
      {/* Back */}
      <TouchableOpacity style={styles.backButton} onPress={goBackToDashboard} activeOpacity={0.85}>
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
          <Text style={styles.emptyText}>When you publish a page, it will appear here.</Text>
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

            <TouchableOpacity
              style={[styles.menuItem, { borderBottomWidth: 0 }]}
              onPress={onDelete}
            >
              <Text style={[styles.menuItemText, { color: '#B00020' }]}>Delete</Text>
            </TouchableOpacity>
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