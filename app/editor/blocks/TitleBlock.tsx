import React, { useMemo } from "react";
import { StyleSheet, Text, TextInput, TextStyle, View } from "react-native";

// Import styles and values from models (3 levels up)
import { BlockStyle } from "../../../models/BlockStyles";
import { TitleValue } from "../../../models/Title";

import BlockStyleEditor from "./BlockStyleEditor";

type Props = {
  isPreview: boolean;
  title: TitleValue["title"]; // Use model type
  style: TitleValue["style"]; // Use model type
  onChangeTitle: (t: string) => void;
  onChangeStyle: (patch: Partial<BlockStyle>) => void;
};

/**
 * Component for displaying and editing a title block
 */
export default function TitleBlock({
  isPreview,
  title,
  style,
  onChangeTitle,
  onChangeStyle,
}: Props) {
  // Calculate text style based on model values
  const titleTextStyle = useMemo<TextStyle>(
    () => ({
      fontSize: style.fontSize,
      fontWeight: (style.bold ? "900" : "700") as TextStyle["fontWeight"],
      color: style.textColor,
      textAlign: style.align,
    }),
    [style.bold, style.fontSize, style.textColor, style.align],
  );

  // Define the main box appearance
  const cardStyle = {
    backgroundColor: style.backgroundColor,
    borderRadius: style.borderRadius,
    borderWidth: style.borderOn ? 1 : 0,
  };

  return (
    <View>
      {/* Show static text in preview mode or input field in edit mode */}
      {isPreview ? (
        <View style={[s.titlePreviewBox, cardStyle]}>
          <Text style={[titleTextStyle]}>
            {title?.trim() ? title : "Untitled"}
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

      {/* Show style editor controls only during editing */}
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
    borderColor: "#eee",
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  titlePreviewBox: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderColor: "#eee",
    marginBottom: 10,
  },
});
