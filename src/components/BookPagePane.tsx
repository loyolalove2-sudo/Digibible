import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
  RotateCw,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { HIGHLIGHT_COLORS, NOTE_PAPER_STYLES } from '../data/craftAssets';
import { STICKER_META_MAP } from '../data/stickerLibrary';
import { getShortBookName } from '../data/yearlyPlan';
import {
  BibleChapterData,
  BibleVerse,
  DailyPlanReading,
  DrawTool,
  DrawingStroke,
  HighlightColorId,
  MarginNote,
  NotePaperStyle,
  PhotoKeepsake,
  PlacedSticker,
  PlanChapterRef,
  PlanSectionKind,
  StudioToolMode,
  TranslationCode,
  VerseHighlight,
} from '../types/digible';
import { DrawingCanvas } from './DrawingCanvas';
import { StickerArt } from './StickerArt';

export type MarginPaperBg = 'plain' | 'dotted' | 'lined';

interface BookPagePaneProps {
  side: 'left' | 'right';
  pageIndex: number;
  totalPages: number;
  bookName: string;
  chapterNum: number;
  translation: TranslationCode;
  compareTranslation: TranslationCode | null;
  verses: BibleVerse[];
  compareVerses?: BibleVerse[];
  highlights: Record<number, VerseHighlight>;
  // 1-Year Daily Plan mode props
  planReading?: DailyPlanReading;
  planChapters?: Record<string, BibleChapterData>;
  comparePlanChapters?: Record<string, BibleChapterData>;
  sectionHighlights?: Record<string, VerseHighlight>;
  completedSections?: PlanSectionKind[];
  selectedSectionVerseKey?: string | null;
  onSelectSectionVerse?: (verseKey: string | null) => void;
  onToggleSectionHighlight?: (
    verseKey: string,
    verseNum: number,
    color: HighlightColorId
  ) => void;
  onClearSectionHighlight?: (verseKey: string) => void;
  onToggleSectionComplete?: (section: PlanSectionKind) => void;

  notes: MarginNote[];
  strokes: DrawingStroke[];
  stickers: PlacedSticker[];
  photos: PhotoKeepsake[];
  isActivePage: boolean;
  toolMode: StudioToolMode;
  drawTool: DrawTool;
  inkColor: string;
  strokeWidth: number;
  selectedVerse: number | null;
  selectedItemId: string | null;
  marginPaper: MarginPaperBg;
  loading: boolean;
  errorBanner: string | null;
  canFlipPrev: boolean;
  canFlipNext: boolean;
  onActivatePage: () => void;
  onSelectVerse: (verseNum: number | null) => void;
  onToggleHighlight: (verseNum: number, color: HighlightColorId) => void;
  onClearHighlight: (verseNum: number) => void;
  onAddNote: (pageIndex: number, verse?: number, verseRef?: string) => void;
  onUpdateNote: (id: string, patch: Partial<MarginNote>) => void;
  onDeleteNote: (id: string) => void;
  onUpdateSticker: (id: string, patch: Partial<PlacedSticker>) => void;
  onDeleteSticker: (id: string) => void;
  onUpdatePhoto: (id: string, patch: Partial<PhotoKeepsake>) => void;
  onDeletePhoto: (id: string) => void;
  onSelectItem: (id: string | null) => void;
  onAddStroke: (stroke: DrawingStroke) => void;
  onEraseStroke: (id: string) => void;
  onFlipPrev: () => void;
  onFlipNext: () => void;
  onFallbackTranslation: () => void;
}

export function BookPagePane({
  side,
  pageIndex,
  totalPages,
  bookName,
  chapterNum,
  translation,
  compareTranslation,
  verses,
  compareVerses,
  highlights,
  planReading,
  planChapters,
  comparePlanChapters,
  sectionHighlights,
  completedSections,
  selectedSectionVerseKey,
  onSelectSectionVerse,
  onToggleSectionHighlight,
  onClearSectionHighlight,
  onToggleSectionComplete,
  notes,
  strokes,
  stickers,
  photos,
  isActivePage,
  toolMode,
  drawTool,
  inkColor,
  strokeWidth,
  selectedVerse,
  selectedItemId,
  marginPaper,
  loading,
  errorBanner,
  canFlipPrev,
  canFlipNext,
  onActivatePage,
  onSelectVerse,
  onToggleHighlight,
  onClearHighlight,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onUpdateSticker,
  onDeleteSticker,
  onUpdatePhoto,
  onDeletePhoto,
  onSelectItem,
  onAddStroke,
  onEraseStroke,
  onFlipPrev,
  onFlipNext,
  onFallbackTranslation,
}: BookPagePaneProps) {
  const [sectionFilter, setSectionFilter] = useState<'all' | PlanSectionKind>('all');
  const scriptureScrollRef = useRef<HTMLDivElement | null>(null);
  const journalAreaRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    kind: 'note' | 'sticker' | 'photo';
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const marginBgClass =
    marginPaper === 'dotted'
      ? 'paper-dotted'
      : marginPaper === 'lined'
      ? 'paper-lined'
      : '';

  const startItemDrag = (
    e: React.PointerEvent,
    kind: 'note' | 'sticker' | 'photo',
    id: string,
    origX: number,
    origY: number
  ) => {
    if (toolMode === 'draw') return;
    e.stopPropagation();
    onActivatePage();
    onSelectItem(id);
    dragRef.current = {
      kind,
      id,
      startX: e.clientX,
      startY: e.clientY,
      origX,
      origY,
    };
  };

  const handleJournalPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    const container = journalAreaRef.current;
    if (!drag || !container) return;
    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dxPct = ((e.clientX - drag.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - drag.startY) / rect.height) * 100;
    const nextX = Math.max(2, Math.min(82, Math.round((drag.origX + dxPct) * 10) / 10));
    const nextY = Math.max(2, Math.min(88, Math.round((drag.origY + dyPct) * 10) / 10));

    if (drag.kind === 'note') onUpdateNote(drag.id, { x: nextX, y: nextY });
    else if (drag.kind === 'sticker') onUpdateSticker(drag.id, { x: nextX, y: nextY });
    else onUpdatePhoto(drag.id, { x: nextX, y: nextY });
  };

  const stopItemDrag = () => {
    dragRef.current = null;
  };

  const isEmptyJournal =
    notes.length === 0 &&
    stickers.length === 0 &&
    photos.length === 0 &&
    strokes.length === 0;

  const verseRangeLabel =
    verses.length > 0
      ? verses.length === 1
        ? `v. ${verses[0].number}`
        : `vv. ${verses[0].number}–${verses[verses.length - 1].number}`
      : 'Reflections';

  const doneSet = new Set<PlanSectionKind>(completedSections ?? []);

  const planSections: {
    id: PlanSectionKind;
    title: string;
    shortTab: string;
    refs: PlanChapterRef[];
  }[] = planReading
    ? [
        {
          id: 'ot',
          title: `Old Testament · ${planReading.ot.length} Ch.`,
          shortTab: `OT(${planReading.ot.length})`,
          refs: planReading.ot,
        },
        {
          id: 'nt',
          title:
            planReading.nt.length > 1
              ? `New Testament · ${planReading.nt.length} Ch.`
              : 'New Testament · 1 Ch.',
          shortTab: planReading.nt.length > 1 ? `NT(${planReading.nt.length})` : 'NT',
          refs: planReading.nt,
        },
        {
          id: 'psalm',
          title: 'Psalm · 1 Ch.',
          shortTab: 'Ps',
          refs: [planReading.psalm],
        },
        {
          id: 'proverb',
          title: 'Proverb · 1 Ch.',
          shortTab: 'Pr',
          refs: [planReading.proverb],
        },
      ]
    : [];

  const visiblePlanSections =
    sectionFilter === 'all'
      ? planSections
      : planSections.filter((s) => s.id === sectionFilter);

  return (
    <section
      aria-label={planReading ? `Day ${planReading.day} page` : `Book page ${pageIndex + 1}`}
      onPointerDown={onActivatePage}
      className={`relative flex flex-col h-[760px] lg:h-[800px] bg-[#FBF8F3] ${
        side === 'left'
          ? 'book-gutter-left lg:border-r border-[#DED5C5]'
          : 'book-gutter-right'
      } ${isActivePage ? 'ring-1 ring-inset ring-[#4E6E58]/25' : ''}`}
    >
      {/* Running Book Page Header */}
      <header className="relative z-30 px-4 sm:px-5 py-2.5 border-b border-[#EAE3D5] flex items-center justify-between gap-2 shrink-0">
        {planReading ? (
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#5E645D]">
              <span className="font-display text-sm font-semibold text-[#1F2421] whitespace-nowrap">
                Day {planReading.day} / 365
              </span>
              <span aria-hidden="true">·</span>
              <span>{translation}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[#4E6E58] font-medium">
                {doneSet.size}/4 read
              </span>
            </div>
            <p className="text-[11px] text-[#5E645D] truncate">
              {planReading.summaryLabel}
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-[#5E645D] min-w-0">
            <span className="font-display text-sm font-semibold text-[#1F2421] truncate">
              {bookName} {chapterNum}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{verseRangeLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{translation}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              p. {pageIndex + 1}/{totalPages}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onActivatePage();
            if (planReading) {
              onAddNote(pageIndex, undefined, `Day ${planReading.day}`);
            } else {
              onAddNote(pageIndex, verses[0]?.number);
            }
          }}
          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#F1ECE1] hover:bg-[#E4DCCB] text-[#2F4A37] text-xs font-medium inline-flex items-center gap-1.5 transition-colors shrink-0"
        >
          <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Note</span>
        </button>
      </header>

      {/* Main Page Body: Left Scripture Column + Right Journaling Space on EVERY page */}
      <div className="relative flex-1 flex flex-row min-h-0">
        {/* LEFT SIDE: SCRIPTURE */}
        <div
          ref={scriptureScrollRef}
          className={`relative z-20 shrink-0 overflow-y-auto border-r border-[#DFD6C5] bg-[#FAF6ED]/85 ${
            planReading ? 'w-[38%] sm:w-[29%]' : 'w-[34%] sm:w-1/4'
          }`}
        >
          {/* Sticky 1-Year Plan Section Tabs */}
          {planReading && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="sticky top-0 z-30 bg-[#FAF6ED]/96 backdrop-blur-xs border-b border-[#E4DDD0] px-2 py-1.5 flex flex-wrap items-center gap-1"
            >
              <button
                type="button"
                onClick={() => {
                  setSectionFilter('all');
                  scriptureScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-2 py-1 rounded-md text-[10.5px] font-medium transition-colors ${
                  sectionFilter === 'all'
                    ? 'bg-[#4E6E58] text-white'
                    : 'text-[#5E645D] hover:bg-[#EAE2D3]'
                }`}
              >
                All ({planReading.allChapters.length})
              </button>
              {planSections.map((sec) => {
                const isDone = doneSet.has(sec.id);
                const isActive = sectionFilter === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setSectionFilter(sec.id);
                      scriptureScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`px-1.5 py-1 rounded-md text-[10.5px] font-medium inline-flex items-center gap-0.5 transition-colors ${
                      isActive
                        ? 'bg-[#4E6E58] text-white'
                        : isDone
                        ? 'bg-[#E5EFE6] text-[#2F4A37]'
                        : 'text-[#5E645D] hover:bg-[#EAE2D3]'
                    }`}
                  >
                    <span>{sec.shortTab}</span>
                    {isDone && <Check className="w-2.5 h-2.5" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}

          <div className="px-3 sm:px-3.5 py-3">
            {loading && (
              <div className="space-y-2.5 py-2">
                <div className="h-3 bg-[#EAE2D3] rounded w-3/4 animate-pulse" />
                <div className="h-3 bg-[#EAE2D3] rounded w-full animate-pulse" />
                <div className="h-3 bg-[#EAE2D3] rounded w-5/6 animate-pulse" />
                <div className="h-3 bg-[#EAE2D3] rounded w-2/3 animate-pulse" />
              </div>
            )}

            {!loading && errorBanner && (planReading || pageIndex === 0) && (
              <div className="rounded-xl bg-[#F7F3EA] border border-[#DFD6C5] p-2.5 text-[11px] text-[#3F453F] space-y-2">
                <p className="font-medium text-[#1F2421]">
                  {translation === 'NIV' ? 'NIV Needs Key' : 'Unavailable'}
                </p>
                <p className="leading-relaxed text-[#5E645D]">{errorBanner}</p>
                {translation === 'NIV' && (
                  <button
                    type="button"
                    onClick={onFallbackTranslation}
                    className="w-full py-1.5 px-2 rounded-lg bg-[#4E6E58] text-[#FBF8F3] text-[11px] font-medium hover:bg-[#415D4A] transition-colors"
                  >
                    Use BSB
                  </button>
                )}
              </div>
            )}

            {/* 1-YEAR DAILY PLAN: ALL 4 SECTIONS ON EVERY PAGE */}
            {!loading && !errorBanner && planReading && (
              <div className="space-y-5">
                {visiblePlanSections.map((sec) => {
                  const isDone = doneSet.has(sec.id);
                  return (
                    <div key={sec.id} className="space-y-2.5">
                      <div className="flex items-center justify-between gap-1.5 pb-1 border-b border-[#DFD6C5]">
                        <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.08em] text-[#4E6E58]">
                          {sec.title}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onActivatePage();
                            onToggleSectionComplete?.(sec.id);
                          }}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-medium inline-flex items-center gap-0.5 transition-colors ${
                            isDone
                              ? 'bg-[#4E6E58] text-white'
                              : 'bg-[#ECE4D4] text-[#4A5049] hover:bg-[#DFD6C5]'
                          }`}
                        >
                          <Check className="w-2.5 h-2.5" aria-hidden="true" />
                          <span>{isDone ? 'Read' : 'Done'}</span>
                        </button>
                      </div>

                      {sec.refs.map((ref) => {
                        const chKey = `${ref.bookCode}:${ref.chapter}`;
                        const chData = planChapters?.[chKey];
                        const cmpData = comparePlanChapters?.[chKey];
                        const shortName = getShortBookName(ref.bookCode, ref.bookName);

                        return (
                          <div key={chKey} className="space-y-1">
                            <div className="flex items-baseline justify-between gap-1 pt-0.5">
                              <h3 className="font-display text-xs font-semibold text-[#1F2421]">
                                {ref.bookName} {ref.chapter}
                              </h3>
                              {ref.passNumber > 1 && (
                                <span className="text-[9.5px] font-sans text-[#7D847B]">
                                  Pass {ref.passNumber}
                                </span>
                              )}
                            </div>

                            {!chData ? (
                              <p className="text-[11px] text-[#7D847B] italic py-1">
                                Chapter unavailable offline.
                              </p>
                            ) : (
                              <div className="font-serif text-[11.5px] sm:text-[12.5px] leading-[1.58] text-[#232824] space-y-1">
                                {chData.verses.map((verse) => {
                                  const vKey = `${ref.bookCode}:${ref.chapter}:${verse.number}`;
                                  const hl = sectionHighlights?.[vKey];
                                  const hlTheme = hl ? HIGHLIGHT_COLORS[hl.color] : null;
                                  const isSelected = selectedSectionVerseKey === vKey;
                                  const compareVerse = cmpData?.verses.find(
                                    (cv) => cv.number === verse.number
                                  );
                                  const refLabel = `${shortName} ${ref.chapter}:${verse.number}`;
                                  const linkedNotesCount = notes.filter(
                                    (n) => n.verseRef === refLabel
                                  ).length;

                                  return (
                                    <div key={vKey}>
                                      {verse.heading && (
                                        <h4 className="font-display text-[11px] font-medium text-[#4E6E58] mt-1 mb-0.5">
                                          {verse.heading}
                                        </h4>
                                      )}

                                      <div
                                        role="button"
                                        tabIndex={0}
                                        onClick={(e) => {
                                          if (toolMode === 'draw') return;
                                          e.stopPropagation();
                                          onActivatePage();
                                          onSelectSectionVerse?.(isSelected ? null : vKey);
                                        }}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            onSelectSectionVerse?.(isSelected ? null : vKey);
                                          }
                                        }}
                                        className={`rounded-md px-1 py-0.5 -mx-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4E6E58] ${
                                          isSelected
                                            ? 'ring-1 ring-[#4E6E58]/40 bg-[#F3EFE4]'
                                            : ''
                                        }`}
                                        style={hlTheme ? { backgroundColor: hlTheme.bg } : undefined}
                                      >
                                        <sup className="font-sans text-[9px] font-semibold text-[#6F786E] mr-1 tabular-nums select-none">
                                          {verse.number}
                                        </sup>
                                        <span>{verse.text}</span>
                                        {linkedNotesCount > 0 && (
                                          <span className="ml-1 font-sans text-[9px] text-[#4E6E58] underline decoration-dotted">
                                            [{linkedNotesCount}]
                                          </span>
                                        )}
                                      </div>

                                      {compareVerse && (
                                        <p className="mt-0.5 ml-1.5 text-[11px] leading-relaxed text-[#5E645D] font-serif italic">
                                          <span className="font-sans not-italic text-[9px] font-semibold mr-1">
                                            {compareTranslation}
                                          </span>
                                          {compareVerse.text}
                                        </p>
                                      )}

                                      {isSelected && (
                                        <div
                                          onClick={(e) => e.stopPropagation()}
                                          className="my-1.5 p-1.5 rounded-xl bg-white border border-[#DED6C6] shadow-sm flex flex-wrap items-center gap-1 font-sans relative z-30"
                                        >
                                          {(
                                            Object.keys(HIGHLIGHT_COLORS) as HighlightColorId[]
                                          ).map((colorId) => {
                                            const swatch = HIGHLIGHT_COLORS[colorId];
                                            const active = hl?.color === colorId;
                                            return (
                                              <button
                                                key={colorId}
                                                type="button"
                                                title={swatch.name}
                                                aria-label={`Highlight ${swatch.name}`}
                                                onClick={() =>
                                                  onToggleSectionHighlight?.(
                                                    vKey,
                                                    verse.number,
                                                    colorId
                                                  )
                                                }
                                                className={`w-5 h-5 rounded-full border transition-transform ${
                                                  active
                                                    ? 'border-[#1F2421] scale-110'
                                                    : 'border-white hover:scale-105'
                                                }`}
                                                style={{ backgroundColor: swatch.swatch }}
                                              />
                                            );
                                          })}
                                          {hl && (
                                            <button
                                              type="button"
                                              onClick={() => onClearSectionHighlight?.(vKey)}
                                              className="px-1.5 py-0.5 text-[10px] text-[#7D6668] hover:text-[#1F2421] rounded hover:bg-[#F5EFE6]"
                                            >
                                              Clear
                                            </button>
                                          )}
                                          <button
                                            type="button"
                                            onClick={() =>
                                              onAddNote(pageIndex, verse.number, refLabel)
                                            }
                                            className="w-full mt-0.5 px-2 py-1 rounded-lg bg-[#EEF3EE] text-[#2F4A37] text-[10.5px] font-medium inline-flex items-center justify-center gap-1 hover:bg-[#E0EAE0]"
                                          >
                                            <MessageSquarePlus
                                              className="w-3 h-3"
                                              aria-hidden="true"
                                            />
                                            <span>Note {refLabel}</span>
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}

            {/* CLASSIC SINGLE-CHAPTER MODE */}
            {!loading && !errorBanner && !planReading && verses.length === 0 && (
              <div className="py-2">
                <p className="font-display text-sm font-medium text-[#1F2421]">
                  {bookName} {chapterNum}
                </p>
                <p className="mt-1 text-[11px] text-[#5E645D] leading-relaxed">
                  Extended chapter study &amp; prayer notes
                </p>
              </div>
            )}

            {!loading && !errorBanner && !planReading && verses.length > 0 && (
              <div className="font-serif text-[12px] sm:text-[13px] leading-[1.6] text-[#232824] space-y-1.5">
                {verses.map((verse) => {
                  const hl = highlights[verse.number];
                  const hlTheme = hl ? HIGHLIGHT_COLORS[hl.color] : null;
                  const isSelected = selectedVerse === verse.number;
                  const compareVerse = compareVerses?.find(
                    (cv) => cv.number === verse.number
                  );
                  const linkedNotesCount = notes.filter(
                    (n) => n.verse === verse.number
                  ).length;

                  return (
                    <div key={verse.number}>
                      {verse.heading && (
                        <h3 className="font-display text-xs font-medium text-[#4E6E58] mt-1 mb-0.5">
                          {verse.heading}
                        </h3>
                      )}

                      <div
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          if (toolMode === 'draw') return;
                          e.stopPropagation();
                          onActivatePage();
                          onSelectVerse(isSelected ? null : verse.number);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectVerse(isSelected ? null : verse.number);
                          }
                        }}
                        className={`rounded-md px-1 py-0.5 -mx-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4E6E58] ${
                          isSelected ? 'ring-1 ring-[#4E6E58]/40 bg-[#F3EFE4]' : ''
                        }`}
                        style={hlTheme ? { backgroundColor: hlTheme.bg } : undefined}
                      >
                        <sup className="font-sans text-[9.5px] font-semibold text-[#6F786E] mr-1 tabular-nums select-none">
                          {verse.number}
                        </sup>
                        <span>{verse.text}</span>
                        {linkedNotesCount > 0 && (
                          <span className="ml-1 font-sans text-[9.5px] text-[#4E6E58] underline decoration-dotted">
                            [{linkedNotesCount}]
                          </span>
                        )}
                      </div>

                      {compareVerse && (
                        <p className="mt-0.5 ml-1.5 text-[11.5px] leading-relaxed text-[#5E645D] font-serif italic">
                          <span className="font-sans not-italic text-[9px] font-semibold mr-1">
                            {compareTranslation}
                          </span>
                          {compareVerse.text}
                        </p>
                      )}

                      {isSelected && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="my-1.5 p-1.5 rounded-xl bg-white border border-[#DED6C6] shadow-sm flex flex-wrap items-center gap-1 font-sans relative z-30"
                        >
                          {(Object.keys(HIGHLIGHT_COLORS) as HighlightColorId[]).map(
                            (colorId) => {
                              const swatch = HIGHLIGHT_COLORS[colorId];
                              const active = hl?.color === colorId;
                              return (
                                <button
                                  key={colorId}
                                  type="button"
                                  title={swatch.name}
                                  aria-label={`Highlight ${swatch.name}`}
                                  onClick={() => onToggleHighlight(verse.number, colorId)}
                                  className={`w-5 h-5 rounded-full border transition-transform ${
                                    active
                                      ? 'border-[#1F2421] scale-110'
                                      : 'border-white hover:scale-105'
                                  }`}
                                  style={{ backgroundColor: swatch.swatch }}
                                />
                              );
                            }
                          )}
                          {hl && (
                            <button
                              type="button"
                              onClick={() => onClearHighlight(verse.number)}
                              className="px-1.5 py-0.5 text-[10px] text-[#7D6668] hover:text-[#1F2421] rounded hover:bg-[#F5EFE6]"
                            >
                              Clear
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onAddNote(pageIndex, verse.number)}
                            className="w-full mt-0.5 px-2 py-1 rounded-lg bg-[#EEF3EE] text-[#2F4A37] text-[10.5px] font-medium inline-flex items-center justify-center gap-1 hover:bg-[#E0EAE0]"
                          >
                            <MessageSquarePlus className="w-3 h-3" aria-hidden="true" />
                            <span>Note v.{verse.number}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDE: DEDICATED JOURNALING, WRITING, DOODLING, STICKER & PHOTO CANVAS */}
        <div
          ref={journalAreaRef}
          onPointerMove={handleJournalPointerMove}
          onPointerUp={stopItemDrag}
          onPointerLeave={stopItemDrag}
          className={`relative flex-1 select-none overflow-hidden bg-[#FBF8F3] ${marginBgClass}`}
        >
          {/* Quiet Section Label */}
          <div className="px-4 sm:px-6 pt-3 flex items-center justify-between pointer-events-none">
            <span className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#8B9189]">
              {planReading ? `Day ${planReading.day} Journal Margin` : 'Journaling Space · 3/4 Page'}
            </span>
          </div>

          {isEmptyJournal && (
            <div className="h-[calc(100%-3rem)] flex flex-col items-center justify-center px-6 text-center pointer-events-none">
              <p className="font-display text-base text-[#7D847B]">
                Open Journaling Space
              </p>
              <p className="mt-1 text-xs text-[#9AA097] max-w-xs leading-relaxed">
                Write notes, doodle with pen or brush, place stickers, or pin polaroid photos on
                this page.
              </p>
            </div>
          )}

          {/* Polaroid Photo Keepsakes */}
          {photos.map((photo) => {
            const isSelected = selectedItemId === photo.id;
            return (
              <div
                key={photo.id}
                style={{
                  left: `${photo.x}%`,
                  top: `${photo.y}%`,
                  transform: `rotate(${photo.rotation}deg) scale(${photo.scale})`,
                }}
                onPointerDown={(e) =>
                  startItemDrag(e, 'photo', photo.id, photo.x, photo.y)
                }
                className={`absolute z-15 w-40 sm:w-44 bg-white p-2 pb-2.5 rounded-lg shadow-md border cursor-grab active:cursor-grabbing ${
                  isSelected
                    ? 'border-[#4E6E58] ring-2 ring-[#4E6E58]/30 z-25'
                    : 'border-[#E2D9C8]'
                }`}
              >
                <div className="aspect-[4/3] w-full rounded overflow-hidden bg-[#F2ECE1]">
                  <img
                    src={photo.dataUrl}
                    alt={photo.caption || 'Bible journal keepsake'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover pointer-events-none"
                  />
                </div>
                <input
                  type="text"
                  value={photo.caption}
                  onPointerDown={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    onUpdatePhoto(photo.id, { caption: e.target.value })
                  }
                  placeholder="Caption..."
                  className="mt-1.5 w-full text-center font-serif italic text-[11px] text-[#3F453F] bg-transparent border-b border-transparent focus:border-[#D4CBBA] focus:outline-none"
                />
                {isSelected && (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    className="mt-1.5 flex items-center justify-center gap-1 pt-1 border-t border-[#EFE9DC]"
                  >
                    <button
                      type="button"
                      title="Rotate"
                      onClick={() =>
                        onUpdatePhoto(photo.id, {
                          rotation: (photo.rotation + 6) % 360,
                        })
                      }
                      className="p-1 rounded hover:bg-[#EFE9DC] text-[#5E645D]"
                    >
                      <RotateCw className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      title="Smaller"
                      onClick={() =>
                        onUpdatePhoto(photo.id, {
                          scale: Math.max(
                            0.65,
                            Number((photo.scale - 0.1).toFixed(2))
                          ),
                        })
                      }
                      className="p-1 rounded hover:bg-[#EFE9DC] text-[#5E645D]"
                    >
                      <ZoomOut className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      title="Larger"
                      onClick={() =>
                        onUpdatePhoto(photo.id, {
                          scale: Math.min(
                            1.5,
                            Number((photo.scale + 0.1).toFixed(2))
                          ),
                        })
                      }
                      className="p-1 rounded hover:bg-[#EFE9DC] text-[#5E645D]"
                    >
                      <ZoomIn className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      title="Remove photo"
                      onClick={() => onDeletePhoto(photo.id)}
                      className="p-1 rounded hover:bg-[#F5E7E7] text-[#9E494D]"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {/* Margin Note Cards */}
          {notes.map((note) => {
            const styleTheme =
              NOTE_PAPER_STYLES[note.paperStyle] ?? NOTE_PAPER_STYLES.vellum;
            const isSelected = selectedItemId === note.id;
            return (
              <div
                key={note.id}
                style={{
                  left: `${note.x}%`,
                  top: `${note.y}%`,
                  width: `${Math.min(72, Math.max(46, note.width * 0.65))}%`,
                }}
                onPointerDown={(e) =>
                  startItemDrag(e, 'note', note.id, note.x, note.y)
                }
                className={`absolute z-15 rounded-xl border p-3 shadow-sm cursor-grab active:cursor-grabbing ${styleTheme.bgClass} ${styleTheme.borderClass} ${
                  isSelected ? 'ring-2 ring-[#4E6E58]/35 z-25' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 mb-1">
                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                    <input
                      type="text"
                      value={note.title}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        onUpdateNote(note.id, { title: e.target.value })
                      }
                      className="font-display text-xs sm:text-sm font-semibold text-[#1F2421] bg-transparent focus:outline-none w-full truncate"
                    />
                    {(note.verseRef || note.verse) && (
                      <span className="text-[10.5px] font-medium text-[#4E6E58] shrink-0 tabular-nums">
                        {note.verseRef ?? `v.${note.verse}`}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="Delete journal note"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => onDeleteNote(note.id)}
                    className="p-1 rounded text-[#7D847B] hover:text-[#9E494D] hover:bg-[#F5E7E7]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <textarea
                  rows={3}
                  value={note.body}
                  onPointerDown={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    onUpdateNote(note.id, { body: e.target.value })
                  }
                  placeholder="Write your reflection, prayer, or notes..."
                  className="w-full font-serif text-xs sm:text-sm leading-relaxed text-[#2F3530] bg-transparent resize-y focus:outline-none"
                />

                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="mt-1.5 pt-1.5 border-t border-black/5 flex flex-wrap items-center gap-1"
                >
                  {(Object.keys(NOTE_PAPER_STYLES) as NotePaperStyle[]).map(
                    (ps) => (
                      <button
                        key={ps}
                        type="button"
                        onClick={() => onUpdateNote(note.id, { paperStyle: ps })}
                        className={`px-2 py-0.5 text-[10px] rounded transition-colors ${
                          note.paperStyle === ps
                            ? 'bg-[#4E6E58] text-white'
                            : 'text-[#5E645D] hover:bg-black/5'
                        }`}
                      >
                        {NOTE_PAPER_STYLES[ps].name.split(' ')[0]}
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}

          {/* Botanical & Washi Stickers */}
          {stickers.map((st) => {
            const isSelected = selectedItemId === st.id;
            return (
              <div
                key={st.id}
                style={{
                  left: `${st.x}%`,
                  top: `${st.y}%`,
                  transform: `rotate(${st.rotation}deg) scale(${st.scale})`,
                }}
                onPointerDown={(e) =>
                  startItemDrag(e, 'sticker', st.id, st.x, st.y)
                }
                className={`absolute z-15 cursor-grab active:cursor-grabbing p-1 rounded-xl ${
                  isSelected ? 'ring-2 ring-[#4E6E58]/50 bg-white/40 z-25' : ''
                }`}
              >
                <StickerArt
                  stickerId={st.stickerId}
                  className={(() => {
                    if (st.stickerId === 'washi-sage') return 'w-44 h-14';
                    const aspect = STICKER_META_MAP[st.stickerId]?.aspect;
                    if (aspect === 'tape') return 'w-44 h-14';
                    if (aspect === 'wide') return 'w-32 h-24';
                    return 'w-24 h-24';
                  })()}
                />
                {isSelected && (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    className="mt-1 flex items-center justify-center gap-1 bg-white/95 border border-[#E4DDD0] rounded-lg p-1 shadow-xs"
                  >
                    <button
                      type="button"
                      title="Rotate"
                      onClick={() =>
                        onUpdateSticker(st.id, {
                          rotation: (st.rotation + 15) % 360,
                        })
                      }
                      className="p-1 rounded hover:bg-[#EFE9DC] text-[#5E645D]"
                    >
                      <RotateCw className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      title="Shrink"
                      onClick={() =>
                        onUpdateSticker(st.id, {
                          scale: Math.max(
                            0.5,
                            Number((st.scale - 0.15).toFixed(2))
                          ),
                        })
                      }
                      className="p-1 rounded hover:bg-[#EFE9DC] text-[#5E645D]"
                    >
                      <ZoomOut className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      title="Enlarge"
                      onClick={() =>
                        onUpdateSticker(st.id, {
                          scale: Math.min(
                            2.0,
                            Number((st.scale + 0.15).toFixed(2))
                          ),
                        })
                      }
                      className="p-1 rounded hover:bg-[#EFE9DC] text-[#5E645D]"
                    >
                      <ZoomIn className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      title="Remove sticker"
                      onClick={() => onDeleteSticker(st.id)}
                      className="p-1 rounded hover:bg-[#F5E7E7] text-[#9E494D]"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {/* Vector Doodle & Ink Canvas filling the journaling space */}
          <DrawingCanvas
            strokes={strokes}
            isDrawingMode={toolMode === 'draw'}
            activeTool={drawTool}
            activeColor={inkColor}
            activeWidth={strokeWidth}
            onAddStroke={onAddStroke}
            onEraseStroke={onEraseStroke}
          />
        </div>
      </div>

      {/* Bottom Corner Page-Turn Affordances */}
      {side === 'left' && canFlipPrev && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onFlipPrev();
          }}
          aria-label="Flip to previous page"
          className="absolute bottom-2.5 left-2.5 z-30 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FBF8F3]/92 hover:bg-[#EFE9DC] border border-[#DFD6C5] shadow-xs text-xs font-medium text-[#3F453F] inline-flex items-center gap-1 transition-transform hover:-translate-x-0.5"
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Flip Back</span>
        </button>
      )}

      {side === 'right' && canFlipNext && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onFlipNext();
          }}
          aria-label="Flip to next page"
          className="absolute bottom-2.5 right-2.5 z-30 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FBF8F3]/92 hover:bg-[#EFE9DC] border border-[#DFD6C5] shadow-xs text-xs font-medium text-[#3F453F] inline-flex items-center gap-1 transition-transform hover:translate-x-0.5"
        >
          <span>Flip Page</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
