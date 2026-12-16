import { CoverMotifId, HighlightColorId, NotePaperStyle } from '../types/digible';

export const GENERATED_IMAGES = {
  coverSage: '/src/assets/images/cover_sage_botanical_1797383628876.jpg',
  coverPeony: '/src/assets/images/cover_peony_linen_1797383628815.jpg',
  coverButtercream: '/src/assets/images/cover_buttercream_floral_1797383629169.jpg',
  botanicalPrint: '/src/assets/images/botanical_art_print_1797383629439.jpg',
  deskLinen: '/src/assets/images/craft_desk_linen_1797383629758.jpg',
} as const;

export interface CoverPalette {
  id: string;
  name: string;
  coverBg: string;
  spineBg: string;
  textColor: string;
  subtleBorder: string;
  textureImage?: string;
}

export const COVER_PALETTES: CoverPalette[] = [
  {
    id: 'sage-linen',
    name: 'Sage Eucalyptus',
    coverBg: '#B8C9BA',
    spineBg: '#9EB3A1',
    textColor: '#253328',
    subtleBorder: '#94A997',
    textureImage: GENERATED_IMAGES.coverSage,
  },
  {
    id: 'peony-linen',
    name: 'Dusty Peony',
    coverBg: '#E4C6C8',
    spineBg: '#D1ACAF',
    textColor: '#3F2729',
    subtleBorder: '#C7A0A3',
    textureImage: GENERATED_IMAGES.coverPeony,
  },
  {
    id: 'buttercream-craft',
    name: 'Buttercream Paper',
    coverBg: '#EFE7D4',
    spineBg: '#DED2B8',
    textColor: '#3B3427',
    subtleBorder: '#CFC1A4',
    textureImage: GENERATED_IMAGES.coverButtercream,
  },
  {
    id: 'cornflower-mist',
    name: 'Cornflower Mist',
    coverBg: '#C8D6E2',
    spineBg: '#AEC2D4',
    textColor: '#23313E',
    subtleBorder: '#A3B8CA',
  },
  {
    id: 'lavender-clay',
    name: 'Lavender Clay',
    coverBg: '#D8CEDF',
    spineBg: '#C2B4CD',
    textColor: '#322939',
    subtleBorder: '#B7A7C3',
  },
  {
    id: 'terracotta-blush',
    name: 'Apricot Terracotta',
    coverBg: '#E4C2B2',
    spineBg: '#D3A693',
    textColor: '#42291F',
    subtleBorder: '#C99C88',
  },
  {
    id: 'moss-fern',
    name: 'Forest Fern',
    coverBg: '#6B8271',
    spineBg: '#556B5B',
    textColor: '#F9F6EE',
    subtleBorder: '#4B5E50',
  },
  {
    id: 'plum-berry',
    name: 'Pressed Fig',
    coverBg: '#7E6570',
    spineBg: '#66505A',
    textColor: '#FAF5F2',
    subtleBorder: '#58444D',
  },
];

export const FOIL_COLORS = [
  { id: 'warm-gold', name: 'Warm Gold', hex: '#B9924A' },
  { id: 'champagne', name: 'Champagne Cream', hex: '#F3EAD8' },
  { id: 'rose-bronze', name: 'Rose Bronze', hex: '#B57B6E' },
  { id: 'forest-ink', name: 'Botanical Ink', hex: '#28362B' },
  { id: 'pearl-white', name: 'Pearl Blind Deboss', hex: '#FAF8F4' },
];

export const RIBBON_COLORS = [
  { id: 'sage', name: 'Sage Ribbon', hex: '#4E6E58' },
  { id: 'peony', name: 'Dusty Rose', hex: '#C98486' },
  { id: 'ochre', name: 'Honey Ochre', hex: '#C79A4B' },
  { id: 'cornflower', name: 'Cornflower', hex: '#6D8BA6' },
  { id: 'lavender', name: 'Soft Lilac', hex: '#9683A8' },
  { id: 'linen', name: 'Natural Cream', hex: '#DCD2BE' },
];

export const COVER_MOTIFS: { id: CoverMotifId; label: string }[] = [
  { id: 'eucalyptus', label: 'Eucalyptus Sprig' },
  { id: 'wildflower', label: 'Pressed Wildflowers' },
  { id: 'olive-chamomile', label: 'Olive & Chamomile' },
  { id: 'wreath', label: 'Botanical Wreath' },
  { id: 'sunburst', label: 'Morning Sunburst' },
  { id: 'minimal-frame', label: 'Minimal Line Frame' },
];

export const HIGHLIGHT_COLORS: Record<
  HighlightColorId,
  { name: string; bg: string; swatch: string; border: string }
> = {
  buttercup: {
    name: 'Buttercup',
    bg: 'rgba(246, 224, 146, 0.55)',
    swatch: '#F4DC82',
    border: '#D7B94C',
  },
  sage: {
    name: 'Sage Mist',
    bg: 'rgba(182, 212, 187, 0.55)',
    swatch: '#B4D3B9',
    border: '#7FA585',
  },
  peony: {
    name: 'Dusty Rose',
    bg: 'rgba(237, 192, 196, 0.55)',
    swatch: '#EBBEC2',
    border: '#C98486',
  },
  sky: {
    name: 'Sky Wash',
    bg: 'rgba(188, 214, 232, 0.55)',
    swatch: '#B9D4E8',
    border: '#7EA5C4',
  },
  lavender: {
    name: 'Soft Lilac',
    bg: 'rgba(213, 198, 229, 0.55)',
    swatch: '#D4C4E6',
    border: '#9C85B8',
  },
};

export const NOTE_PAPER_STYLES: Record<
  NotePaperStyle,
  { name: string; bgClass: string; borderClass: string }
> = {
  vellum: {
    name: 'Warm Vellum',
    bgClass: 'bg-[#FFFDF8]/95',
    borderClass: 'border-[#E2D9C8]',
  },
  linen: {
    name: 'Lined Craft',
    bgClass: 'bg-[#FAF6ED]/95 paper-lined',
    borderClass: 'border-[#DDD3BF]',
  },
  dotted: {
    name: 'Dot Grid',
    bgClass: 'bg-[#FCFBF8]/95 paper-dotted',
    borderClass: 'border-[#DFD8CA]',
  },
  'sage-tint': {
    name: 'Sage Note',
    bgClass: 'bg-[#EEF4EE]/95',
    borderClass: 'border-[#C8D8C9]',
  },
};

export const INK_COLORS = [
  { name: 'Charcoal Ink', hex: '#232824' },
  { name: 'Botanical Sage', hex: '#4E6E58' },
  { name: 'Dusty Peony', hex: '#B76D71' },
  { name: 'Honey Ochre', hex: '#BA8B3A' },
  { name: 'Slate Blue', hex: '#54738E' },
  { name: 'Muted Plum', hex: '#7B6088' },
];

import { STICKER_META_MAP, StickerDef, UPLOADED_STICKER_CATALOG } from './stickerLibrary';

export type { StickerDef };
export { STICKER_META_MAP };

export const STICKER_CATALOG: StickerDef[] = UPLOADED_STICKER_CATALOG;

export const CURATED_ART_PRINTS = [
  {
    id: 'botanical-study-print',
    title: 'Olive & Lavender Study',
    dataUrl: GENERATED_IMAGES.botanicalPrint,
    defaultCaption: 'Be still and know',
  },
];
