import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import React, { useMemo } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ensureOwnerInviteCode, getSessionForUser } from '../services/authService';
import { auth } from '../services/firebase';
import { loadPagesForUser } from '../services/pagesService';

export const options = {
  headerShown: false,
};

/**
 * DashboardScreen
 * Main dashboard for both Creators and Workers.
 * - Creators can create, edit, view drafts, and invite team members.
 * - Workers can only view the Published pages of their manager.
 */
export default function DashboardScreen() {
  const router = useRouter();

  // Application state
  const [pages, setPages] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [role, setRole] = React.useState<'creator' | 'worker'>('creator');
  const [inviteCode, setInviteCode] = React.useState<string | null>(null);
  const [teamOpen, setTeamOpen] = React.useState(false);
  const [effectiveUserId, setEffectiveUserId] = React.useState<string | null>(null);

  /**
   * useEffect:
   * Listens to Firebase Auth changes.
   * Determines if the logged user is:
   *  - Creator (regular owner)
   *  - Worker (team member using invite code)
   *
   * Then loads the correct pages accordingly.
   */
  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);

      if (!user) {
        setPages([]);
        setLoading(false);
        return;
      }

      try {
        const session = await getSessionForUser(user.uid);

        if (session) {
          // Worker mode
          setRole('worker');
          setInviteCode(null);
          setEffectiveUserId(session.ownerId);

          const pages = await loadPagesForUser(session.ownerId);
          setPages(pages);
        } else {
          // Creator mode
          setRole('creator');
          setEffectiveUserId(user.uid);

          const code = await ensureOwnerInviteCode(user.uid);
          setInviteCode(code);

          const pages = await loadPagesForUser(user.uid);
          setPages(pages);
        }
      } catch (e) {
        setPages([]);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  /** Get all draft pages (creator only) */
  const safeDrafts = pages.filter(
    (p) => p && typeof p === 'object' && p.status === 'draft'
  );

  /** Get all published pages */
  const safePublished = useMemo(
    () => pages.filter((p) => p && p.status === 'published'),
    [pages]
  );

  /** Navigate to create-page flow */
  const goCreateNew = () => router.push('/create-page/type');

  /** Navigate to drafts list */
  const goDrafts = () => router.push('/drafts');

  /** Navigate to published list */
  const goPublished = () => router.push('/published');

  // Loading state
  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: 'center', marginTop: 100 }}>Loading…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* Logout button */}
      <TouchableOpacity
        onPress={async () => {
          try {
            await signOut(auth);
          } finally {
            router.replace('/');
          }
        }}
        activeOpacity={0.8}
        style={styles.logoutBtn}
      >
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      {/* Logo */}
      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      {/* Header */}
      <Text style={styles.title}>Your Dashboard</Text>
      <Text style={styles.subtitle}>All your pages in one place</Text>

      {/* Creator-only stats */}
      {role === 'creator' && (
        <Text style={{ textAlign: 'center', marginBottom: 12 }}>
          Pages loaded: {pages.length}
        </Text>
      )}

      {/* Creator-only: Create new page */}
      {role === 'creator' && (
        <TouchableOpacity style={styles.primaryButton} onPress={goCreateNew}>
          <Text style={styles.primaryButtonText}>+ Create new page</Text>
        </TouchableOpacity>
      )}

      {/* Drafts (creator only) */}
      {role === 'creator' && (
        <View style={{ marginTop: 16 }}>
          <TouchableOpacity
            style={styles.folderCard}
            onPress={goDrafts}
            activeOpacity={0.9}
          >
            <View style={styles.rowBetween}>
              <Text style={styles.folderTitle}>Drafts</Text>
              <Text style={styles.folderCount}>{safeDrafts.length}</Text>
            </View>
            <Text style={styles.folderSub}>Your unfinished pages</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Published for both creator + worker */}
      <TouchableOpacity
        style={styles.folderCard}
        onPress={goPublished}
        activeOpacity={0.9}
      >
        <View style={styles.rowBetween}>
          <Text style={styles.folderTitle}>Published</Text>
          <Text style={styles.folderCount}>{safePublished.length}</Text>
        </View>
        <Text style={styles.folderSub}>Pages that are live</Text>
      </TouchableOpacity>

      {/* Creator-only: Team Access */}
      {role === 'creator' && (
        <>
          <TouchableOpacity
            style={styles.teamToggle}
            onPress={() => setTeamOpen((v) => !v)}
          >
            <Text style={styles.teamToggleText}>
              Team Access {teamOpen ? '▾' : '▸'}
            </Text>
          </TouchableOpacity>

          {teamOpen && inviteCode && (
            <View style={styles.teamBox}>
              <Text style={styles.teamHint}>
                Share this code with your team members
              </Text>

              <View style={styles.codeRow}>
                <Text style={styles.codeText}>{inviteCode}</Text>

                <TouchableOpacity
                  onPress={() => {
                    Clipboard.setStringAsync(inviteCode);
                    Alert.alert('Copied', 'Invite code copied');
                  }}
                >
                  <Text style={styles.copyText}>Copy</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFEFFF',
    padding: 24,
    paddingTop: 48,
  },
  logoText: {
    fontSize: 38,
    fontWeight: '800',
    marginBottom: 6,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
  },
  web: { color: '#FFD84D' },
  ii: { color: '#7B2EFF' },

  title: { fontSize: 22, fontWeight: '800', textAlign: 'center', marginTop: 8 },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: 16 },

  primaryButton: {
    backgroundColor: '#7B2EFF',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  folderCard: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.18)',
    marginBottom: 12,
  },
  folderTitle: { fontSize: 18, fontWeight: '800' },
  folderSub: { marginTop: 6, color: '#555' },
  folderCount: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(123,46,255,0.15)',
    fontWeight: '800',
    color: '#4B1DB3',
  },

  logoutBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.25)',
  },
  logoutText: {
    color: '#7B2EFF',
    fontWeight: '800',
    fontSize: 13,
  },

  teamToggle: {
    marginTop: 12,
    paddingVertical: 10,
  },
  teamToggleText: {
    fontWeight: '800',
    color: '#4B1DB3',
  },
  teamBox: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.2)',
    marginBottom: 8,
  },
  teamHint: {
    fontSize: 13,
    color: '#555',
    marginBottom: 8,
  },
  codeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  codeText: {
    fontWeight: '900',
    letterSpacing: 1,
    fontSize: 16,
  },
  copyText: {
    fontWeight: '800',
    color: '#7B2EFF',
  },
});
