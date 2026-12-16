import React, { useRef } from 'react';
import {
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
import {
  BibleVerse,
  DrawTool,
  DrawingStroke,
  HighlightColorId,
  MarginNote,
  NotePaperStyle,
  PhotoKeepsake,
  PlacedSticker,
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
  onAddNote: (pageIndex: number, verse?: number) => void;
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

  return (
    <section
      aria-label={`Book page ${pageIndex + 1}`}
      onPointerDown={onActivatePage}
      className={`relative flex flex-col h-[760px] lg:h-[800px] bg-[#FBF8F3] ${
        side === 'left'
          ? 'book-gutter-left lg:border-r border-[#DED5C5]'
          : 'book-gutter-right'
      } ${isActivePage ? 'ring-1 ring-inset ring-[#4E6E58]/25' : ''}`}
    >
      {/* Running Book Page Header */}
      <header className="relative z-30 px-5 sm:px-6 py-3 border-b border-[#EAE3D5] flex items-center justify-between gap-2 shrink-0">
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

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onActivatePage();
            onAddNote(pageIndex, verses[0]?.number);
          }}
          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#F1ECE1] hover:bg-[#E4DCCB] text-[#2F4A37] text-xs font-medium inline-flex items-center gap-1.5 transition-colors shrink-0"
        >
          <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Note</span>
        </button>
      </header>

      {/* Main Page Body: Left 1/4 Scripture + Right 3/4 Journaling Space on EVERY page */}
      <div className="relative flex-1 flex flex-row min-h-0">
        {/* LEFT SIDE (1/4): CHAPTER & VERSES */}
        <div className="relative z-20 w-[34%] sm:w-1/4 shrink-0 overflow-y-auto px-3 sm:px-3.5 py-3 border-r border-[#DFD6C5] bg-[#FAF6ED]/85">
          {loading && (
            <div className="space-y-2.5 py-2">
              <div className="h-3 bg-[#EAE2D3] rounded w-3/4 animate-pulse" />
              <div className="h-3 bg-[#EAE2D3] rounded w-full animate-pulse" />
              <div className="h-3 bg-[#EAE2D3] rounded w-5/6 animate-pulse" />
            </div>
          )}

          {!loading && errorBanner && pageIndex === 0 && (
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

          {!loading && !errorBanner && verses.length === 0 && (
            <div className="py-2">
              <p className="font-display text-sm font-medium text-[#1F2421]">
                {bookName} {chapterNum}
              </p>
              <p className="mt-1 text-[11px] text-[#5E645D] leading-relaxed">
                Extended chapter study &amp; prayer notes
              </p>
            </div>
          )}

          {!loading && !errorBanner && verses.length > 0 && (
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

        {/* RIGHT SIDE (3/4): DEDICATED JOURNALING, WRITING, DOODLING, STICKER & PHOTO CANVAS */}
        <div
          ref={journalAreaRef}
          onPointerMove={handleJournalPointerMove}
          onPointerUp={stopItemDrag}
          onPointerLeave={stopItemDrag}
          className={`relative w-[66%] sm:w-3/4 flex-1 select-none overflow-hidden bg-[#FBF8F3] ${marginBgClass}`}
        >
          {/* Quiet Section Label */}
          <div className="px-4 sm:px-6 pt-3 flex items-center justify-between pointer-events-none">
            <span className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#8B9189]">
              Journaling Space · 3/4 Page
            </span>
          </div>

          {isEmptyJournal && (
            <div className="h-[calc(100%-3rem)] flex flex-col items-center justify-center px-6 text-center pointer-events-none">
              <p className="font-display text-base text-[#7D847B]">
                Open Journaling Space
              </p>
              <p className="mt-1 text-xs text-[#9AA097] max-w-xs leading-relaxed">
                Write notes, doodle with pen or brush, place botanical stickers, or pin
                polaroid photos on this page.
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
                    {note.verse && (
                      <span className="text-[10.5px] font-medium text-[#4E6E58] shrink-0 tabular-nums">
                        v.{note.verse}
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

          {/* Vector Doodle & Ink Canvas filling the 3/4 journaling space */}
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
