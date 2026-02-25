import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { loadPage } from "../../services/pagesService";
import LandingEditor from "../editor/LandingEditor";
import SurveyEditor from "../editor/SurveyEditor";

/**
 * Main router component to decide which editor to show
 */
export default function CreatePageEditorRouter() {
  const { type, templateId, pageId, preview, from } = useLocalSearchParams<{
    type?: string;
    templateId?: string;
    pageId?: string;
    preview?: string;
    from?: string;
  }>();
  const router = useRouter();

  // Helper flags for preview and read-only modes
  const showBackToPublished = preview === "1" && from === "published";
  const isReadOnlyPreview = preview === "1" && from === "published";
  const [page, setPage] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  /**
   * Load page data from database if pageId exists
   */
  useEffect(() => {
    if (!pageId) return;

    setLoading(true);

    loadPage(String(pageId))
      .then((p) => setPage(p))
      .finally(() => setLoading(false));
  }, [pageId]);

  // --- Handling Existing Pages (Drafts/Published) ---
  if (pageId) {
    if (loading) {
      return (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <Text>Loading draft…</Text>
        </View>
      );
    }

    if (!page) {
      return (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <Text>Draft not found</Text>
        </View>
      );
    }

    // Show Survey Editor if type is survey
    if (page.type === "survey") {
      return (
        <View style={{ flex: 1 }}>
          {showBackToPublished && (
            <View
              style={{ position: "absolute", top: 52, left: 18, zIndex: 20 }}
            >
              <Text
                onPress={() => router.replace("/published")}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 12,
                  backgroundColor: "rgba(255,255,255,0.85)",
                  borderWidth: 1,
                  borderColor: "rgba(123,46,255,0.25)",
                  color: "#4B1DB3",
                  fontWeight: "800",
                }}
              >
                Back
              </Text>
            </View>
          )}

          <SurveyEditor
            page={page}
            templateId={String(page.templateId ?? templateId ?? "")}
            startPreview={preview === "1"}
            readOnly={isReadOnlyPreview}
          />
        </View>
      );
    }

    // Show Landing Editor if type is landing
    if (page.type === "landing") {
      return (
        <View style={{ flex: 1 }}>
          {showBackToPublished && (
            <View
              style={{ position: "absolute", top: 52, left: 18, zIndex: 20 }}
            >
              <Text
                onPress={() => router.replace("/published")}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 12,
                  backgroundColor: "rgba(255,255,255,0.85)",
                  borderWidth: 1,
                  borderColor: "rgba(123,46,255,0.25)",
                  color: "#4B1DB3",
                  fontWeight: "800",
                }}
              >
                Back
              </Text>
            </View>
          )}

          <LandingEditor
            page={page}
            templateId={String(page.templateId ?? templateId ?? "")}
            startPreview={preview === "1"}
            readOnly={isReadOnlyPreview}
          />
        </View>
      );
    }

    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Unknown page type</Text>
      </View>
    );
  }

  // --- Handling New Pages (Creation) ---
  if (!type) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Missing page type</Text>
      </View>
    );
  }

  // Open empty editors based on the requested type
  if (type === "survey") {
    return <SurveyEditor templateId={String(templateId ?? "")} />;
  }

  if (type === "landing") {
    return <LandingEditor templateId={String(templateId ?? "")} />;
  }

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text>Unknown page type: {type}</Text>
    </View>
  );
}
