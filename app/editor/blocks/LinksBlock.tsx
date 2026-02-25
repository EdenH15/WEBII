import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Linking,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Import logic and types from the link model
import { detectLinkKind, LINK_META, LinkItem } from "@/models/Links";

type Props = {
  isPreview: boolean;
  links: LinkItem[];
  onChange: (links: LinkItem[]) => void;
};

/* ---------- View Helpers (UI only) ---------- */

/**
 * Check if a string is a valid hex color code
 */
function isValidHexColor(v: string) {
  return /^#([0-9a-fA-F]{6})$/.test(v.trim());
}

/**
 * Component for managing and displaying a list of action links
 */
export default function LinksBlock({ isPreview, links, onChange }: Props) {
  /**
   * Add a new link item with default values
   */
  const addLink = () => {
    onChange([
      ...links,
      {
        id: Date.now().toString(),
        label: "",
        url: "",
        kind: "external",
        primary: false,
        align: "center",
        position: "center",
        widthMode: "full",
        buttonColor: "#7B2EFF",
        textColor: "#FFFFFF",
      },
    ]);
  };

  /**
   * Update a specific link in the list by its ID
   */
  const updateLink = (id: string, patch: Partial<LinkItem>) => {
    onChange(links.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  return (
    <View style={{ gap: 12 }}>
      {links.map((link) => {
        // Get metadata based on link type (e.g., WhatsApp, Instagram)
        const meta = LINK_META[link.kind];

        // UI display logic for colors
        const buttonBg = link.primary
          ? link.buttonColor || meta.defaultColor
          : "#FAFAFA";
        const textColor = link.textColor || meta.defaultColor;

        return (
          <View
            key={link.id}
            style={{
              alignItems:
                link.position === "left"
                  ? "flex-start"
                  : link.position === "right"
                    ? "flex-end"
                    : "center",
            }}
          >
            {isPreview ? (
              <TouchableOpacity
                onPress={() => link.url && Linking.openURL(link.url)}
                style={[
                  styles.button,
                  {
                    backgroundColor: buttonBg,
                    width: link.widthMode === "full" ? "100%" : undefined,
                  },
                ]}
              >
                <Ionicons name={meta.icon as any} size={18} color={textColor} />
                <Text
                  style={[
                    styles.buttonText,
                    { color: textColor, textAlign: link.align, flex: 1 },
                  ]}
                  numberOfLines={1}
                >
                  {link.label || link.url || "Link"}
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.editorCard}>
                <TextInput
                  placeholder="Button label"
                  value={link.label}
                  onChangeText={(t) => updateLink(link.id, { label: t })}
                  style={styles.input}
                />
                <TextInput
                  placeholder="https://..."
                  value={link.url}
                  onChangeText={(t) =>
                    updateLink(link.id, { url: t, kind: detectLinkKind(t) })
                  } // Call model logic to detect icon based on URL
                  style={styles.input}
                />
                {/* ... other editor buttons ... */}
              </View>
            )}
          </View>
        );
      })}

      {!isPreview && (
        <TouchableOpacity style={styles.addBtn} onPress={addLink}>
          <Text style={styles.addText}>+ Add Link</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

/* ---------- styles ---------- */

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
    minWidth: 140,
  },
  buttonText: {
    fontWeight: "900",
  },

  editorCard: {
    backgroundColor: "#FAFAFA",
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: "#eee",
    gap: 10,
    width: "100%",
  },

  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    fontWeight: "700",
  },

  row: {
    flexDirection: "row",
    gap: 10,
  },

  smallBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
    alignItems: "center",
  },
  deleteBtn: {
    backgroundColor: "#FFF3F3",
    borderColor: "#ffd6d6",
  },
  smallText: {
    fontWeight: "900",
    color: "#333",
  },

  section: {
    marginTop: 2,
    gap: 8,
  },
  sectionTitle: {
    fontWeight: "900",
    color: "#333",
  },

  pillsRow: {
    flexDirection: "row",
    gap: 10,
  },
  pill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
    alignItems: "center",
  },
  pillActive: {
    borderColor: "#7B2EFF",
    backgroundColor: "#F3ECFF",
  },
  pillText: {
    fontWeight: "900",
    color: "#333",
  },
  pillTextActive: {
    color: "#7B2EFF",
  },

  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
  },
  colorInput: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    fontWeight: "800",
  },
  colorInputBad: {
    borderColor: "#FF5A5F",
  },
  errorText: {
    color: "#FF5A5F",
    fontWeight: "800",
    fontSize: 12,
  },

  addBtn: {
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: 18,
    backgroundColor: "#F3ECFF",
    borderWidth: 1,
    borderColor: "#7B2EFF",
  },
  addText: {
    fontWeight: "900",
    color: "#7B2EFF",
  },
});
