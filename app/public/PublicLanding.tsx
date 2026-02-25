import type { Page } from "@/services/pagesService";
import React from "react";
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

/**
 * Component for displaying a public landing page for users
 */
export default function PublicLanding({ page }: { page: Page }) {
  // Ensure blocks is always an array
  const blocks = Array.isArray(page.blocks) ? page.blocks : [];

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.container}>
        {blocks.map((b: any) => {
          const st = b.style || {};

          // --- Titles and Content ---
          if (b.type === "title" || b.type === "content") {
            return (
              <View
                key={b.id}
                style={[
                  styles.textBlock,
                  {
                    backgroundColor: st.backgroundColor || "transparent",
                    borderRadius: st.borderRadius || 0,
                    borderWidth: st.borderOn ? 1 : 0,
                    borderColor: "rgba(0,0,0,0.05)",
                    padding: st.borderOn ? 10 : 0,
                  },
                ]}
              >
                <Text
                  style={{
                    // Style text based on block settings or defaults
                    fontWeight: st.bold || b.type === "title" ? "900" : "500",
                    fontSize: st.fontSize || (b.type === "title" ? 22 : 16),
                    color: st.textColor || "#222",
                    textAlign: st.align || "right",
                  }}
                >
                  {b.text ?? ""}
                </Text>
              </View>
            );
          }

          // --- Media (Images) ---
          if (b.type === "media" && b.uri) {
            const isCover = b.shape === "cover";
            const isCircle = b.shape === "circle";
            const boxWidth = isCover ? "100%" : b.width || 240;
            const boxHeight = isCircle ? b.width || 240 : b.height || 220;
            const radius = isCircle
              ? Number(boxWidth) / 2
              : b.shape === "rounded"
                ? 18
                : 0;

            return (
              <View
                key={b.id}
                style={{ alignItems: "center", marginBottom: 16 }}
              >
                <View
                  style={{
                    width: boxWidth,
                    height: boxHeight,
                    borderRadius: isCover ? 0 : radius,
                    overflow: "hidden",
                    backgroundColor: "#f2f2f2",
                  }}
                >
                  <Image
                    source={{ uri: b.uri }}
                    style={{
                      width: "100%",
                      height: "100%",
                      transform: [
                        { translateX: b.x || 0 },
                        { translateY: b.y || 0 },
                        { scale: b.scale || 1 },
                      ],
                    }}
                    resizeMode="cover"
                  />
                </View>
              </View>
            );
          }

          // --- Location ---
          if (b.type === "location") {
            const val = b.value || {};
            const hasCoords =
              typeof val.latitude === "number" &&
              typeof val.longitude === "number";
            const hasAddress = val.address?.trim().length > 0;

            /**
             * Open navigation in Waze using coordinates or address
             */
            const openWaze = () => {
              const url = hasCoords
                ? `https://waze.com/ul?ll=${val.latitude},${val.longitude}&navigate=yes`
                : `https://waze.com/ul?q=${encodeURIComponent(val.address)}&navigate=yes`;
              Linking.openURL(url);
            };

            return (
              <View key={b.id} style={styles.locationCard}>
                <Text style={styles.locationTitle}>
                  {val.title || "Location"}
                </Text>
                {!!val.address && (
                  <Text style={styles.locationAddress}>{val.address}</Text>
                )}

                <TouchableOpacity
                  onPress={openWaze}
                  style={styles.wazeBtn}
                  disabled={!(hasCoords || hasAddress)}
                >
                  <Text style={styles.wazeBtnText}>Navigate with Waze 🚗</Text>
                </TouchableOpacity>
              </View>
            );
          }

          // --- Links ---
          if (b.type === "links" && Array.isArray(b.links)) {
            return (
              <View key={b.id} style={{ marginBottom: 12 }}>
                {b.links.map((l: any, idx: number) => (
                  <TouchableOpacity
                    key={idx}
                    onPress={() => l?.url && Linking.openURL(l.url)}
                    style={styles.linkBtn}
                  >
                    <Text style={styles.linkText}>
                      {l?.label || l?.url || "Link"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            );
          }

          return null;
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingTop: 36, backgroundColor: "#FFEFFF" },
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: "#eee",
  },
  textBlock: { marginBottom: 12 },
  linkBtn: {
    backgroundColor: "#F3ECFF",
    padding: 14,
    borderRadius: 14,
    marginBottom: 8,
    alignItems: "center",
  },
  linkText: { fontWeight: "900", color: "#4B1DB3" },

  locationCard: {
    backgroundColor: "#FAFAFA",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#eee",
    marginBottom: 16,
    alignItems: "center",
  },
  locationTitle: {
    fontWeight: "900",
    fontSize: 18,
    color: "#333",
    marginBottom: 4,
  },
  locationAddress: {
    fontWeight: "700",
    color: "#666",
    marginBottom: 12,
    textAlign: "center",
  },
  wazeBtn: {
    backgroundColor: "#33CCFF",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 14,
  },
  wazeBtnText: { color: "#fff", fontWeight: "900" },
});
