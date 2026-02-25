import { Stack, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import PublicLanding from "@/app/public/PublicLanding";
import SurveyRespondent from "@/app/public/SurveyRespondent";
import { incrementViews, loadPage } from "@/services/pagesService";

/**
 * Entry point for public pages (Landing or Survey)
 */
export default function PublicPageEntry() {
  const params = useLocalSearchParams<{ pageId?: string }>();

  // Extract and memoize the page ID from route parameters
  const id = useMemo(() => {
    const raw = params.pageId;
    return typeof raw === "string" ? raw : "";
  }, [params.pageId]);

  const [page, setPage] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingText, setLoadingText] = useState("Opening…");

  /**
   * Fetch page data and track views when the ID changes
   */
  useEffect(() => {
    console.log("PUBLIC PAGE EFFECT RUN, id =", id);
    if (!id) {
      setError("Missing page id");
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        setLoadingText("Loading page…");

        // Fetch page details from the service
        const p = await loadPage(id);
        if (!p) {
          if (!cancelled) setError("Page not found");
          return;
        }

        // Increment the view counter in the database
        setLoadingText("Counting view…");
        incrementViews(id).catch((e) => {
          console.log("incrementViews failed:", e);
        });

        if (cancelled) return;

        // Verify if the page type is supported
        if (p.type === "survey" || p.type === "landing") {
          setPage(p);
          return;
        }

        setError("Unsupported page type");
      } catch (e) {
        if (!cancelled) setError(String(e));
      }
    })();

    // Cleanup to prevent updates on unmounted component
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Error state display */}
      {error ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <Text style={{ fontWeight: "800", marginBottom: 8 }}>Oops</Text>
          <Text style={{ textAlign: "center" }}>{error}</Text>
        </View>
      ) : page?.type === "survey" ? (
        // Route to Survey view
        <SurveyRespondent pageId={id} page={page} />
      ) : page?.type === "landing" ? (
        // Route to Landing page view
        <PublicLanding page={page} />
      ) : (
        // Loading state display
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ActivityIndicator />
          <Text style={{ marginTop: 12 }}>{loadingText}</Text>
        </View>
      )}
    </>
  );
}
