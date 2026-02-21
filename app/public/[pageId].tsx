import { Stack, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import PublicLanding from "@/app/public/PublicLanding";
import SurveyRespondent from "@/app/public/SurveyRespondent";
import { incrementViews, loadPage } from "@/services/pagesService";

export default function PublicPageEntry() {
  const params = useLocalSearchParams<{ pageId?: string }>();

  const id = useMemo(() => {
    const raw = params.pageId;
    return typeof raw === "string" ? raw : "";
  }, [params.pageId]);

  const [page, setPage] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingText, setLoadingText] = useState("Opening…");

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

        const p = await loadPage(id);
        if (!p) {
          if (!cancelled) setError("Page not found");
          return;
        }

        setLoadingText("Counting view…");
        incrementViews(id).catch((e) => {
          console.log("incrementViews failed:", e);
        });

        if (cancelled) return;

        if (p.type === "survey" || p.type === "landing") {
          setPage(p);
          return;
        }

        setError("Unsupported page type");
      } catch (e) {
        if (!cancelled) setError(String(e));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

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
        <SurveyRespondent pageId={id} page={page} />
      ) : page?.type === "landing" ? (
        <PublicLanding page={page} />
      ) : (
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
