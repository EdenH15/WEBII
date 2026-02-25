import { BlockStyle } from "./BlockStyles";

/**
 * Defines the different types of questions available in a survey
 */
export type QuestionKind =
  | "yes_no"
  | "single_choice"
  | "multi_choice"
  | "free_text"
  | "rating";

/**
 * Model representing the structure and settings of a survey question
 */
export type QuestionValue = {
  kind: QuestionKind;
  label: string;
  options?: string[]; // List of selectable choices
  required: boolean;
  style: BlockStyle; // Visual styling settings
};

/**
 * Model Logic: Returns the default options based on the question type
 */
export function getDefaultOptions(kind: QuestionKind): string[] | undefined {
  switch (kind) {
    case "yes_no":
      // Standard binary choice
      return ["Yes", "No"];
    case "rating":
      // Standard 1-5 numeric scale
      return ["1", "2", "3", "4", "5"];
    case "single_choice":
    case "multi_choice":
      // Default placeholder options for lists
      return ["Option 1", "Option 2"];
    default:
      // Free text questions do not have predefined options
      return undefined;
  }
}
