import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';

import {
    ensureOwnerInviteCode,
    getSessionForUser,
} from '@/services/authService';
import { auth } from '@/services/firebase';

import { loadPagesForUser } from '@/services/pagesService';
import * as Clipboard from 'expo-clipboard';

export function useDashboardViewModel(onLogout: () => void, onNavigate: (path: string) => void) {
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [role, setRole] = useState<'creator' | 'worker'>('creator');
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [teamOpen, setTeamOpen] = useState(false);
  const [effectiveUserId, setEffectiveUserId] = useState<string | null>(null);

  /** Listen for auth changes */
  useEffect(() => {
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

  /** Draft pages — creator only */
  const safeDrafts = pages.filter((p) => p && p.status === 'draft');

  /** Published pages — both creator + worker */
  const safePublished = useMemo(
    () => pages.filter((p) => p && p.status === 'published'),
    [pages]
  );

  /** Actions */
  const logout = async () => {
    try {
      await signOut(auth);
    } finally {
      onLogout();
    }
  };

  const goCreateNew = () => onNavigate('/create-page/type');
  const goDrafts = () => onNavigate('/drafts');
  const goPublished = () => onNavigate('/published');

  const toggleTeam = () => setTeamOpen((v) => !v);

  const copyInvite = async () => {
    if (!inviteCode) return;
    await Clipboard.setStringAsync(inviteCode);
    Alert.alert('Copied', 'Invite code copied');
  };

  return {
    loading,
    role,
    pages,
    inviteCode,
    teamOpen,

    safeDrafts,
    safePublished,

    logout,
    goCreateNew,
    goDrafts,
    goPublished,
    toggleTeam,
    copyInvite,
  };
}
