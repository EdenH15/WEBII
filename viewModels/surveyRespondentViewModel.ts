import type { BlockStyle } from "@/app/editor/editorTypes";
import type { Page } from "@/services/pagesService";
import { submitSurveyResponse } from "@/services/pagesService";
import { useMemo, useState } from "react";
import { Alert } from "react-native";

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

type Block =
  | { id: string; type: "title"; text: string; style: BlockStyle }
  | { id: string; type: "content"; text: string; style: BlockStyle }
  | QuestionBlock
  | { id: string; type: "links"; links: any[] }
  | { id: string; type: "media"; uri: string | null; kind: string };

export type AnswerValue =
  | { kind: "free_text"; value: string }
  | { kind: "rating"; value: number | null }
  | { kind: "yes_no"; value: "Yes" | "No" | null }
  | { kind: "single_choice"; value: number | null }
  | { kind: "multi_choice"; value: number[] };

export function useSurveyRespondentViewModel(params: {
  pageId: string;
  page: Page;
}) {
  const { pageId, page } = params;

  const blocks = (page.blocks ?? []) as Block[];

  const titleAndContent = useMemo(
    () => blocks.filter((b) => b.type === "title" || b.type === "content"),
    [blocks]
  );

  const questions = useMemo(
    () => blocks.filter((b) => b.type === "question") as QuestionBlock[],
    [blocks]
  );

  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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

      if (a.kind === "free_text" && !a.value.trim())
        return `Please answer: ${q.label || "Question"}`;

      if (a.kind === "rating" && (a.value === null || a.value === undefined))
        return `Please answer: ${q.label || "Question"}`;

      if (a.kind === "yes_no" && a.value === null)
        return `Please answer: ${q.label || "Question"}`;

      if (a.kind === "single_choice" && (a.value === null || a.value === undefined))
        return `Please answer: ${q.label || "Question"}`;

      if (a.kind === "multi_choice" && a.value.length === 0)
        return `Please answer: ${q.label || "Question"}`;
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

      // index / value
      await submitSurveyResponse({
        pageId,
        answers: {
          pageId,
          pageTitle: page.title ?? "",
          answers,
        },
      });

      setSubmitted(true);
    } catch (e) {
      Alert.alert("Submit failed", String(e));
    } finally {
      setSubmitting(false);
    }
  };

  return {
    // data
    pageTitle: page.title ?? "",
    titleAndContent,
    questions,

    // state
    answers,
    submitting,
    submitted,

    // actions
    setAnswer,
    toggleMulti,
    onSubmit,
  };
}