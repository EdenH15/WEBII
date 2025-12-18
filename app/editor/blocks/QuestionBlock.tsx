import React, { useMemo } from 'react';
import { StyleSheet, Text, TextInput, TextStyle, TouchableOpacity, View } from 'react-native';
import type { BlockStyle } from '../editorTypes';
import BlockStyleEditor from './BlockStyleEditor';

type QuestionKind = 'yes_no' | 'single_choice' | 'multi_choice' | 'free_text' | 'rating';

type Props = {
  isPreview: boolean;

  kind: QuestionKind;
  label: string;
  options?: string[];
  required: boolean;
  style: BlockStyle;

  // ui
  isStyleOpen: boolean;
  onToggleStyle: () => void;

  // actions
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
  options,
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
  const cardStyle = useMemo(
    () => ({
      backgroundColor: style.backgroundColor,
      borderRadius: style.borderRadius,
      borderWidth: style.borderOn ? 1 : 0,
      borderColor: '#eee',
      padding: 14,
      overflow: 'hidden' as const,
    }),
    [style.backgroundColor, style.borderRadius, style.borderOn]
  );

  // ✅ this is what makes R feel "real" on inputs/options too
  const innerRadius = Math.max(0, style.borderRadius - 6);


  const textStyle = useMemo<TextStyle>(
    () => ({
      fontSize: style.fontSize,
      fontWeight: (style.bold ? '900' : '700') as TextStyle['fontWeight'],
      color: style.textColor,
      textAlign: style.align,
    }),
    [style.bold, style.fontSize, style.textColor, style.align]
  );

  const kindLabel =
    kind === 'yes_no'
      ? 'Yes / No'
      : kind === 'single_choice'
      ? 'Single choice'
      : kind === 'multi_choice'
      ? 'Multiple choice'
      : kind === 'free_text'
      ? 'Free text'
      : 'Rating';

  const isChoice = kind === 'single_choice' || kind === 'multi_choice';

  return (
    <View style={cardStyle}>
      {/* header row */}
      <View style={q.rowBetween}>
        <Text style={q.kind}>{kindLabel}</Text>

        {!isPreview && (
          <TouchableOpacity
            onPress={onToggleStyle}
            activeOpacity={0.9}
            style={[q.styleBtn, isStyleOpen && q.styleBtnOn]}
          >
            <Text style={q.styleBtnText}>🎨</Text>
          </TouchableOpacity>
        )}
      </View>

      {!isPreview && (
        <View style={q.toolsRow}>
          <TouchableOpacity
            onPress={onToggleRequired}
            activeOpacity={0.9}
            style={[q.reqPill, required ? q.reqOn : q.reqOff]}
          >
            <Text style={q.reqText}>{required ? 'Required ✓' : 'Optional'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* style palette */}
      {!isPreview && isStyleOpen && (
        <View style={q.paletteBox}>
          <BlockStyleEditor
            value={style}
            onChange={onChangeStyle}
            showCardControls={true}
            showOptionColor={true}
          />
        </View>
      )}

      {/* label */}
      {isPreview ? (
        <Text style={[q.previewQuestion, textStyle]}>
          {label?.trim() ? label : 'Question'}
          {required ? <Text style={{ color: '#7B2EFF' }}> *</Text> : null}
        </Text>
      ) : (
        <TextInput
          placeholder={required ? 'Type your question... *' : 'Type your question...'}
          placeholderTextColor="#999"
          value={label}
          onChangeText={onChangeLabel}
          style={[q.labelInput, { borderRadius: innerRadius }, textStyle]}
        />
      )}

      {/* answers */}
      {kind === 'free_text' ? (
        <View style={[q.freeTextBox, { borderRadius: innerRadius }]}>
          <Text style={[q.freeTextHint, { textAlign: style.align as any }]}>
            {isPreview ? 'User will type here…' : 'Free text answer'}
          </Text>
        </View>
      ) : (
        <View style={{ marginTop: 10, gap: 10 }}>
          {(options ?? []).map((opt, idx) => {
            const showRemove = !isPreview && isChoice && (options?.length ?? 0) > 1;

            return (
              <View key={`${idx}`} style={q.optionRow}>
                {isPreview ? (
                  <Text
                    style={[
                      q.previewOption,
                      {
                        backgroundColor: style.optionBackColor,
                        borderRadius: innerRadius,
                      },
                      textStyle,
                    ]}
                  >
                    {opt}
                  </Text>
                ) : (
                  <TextInput
                    value={opt}
                    onChangeText={(t) => onChangeOption(idx, t)}
                    style={[
                      q.optionInput,
                      {
                        backgroundColor: style.optionBackColor,
                        borderRadius: innerRadius,
                      },
                      textStyle,
                    ]}
                  />
                )}

                {showRemove && (
                  <TouchableOpacity
                    onPress={() => onRemoveOption(idx)}
                    activeOpacity={0.85}
                    style={q.optRemoveBtn}
                  >
                    <Text style={q.optRemoveText}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}

          {!isPreview && isChoice && (
            <TouchableOpacity onPress={onAddOption} style={q.addOptionBtn} activeOpacity={0.9}>
              <Text style={q.addOptionText}>+ Add option</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const q = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kind: {
    fontWeight: '900',
    color: '#333',
  },
  styleBtn: {
    width: 40,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  styleBtnOn: {
    borderColor: '#7B2EFF',
    backgroundColor: '#F3ECFF',
  },
  styleBtnText: { fontSize: 16 },

  toolsRow: { marginTop: 10, marginBottom: 8, flexDirection: 'row' },

  reqPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  reqOn: { backgroundColor: '#F3ECFF', borderColor: '#7B2EFF' },
  reqOff: { backgroundColor: '#F6F6F6', borderColor: '#ddd' },
  reqText: { fontWeight: '800', color: '#333', fontSize: 12 },

  paletteBox: {
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },

  previewQuestion: { fontWeight: '800', color: '#222', marginTop: 6 },

  labelInput: {
    marginTop: 10,
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },

  optionRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  optionInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  previewOption: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },

  optRemoveBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#FFF3F3',
    borderWidth: 1,
    borderColor: '#ffd6d6',
  },
  optRemoveText: { fontWeight: '900', color: '#B00020' },

  addOptionBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3ECFF',
    borderWidth: 1,
    borderColor: '#7B2EFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    marginTop: 2,
  },
  addOptionText: { color: '#7B2EFF', fontWeight: '900' },

  freeTextBox: {
    marginTop: 10,
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#eee',
  },
  freeTextHint: { color: '#666', fontWeight: '700' },
});
