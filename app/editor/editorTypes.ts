// editorTypes.ts
export type TextAlign = 'left' | 'center' | 'right';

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
  textColor: '#222222',
  align: 'right',

  borderOn: true,
  backgroundColor: '#FFFFFF',
  borderRadius: 18,

  backColor: '#FAFAFA',
  optionBackColor: '#FAFAFA',
});
