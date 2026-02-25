import { BlockStyle } from "./BlockStyles";
import { LinkItem } from "./Links";
import { LocationValue } from "./Location";
import { MediaKind, MediaShape } from "./Media";
import { QuestionKind } from "./Question";

/* TYPES */

/**
 * Union type for all possible blocks in a Landing Page
 */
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
      scale: number; // Zoom level for the media
    }
  | {
      id: string;
      type: "links";
      links: LinkItem[];
    };

/**
 * Union type for all possible blocks in a Survey
 */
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
      scale: number; // Zoom level for the media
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
