import { Stack, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import PublicLanding from "@/app/public/PublicLanding";
import SurveyRespondent from "@/app/public/SurveyRespondent";
import { loadPage } from "@/services/pagesService";

const VIEWS_ENDPOINT = process.env.EXPO_PUBLIC_INCREMENT_VIEW_URL || "";

async function incrementViewViaFunction(pageId: string) {
  if (!VIEWS_ENDPOINT) return;
  try {
    await fetch(VIEWS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageId }),
    });
  } catch {
    // ignore
  }
}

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
        incrementViewViaFunction(id);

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

          {!VIEWS_ENDPOINT ? (
            <Text
              style={{
                marginTop: 8,
                fontSize: 12,
                opacity: 0.7,
                textAlign: "center",
                paddingHorizontal: 20,
              }}
            >
              Note: EXPO_PUBLIC_INCREMENT_VIEW_URL is not set (views counter
              won’t increment).
            </Text>
          ) : null}
        </View>
      )}
    </>
  );
}
