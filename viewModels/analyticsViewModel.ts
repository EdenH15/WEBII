import { useEffect, useMemo, useState } from "react";
import { getPageDoc } from "../services/pagesService";

export function useAnalyticsViewModel(pageId: string) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [type, setType] = useState<"landing" | "survey" | "">("");
  const [viewsCount, setViewsCount] = useState(0);
  const [responsesCount, setResponsesCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const page = await getPageDoc(pageId);
        if (cancelled) return;

        setTitle(page?.title ?? "");
        setType((page?.type as any) ?? "");
        setViewsCount(Number(page?.viewsCount ?? 0));
        setResponsesCount(Number(page?.responsesCount ?? 0));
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
    conversionPct,
  };
}
