import React, { useMemo, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  TouchableOpacity,
  View,
} from "react-native";
import type { BlockStyle } from "../editorTypes";
import BlockStyleEditor from "./BlockStyleEditor";

type QuestionKind =
  | "yes_no"
  | "single_choice"
  | "multi_choice"
  | "free_text"
  | "rating";

type Props = {
  isPreview: boolean;

  kind: QuestionKind;
  label: string;
  options?: string[];
  required: boolean;
  style: BlockStyle;

  isStyleOpen: boolean;
  onToggleStyle: () => void;

  onChangeLabel: (t: string) => void;
  onToggleRequired: () => void;
  onChangeStyle: (patch: Partial<BlockStyle>) => void;

  onChangeOption: (idx: number, t: string) => void;
  onAddOption: () => void;
  onRemoveOption: (idx: number) => void;
};

export default function QuestionBlock({
  isPreview,
  kind,
  label,
  options = [],
  required,
  style,
  isStyleOpen,
  onToggleStyle,
  onChangeLabel,
  onToggleRequired,
  onChangeStyle,
  onChangeOption,
  onAddOption,
  onRemoveOption,
}: Props) {
  /* ---------------- Preview (fake answers) ---------------- */

  const [previewValue, setPreviewValue] = useState<number | number[] | null>(
    kind === "multi_choice" ? [] : null,
  );

  const toggleMulti = (idx: number) => {
    if (!Array.isArray(previewValue)) return;
    setPreviewValue(
      previewValue.includes(idx)
        ? previewValue.filter((i) => i !== idx)
        : [...previewValue, idx],
    );
  };

  /* ---------------- Direction ---------------- */

  const isRTL = style.align === "right";
  const isCenter = style.align === "center";

  /* ---------------- Styles ---------------- */

  const cardStyle = useMemo(
    () => ({
      backgroundColor: style.backgroundColor,
      borderRadius: style.borderRadius,
      borderWidth: style.borderOn ? 1 : 0,
      borderColor: "#eee",
      padding: 14,
    }),
    [style],
  );

  const innerRadius = Math.max(0, style.borderRadius - 6);

  const textStyle = useMemo<TextStyle>(
    () => ({
      fontSize: style.fontSize,
      fontWeight: style.bold ? "800" : "600",
      color: style.textColor,
      textAlign: style.align,
    }),
    [style],
  );

  const isChoice =
    kind === "single_choice" || kind === "multi_choice" || kind === "yes_no";

  /* ---------------- Render ---------------- */

  return (
    <View style={cardStyle}>
      {/* Header */}
      <View style={q.rowBetween}>
        {!isPreview && <Text style={q.kind}>{kind.replace("_", " ")}</Text>}

        {!isPreview && (
          <TouchableOpacity onPress={onToggleStyle} style={q.styleBtn}>
            <Text>🎨</Text>
          </TouchableOpacity>
        )}
      </View>

      {!isPreview && (
        <TouchableOpacity
          onPress={onToggleRequired}
          style={[q.reqPill, required && q.reqOn]}
        >
          <Text>{required ? "Required ✓" : "Optional"}</Text>
        </TouchableOpacity>
      )}

      {!isPreview && isStyleOpen && (
        <View style={q.paletteBox}>
          <BlockStyleEditor
            value={style}
            onChange={onChangeStyle}
            showCardControls
            showOptionColor
          />
        </View>
      )}

      {/* Label */}
      {isPreview ? (
        <Text style={[q.previewLabel, textStyle]}>
          {label || "Question"}
          {required && <Text style={{ color: "#7B2EFF" }}> *</Text>}
        </Text>
      ) : (
        <TextInput
          value={label}
          onChangeText={onChangeLabel}
          placeholder="Type your question..."
          style={[q.labelInput, { borderRadius: innerRadius }, textStyle]}
        />
      )}

      {/* Answers */}
      {kind === "free_text" ? (
        <View style={[q.freeTextBox, { borderRadius: innerRadius }]}>
          <Text style={q.freeTextHint}>User will type here…</Text>
        </View>
      ) : kind === "rating" ? (
        <View
          style={[
            q.ratingRow,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          {[1, 2, 3, 4, 5].map((n) => {
            const active = previewValue === n;
            return (
              <TouchableOpacity
                key={n}
                onPress={() => setPreviewValue(n)}
                style={[q.ratingDot, active && q.ratingDotOn]}
              >
                <Text style={{ color: active ? "#fff" : "#666" }}>{n}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : (
        <View style={{ marginTop: 10 }}>
          {options.map((opt, idx) => {
            const selected =
              kind === "single_choice"
                ? previewValue === idx
                : Array.isArray(previewValue) && previewValue.includes(idx);

            return (
              <TouchableOpacity
                key={idx}
                style={[
                  q.optionRow,
                  {
                    flexDirection: isCenter
                      ? "column"
                      : isRTL
                        ? "row-reverse"
                        : "row",
                    justifyContent: isCenter ? "center" : "flex-start",
                    alignItems: "center",
                  },
                ]}
                onPress={() => {
                  if (kind === "single_choice") setPreviewValue(idx);
                  if (kind === "multi_choice") toggleMulti(idx);
                }}
              >
                <View
                  style={[
                    q.selector,
                    kind === "single_choice" && q.radio,
                    selected && q.selectorOn,
                  ]}
                />

                {isPreview ? (
                  <Text style={[q.optionText, textStyle]}>{opt}</Text>
                ) : (
                  <TextInput
                    value={opt}
                    onChangeText={(t) => onChangeOption(idx, t)}
                    style={[q.optionInput, textStyle]}
                  />
                )}

                {!isPreview && kind !== "yes_no" && options.length > 1 && (
                  <TouchableOpacity onPress={() => onRemoveOption(idx)}>
                    <Text style={{ color: "#B00020" }}>✕</Text>
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            );
          })}

          {!isPreview && kind !== "yes_no" && (
            <TouchableOpacity onPress={onAddOption} style={q.addOptionBtn}>
              <Text style={q.addOptionText}>+ Add option</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

/* ---------------- Styles ---------------- */

const q = StyleSheet.create({
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  kind: { fontWeight: "800" },

  styleBtn: {
    padding: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },

  reqPill: {
    marginTop: 8,
    padding: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
    alignSelf: "flex-start",
  },
  reqOn: {
    backgroundColor: "#F3ECFF",
    borderColor: "#7B2EFF",
  },

  paletteBox: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    padding: 10,
  },

  previewLabel: {
    marginTop: 10,
    fontWeight: "800",
  },

  labelInput: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#eee",
    padding: 10,
  },

  optionRow: {
    gap: 10,
    marginBottom: 8,
  },

  selector: {
    width: 18,
    height: 18,
    borderWidth: 2,
    borderColor: "#999",
    borderRadius: 4,
  },
  radio: {
    borderRadius: 9,
  },
  selectorOn: {
    backgroundColor: "#7B2EFF",
    borderColor: "#7B2EFF",
  },

  optionText: { flex: 1 },
  optionInput: {
    flex: 1,
    borderBottomWidth: 1,
    borderColor: "#ddd",
  },

  addOptionBtn: {
    marginTop: 6,
    padding: 8,
  },
  addOptionText: {
    color: "#7B2EFF",
    fontWeight: "800",
  },

  freeTextBox: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#eee",
    padding: 12,
  },
  freeTextHint: { color: "#666" },

  ratingRow: {
    gap: 10,
    marginTop: 10,
  },
  ratingDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#ccc",
    alignItems: "center",
    justifyContent: "center",
  },
  ratingDotOn: {
    backgroundColor: "#7B2EFF",
    borderColor: "#7B2EFF",
  },
});
