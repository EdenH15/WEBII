import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAnalyticsViewModel } from "../../viewModels/analyticsViewModel";

/* ---------------- Types & Helpers ---------------- */

const QUESTION_KINDS = [
  "yes_no",
  "single_choice",
  "multi_choice",
  "free_text",
  "rating",
] as const;

function isQuestionBlock(b: any) {
  return b && QUESTION_KINDS.includes(b.kind);
}

function getAnswerValue(response: any, qId: string) {
  return response?.answers?.answers?.[qId]?.value;
}

function getPrettyAnswer(block: any, value: any) {
  if (value == null || value === "") return "—";
  if (block.kind === "free_text" || block.kind === "rating")
    return String(value);
  const options =
    block.options ?? (block.kind === "yes_no" ? ["Yes", "No"] : []);
  if (block.kind === "multi_choice" && Array.isArray(value)) {
    return value.map((idx: number) => options[idx] ?? String(idx)).join(", ");
  }
  const numericIdx = Number(value);
  if (!isNaN(numericIdx) && options[numericIdx]) return options[numericIdx];
  return String(value);
}

/* ---------------- UI Components ---------------- */

function ProgressBar({
  percentage,
  color = "#7B2EFF",
}: {
  percentage: number;
  color?: string;
}) {
  return (
    <View style={styles.progressContainer}>
      <View
        style={[
          styles.progressFill,
          { width: `${percentage}%`, backgroundColor: color },
        ]}
      />
    </View>
  );
}

interface ChartDataItem {
  label: string;
  count: number;
  color: string;
}

function SimplePieChart({ data }: { data: ChartDataItem[] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  if (total === 0)
    return <Text style={styles.noDataText}>No data to display</Text>;

  return (
    <View style={styles.chartContainer}>
      <View style={styles.donutBase}>
        {data.map((item, idx) => {
          const pct = (item.count / total) * 100;
          if (pct === 0) return null;
          return (
            <View
              key={idx}
              style={[
                styles.donutSegment,
                { backgroundColor: item.color, flex: pct },
              ]}
            />
          );
        })}
        <View style={styles.donutHole}>
          <Text style={styles.totalNumText}>{total}</Text>
        </View>
      </View>
      <View style={styles.legendGrid}>
        {data.map((item, idx) => (
          <View key={idx} style={styles.legendItem}>
            <View
              style={[styles.legendColor, { backgroundColor: item.color }]}
            />
            <Text style={styles.legendText} numberOfLines={1}>
              {item.label}: {item.count}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/* ---------------- Screen ---------------- */

export default function AnalyticsScreen() {
  const router = useRouter();
  const { pageId } = useLocalSearchParams<{ pageId: string }>();
  const vm = useAnalyticsViewModel(String(pageId));
  const [activeTab, setActiveTab] = React.useState<
    "overview" | "visuals" | "charts" | "responses"
  >("overview");

  const COLORS = [
    "#7B2EFF",
    "#FFD84D",
    "#4BD863",
    "#FF5C5C",
    "#5C9DFF",
    "#FFA040",
  ];

  // בדף נחיתה מציגים רק Overview ו-Responses. בסקר מציגים את כל הארבע.
  const availableTabs = React.useMemo(() => {
    if (vm.type === "landing") {
      return ["overview", "responses"];
    }
    return ["overview", "visuals", "charts", "responses"];
  }, [vm.type]);

  const sortedResponses = React.useMemo(() => {
    return [...(vm.responses ?? [])].sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() || new Date(0);
      const dateB = b.createdAt?.toDate?.() || new Date(0);
      return dateB.getTime() - dateA.getTime();
    });
  }, [vm.responses]);

  if (vm.loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#7B2EFF" />
      </View>
    );
  if (vm.error)
    return (
      <View style={styles.center}>
        <Text>{vm.error}</Text>
      </View>
    );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Analytics</Text>
          <Text style={styles.pageTitle} numberOfLines={1}>
            {String(vm.title || "Untitled")}
          </Text>
        </View>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.tabs}>
          {availableTabs.map((tab: any) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
            >
              <Text
                style={[
                  styles.tabLabel,
                  activeTab === tab && styles.tabLabelActive,
                ]}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ---------------- Overview Tab ---------------- */}
        {activeTab === "overview" && (
          <>
            <View style={styles.statsGrid}>
              <View style={styles.miniCard}>
                <Text style={styles.label}>Views</Text>
                <Text style={styles.value}>{vm.viewsCount}</Text>
              </View>
              <View style={styles.miniCard}>
                <Text style={styles.label}>Responses</Text>
                <Text style={styles.value}>{vm.responsesCount}</Text>
              </View>
            </View>
            <View style={styles.card}>
              <Text style={styles.label}>Conversion Rate</Text>
              <Text style={styles.value}>{vm.conversionPct}%</Text>
              <ProgressBar percentage={vm.conversionPct} />
            </View>
          </>
        )}

        {/* ---------------- Visuals & Charts (Only for Survey) ---------------- */}
        {vm.type === "survey" && (
          <>
            {activeTab === "visuals" && (
              <>
                <Text style={styles.sectionTitle}>Data Visualization</Text>
                {(vm.blocks ?? []).filter(isQuestionBlock).map((block: any) => {
                  if (block.kind === "free_text") return null;
                  let options: string[] =
                    block.kind === "yes_no"
                      ? ["Yes", "No"]
                      : block.kind === "rating"
                        ? ["1", "2", "3", "4", "5"]
                        : (block.options ?? []);
                  const votes = vm.votesByQuestion?.[block.id] ?? {};
                  return (
                    <View key={block.id} style={styles.card}>
                      <Text style={styles.questionLabelCentered}>
                        {block.label}
                      </Text>
                      <Text style={styles.questionTypeTag}>
                        {String(block.kind).replace("_", " ")}
                      </Text>
                      {options.map((optLabel: string, idx: number) => {
                        const count =
                          votes[String(idx)] ??
                          votes[idx] ??
                          votes[optLabel] ??
                          0;
                        const pct =
                          vm.responsesCount > 0
                            ? (Number(count) / vm.responsesCount) * 100
                            : 0;
                        return (
                          <View key={idx} style={{ marginTop: 12 }}>
                            <View style={styles.optionInfo}>
                              <Text style={styles.optionText}>{optLabel}</Text>
                              <Text style={styles.pctText}>
                                {pct.toFixed(0)}% ({count})
                              </Text>
                            </View>
                            <ProgressBar
                              percentage={pct}
                              color={COLORS[idx % COLORS.length]}
                            />
                          </View>
                        );
                      })}
                    </View>
                  );
                })}
              </>
            )}

            {activeTab === "charts" && (
              <>
                <Text style={styles.sectionTitle}>Advanced Charts</Text>
                {(vm.blocks ?? []).filter(isQuestionBlock).map((block: any) => {
                  if (block.kind === "free_text") return null;
                  let options: string[] =
                    block.kind === "yes_no"
                      ? ["Yes", "No"]
                      : block.kind === "rating"
                        ? ["1", "2", "3", "4", "5"]
                        : (block.options ?? []);
                  const votes = vm.votesByQuestion?.[block.id] ?? {};
                  const chartData: ChartDataItem[] = options.map(
                    (opt: string, i: number) => ({
                      label: opt,
                      count: Number(
                        votes[String(i)] ?? votes[i] ?? votes[opt] ?? 0,
                      ),
                      color: COLORS[i % COLORS.length],
                    }),
                  );
                  return (
                    <View key={block.id} style={styles.card}>
                      <Text style={styles.questionLabelCentered}>
                        {block.label}
                      </Text>
                      <Text style={styles.questionTypeTag}>DISTRIBUTION</Text>
                      <SimplePieChart data={chartData} />
                    </View>
                  );
                })}
              </>
            )}
          </>
        )}

        {/* ---------------- Responses Tab (Available for both) ---------------- */}
        {activeTab === "responses" && (
          <View style={{ marginTop: 6 }}>
            {sortedResponses.length === 0 ? (
              <View style={styles.card}>
                <Text style={styles.label}>No responses yet</Text>
              </View>
            ) : (
              sortedResponses.map((r, idx) => {
                const dateObj = r.createdAt?.toDate?.() || new Date();
                return (
                  <View key={r.id || idx} style={styles.card}>
                    <View style={styles.responseHeader}>
                      <Text style={styles.responseId}>
                        #{sortedResponses.length - idx}
                      </Text>
                      <Text style={styles.dateText}>
                        {dateObj.toLocaleDateString("he-IL")} |{" "}
                        {dateObj.toLocaleTimeString("he-IL", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </Text>
                    </View>
                    {(vm.blocks ?? []).filter(isQuestionBlock).map((q: any) => (
                      <View key={q.id} style={styles.answerItem}>
                        <Text style={styles.answerLabel}>{q.label}</Text>
                        <Text style={styles.answerValue}>
                          {getPrettyAnswer(q, getAnswerValue(r, String(q.id)))}
                        </Text>
                      </View>
                    ))}
                  </View>
                );
              })
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFEFFF", paddingHorizontal: 16 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 60,
    marginBottom: 24,
  },
  backButton: { width: 60 },
  backText: { color: "#7B2EFF", fontWeight: "800", fontSize: 14 },
  titleContainer: { flex: 1, alignItems: "center" },
  title: { fontSize: 24, fontWeight: "900", color: "#222" },
  pageTitle: {
    fontSize: 13,
    color: "#7B2EFF",
    fontWeight: "600",
    marginTop: 2,
  },
  statsGrid: { flexDirection: "row", gap: 12, marginBottom: 12 },
  miniCard: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#eee",
  },
  card: {
    backgroundColor: "white",
    borderRadius: 22,
    padding: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#eee",
  },
  label: {
    fontSize: 11,
    fontWeight: "800",
    color: "#aaa",
    marginBottom: 4,
    textTransform: "uppercase",
  },
  value: { fontSize: 26, fontWeight: "900", color: "#333" },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    marginVertical: 12,
    color: "#444",
  },
  questionLabelCentered: {
    fontSize: 16,
    fontWeight: "800",
    color: "#333",
    marginBottom: 4,
    textAlign: "center",
  },
  questionTypeTag: {
    fontSize: 10,
    fontWeight: "700",
    color: "#7B2EFF",
    textAlign: "center",
    textTransform: "uppercase",
    marginBottom: 15,
    opacity: 0.7,
  },
  progressContainer: {
    height: 10,
    backgroundColor: "#F0F0F0",
    borderRadius: 5,
    marginTop: 6,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 5 },
  optionInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  optionText: { fontSize: 14, fontWeight: "700", color: "#555" },
  pctText: { fontSize: 13, fontWeight: "900", color: "#7B2EFF" },
  tabs: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 16,
    padding: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#eee",
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: "center" },
  tabActive: { backgroundColor: "#7B2EFF" },
  tabLabel: { fontSize: 12, fontWeight: "800", color: "#888" },
  tabLabelActive: { color: "white" },
  responseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f5f5f5",
    paddingBottom: 8,
  },
  responseId: { fontWeight: "900", color: "#7B2EFF", fontSize: 15 },
  dateText: { fontSize: 11, color: "#bbb", fontWeight: "700" },
  answerItem: { marginBottom: 10 },
  answerLabel: { fontSize: 12, fontWeight: "800", color: "#777" },
  answerValue: { fontSize: 14, color: "#333", marginTop: 2, fontWeight: "600" },
  chartContainer: { alignItems: "center", marginTop: 10 },
  donutBase: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#f0f0f0",
    flexDirection: "row",
    overflow: "hidden",
    transform: [{ rotate: "90deg" }],
    justifyContent: "center",
    alignItems: "center",
  },
  donutSegment: { height: "100%" },
  donutHole: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    transform: [{ rotate: "-90deg" }],
  },
  totalNumText: { fontWeight: "900", fontSize: 18, color: "#333" },
  legendGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 20,
    gap: 10,
  },
  legendItem: { flexDirection: "row", alignItems: "center", width: "45%" },
  legendColor: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendText: { fontSize: 12, fontWeight: "600", color: "#666" },
  noDataText: { textAlign: "center", color: "#999", marginVertical: 10 },
});
