import { useLandingEditorViewModel } from "@/viewModels/LandingEditorViewModel";
import React from "react";
import { Text, TouchableOpacity } from "react-native";
import BaseEditor, { styles } from "./BaseEditor";

/**
 * View component for the Landing Page editor
 */
export default function LandingEditorView({
  page,
  templateId,
  startPreview = false,
  readOnly = false,
}: {
  page?: any;
  templateId: string;
  startPreview?: boolean;
  readOnly?: boolean;
}) {
  // Initialize the logic via the View Model
  const vm = useLandingEditorViewModel({ page, templateId });

  return (
    <BaseEditor
      blocks={vm.blocks}
      setBlocks={vm.setBlocks}
      readOnly={readOnly}
      showAddMenu={vm.showAddMenu}
      setShowAddMenu={vm.setShowAddMenu}
      renderItem={vm.renderItem as any}
      // Render the menu items provided by the View Model
      renderAddMenu={() => (
        <>
          {vm.addMenuItems.map((item) => (
            <TouchableOpacity
              key={item.key}
              style={styles.modalItem}
              onPress={item.onPress}
            >
              <Text style={styles.modalItemText}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </>
      )}
      emptyText="Start building your Landing page"
      onFinish={vm.onFinish}
      pageId={vm.pageId}
    />
  );
}
