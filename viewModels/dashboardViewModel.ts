import * as Clipboard from "expo-clipboard";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "react-native";

import { ensureOwnerInviteCode, getSessionForUser } from "@/services/authService";
import { auth } from "@/services/firebase";
import { listenPagesForUser } from "@/services/pagesService";

/**
 * ViewModel for the Dashboard screen.
 * Handles user sessions, page lists, roles, invites, and navigation.
 * All logic is here so the View stays clean.
 */
export function useDashboardViewModel(
  onLogout: () => void,
  onNavigate: (path: string) => void
) {
  // List of pages for the current owner
  const [pages, setPages] = useState<any[]>([]);

  // Loading state while fetching session/pages
  const [loading, setLoading] = useState(true);

  // Current role: creator or worker
  const [role, setRole] = useState<"creator" | "worker">("creator");

  // Owner invite code (creator only)
  const [inviteCode, setInviteCode] = useState<string | null>(null);

  // Controls the team panel (open/close)
  const [teamOpen, setTeamOpen] = useState(false);

  // Decides which userID should be used: owner or worker session owner
  const [effectiveUserId, setEffectiveUserId] = useState<string | null>(null);

  // Store unsubscribe function for Firestore listener
  const pagesUnsubRef = useRef<null | (() => void)>(null);

  /**
   * Main auth listener.
   * When auth changes → we refresh session, role, pages, and invite code.
   */
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      setLoading(true);

      // Stop previous realtime listener when account switches
      if (pagesUnsubRef.current) {
        pagesUnsubRef.current();
        pagesUnsubRef.current = null;
      }

      // User logged out
      if (!user) {
        setPages([]);
        setRole("creator");
        setInviteCode(null);
        setEffectiveUserId(null);
        setLoading(false);
        return;
      }

      try {
        // Load worker session or creator session
        const session = await getSessionForUser(user.uid);
        const ownerId = session ? session.ownerId : user.uid;

        setEffectiveUserId(ownerId);

        // Role logic
        if (session) {
          setRole("worker");
          setInviteCode(null);
        } else {
          setRole("creator");
          const code = await ensureOwnerInviteCode(user.uid);
          setInviteCode(code);
        }

        /**
         * Realtime listener for pages of the effective user.
         * Updates automatically when pages change.
         */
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

    // Cleanup when component unmounts
    return () => {
      unsubAuth();
      if (pagesUnsubRef.current) pagesUnsubRef.current();
    };
  }, []);

  /**
   * Filters drafts safely.
   */
  const safeDrafts = useMemo(
    () => pages.filter((p) => p && p.status === "draft"),
    [pages]
  );

  /**
   * Filters published pages safely.
   */
  const safePublished = useMemo(
    () => pages.filter((p) => p && p.status === "published"),
    [pages]
  );

  /**
   * Logs out the user and triggers the UI handler.
   */
  const logout = async () => {
    try {
      await signOut(auth);
    } finally {
      onLogout();
    }
  };

  /** Navigation helpers */
  const goCreateNew = () => onNavigate("/create-page/type");
  const goDrafts = () => onNavigate("/drafts");
  const goPublished = () => onNavigate("/published");

  /** Opens or closes the team panel */
  const toggleTeam = () => setTeamOpen((v) => !v);

  /**
   * Copies the invite code to clipboard.
   */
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
