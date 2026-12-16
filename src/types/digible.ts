export type TranslationCode = 'BSB' | 'WEB' | 'KJV' | 'ASV' | 'BBE' | 'NIV';

export interface TranslationInfo {
  code: TranslationCode;
  name: string;
  shortDescription: string;
  requiresKey?: boolean;
}

export interface BibleBookMeta {
  code: string; // 3-letter USFM e.g. 'GEN', 'PSA', 'JHN'
  name: string;
  testament: 'OT' | 'NT';
  chapters: number;
  category: string;
}

export interface BibleVerse {
  number: number;
  text: string;
  heading?: string;
}

export interface BibleChapterData {
  translation: TranslationCode;
  bookCode: string;
  bookName: string;
  chapter: number;
  verses: BibleVerse[];
  source: 'api' | 'fallback';
}

export type HighlightColorId =
  | 'buttercup'
  | 'sage'
  | 'peony'
  | 'sky'
  | 'lavender';

export interface VerseHighlight {
  verse: number;
  color: HighlightColorId;
  updatedAt: string;
}

export type NotePaperStyle = 'vellum' | 'linen' | 'dotted' | 'sage-tint';

export interface MarginNote {
  id: string;
  pageIndex?: number;
  verse?: number;
  title: string;
  body: string;
  paperStyle: NotePaperStyle;
  x: number; // 0-100 percentage within page
  y: number; // 0-100 percentage within page
  width: number; // percentage width
  createdAt: string;
  updatedAt: string;
}

export type DrawTool = 'pen' | 'brush' | 'highlighter' | 'eraser';

export interface StrokePoint {
  x: number; // normalized 0..1000
  y: number; // normalized 0..1000
}

export interface DrawingStroke {
  id: string;
  pageIndex?: number;
  tool: Exclude<DrawTool, 'eraser'>;
  color: string;
  width: number;
  opacity: number;
  points: StrokePoint[];
}

export interface PlacedSticker {
  id: string;
  pageIndex?: number;
  stickerId: string;
  x: number; // 0-100%
  y: number; // 0-100%
  scale: number; // 0.5 - 2.0
  rotation: number; // degrees -180..180
}

export interface PhotoKeepsake {
  id: string;
  pageIndex?: number;
  dataUrl: string;
  caption: string;
  x: number; // 0-100%
  y: number; // 0-100%
  scale: number;
  rotation: number;
  createdAt: string;
}

export interface ChapterSpread {
  id: string; // `${bibleId}:${bookCode}:${chapter}`
  bibleId: string;
  bookCode: string;
  chapter: number;
  highlights: Record<number, VerseHighlight>;
  notes: MarginNote[];
  strokes: DrawingStroke[];
  stickers: PlacedSticker[];
  photos: PhotoKeepsake[];
  updatedAt: string;
}

export type CoverMotifId =
  | 'eucalyptus'
  | 'wildflower'
  | 'olive-chamomile'
  | 'wreath'
  | 'sunburst'
  | 'minimal-frame';

export interface BibleEdition {
  id: string;
  title: string;
  subtitle: string;
  monogram: string;
  paletteId: string;
  coverImage?: string;
  motif: CoverMotifId;
  foilColor: string;
  ribbonColor: string;
  defaultTranslation: TranslationCode;
  lastBookCode: string;
  lastChapter: number;
  createdAt: string;
  updatedAt: string;
}

export type AppView = 'shelf' | 'reader' | 'covers' | 'index';

export type StudioToolMode =
  | 'read'
  | 'highlight'
  | 'draw'
  | 'note'
  | 'sticker'
  | 'photo';
