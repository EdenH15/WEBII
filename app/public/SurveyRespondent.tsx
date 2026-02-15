import React from "react";
import {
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
  borderOn: false,
  fontSize: 16,
  bold: false,
  textColor: "#222222",
  align: "right",
  optionBackColor: "#F3ECFF",
  backColor: "",
};

export default function SurveyRespondent({ pageId, page }: Props) {
  const vm = useSurveyRespondentViewModel({ pageId, page });

  // helpers UI
  const cardFromStyle = (style: any) => ({
    backgroundColor: style.backgroundColor,
    borderRadius: style.borderRadius,
    borderWidth: style.borderOn ? 1 : 0,
    borderColor: "#eee",
    padding: 14,
    marginBottom: 12,
  });

  const textFromStyle = (style?: BlockStyle) => {
    const st = style ?? DEFAULT_STYLE;
    return {
      fontSize: st.fontSize,
      fontWeight: st.bold ? ("900" as const) : ("700" as const),
      color: st.textColor,
      textAlign: st.align,
      lineHeight: Math.round(st.fontSize * 1.35),
    };
  };

  if (vm.submitted) {
    return (
      <View style={styles.center}>
        <Text style={{ fontWeight: "900", fontSize: 18 }}>Thanks!</Text>
        <Text style={{ marginTop: 8, textAlign: "center" }}>
          Your response was submitted successfully.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.page}>
        {/* title + content */}
        {vm.titleAndContent.map((b: any) => {
          const st: BlockStyle = b?.style ?? DEFAULT_STYLE;

          return (
            <View key={b.id} style={{ marginBottom: 12 }}>
              <Text style={textFromStyle(st)}>
                {b.text?.trim() ? b.text : b.type === "title" ? "Untitled" : ""}
              </Text>
            </View>
          );
        })}

        {/* questions */}
        {vm.questions.map((q: any) => {
          const st: BlockStyle = q?.style ?? DEFAULT_STYLE;
          const a = vm.answers[q.id] as AnswerValue | undefined;

          return (
            <View key={q.id} style={{ marginBottom: 12 }}>
              <Text style={textFromStyle(st)}>
                {q.label?.trim() ? q.label : "Question"}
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
                  placeholder="Type your answer..."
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
                        style={[styles.ratingDot, active && styles.ratingDotOn]}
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
                <View style={{ marginTop: 10, gap: 10 }}>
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
                <View style={{ marginTop: 10, gap: 10 }}>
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
        })}

        <TouchableOpacity
          onPress={vm.onSubmit}
          disabled={vm.submitting}
          style={[styles.submitBtn, vm.submitting && { opacity: 0.6 }]}
          activeOpacity={0.9}
        >
          <Text style={styles.submitText}>
            {vm.submitting ? "Submitting..." : "Submit"}
          </Text>
        </TouchableOpacity>
      </View>
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingTop: 36, backgroundColor: "#FFEFFF" },
  page: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: "#eee",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#FFEFFF",
  },
  textInput: {
    marginTop: 10,
    minHeight: 80,
    borderWidth: 1,
    borderColor: "#eee",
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
    borderColor: "#eee",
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
});
