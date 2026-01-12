import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import PublicLanding from "@/app/public/PublicLanding";
import SurveyRespondent from "@/app/public/SurveyRespondent";
import { loadPage } from "@/services/pagesService";

const VIEWS_ENDPOINT =
  process.env.EXPO_PUBLIC_INCREMENT_VIEW_URL || ""; 

async function incrementViewViaFunction(pageId: string) {
  if (!VIEWS_ENDPOINT) return; 
  try {
    await fetch(VIEWS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageId }),
    });
  } catch {
  }
}

export default function PublicPageEntry() {
  const router = useRouter();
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

        // 1) load page
        const p = await loadPage(id);
        if (!p) {
          if (!cancelled) setError("Page not found");
          return;
        }

        // 2) increment view 
        setLoadingText("Counting view…");
        incrementViewViaFunction(id);

        if (cancelled) return;

        // 3) route by type
        if (p.type === "survey") {
          setPage(p);
          return;
        }

        if (p.type === "landing") {
            setPage(p);
            return;
          }
  
          // fallback
          setError("Unsupported page type");
        } catch (e) {
          if (!cancelled) setError(String(e));
        }
      })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 20 }}>
        <Text style={{ fontWeight: "800", marginBottom: 8 }}>Oops</Text>
        <Text style={{ textAlign: "center" }}>{error}</Text>
      </View>
    );
  }

  if (page?.type === "survey") {
    return <SurveyRespondent pageId={id} page={page} />;
  }

  if (page?.type === "landing") {
    return <PublicLanding page={page} />;
  }

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator />
      <Text style={{ marginTop: 12 }}>{loadingText}</Text>

      {!VIEWS_ENDPOINT ? (
        <Text style={{ marginTop: 8, fontSize: 12, opacity: 0.7, textAlign: "center", paddingHorizontal: 20 }}>
          Note: EXPO_PUBLIC_INCREMENT_VIEW_URL is not set (views counter won’t increment).
        </Text>
      ) : null}
    </View>
  );
}


// במסך אנליטיקות לעשות:
// import { collection, getCountFromServer } from "firebase/firestore";
// import { db } from "@/services/firebase";

// export async function getCounts(pageId: string) {
//   const viewsSnap = await getCountFromServer(collection(db, "pages", pageId, "views"));
//   const respSnap  = await getCountFromServer(collection(db, "pages", pageId, "responses"));
//   return {
//     views: viewsSnap.data().count,
//     responses: respSnap.data().count,
//   };
// }