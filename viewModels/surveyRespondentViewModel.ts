import { getUserPreferences } from "@/services/authService";
import type { Page } from "@/services/pagesService";
import { submitSurveyResponse } from "@/services/pagesService";
import { useMemo, useState } from "react";
import { Alert } from "react-native";
import type { BlockStyle } from "../models/BlockStyles";

/* ---------------- Types ---------------- */

type QuestionKind =
  | "yes_no"
  | "single_choice"
  | "multi_choice"
  | "free_text"
  | "rating";

type QuestionBlock = {
  id: string;
  type: "question";
  kind: QuestionKind;
  label: string;
  options?: string[];
  required: boolean;
  style: BlockStyle;
};

// Updated Block types to support full media data including scale and shape
type Block =
  | { id: string; type: "title"; text: string; style: BlockStyle }
  | { id: string; type: "content"; text: string; style: BlockStyle }
  | QuestionBlock
  | { id: string; type: "links"; links: any[] }
  | {
      id: string;
      type: "media";
      uri: string | null;
      kind: string;
      width?: number;
      height?: number;
      x?: number;
      y?: number;
      scale?: number; // Added scale field
      shape?: string;
    };

export type AnswerValue =
  | { kind: "free_text"; value: string }
  | { kind: "rating"; value: number | null }
  | { kind: "yes_no"; value: "Yes" | "No" | null }
  | { kind: "single_choice"; value: number | null }
  | { kind: "multi_choice"; value: number[] };

/* ---------------- ViewModel ---------------- */

/**
 * Custom hook to manage the logic for a user answering a survey
 */
export function useSurveyRespondentViewModel(params: {
  pageId: string;
  page: Page;
}) {
  const { pageId, page } = params;
  const blocks = (page.blocks ?? []) as Block[];

  // Filter out only the blocks that are questions
  const questions = useMemo(
    () => blocks.filter((b) => b.type === "question") as QuestionBlock[],
    [blocks],
  );

  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  /**
   * Internal helper to notify the page owner when a new response is submitted
   */
  const sendPushNotificationToOwner = async () => {
    try {
      const ownerId = page.userId;
      const prefs = await getUserPreferences(ownerId);

      // Only send if owner has a token and notifications are enabled
      if (!prefs?.pushToken || prefs?.notificationsEnabled === false) {
        return;
      }

      await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "Accept-encoding": "gzip, deflate",
        },
        body: JSON.stringify({
          to: prefs.pushToken,
          title: "WEBII - New Response! 🚀",
          body: `Someone just answered your survey: ${page.title || "Untitled"}`,
          sound: "default",
          data: { pageId },
        }),
      });
    } catch (e) {
      console.log("Failed to send notification:", e);
    }
  };

  /**
   * Updates a single answer value in the local state
   */
  const setAnswer = (qid: string, next: AnswerValue) => {
    setAnswers((prev) => ({ ...prev, [qid]: next }));
  };

  /**
   * Adds or removes an option index for multi-choice questions
   */
  const toggleMulti = (qid: string, idx: number) => {
    const cur = answers[qid];
    const currentArr =
      cur && cur.kind === "multi_choice" ? cur.value : ([] as number[]);
    const nextArr = currentArr.includes(idx)
      ? currentArr.filter((x) => x !== idx)
      : [...currentArr, idx];
    setAnswer(qid, { kind: "multi_choice", value: nextArr });
  };

  /**
   * Validates that all "Required" questions have been answered
   */
  const validate = () => {
    for (const q of questions) {
      if (!q.required) continue;
      const a = answers[q.id];
      if (!a) return `Please answer: ${q.label || "Question"}`;
    }
    return null;
  };

  /**
   * Submits all answers to the database and sends a push notification
   */
  const onSubmit = async () => {
    const err = validate();
    if (err) {
      Alert.alert("Missing answers", err);
      return;
    }

    try {
      setSubmitting(true);
      await submitSurveyResponse({
        pageId,
        answers: {
          pageId,
          pageTitle: page.title ?? "",
          answers,
        },
      });
      // Trigger the background notification logic
      await sendPushNotificationToOwner();
      setSubmitted(true);
    } catch (e) {
      Alert.alert("Submit failed", String(e));
    } finally {
      setSubmitting(false);
    }
  };

  return {
    pageTitle: page.title ?? "",
    questions,
    answers,
    submitting,
    submitted,
    setAnswer,
    toggleMulti,
    onSubmit,
  };
}
