import { BlockStyle } from "./BlockStyles";
import { LinkItem } from "./Links";
import { LocationValue } from "./Location";
import { MediaKind, MediaShape } from "./Media";
import { QuestionKind } from "./Question";

/* TYPES */

export type LandingBlock =
  | { id: string; type: "title"; text: string; style: BlockStyle }
  | { id: string; type: "content"; text: string; style: BlockStyle }
  | {
      id: string;
      type: "location";
      value: LocationValue;
    }
  | {
      id: string;
      type: "media";
      kind: MediaKind;
      uri: string | null;
      width: number;
      height: number;
      shape: MediaShape;
      x: number;
      y: number;
      scale: number; // 🔑 תיקון 1: הוספת השדה scale להגדרה
    }
  | {
      id: string;
      type: "links";
      links: LinkItem[];
    };

export type SurveyBlock =
  | { id: string; type: "title"; text: string; style: BlockStyle }
  | { id: string; type: "content"; text: string; style: BlockStyle }
  | {
      id: string;
      type: "media";
      kind: MediaKind;
      uri: string | null;
      width: number;
      height: number;
      shape: MediaShape;
      x: number;
      y: number;
      scale: number; // 🔑 תיקון 1: הוספת scale להגדרת הבלוק
    }
  | {
      id: string;
      type: "links";
      links: LinkItem[];
    }
  | {
      id: string;
      type: "question";
      kind: QuestionKind;
      label: string;
      options?: string[];
      required: boolean;
      style: BlockStyle;
    };
