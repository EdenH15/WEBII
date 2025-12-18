export type PageType = 'survey' | 'landing';

export type TemplateId =
  | 's_basic'
  | 's_media'
  | 'l_classic'
  | 'l_gallery';

export type TemplateItem = {
  id: TemplateId;
  type: PageType;
  name: string;
  description: string;
  // בשביל ה-preview המצויר: איזה “סגנון” להציג בכרטיס
  previewVariant: 'survey_basic' | 'survey_media' | 'landing_classic' | 'landing_gallery';
};

export const TEMPLATES: TemplateItem[] = [
  // Surveys (2)
  {
    id: 's_basic',
    type: 'survey',
    name: 'Basic Form',
    description: 'Text questions, yes/no, single & multiple choice',
    previewVariant: 'survey_basic',
  },
  {
    id: 's_media',
    type: 'survey',
    name: 'Media Form',
    description: 'Header image + links + questions',
    previewVariant: 'survey_media',
  },

  // Landings (2)
  {
    id: 'l_classic',
    type: 'landing',
    name: 'Classic Landing',
    description: 'Hero + content + buttons',
    previewVariant: 'landing_classic',
  },
  {
    id: 'l_gallery',
    type: 'landing',
    name: 'Gallery Landing',
    description: 'Title + gallery + links',
    previewVariant: 'landing_gallery',
  },
];

export function getTemplatesByType(type: PageType): TemplateItem[] {
  return TEMPLATES.filter((t) => t.type === type);
}
