import { useEffect, useMemo, useState } from "react";
import { getPageDoc, loadSurveyResponses } from "../services/pagesService";

/**
 * ViewModel to handle data fetching and calculation for the Analytics screen
 */
export function useAnalyticsViewModel(pageId: string) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [blocks, setBlocks] = useState<any[]>([]);
  const [type, setType] = useState<"landing" | "survey" | "">("");
  const [viewsCount, setViewsCount] = useState(0);
  const [responsesCount, setResponsesCount] = useState(0);
  const [responses, setResponses] = useState<any[]>([]);
  const [votesByQuestion, setVotesByQuestion] = useState<
    Record<string, Record<string, number>>
  >({});

  /**
   * Main effect to load page data and survey responses from the database
   */
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);

        // Fetch the main page document
        const page = await getPageDoc(pageId);
        setBlocks(page?.blocks ?? []);
        if (cancelled) return;

        setResponses([]);
        setVotesByQuestion({});

        // If the page is a survey, load all user responses
        if (page?.type === "survey") {
          const res = await loadSurveyResponses(pageId);
          if (cancelled) return;

          setResponses(res);
          setResponsesCount(res.length);

          // Logic to calculate how many votes each option received
          const counts: Record<string, Record<string, number>> = {};

          for (const r of res) {
            // Access the answer map within the response document
            const answersMap = r?.answers?.answers ?? {};

            for (const questionId of Object.keys(answersMap)) {
              const a = answersMap[questionId];
              const raw = a?.value;

              // Handle both single choice (value) and multiple choice (array)
              const selected = Array.isArray(raw)
                ? raw
                : raw !== undefined
                  ? [raw]
                  : [];

              for (const opt of selected) {
                const key = String(opt);
                counts[questionId] ??= {};
                counts[questionId][key] = (counts[questionId][key] ?? 0) + 1;
              }
            }
          }

          setVotesByQuestion(counts);
        }

        // Set basic page information
        setTitle(page?.title ?? "");
        setType((page?.type as any) ?? "");
        setViewsCount(Number(page?.viewsCount ?? 0));

        if (page?.type !== "survey") {
          setResponsesCount(Number(page?.responsesCount ?? 0));
        }
      } catch (e: any) {
        if (cancelled) return;
        setError(e?.message ?? "Failed to load analytics");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (pageId) load();
    return () => {
      cancelled = true;
    };
  }, [pageId]);

  /**
   * Calculate the conversion rate: percentage of viewers who responded
   */
  const conversionPct = useMemo(() => {
    if (!viewsCount) return 0;
    return Math.round((responsesCount / viewsCount) * 100);
  }, [viewsCount, responsesCount]);

  return {
    loading,
    error,
    title,
    type,
    viewsCount,
    responsesCount,
    responses,
    votesByQuestion,
    conversionPct,
    blocks,
  };
}
