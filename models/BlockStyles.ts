export type TextAlign = "left" | "center" | "right";

export type BlockStyle = {
  // text
  bold: boolean;
  fontSize: number;
  textColor: string;
  align: TextAlign;

  // card
  borderOn: boolean;
  backgroundColor: string;
  borderRadius: number;

  // inputs/options
  backColor: string;
  optionBackColor: string;
};

export const defaultBlockStyle = (): BlockStyle => ({
  bold: false,
  fontSize: 16,
  textColor: "#222222",
  align: "right",

  borderOn: true,
  backgroundColor: "#FFFFFF",
  borderRadius: 18,

  backColor: "#FAFAFA",
  optionBackColor: "#FAFAFA",
});

// minimal block structure used by BaseEditor
export type BaseItem = {
  id: string;
  type: string;
};

// Title block used by renderTitleBlock
export type TitleBlockItem = BaseItem & {
  type: "title";
  text: string;
  style: BlockStyle;
};
export type EditorFinishAction = "draft" | "publish";

export type LocationBlockItem = BaseItem & {
  type: "location";
  value: {
    title: string;
    address?: string;
    latitude?: number;
    longitude?: number;
  };
};
