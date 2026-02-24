import type { BlockStyle } from "@/app/editor/editorTypes";
import { getUserPreferences } from "@/services/authService";
import type { Page } from "@/services/pagesService";
import { submitSurveyResponse } from "@/services/pagesService";
import { useMemo, useState } from "react";
import { Alert } from "react-native";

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

// 🔑 עדכון הבלוקים כדי לתמוך בנתוני המדיה המלאים כולל scale ו-shape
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
      scale?: number; // 🔑 הוספת השדה כאן
      shape?: string;
    };

export type AnswerValue =
  | { kind: "free_text"; value: string }
  | { kind: "rating"; value: number | null }
  | { kind: "yes_no"; value: "Yes" | "No" | null }
  | { kind: "single_choice"; value: number | null }
  | { kind: "multi_choice"; value: number[] };

/* ---------------- ViewModel ---------------- */

export function useSurveyRespondentViewModel(params: {
  pageId: string;
  page: Page;
}) {
  const { pageId, page } = params;
  const blocks = (page.blocks ?? []) as Block[];

  const questions = useMemo(
    () => blocks.filter((b) => b.type === "question") as QuestionBlock[],
    [blocks],
  );

  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const sendPushNotificationToOwner = async () => {
    try {
      const ownerId = page.userId;
      const prefs = await getUserPreferences(ownerId);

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
          title: "WEBII - תגובה חדשה! 🚀",
          body: `מישהו ענה הרגע על הסקר: ${page.title || "ללא כותרת"}`,
          sound: "default",
          data: { pageId },
        }),
      });
    } catch (e) {
      console.log("Failed to send notification:", e);
    }
  };

  const setAnswer = (qid: string, next: AnswerValue) => {
    setAnswers((prev) => ({ ...prev, [qid]: next }));
  };

  const toggleMulti = (qid: string, idx: number) => {
    const cur = answers[qid];
    const currentArr =
      cur && cur.kind === "multi_choice" ? cur.value : ([] as number[]);
    const nextArr = currentArr.includes(idx)
      ? currentArr.filter((x) => x !== idx)
      : [...currentArr, idx];
    setAnswer(qid, { kind: "multi_choice", value: nextArr });
  };

  const validate = () => {
    for (const q of questions) {
      if (!q.required) continue;
      const a = answers[q.id];
      if (!a) return `Please answer: ${q.label || "Question"}`;
    }
    return null;
  };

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
