import React from "react";
import {
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import type { BlockStyle } from "@/app/editor/editorTypes";
import type { Page } from "@/services/pagesService";
import type { AnswerValue } from "@/viewModels/surveyRespondentViewModel";
import { useSurveyRespondentViewModel } from "@/viewModels/surveyRespondentViewModel";

type Props = {
  pageId: string;
  page: Page;
};

const DEFAULT_STYLE: BlockStyle = {
  backgroundColor: "#FFFFFF",
  borderRadius: 18,
  borderOn: true,
  fontSize: 16,
  bold: false,
  textColor: "#222222",
  align: "right",
  optionBackColor: "#F3ECFF",
  backColor: "",
};

export default function SurveyRespondent({ pageId, page }: Props) {
  const vm = useSurveyRespondentViewModel({ pageId, page });

  const blocks = Array.isArray(page.blocks) ? page.blocks : [];

  const cardFromStyle = (style?: BlockStyle) => {
    const st = style ?? DEFAULT_STYLE;
    return {
      backgroundColor: st.backgroundColor || "#fff",
      borderRadius: st.borderRadius ?? 18,
      borderWidth: st.borderOn ? 1 : 0,
      borderColor: "rgba(0,0,0,0.10)",
      padding: 14,
      marginBottom: 12,
    };
  };

  const textFromStyle = (style?: BlockStyle) => {
    const st = style ?? DEFAULT_STYLE;
    return {
      fontSize: st.fontSize ?? 16,
      fontWeight: st.bold ? ("900" as const) : ("700" as const),
      color: st.textColor ?? "#222",
      textAlign: st.align ?? "right",
      lineHeight: Math.round((st.fontSize ?? 16) * 1.35),
      writingDirection: "rtl" as const,
    };
  };

  if (vm.submitted) {
    return (
      <View style={styles.center}>
        <Text style={{ fontWeight: "900", fontSize: 18 }}>תודה!</Text>
        <Text style={{ marginTop: 8, textAlign: "center" }}>
          התשובה נשלחה בהצלחה.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.page}>
        {blocks.map((b: any) => {
          const st: BlockStyle = b?.style ?? DEFAULT_STYLE;

          // ===== title/content =====
          if (b.type === "title" || b.type === "content") {
            return (
              <View key={b.id} style={{ marginBottom: 12 }}>
                <Text style={textFromStyle(st)}>
                  {b.text?.trim()
                    ? b.text
                    : b.type === "title"
                      ? "ללא כותרת"
                      : ""}
                </Text>
              </View>
            );
          }

          // ===== media =====
          if (b.type === "media" && b.uri) {
            return (
              <View key={b.id} style={cardFromStyle(st)}>
                <Image
                  source={{ uri: b.uri }}
                  style={{ width: "100%", height: 240, borderRadius: 14 }}
                  resizeMode="cover"
                />
              </View>
            );
          }

          // ===== links =====
          if (b.type === "links" && Array.isArray(b.links)) {
            return (
              <View key={b.id} style={cardFromStyle(st)}>
                {b.links.map((l: any, idx: number) => (
                  <TouchableOpacity
                    key={idx}
                    onPress={() => l?.url && Linking.openURL(l.url)}
                    activeOpacity={0.9}
                    style={styles.linkRow}
                  >
                    <Text style={styles.linkText}>
                      {l?.label || l?.url || "Link"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            );
          }

          // ===== location (אם יש לך בלוק כזה) =====
          if (b.type === "location") {
            const lat = b.latitude;
            const lng = b.longitude;
            const address = b.address ?? "";
            const hasCoords =
              typeof lat === "number" && typeof lng === "number";

            const openWaze = () => {
              if (!hasCoords) return;
              Linking.openURL(
                `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
              ).catch(() => {});
            };

            const openGoogle = () => {
              if (!hasCoords) return;
              Linking.openURL(
                `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
              ).catch(() => {});
            };

            return (
              <View key={b.id} style={cardFromStyle(st)}>
                {!!b.title && (
                  <Text style={[textFromStyle(st), { marginBottom: 6 }]}>
                    {b.title}
                  </Text>
                )}
                {!!address && (
                  <Text
                    style={{
                      fontWeight: "700",
                      color: "#555",
                      marginBottom: 10,
                    }}
                  >
                    {address}
                  </Text>
                )}

                <View style={{ flexDirection: "row", gap: 10 }}>
                  <TouchableOpacity
                    style={[styles.smallBtn, !hasCoords && { opacity: 0.5 }]}
                    onPress={openWaze}
                    disabled={!hasCoords}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.smallBtnText}>Waze</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.smallBtn, !hasCoords && { opacity: 0.5 }]}
                    onPress={openGoogle}
                    disabled={!hasCoords}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.smallBtnText}>Google Maps</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }

          // ===== question =====
          if (b.type === "question") {
            const q = b;
            const a = vm.answers[q.id] as AnswerValue | undefined;

            return (
              <View key={q.id} style={cardFromStyle(st)}>
                <Text style={textFromStyle(st)}>
                  {q.label?.trim() ? q.label : "שאלה"}
                  {q.required ? (
                    <Text style={{ color: "#7B2EFF" }}> *</Text>
                  ) : null}
                </Text>

                {q.kind === "free_text" && (
                  <TextInput
                    value={a?.kind === "free_text" ? a.value : ""}
                    onChangeText={(t) =>
                      vm.setAnswer(q.id, { kind: "free_text", value: t })
                    }
                    placeholder="כתבו תשובה…"
                    multiline
                    style={[styles.textInput, { textAlign: st.align }]}
                  />
                )}

                {q.kind === "rating" && (
                  <View style={styles.row}>
                    {[1, 2, 3, 4, 5].map((n) => {
                      const active = a?.kind === "rating" && a.value === n;
                      return (
                        <TouchableOpacity
                          key={n}
                          onPress={() =>
                            vm.setAnswer(q.id, { kind: "rating", value: n })
                          }
                          style={[
                            styles.ratingDot,
                            active && styles.ratingDotOn,
                          ]}
                          activeOpacity={0.9}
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

                {q.kind === "yes_no" && (
                  <View style={{ marginTop: 12, gap: 10 }}>
                    {["Yes", "No"].map((opt) => {
                      const selected = a?.kind === "yes_no" && a.value === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          onPress={() =>
                            vm.setAnswer(q.id, {
                              kind: "yes_no",
                              value: opt as any,
                            })
                          }
                          style={[
                            styles.optionRow,
                            selected && styles.optionRowOn,
                          ]}
                          activeOpacity={0.9}
                        >
                          <Text
                            style={[
                              styles.optionText,
                              selected && styles.optionTextOn,
                            ]}
                          >
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

                {(q.kind === "single_choice" || q.kind === "multi_choice") && (
                  <View style={{ marginTop: 12, gap: 10 }}>
                    {(q.options ?? []).map((opt: string, idx: number) => {
                      const selected =
                        q.kind === "single_choice"
                          ? a?.kind === "single_choice" && a.value === idx
                          : a?.kind === "multi_choice" && a.value.includes(idx);

                      return (
                        <TouchableOpacity
                          key={`${q.id}-${idx}`}
                          onPress={() => {
                            if (q.kind === "single_choice") {
                              vm.setAnswer(q.id, {
                                kind: "single_choice",
                                value: idx,
                              });
                            } else {
                              vm.toggleMulti(q.id, idx);
                            }
                          }}
                          style={[
                            styles.optionRow,
                            selected && styles.optionRowOn,
                          ]}
                          activeOpacity={0.9}
                        >
                          <Text
                            style={[
                              styles.optionText,
                              selected && styles.optionTextOn,
                            ]}
                          >
                            {opt || `Option ${idx + 1}`}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          }

          return null;
        })}

        <TouchableOpacity
          onPress={vm.onSubmit}
          disabled={vm.submitting}
          style={[styles.submitBtn, vm.submitting && { opacity: 0.6 }]}
          activeOpacity={0.9}
        >
          <Text style={styles.submitText}>
            {vm.submitting ? "שולח..." : "שליחה"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: 16,
    paddingTop: 36,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },
  page: {
    width: "100%",
    maxWidth: Platform.OS === "web" ? 720 : undefined,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.10)",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#FFFFFF",
  },
  textInput: {
    marginTop: 10,
    minHeight: 80,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.12)",
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontWeight: "700",
  },
  row: { flexDirection: "row", gap: 10, marginTop: 12, flexWrap: "wrap" },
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
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.12)",
    backgroundColor: "#fff",
  },
  optionRowOn: { borderColor: "#7B2EFF", backgroundColor: "#F3ECFF" },
  optionText: { fontWeight: "900", color: "#333" },
  optionTextOn: { color: "#4B1DB3" },
  submitBtn: {
    marginTop: 6,
    backgroundColor: "#7B2EFF",
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
  },
  submitText: { color: "#fff", fontWeight: "900", fontSize: 16 },

  linkRow: {
    paddingVertical: 10,
  },
  linkText: {
    fontWeight: "900",
    color: "#4B1DB3",
  },
  smallBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#7B2EFF",
    alignItems: "center",
  },
  smallBtnText: { color: "#fff", fontWeight: "900" },
});
