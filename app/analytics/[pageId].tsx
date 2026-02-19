import { useLocalSearchParams } from "expo-router";
import React from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useAnalyticsViewModel } from "../../viewModels/analyticsViewModel";

export default function AnalyticsScreen() {
  const { pageId } = useLocalSearchParams<{ pageId: string }>();
  const vm = useAnalyticsViewModel(String(pageId));
  const [activeTab, setActiveTab] = React.useState<"overview" | "responses">(
    "overview",
  );
  React.useEffect(() => {
    if (vm.type !== "survey" && activeTab === "responses") {
      setActiveTab("overview");
    }
  }, [vm.type, activeTab]);

  if (vm.loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (vm.error) {
    return (
      <View style={styles.center}>
        <Text>{vm.error}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
      </View>

      <View style={styles.summaryRow}>
        <Text style={styles.summaryTitle} numberOfLines={1}>
          {vm.title || "Untitled"}
        </Text>

        <View style={styles.summaryRight}>
          <Text style={styles.summaryLabel}>Views</Text>
          <Text style={styles.summaryValue}>{vm.viewsCount}</Text>
        </View>
      </View>

      <View style={styles.tabs}>
        <Text
          onPress={() => setActiveTab("overview")}
          style={[styles.tab, activeTab === "overview" && styles.tabActive]}
        >
          Overview
        </Text>

        {vm.type === "survey" && (
          <Text
            onPress={() => setActiveTab("responses")}
            style={[styles.tab, activeTab === "responses" && styles.tabActive]}
          >
            Responses
          </Text>
        )}
      </View>

      {activeTab === "overview" && (
        <>
          <View style={styles.card}>
            <Text style={styles.label}>Responses</Text>
            <Text style={styles.value}>{vm.responsesCount}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Conversion Rate</Text>
            <Text style={styles.value}>{vm.conversionPct}%</Text>
          </View>
        </>
      )}

      {activeTab === "responses" && (
        <View style={styles.card}>
          <Text style={styles.label}>Responses</Text>
          <Text style={styles.value}>{vm.responsesCount}</Text>
          <Text style={styles.placeholder}>votesByQuestion:</Text>

          <Text style={styles.mono}>
            {JSON.stringify(vm.votesByQuestion, null, 2)}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFEFFF", // אותו רקע כמו שאר האפליקציה
    paddingHorizontal: 16,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  header: {
    marginTop: 50, // שלא יהיה צמוד למעלה
    marginBottom: 18,
  },

  title: {
    fontSize: 26,
    fontWeight: "900",
  },

  subtitle: {
    marginTop: 6,
    fontSize: 14,
    opacity: 0.6,
  },

  card: {
    backgroundColor: "white",
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#eee",
  },

  label: {
    fontSize: 13,
    opacity: 0.6,
    marginBottom: 6,
  },

  value: {
    fontSize: 24,
    fontWeight: "900",
  },
  summaryRow: {
    backgroundColor: "white",
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#eee",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    marginBottom: 14,
  },

  summaryTitle: {
    fontSize: 14,
    fontWeight: "700",
    flex: 1,
    marginRight: 10,
  },

  summaryRight: {
    flexDirection: "row",
    alignItems: "baseline",
  },

  summaryLabel: {
    fontSize: 12,
    opacity: 0.6,
    marginRight: 8,
  },

  summaryValue: {
    fontSize: 18,
    fontWeight: "900",
  },

  tabs: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#eee",
    overflow: "hidden",
    marginTop: 12,
    marginBottom: 14,
  },

  tab: {
    flex: 1,
    textAlign: "center",
    paddingVertical: 12,
    fontWeight: "800",
    opacity: 0.6,
  },

  tabActive: {
    opacity: 1,
  },

  placeholder: {
    marginTop: 10,
    opacity: 0.6,
  },
  mono: {
    marginTop: 10,
    fontFamily: "Courier",
    fontSize: 12,
    opacity: 0.8,
  },
});
