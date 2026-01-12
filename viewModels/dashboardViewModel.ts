import * as Clipboard from "expo-clipboard";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "react-native";

import { ensureOwnerInviteCode, getSessionForUser } from "@/services/authService";
import { auth } from "@/services/firebase";
import { listenPagesForUser } from "@/services/pagesService";

export function useDashboardViewModel(
  onLogout: () => void,
  onNavigate: (path: string) => void
) {
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [role, setRole] = useState<"creator" | "worker">("creator");
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [teamOpen, setTeamOpen] = useState(false);
  const [effectiveUserId, setEffectiveUserId] = useState<string | null>(null);

  // keep the firestore unsubscribe here so we can switch users safely
  const pagesUnsubRef = useRef<null | (() => void)>(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      setLoading(true);

      // stop previous listener when auth changes
      if (pagesUnsubRef.current) {
        pagesUnsubRef.current();
        pagesUnsubRef.current = null;
      }

      if (!user) {
        setPages([]);
        setRole("creator");
        setInviteCode(null);
        setEffectiveUserId(null);
        setLoading(false);
        return;
      }

      try {
        const session = await getSessionForUser(user.uid);
        const ownerId = session ? session.ownerId : user.uid;

        setEffectiveUserId(ownerId);

        if (session) {
          setRole("worker");
          setInviteCode(null);
        } else {
          setRole("creator");
          const code = await ensureOwnerInviteCode(user.uid);
          setInviteCode(code);
        }

        // REALTIME: listen to pages changes
        pagesUnsubRef.current = listenPagesForUser(
          ownerId,
          (newPages) => {
            setPages(newPages);
            setLoading(false);
          },
          (err) => {
            console.log("listenPagesForUser error:", err);
            setPages([]);
            setLoading(false);
          }
        );
      } catch (e) {
        setPages([]);
        setLoading(false);
      }
    });

    return () => {
      unsubAuth();
      if (pagesUnsubRef.current) pagesUnsubRef.current();
    };
  }, []);

  const safeDrafts = useMemo(() => pages.filter((p) => p && p.status === "draft"), [pages]);

  const safePublished = useMemo(
    () => pages.filter((p) => p && p.status === "published"),
    [pages]
  );

  const logout = async () => {
    try {
      await signOut(auth);
    } finally {
      onLogout();
    }
  };

  const goCreateNew = () => onNavigate("/create-page/type");
  const goDrafts = () => onNavigate("/drafts");
  const goPublished = () => onNavigate("/published");

  const toggleTeam = () => setTeamOpen((v) => !v);

  const copyInvite = async () => {
    if (!inviteCode) return;
    await Clipboard.setStringAsync(inviteCode);
    Alert.alert("Copied", "Invite code copied");
  };

  return {
    loading,
    role,
    pages,
    inviteCode,
    teamOpen,
    effectiveUserId,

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