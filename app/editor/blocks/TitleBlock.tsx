import React, { useMemo } from 'react';
import { StyleSheet, Text, TextInput, TextStyle, View } from 'react-native';
import type { BlockStyle } from '../editorTypes';
import BlockStyleEditor from './BlockStyleEditor';


type Props = {
  isPreview: boolean;
  title: string;
  style: BlockStyle;
  onChangeTitle: (t: string) => void;
  onChangeStyle: (patch: Partial<BlockStyle>) => void;
};

export default function TitleBlock({
  isPreview,
  title,
  style,
  onChangeTitle,
  onChangeStyle,
}: Props) {
  const titleTextStyle = useMemo<TextStyle>(
    () => ({
      fontSize: style.fontSize,
      fontWeight: (style.bold ? '900' : '700') as TextStyle['fontWeight'],
      color: style.textColor,
      textAlign: style.align,
    }),
    [style.bold, style.fontSize, style.textColor, style.align]
  );

  const cardStyle = {
    backgroundColor: style.backgroundColor,
    borderRadius: style.borderRadius,
    borderWidth: style.borderOn ? 1 : 0,
  };

  return (
    <View>
      {/* TITLE */}
      {isPreview ? (
  <View style={[s.titlePreviewBox, cardStyle]}>
    <Text style={[titleTextStyle]}>
      {title?.trim() ? title : 'Untitled'}
    </Text>
  </View>
) : (
  <TextInput
    placeholder="Click to edit title"
    placeholderTextColor="#999"
    value={title}
    onChangeText={onChangeTitle}
    style={[s.titleInput, cardStyle, titleTextStyle]}
  />
)}

      {/* STYLE EDITOR (replaces toolbar+color modal) */}
      {!isPreview && (
        <BlockStyleEditor
  value={style}
  onChange={onChangeStyle}
  showCardControls={true}
  showOptionColor={false}
/>


      )}
    </View>
  );
}

const s = StyleSheet.create({
  titleInput: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderColor: '#eee',
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  titlePreviewBox: {
  paddingHorizontal: 14,
  paddingVertical: 14,
  borderColor: '#eee',
  marginBottom: 10,
},

});
