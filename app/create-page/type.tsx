import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type PageType = "survey" | "landing";

/**
 * Screen for selecting the type of page to create
 */
export default function PageTypeScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<PageType | null>(null);

  // Check if a type is selected to enable confirmation
  const canConfirm = useMemo(() => selected !== null, [selected]);

  /**
   * Navigate to template selection with the chosen type
   */
  const confirm = () => {
    if (!selected) return;
    router.push({
      pathname: "/create-page/template",
      params: { type: selected },
    });
  };

  /**
   * Component for the selectable type card
   */
  const TypeCard = ({
    title,
    subtitle,
    value,
  }: {
    title: string;
    subtitle: string;
    value: PageType;
  }) => {
    const isActive = selected === value;

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => setSelected(value)}
        style={[styles.card, isActive && styles.cardActive]}
      >
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>{title}</Text>
          <View
            style={[styles.radioOuter, isActive && styles.radioOuterActive]}
          >
            {isActive && <View style={styles.radioInner} />}
          </View>
        </View>
        <Text style={styles.cardSub}>{subtitle}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      <Text style={styles.title}>Choose Page Type</Text>
      <Text style={styles.subtitle}>Select what you want to create</Text>

      {/* List of available page types */}
      <View style={{ marginTop: 16, gap: 12 }}>
        <TypeCard
          title="Survey"
          subtitle="Collect answers and responses"
          value="survey"
        />
        <TypeCard
          title="Landing Page"
          subtitle="Show info, images, links and more"
          value="landing"
        />
      </View>

      <TouchableOpacity
        style={[styles.primaryButton, !canConfirm && styles.buttonDisabled]}
        onPress={confirm}
        activeOpacity={0.9}
        disabled={!canConfirm}
      >
        <Text style={styles.primaryButtonText}>Confirm</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()} activeOpacity={0.9}>
        <Text style={styles.linkCenter}>Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFEFFF",
    padding: 24,
    paddingTop: 48,
  },

  logoText: {
    fontSize: 38,
    fontWeight: "800",
    marginBottom: 6,
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
  },
  web: { color: "#FFD84D" },
  ii: { color: "#7B2EFF" },

  title: { fontSize: 22, fontWeight: "800", textAlign: "center", marginTop: 8 },
  subtitle: { textAlign: "center", color: "#666", marginBottom: 6 },

  card: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderWidth: 1,
    borderColor: "rgba(123,46,255,0.18)",
  },
  cardActive: {
    borderColor: "rgba(123,46,255,0.55)",
    backgroundColor: "rgba(255,255,255,0.95)",
  },

  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  cardTitle: { fontSize: 18, fontWeight: "800" },
  cardSub: { marginTop: 6, color: "#555" },

  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "rgba(123,46,255,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterActive: {
    borderColor: "#7B2EFF",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: "#7B2EFF",
  },

  primaryButton: {
    marginTop: 18,
    backgroundColor: "#7B2EFF",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonDisabled: { opacity: 0.45 },
  primaryButtonText: { color: "#fff", fontSize: 16, fontWeight: "800" },

  linkCenter: {
    marginTop: 14,
    color: "#7B2EFF",
    fontSize: 13,
    textAlign: "center",
    fontWeight: "700",
  },
});
