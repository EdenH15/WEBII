import React, { useMemo, useState } from 'react';
import {
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TextStyle,
    TouchableOpacity,
    View,
} from 'react-native';

export type TitleAlign = 'left' | 'center' | 'right';

export type TitleStyle = {
  bold: boolean;
  fontSize: number;
  color: string;
  align: TitleAlign;
  border: boolean;
};

type Props = {
  isPreview: boolean;
  title: string;
  style: TitleStyle;
  onChangeTitle: (t: string) => void;
  onChangeStyle: (patch: Partial<TitleStyle>) => void;
};

export default function TitleBlock({
  isPreview,
  title,
  style,
  onChangeTitle,
  onChangeStyle,
}: Props) {
  const [showColor, setShowColor] = useState(false);
  const [hexDraft, setHexDraft] = useState(style.color);

  const titleTextStyle = useMemo<TextStyle>(
  () => ({
    fontSize: style.fontSize,
    fontWeight: (style.bold ? '900' : '700') as TextStyle['fontWeight'],
    color: style.color,
    textAlign: style.align,
  }),
  [style.bold, style.fontSize, style.color, style.align]
);


  const applyHex = () => {
    const fixed = normalizeHex(hexDraft);
    if (!fixed) return;
    onChangeStyle({ color: fixed });
    setShowColor(false);
  };

  return (
    <View>
      {/* TOOLBAR */}
      {!isPreview && (
        <>
          {/* ✅ Row 1: Border + Align */}
          <View style={s.toolbarRow}>
            {/* Border toggle */}
            <TouchableOpacity
              onPress={() => onChangeStyle({ border: !style.border })}
              style={[s.toolBtn, style.border && s.toolBtnOn]}
              activeOpacity={0.9}
            >
              <Text style={s.toolText}>□</Text>
            </TouchableOpacity>

            {/* Align left */}
            <TouchableOpacity
              onPress={() => onChangeStyle({ align: 'left' })}
              style={[s.toolBtn, style.align === 'left' && s.toolBtnOn]}
              activeOpacity={0.9}
            >
              <Text style={s.toolText}>⇤</Text>
            </TouchableOpacity>

            {/* Align center */}
            <TouchableOpacity
              onPress={() => onChangeStyle({ align: 'center' })}
              style={[s.toolBtn, style.align === 'center' && s.toolBtnOn]}
              activeOpacity={0.9}
            >
              <Text style={s.toolText}>⇔</Text>
            </TouchableOpacity>

            {/* Align right */}
            <TouchableOpacity
              onPress={() => onChangeStyle({ align: 'right' })}
              style={[s.toolBtn, style.align === 'right' && s.toolBtnOn]}
              activeOpacity={0.9}
            >
              <Text style={s.toolText}>⇥</Text>
            </TouchableOpacity>
          </View>

          {/* ✅ Row 2: Size + Color + Bold */}
          <View style={s.toolbarRow}>
            {/* Font size down */}
            <TouchableOpacity
              onPress={() => onChangeStyle({ fontSize: Math.max(14, style.fontSize - 2) })}
              style={s.toolBtn}
              activeOpacity={0.9}
            >
              <Text style={s.toolText}>A−</Text>
            </TouchableOpacity>

            {/* Font size up */}
            <TouchableOpacity
              onPress={() => onChangeStyle({ fontSize: Math.min(54, style.fontSize + 2) })}
              style={s.toolBtn}
              activeOpacity={0.9}
            >
              <Text style={s.toolText}>A+</Text>
            </TouchableOpacity>

            {/* Color */}
            <TouchableOpacity
              onPress={() => {
                setHexDraft(style.color);
                setShowColor(true);
              }}
              style={[s.colorDot, { backgroundColor: style.color }]}
              activeOpacity={0.9}
            />

            {/* Bold */}
            <TouchableOpacity
              onPress={() => onChangeStyle({ bold: !style.bold })}
              style={[s.toolBtn, style.bold && s.toolBtnOn]}
              activeOpacity={0.9}
            >
              <Text style={s.toolText}>B</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* TITLE */}
      {isPreview ? (
        <Text style={titleTextStyle}>{title?.trim() ? title : 'Untitled'}</Text>
      ) : (
        <TextInput
          placeholder="Click to edit title"
          placeholderTextColor="#999"
          value={title}
          onChangeText={onChangeTitle}
          style={[
            s.titleInput,
            !style.border && s.titleInputBorderless,
            titleTextStyle,
          ]}
        />
      )}

      {/* COLOR MODAL */}
      <Modal transparent animationType="fade" visible={showColor}>
        <TouchableOpacity
          style={s.overlay}
          activeOpacity={1}
          onPress={() => setShowColor(false)}
        >
          <View style={s.colorBox}>
            <Text style={s.colorTitle}>Choose color (HEX)</Text>

            <View style={s.hexRow}>
              <View
                style={[
                  s.previewSwatch,
                  { backgroundColor: normalizeHex(hexDraft) || '#fff' },
                ]}
              />
              <TextInput
                value={hexDraft}
                onChangeText={setHexDraft}
                placeholder="#7B2EFF"
                placeholderTextColor="#999"
                autoCapitalize="none"
                style={s.hexInput}
              />
            </View>

            <View style={s.colorActions}>
              <TouchableOpacity
                style={[s.actionBtn, s.cancelBtn]}
                onPress={() => setShowColor(false)}
              >
                <Text style={s.actionText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.actionBtn, s.applyBtn]}
                onPress={applyHex}
              >
                <Text style={[s.actionText, { color: '#fff' }]}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

function normalizeHex(input: string) {
  const t = (input || '').trim();
  if (!t) return null;
  const withHash = t.startsWith('#') ? t : `#${t}`;
  const hex = withHash.toUpperCase();

  if (/^#[0-9A-F]{6}$/.test(hex)) return hex;
  if (/^#[0-9A-F]{3}$/.test(hex)) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  }
  return null;
}

const s = StyleSheet.create({
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  toolBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#F6F6F6',
  },
  toolBtnOn: {
    backgroundColor: '#EDE7FF',
    borderColor: '#7B2EFF',
  },
  toolText: {
    fontWeight: '900',
    color: '#333',
  },
  colorDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  titleInput: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#eee',
    marginBottom: 10,
  },
  titleInputBorderless: {
    borderWidth: 0,
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    padding: 20,
  },
  colorBox: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#eee',
  },
  colorTitle: {
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 12,
  },
  hexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  previewSwatch: {
    width: 38,
    height: 38,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  hexInput: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#eee',
    fontWeight: '800',
  },
  colorActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: '#F6F6F6',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  applyBtn: {
    backgroundColor: '#7B2EFF',
  },
  actionText: {
    fontWeight: '900',
    color: '#333',
  },
});
