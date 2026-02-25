import React, { useMemo } from "react";
import { StyleSheet, Text, TextInput, TextStyle, View } from "react-native";

// Import models from the new files (3 levels up)
import { BlockStyle } from "../../../models/BlockStyles";
import { ContentValue } from "../../../models/Content";

import BlockStyleEditor from "./BlockStyleEditor";

type Props = {
  isPreview: boolean;
  // Use types from the models
  content: ContentValue["content"];
  style: ContentValue["style"];
  onChangeContent: (t: string) => void;
  onChangeStyle: (patch: Partial<BlockStyle>) => void;
};

/**
 * Component for displaying and editing content blocks
 */
export default function ContentBlock({
  isPreview,
  content,
  style,
  onChangeContent,
  onChangeStyle,
}: Props) {
  // Display logic for the card container
  const cardStyle = useMemo(
    () => ({
      backgroundColor: style.backgroundColor,
      borderRadius: style.borderRadius,
      borderWidth: style.borderOn ? 1 : 0,
      borderColor: "#eee",
      paddingHorizontal: 14,
      paddingVertical: 14,
      marginBottom: 10,
    }),
    [style.backgroundColor, style.borderRadius, style.borderOn],
  );

  // Text appearance logic
  const textStyle = useMemo<TextStyle>(
    () => ({
      fontSize: style.fontSize,
      fontWeight: style.bold ? "800" : "500",
      color: style.textColor,
      textAlign: style.align,
      lineHeight: Math.round(style.fontSize * 1.35),
    }),
    [style.fontSize, style.bold, style.textColor, style.align],
  );

  return (
    <View>
      <View style={[styles.cardBase, cardStyle]}>
        {isPreview ? (
          <Text style={textStyle}>{content || ""}</Text>
        ) : (
          <TextInput
            value={content}
            onChangeText={onChangeContent}
            placeholder="Write your content..."
            placeholderTextColor="#999"
            multiline
            style={[styles.input, textStyle]}
          />
        )}
      </View>

      {/* Show style editor only when not in preview mode */}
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

const styles = StyleSheet.create({
  cardBase: { backgroundColor: "#fff" },
  input: { minHeight: 60, padding: 0 },
});
