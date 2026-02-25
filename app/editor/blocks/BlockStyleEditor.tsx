import React, { useMemo, useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Import styles and alignment types from the model
import { BlockStyle, TextAlign } from "../../../models/BlockStyles";

type Props = {
  value: BlockStyle;
  onChange: (patch: Partial<BlockStyle>) => void;
  showCardControls?: boolean;
  showOptionColor?: boolean;
};

type ColorKind = "text" | "card" | "option";

/**
 * Editor component for changing block styles like colors, fonts, and alignment
 */
export default function BlockStyleEditor({
  value,
  onChange,
  showCardControls = true,
  showOptionColor = false,
}: Props) {
  const [showColor, setShowColor] = useState<null | ColorKind>(null);
  const [hexDraft, setHexDraft] = useState("");

  // Define alignment options for the buttons
  const alignBtns: Array<{ key: TextAlign; label: string }> = useMemo(
    () => [
      { key: "left", label: "⇤" },
      { key: "center", label: "⇔" },
      { key: "right", label: "⇥" },
    ],
    [],
  );

  /**
   * Opens the color picker modal for a specific type
   */
  const openColor = (kind: ColorKind) => {
    const initial =
      kind === "text"
        ? value.textColor
        : kind === "option"
          ? value.optionBackColor
          : value.backgroundColor;

    setHexDraft(initial);
    setShowColor(kind);
  };

  /**
   * Validates and applies the hex color from the input
   */
  const applyHex = () => {
    const fixed = normalizeHex(hexDraft);
    if (!fixed || !showColor) return;

    // Apply color based on the selected target
    if (showColor === "text") onChange({ textColor: fixed });
    if (showColor === "card") onChange({ backgroundColor: fixed });
    if (showColor === "option") onChange({ optionBackColor: fixed });

    setShowColor(null);
  };

  return (
    <View style={s.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.row}
      >
        {showCardControls && (
          <TouchableOpacity
            onPress={() => onChange({ borderOn: !value.borderOn })}
            style={[s.btn, value.borderOn && s.btnOn]}
            activeOpacity={0.9}
          >
            <Text style={s.btnText}>□</Text>
          </TouchableOpacity>
        )}

        {/* Render alignment toggle buttons */}
        {alignBtns.map((a) => (
          <TouchableOpacity
            key={a.key}
            onPress={() => onChange({ align: a.key })}
            style={[s.btn, value.align === a.key && s.btnOn]}
            activeOpacity={0.9}
          >
            <Text style={s.btnText}>{a.label}</Text>
          </TouchableOpacity>
        ))}

        {showCardControls && (
          <>
            <TouchableOpacity
              onPress={() =>
                onChange({ borderRadius: Math.max(0, value.borderRadius - 2) })
              }
              style={s.btn}
              activeOpacity={0.9}
            >
              <Text style={s.btnText}>R-</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                onChange({ borderRadius: Math.min(36, value.borderRadius + 2) })
              }
              style={s.btn}
              activeOpacity={0.9}
            >
              <Text style={s.btnText}>R+</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.row}
      >
        <TouchableOpacity
          onPress={() =>
            onChange({ fontSize: Math.max(12, value.fontSize - 2) })
          }
          style={s.btn}
          activeOpacity={0.9}
        >
          <Text style={s.btnText}>A-</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            onChange({ fontSize: Math.min(44, value.fontSize + 2) })
          }
          style={s.btn}
          activeOpacity={0.9}
        >
          <Text style={s.btnText}>A+</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onChange({ bold: !value.bold })}
          style={[s.btn, value.bold && s.btnOn]}
          activeOpacity={0.9}
        >
          <Text style={s.btnText}>B</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Color picking row */}
      <View style={s.colorRow}>
        <ColorPick
          label="Text"
          color={value.textColor}
          onPress={() => openColor("text")}
        />
        <ColorPick
          label="Block"
          color={value.backgroundColor}
          onPress={() => openColor("card")}
        />

        {showOptionColor && (
          <ColorPick
            label="Option"
            color={value.optionBackColor}
            onPress={() => openColor("option")}
          />
        )}
      </View>

      {/* Modal for manual hex input */}
      <Modal transparent animationType="fade" visible={!!showColor}>
        <TouchableOpacity
          style={s.overlay}
          onPress={() => setShowColor(null)}
          activeOpacity={1}
        >
          <View style={s.modal}>
            <Text style={s.modalTitle}>Pick color</Text>

            <View style={s.hexRow}>
              <View
                style={[
                  s.previewSwatch,
                  { backgroundColor: normalizeHex(hexDraft) || "#FFFFFF" },
                ]}
              />
              <TextInput
                value={hexDraft}
                onChangeText={setHexDraft}
                placeholder="#RRGGBB"
                autoCapitalize="none"
                style={s.hexInput}
              />
            </View>

            <TouchableOpacity
              onPress={applyHex}
              style={s.applyBtn}
              activeOpacity={0.9}
            >
              <Text style={s.applyBtnText}>Apply</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

/**
 * Small component to display color label and a clickable circle
 */
function ColorPick({
  label,
  color,
  onPress,
}: {
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <View style={s.colorPick}>
      <Text style={s.colorLabel}>{label}</Text>
      <TouchableOpacity
        onPress={onPress}
        style={[s.colorDot, { backgroundColor: color }]}
        activeOpacity={0.9}
      />
    </View>
  );
}

/**
 * Normalizes input string into a standard uppercase hex format
 */
function normalizeHex(input: string) {
  const raw = (input || "").trim();
  if (!raw) return null;
  const v = raw.startsWith("#") ? raw.slice(1) : raw;
  // Check if string is a valid 6-character hex
  if (!/^[0-9a-fA-F]{6}$/.test(v)) return null;
  return `#${v.toUpperCase()}`;
}

const s = StyleSheet.create({
  wrap: { marginTop: 10, gap: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingRight: 6 },
  btn: {
    minWidth: 44,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
  },
  btnOn: { borderColor: "#7B2EFF", backgroundColor: "#F3ECFF" },
  btnText: { fontWeight: "900", color: "#333" },
  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
  },
  colorPick: { flexDirection: "row", alignItems: "center", gap: 10 },
  colorLabel: { fontWeight: "900", color: "#555" },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    padding: 20,
  },
  modal: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#eee",
  },
  modalTitle: {
    fontWeight: "900",
    fontSize: 16,
    marginBottom: 10,
    textAlign: "center",
  },
  hexRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  previewSwatch: {
    width: 34,
    height: 34,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#eee",
  },
  hexInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#FAFAFA",
    fontWeight: "800",
  },
  applyBtn: {
    marginTop: 10,
    backgroundColor: "#7B2EFF",
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
  },
  applyBtnText: { color: "#fff", fontWeight: "900" },
});
