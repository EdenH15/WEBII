import { BlockStyle } from "./BlockStyles";

export type QuestionKind =
  | "yes_no"
  | "single_choice"
  | "multi_choice"
  | "free_text"
  | "rating";

export type QuestionValue = {
  kind: QuestionKind;
  label: string;
  options?: string[];
  required: boolean;
  style: BlockStyle;
};

export function getDefaultOptions(kind: QuestionKind): string[] | undefined {
  switch (kind) {
    case "yes_no":
      return ["Yes", "No"];
    case "rating":
      return ["1", "2", "3", "4", "5"];
    case "single_choice":
    case "multi_choice":
      return ["Option 1", "Option 2"];
    default:
      return undefined;
  }
}
