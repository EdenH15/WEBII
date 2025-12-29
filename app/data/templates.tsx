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

export const getTemplateById = (id: TemplateId): TemplateItem => {
  const tpl = TEMPLATES.find((t) => t.id === id);
  if (!tpl) {
    throw new Error(`Template not found: ${id}`);
  }
  return tpl;
};

export const getAllowedBlocks = (id: TemplateId): BlockType[] => {
  return getTemplateById(id).allowedBlocks;
};

export const getTemplateType = (id: TemplateId): PageType => {
  return getTemplateById(id).type;
};

export const getTemplatesByType = (type: PageType): TemplateItem[] => {
  return TEMPLATES.filter((t) => t.type === type);
};
