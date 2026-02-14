import { useDashboardViewModel } from "@/viewModels/dashboardViewModel";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const vm = useDashboardViewModel(
    () => router.replace("/"),
    (path) => router.push(path as any),
  );

  if (vm.loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + 16 }]}>
        <Text style={{ textAlign: "center", marginTop: 100 }}>Loading…</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 16 }]}>
      {/* Logout */}
      <TouchableOpacity
        onPress={vm.logout}
        activeOpacity={0.8}
        style={[styles.logoutBtn, { top: insets.top + 8 }]}
      >
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      {/* Logo */}
      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      <Text style={styles.title}>Your Dashboard</Text>
      <Text style={styles.subtitle}>All your pages in one place</Text>

      {vm.role === "creator" && (
        <Text style={{ textAlign: "center", marginBottom: 12 }}>
          Pages loaded: {vm.pages.length}
        </Text>
      )}

      {/* Creator: create new */}
      {vm.role === "creator" && (
        <TouchableOpacity style={styles.primaryButton} onPress={vm.goCreateNew}>
          <Text style={styles.primaryButtonText}>+ Create new page</Text>
        </TouchableOpacity>
      )}

      {/* Drafts */}
      {vm.role === "creator" && (
        <View style={{ marginTop: 16 }}>
          <TouchableOpacity
            style={styles.folderCard}
            onPress={vm.goDrafts}
            activeOpacity={0.9}
          >
            <View style={styles.rowBetween}>
              <Text style={styles.folderTitle}>Drafts</Text>
              <Text style={styles.folderCount}>{vm.safeDrafts.length}</Text>
            </View>
            <Text style={styles.folderSub}>Your unfinished pages</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Published */}
      <TouchableOpacity
        style={styles.folderCard}
        onPress={vm.goPublished}
        activeOpacity={0.9}
      >
        <View style={styles.rowBetween}>
          <Text style={styles.folderTitle}>Published</Text>
          <Text style={styles.folderCount}>{vm.safePublished.length}</Text>
        </View>
        <Text style={styles.folderSub}>Pages that are live</Text>
      </TouchableOpacity>

      {/* Team section */}
      {vm.role === "creator" && (
        <>
          <TouchableOpacity style={styles.teamToggle} onPress={vm.toggleTeam}>
            <Text style={styles.teamToggleText}>
              Team Access {vm.teamOpen ? "▾" : "▸"}
            </Text>
          </TouchableOpacity>

          {vm.teamOpen && vm.inviteCode && (
            <View style={styles.teamBox}>
              <Text style={styles.teamHint}>
                Share this code with your team members
              </Text>

              <View style={styles.codeRow}>
                <Text style={styles.codeText}>{vm.inviteCode}</Text>

                <TouchableOpacity onPress={vm.copyInvite}>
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
    backgroundColor: "#FFEFFF",
    padding: 24,
  },
  logoText: {
    fontSize: 38,
    fontWeight: "800",
    marginBottom: 6,
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
  },
  web: { color: "#FFD84D" },
  ii: { color: "#7B2EFF" },

  title: { fontSize: 22, fontWeight: "800", textAlign: "center", marginTop: 8 },
  subtitle: { textAlign: "center", color: "#666", marginBottom: 16 },

  primaryButton: {
    backgroundColor: "#7B2EFF",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  primaryButtonText: { color: "#fff", fontSize: 16, fontWeight: "800" },

  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  folderCard: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderWidth: 1,
    borderColor: "rgba(123,46,255,0.18)",
    marginBottom: 12,
  },
  folderTitle: { fontSize: 18, fontWeight: "800" },
  folderSub: { marginTop: 6, color: "#555" },
  folderCount: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: "rgba(123,46,255,0.15)",
    fontWeight: "800",
    color: "#4B1DB3",
  },

  logoutBtn: {
    position: "absolute",
    right: 16,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderWidth: 1,
    borderColor: "rgba(123,46,255,0.25)",
  },
  logoutText: {
    color: "#7B2EFF",
    fontWeight: "800",
    fontSize: 13,
  },

  teamToggle: {
    marginTop: 12,
    paddingVertical: 10,
  },
  teamToggleText: {
    fontWeight: "800",
    color: "#4B1DB3",
  },
  teamBox: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderWidth: 1,
    borderColor: "rgba(123,46,255,0.2)",
    marginBottom: 8,
  },
  teamHint: {
    fontSize: 13,
    color: "#555",
    marginBottom: 8,
  },
  codeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  codeText: {
    fontWeight: "900",
    letterSpacing: 1,
    fontSize: 16,
  },
  copyText: {
    fontWeight: "800",
    color: "#7B2EFF",
  },
});
