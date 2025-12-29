/* ===================== TYPES ===================== */

export type TemplateId =
  | 'landing-basic'
  | 'landing-image'
  | 'survey-basic'
  | 'survey-rsvp';

export type PageType = 'landing' | 'survey';

export type BlockType =
  | 'title'
  | 'content'
  | 'media'
  | 'links'
  | 'question';

export type TemplateItem = {
  id: TemplateId;
  name: string;
  description: string;
  type: PageType;
  allowedBlocks: BlockType[];
  previewVariant:
    | 'landing_classic'
    | 'landing_gallery'
    | 'survey_basic'
    | 'survey_media';
};

/* ===================== TEMPLATES ===================== */

export const TEMPLATES: TemplateItem[] = [
  {
    id: 'landing-basic',
    name: 'Landing – Basic',
    description: 'Clean landing page with title, content and links',
    type: 'landing',
    allowedBlocks: ['title', 'content', 'media', 'links'],
    previewVariant: 'landing_classic',
  },
  {
    id: 'landing-image',
    name: 'Landing – Image Focus',
    description: 'Visual landing with strong media presence',
    type: 'landing',
    allowedBlocks: ['title', 'media', 'content', 'links'],
    previewVariant: 'landing_gallery',
  },
  {
    id: 'survey-basic',
    name: 'Survey – Basic',
    description: 'Simple survey with questions',
    type: 'survey',
    allowedBlocks: ['title', 'question','content'],
    previewVariant: 'survey_basic',
  },
  {
    id: 'survey-rsvp',
    name: 'Survey – RSVP',
    description: 'RSVP survey for events',
    type: 'survey',
    allowedBlocks: ['title', 'question','media', 'content', 'links'],
    previewVariant: 'survey_media',
  },
];

/* ===================== HELPERS ===================== */

export const getTemplateById = (id?: TemplateId): TemplateItem => {
  if (!id) {
    return TEMPLATES[0]; // fallback בטוח
  }

  const tpl = TEMPLATES.find((t) => t.id === id);
  if (!tpl) {
    return TEMPLATES[0]; // fallback גם אם יש ID לא מוכר
  }

  return tpl;
};



export const getAllowedBlocks = (id?: string): BlockType[] => {
  return getTemplateById(id as TemplateId | undefined).allowedBlocks;
};


export const getTemplateType = (id?: string): PageType => {
  return getTemplateById(id as TemplateId | undefined).type;
};


export const getTemplatesByType = (type: PageType): TemplateItem[] => {
  return TEMPLATES.filter((t) => t.type === type);
};
export const TEMPLATE_ID_MAP: Record<string, TemplateId> = {
  l_classic: 'landing-basic',
  l_gallery: 'landing-image',
  s_basic: 'survey-basic',
  s_rsvp: 'survey-rsvp',
};

