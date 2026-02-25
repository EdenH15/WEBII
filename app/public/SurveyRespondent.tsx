import type { Page } from "@/services/pagesService";
import { useSurveyRespondentViewModel } from "@/viewModels/surveyRespondentViewModel";
import React from "react";
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import type { BlockStyle } from "../../models/BlockStyles";

/**
 * Public component for users to view and answer a survey
 */
export default function SurveyRespondent({
  pageId,
  page,
}: {
  pageId: string;
  page: Page;
}) {
  const vm = useSurveyRespondentViewModel({ pageId, page });
  const blocks = Array.isArray(page.blocks) ? page.blocks : [];

  /**
   * Helper to convert block style model to View style
   */
  const cardFromStyle = (st: BlockStyle) => ({
    backgroundColor: st.backgroundColor || "#fff",
    borderRadius: st.borderRadius ?? 18,
    borderWidth: st.borderOn ? 1 : 0,
    borderColor: "rgba(0,0,0,0.10)",
    padding: 14,
    marginBottom: 12,
  });

  /**
   * Helper to convert block style model to Text style
   */
  const textFromStyle = (st: BlockStyle) => ({
    fontSize: st.fontSize ?? 16,
    fontWeight: st.bold ? ("900" as const) : ("600" as const),
    color: st.textColor ?? "#222",
    textAlign: st.align ?? ("right" as any),
  });

  // Show success screen after submission
  if (vm.submitted) {
    return (
      <View style={styles.center}>
        <Text style={{ fontWeight: "900", fontSize: 18 }}>Thank you!</Text>
        <Text style={{ marginTop: 8 }}>
          Your response was sent successfully.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.page}>
        {blocks.map((b: any) => {
          const st: BlockStyle = b.style || {
            align: "right",
            fontSize: 16,
            textColor: "#222",
          };

          // --- Titles and Content ---
          if (b.type === "title" || b.type === "content") {
            return (
              <View key={b.id} style={cardFromStyle(st)}>
                <Text style={textFromStyle(st)}>{b.text}</Text>
              </View>
            );
          }

          // --- Question Blocks ---
          if (b.type === "question") {
            const a = vm.answers[b.id];
            return (
              <View key={b.id} style={cardFromStyle(st)}>
                <Text
                  style={[
                    textFromStyle(st),
                    { marginBottom: 12, fontWeight: "900" },
                  ]}
                >
                  {b.label}
                  {b.required && <Text style={{ color: "#7B2EFF" }}> *</Text>}
                </Text>

                {/* Free Text Input */}
                {b.kind === "free_text" && (
                  <TextInput
                    value={a?.kind === "free_text" ? a.value : ""}
                    onChangeText={(t) =>
                      vm.setAnswer(b.id, { kind: "free_text", value: t })
                    }
                    placeholder="Type your answer…"
                    multiline
                    style={[styles.textInput, { textAlign: st.align as any }]}
                  />
                )}

                {/* Rating (1-5) */}
                {b.kind === "rating" && (
                  <View
                    style={[
                      styles.row,
                      {
                        justifyContent:
                          st.align === "center"
                            ? "center"
                            : st.align === "right"
                              ? "flex-end"
                              : "flex-start",
                      },
                    ]}
                  >
                    {[1, 2, 3, 4, 5].map((n) => {
                      const active = a?.kind === "rating" && a.value === n;
                      return (
                        <TouchableOpacity
                          key={n}
                          onPress={() =>
                            vm.setAnswer(b.id, { kind: "rating", value: n })
                          }
                          style={[
                            styles.ratingDot,
                            active && styles.ratingDotOn,
                          ]}
                        >
                          <Text
                            style={{
                              color: active ? "#fff" : "#666",
                              fontWeight: "900",
                            }}
                          >
                            {n}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

                {/* Single Choice / Multi Choice / Yes-No */}
                {(b.kind === "single_choice" ||
                  b.kind === "multi_choice" ||
                  b.kind === "yes_no") && (
                  <View style={{ gap: 8 }}>
                    {(
                      b.options ?? (b.kind === "yes_no" ? ["Yes", "No"] : [])
                    ).map((opt: string, idx: number) => {
                      const selected =
                        b.kind === "single_choice" || b.kind === "yes_no"
                          ? a?.kind ===
                              (b.kind === "yes_no"
                                ? "yes_no"
                                : "single_choice") &&
                            a.value === (b.kind === "yes_no" ? opt : idx)
                          : a?.kind === "multi_choice" && a.value.includes(idx);
                      return (
                        <TouchableOpacity
                          key={idx}
                          onPress={() =>
                            b.kind === "multi_choice"
                              ? vm.toggleMulti(b.id, idx)
                              : vm.setAnswer(b.id, {
                                  kind: b.kind as any,
                                  value: b.kind === "yes_no" ? opt : idx,
                                })
                          }
                          style={[
                            styles.optionRow,
                            selected && styles.optionRowOn,
                          ]}
                        >
                          <Text
                            style={[
                              styles.optionText,
                              selected && styles.optionTextOn,
                              { textAlign: st.align as any },
                            ]}
                          >
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          }

          // --- Action Links ---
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

          // --- Location and Navigation ---
          if (b.type === "location") {
            const val = b.value || {};
            const hasCoords =
              typeof val.latitude === "number" &&
              typeof val.longitude === "number";

            /**
             * Open navigation in external Waze app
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
                <TouchableOpacity onPress={openWaze} style={styles.wazeBtn}>
                  <Text style={styles.wazeBtnText}>Navigate with Waze 🚗</Text>
                </TouchableOpacity>
              </View>
            );
          }

          // --- Media Display ---
          if (b.type === "media" && b.uri) {
            const isCover = b.shape === "cover";
            const boxWidth = isCover ? "100%" : b.width || 240;
            const boxHeight =
              b.shape === "circle" ? Number(boxWidth) : b.height || 220;
            const radius =
              b.shape === "circle"
                ? Number(boxWidth) / 2
                : b.shape === "rounded"
                  ? 18
                  : 0;

            return (
              <View
                key={b.id}
                style={{ alignItems: "center", marginBottom: 12 }}
              >
                <View
                  style={{
                    width: boxWidth,
                    height: boxHeight,
                    borderRadius: radius,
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
          return null;
        })}

        {/* Form Submission Button */}
        <TouchableOpacity onPress={vm.onSubmit} style={styles.submitBtn}>
          <Text style={styles.submitText}>
            {vm.submitting ? "Sending..." : "Submit"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingTop: 36, backgroundColor: "#FFEFFF" },
  page: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 14,
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  textInput: {
    marginTop: 10,
    minHeight: 80,
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 14,
    padding: 12,
    backgroundColor: "#fff",
  },
  row: { flexDirection: "row", gap: 10, marginTop: 12 },
  ratingDot: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#ccc",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  ratingDotOn: { backgroundColor: "#7B2EFF", borderColor: "#7B2EFF" },
  optionRow: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
  },
  optionRowOn: { borderColor: "#7B2EFF", backgroundColor: "#F3ECFF" },
  optionText: { fontWeight: "700", color: "#333" },
  optionTextOn: { color: "#4B1DB3" },
  submitBtn: {
    backgroundColor: "#7B2EFF",
    borderRadius: 18,
    padding: 16,
    alignItems: "center",
    marginTop: 10,
  },
  submitText: { color: "#fff", fontWeight: "900", fontSize: 16 },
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
    marginBottom: 12,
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
