import { useRouter } from "expo-router";
import React from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  PublishedPage,
  usePublishedViewModel,
} from "@/viewModels/publishedViewModel";
import PublishFlow from "../../components/PublishFlow";

/**
 * PublishedScreen
 * UI ONLY-all logic lives in the ViewModel.
 */
export default function PublishedScreen() {
  const router = useRouter();

  const vm = usePublishedViewModel(
    (id) =>
      router.push({
        pathname: "/create-page/editor",
        params: { pageId: id, preview: "1", from: "published" },
      }),
    () => router.push("/dashboard"),
  );

  const renderItem = ({ item }: { item: PublishedPage }) => (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.title}
        </Text>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {String(item.type).toUpperCase()}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => vm.openMenu(item.id)}
            activeOpacity={0.8}
            style={styles.kebabBtn}
          >
            <Text style={styles.kebabText}>⋯</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.cardSub}>
        Last updated:{" "}
        {item.updatedAt?.seconds
          ? new Date(item.updatedAt.seconds * 1000).toLocaleString()
          : "—"}
      </Text>

      <View style={styles.cardFooter}>
        <Text style={styles.statusPill}>LIVE</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={vm.goBack}
        activeOpacity={0.85}
      >
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      <View style={styles.titleBar}>
        <Text style={styles.titleBarText}>Published</Text>
      </View>

      {vm.loading ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>Loading…</Text>
          <Text style={styles.emptyText}>Fetching your published pages</Text>
        </View>
      ) : vm.published.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>No published pages yet</Text>
          <Text style={styles.emptyText}>
            When you publish a page, it will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={vm.published}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal transparent animationType="fade" visible={vm.menuOpen}>
        <View style={styles.menuOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={vm.closeMenu}
          />

          <View style={styles.menuBox}>
            <TouchableOpacity style={styles.menuItem} onPress={vm.onSharePress}>
              <Text style={styles.menuItemText}>Share</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={vm.previewFromMenu}
            >
              <Text style={styles.menuItemText}>Preview</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                if (!vm.selectedId) return;
                vm.closeMenu();
                router.navigate(`/analytics/${vm.selectedId}` as any);
              }}
            >
              <Text style={styles.menuItemText}>View analytics</Text>
            </TouchableOpacity>

            {!vm.isWorker && (
              <TouchableOpacity
                style={[styles.menuItem, { borderBottomWidth: 0 }]}
                onPress={vm.onDelete}
              >
                <Text style={[styles.menuItemText, { color: "#B00020" }]}>
                  Delete
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      <PublishFlow
        publishVisible={vm.publishOpen}
        shareVisible={vm.shareOpen}
        shareValue={vm.shareValue}
        shareMode={vm.shareMode}
        onClosePublish={vm.closePublishChoice}
        onPublishViaLink={vm.publishViaLink}
        onPublishViaQR={vm.publishViaQR}
        onCopy={vm.onCopy}
        onShare={vm.onShare}
        onConfirm={vm.onConfirmShare}
        onCloseShare={vm.closeShare}
      />
    </View>
  );
}

/* ----------------------------- Styles ----------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFEFFF",
    paddingTop: 52,
  },
  backButton: {
    position: "absolute",
    top: 52,
    left: 18,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderWidth: 1,
    borderColor: "rgba(123,46,255,0.25)",
    zIndex: 10,
  },
  backText: {
    color: "#4B1DB3",
    fontWeight: "800",
    fontSize: 14,
  },
  logoText: {
    fontSize: 34,
    fontWeight: "800",
    marginBottom: 14,
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
    marginTop: 8,
  },
  web: { color: "#FFD84D" },
  ii: { color: "#7B2EFF" },
  titleBar: {
    width: "100%",
    backgroundColor: "#7B2EFF",
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  titleBarText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
  emptyWrap: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 8,
    textAlign: "center",
  },
  emptyText: {
    color: "#444",
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 320,
  },
  card: {
    marginHorizontal: 24,
    padding: 16,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderWidth: 1,
    borderColor: "rgba(123,46,255,0.18)",
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: "800", flex: 1 },
  cardSub: { marginTop: 8, color: "#555" },
  badge: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: "rgba(123,46,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(123,46,255,0.18)",
  },
  badgeText: {
    color: "#4B1DB3",
    fontWeight: "900",
    fontSize: 12,
  },
  cardFooter: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  statusPill: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: "rgba(123,46,255,0.15)",
    color: "#4B1DB3",
    fontWeight: "900",
    fontSize: 12,
  },
  actionHint: { color: "#666", fontWeight: "700" },
  urlText: {
    marginTop: 6,
    color: "#4B1DB3",
    fontWeight: "700",
  },
  kebabBtn: {
    width: 34,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.85)",
    borderWidth: 1,
    borderColor: "rgba(123,46,255,0.20)",
  },
  kebabText: {
    fontSize: 18,
    fontWeight: "900",
    color: "#4B1DB3",
    marginTop: -6,
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  menuBox: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderWidth: 1,
    borderColor: "rgba(123,46,255,0.22)",
    overflow: "hidden",
  },
  menuItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#2D1B69",
  },
});
