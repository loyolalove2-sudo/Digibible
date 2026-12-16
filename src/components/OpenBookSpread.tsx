import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Eraser,
  Highlighter,
  ImagePlus,
  MessageSquarePlus,
  PenTool,
  Sticker,
  Undo2,
} from 'lucide-react';
import { BIBLE_BOOKS, getBookMeta, TRANSLATIONS } from '../data/bibleBooks';
import {
  CURATED_ART_PRINTS,
  HIGHLIGHT_COLORS,
  INK_COLORS,
  STICKER_CATALOG,
} from '../data/craftAssets';
import { StickerCategory } from '../data/stickerLibrary';
import { fetchBibleChapter } from '../services/bibleApi';
import { compressImageFile } from '../services/journalStore';
import {
  BibleChapterData,
  BibleEdition,
  BibleVerse,
  ChapterSpread,
  DrawTool,
  DrawingStroke,
  HighlightColorId,
  MarginNote,
  PhotoKeepsake,
  PlacedSticker,
  StudioToolMode,
  TranslationCode,
} from '../types/digible';
import { BookNavigatorModal } from './BookNavigatorModal';
import { BookPagePane, MarginPaperBg } from './BookPagePane';
import { StickerArt } from './StickerArt';

interface OpenBookSpreadProps {
  bible: BibleEdition;
  spread: ChapterSpread;
  bookCode: string;
  chapterNum: number;
  nivConfigured: boolean;
  onChangePassage: (bookCode: string, chapterNum: number) => void;
  onUpdateSpread: (updated: ChapterSpread) => void;
  onUpdateBibleTranslation: (translation: TranslationCode) => void;
}

function estimateVerseLines(v: BibleVerse): number {
  const charsPerLine = 25;
  const headingLines = v.heading
    ? Math.ceil(v.heading.length / 20) + 0.7
    : 0;
  const textLines = Math.max(1, Math.ceil((v.text.length + 4) / charsPerLine));
  return headingLines + textLines + 0.45;
}

function paginateChapterVerses(verses: BibleVerse[]): BibleVerse[][] {
  if (verses.length === 0) return [[], []];

  const maxLinesPerPage = 27;
  const pages: BibleVerse[][] = [];
  let current: BibleVerse[] = [];
  let lineCount = 0;

  for (const v of verses) {
    const vLines = estimateVerseLines(v);
    if (current.length > 0 && lineCount + vLines > maxLinesPerPage) {
      pages.push(current);
      current = [v];
      lineCount = vLines;
    } else {
      current.push(v);
      lineCount += vLines;
    }
  }
  if (current.length > 0) pages.push(current);

  if (pages.length % 2 === 1) {
    pages.push([]);
  }
  return pages;
}

export function OpenBookSpread({
  bible,
  spread,
  bookCode,
  chapterNum,
  nivConfigured,
  onChangePassage,
  onUpdateSpread,
  onUpdateBibleTranslation,
}: OpenBookSpreadProps) {
  const [translation, setTranslation] = useState<TranslationCode>(
    bible.defaultTranslation
  );
  const [compareTranslation, setCompareTranslation] =
    useState<TranslationCode | null>(null);
  const [chapterData, setChapterData] = useState<BibleChapterData | null>(null);
  const [compareData, setCompareData] = useState<BibleChapterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [isNavOpen, setIsNavOpen] = useState(false);
  const [toolMode, setToolMode] = useState<StudioToolMode>('read');
  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);
  const [marginPaper, setMarginPaper] = useState<MarginPaperBg>('dotted');

  // Book pagination & 3D flip animation state
  const [spreadIndex, setSpreadIndex] = useState<number>(0); // desktop 2-page spread index
  const [mobilePageIndex, setMobilePageIndex] = useState<number>(0); // mobile 1-page index
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [flipAnim, setFlipAnim] = useState<'next' | 'prev' | null>(null);

  // Drawing states
  const [drawTool, setDrawTool] = useState<DrawTool>('pen');
  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0].hex);
  const [strokeWidth, setStrokeWidth] = useState<number>(3.5);

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [stickerCategory, setStickerCategory] = useState<'All' | StickerCategory>('Washi');
  const [stickerSearch, setStickerSearch] = useState<string>('');
  const [stickerLimit, setStickerLimit] = useState<number>(105);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const pendingLastPageRef = useRef<boolean>(false);

  const bookMeta = getBookMeta(bookCode);

  useEffect(() => {
    setTranslation(bible.defaultTranslation);
  }, [bible.id, bible.defaultTranslation]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorBanner(null);
    setSelectedVerse(null);

    fetchBibleChapter(translation, bookCode, chapterNum).then((res) => {
      if (!active) return;
      if (res.chapter) {
        setChapterData(res.chapter);
        const computedPages = paginateChapterVerses(res.chapter.verses);
        if (pendingLastPageRef.current) {
          pendingLastPageRef.current = false;
          const lastSpread = Math.max(0, Math.floor((computedPages.length - 1) / 2));
          setSpreadIndex(lastSpread);
          setMobilePageIndex(Math.max(0, computedPages.length - 1));
          setActivePageIndex(Math.max(0, computedPages.length - 1));
        } else {
          setSpreadIndex(0);
          setMobilePageIndex(0);
          setActivePageIndex(0);
        }
        setErrorBanner(null);
      } else {
        setChapterData(null);
        setSpreadIndex(0);
        setMobilePageIndex(0);
        setActivePageIndex(0);
        setErrorBanner(res.errorMessage || 'Could not load chapter.');
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [translation, bookCode, chapterNum]);

  useEffect(() => {
    if (!compareTranslation) {
      setCompareData(null);
      return;
    }
    let active = true;
    fetchBibleChapter(compareTranslation, bookCode, chapterNum).then((res) => {
      if (!active) return;
      setCompareData(res.chapter);
    });
    return () => {
      active = false;
    };
  }, [compareTranslation, bookCode, chapterNum]);

  const pages = useMemo(
    () => paginateChapterVerses(chapterData?.verses ?? []),
    [chapterData]
  );
  const totalPages = Math.max(2, pages.length);
  const totalSpreads = Math.ceil(totalPages / 2);

  const leftPageIndex = spreadIndex * 2;
  const rightPageIndex = spreadIndex * 2 + 1;

  const bookIdx = BIBLE_BOOKS.findIndex((b) => b.code === bookCode);
  const hasPrevChapter = chapterNum > 1 || bookIdx > 0;
  const hasNextChapter =
    chapterNum < bookMeta.chapters ||
    (bookIdx >= 0 && bookIdx < BIBLE_BOOKS.length - 1);

  const triggerFlipAnimation = (dir: 'next' | 'prev') => {
    setFlipAnim(dir);
    window.setTimeout(() => {
      setFlipAnim(null);
    }, 430);
  };

  const goPrevChapter = (jumpToEnd = false) => {
    pendingLastPageRef.current = jumpToEnd;
    if (chapterNum > 1) {
      onChangePassage(bookCode, chapterNum - 1);
    } else if (bookIdx > 0) {
      const prevBook = BIBLE_BOOKS[bookIdx - 1];
      onChangePassage(prevBook.code, prevBook.chapters);
    }
  };

  const goNextChapter = () => {
    pendingLastPageRef.current = false;
    if (chapterNum < bookMeta.chapters) {
      onChangePassage(bookCode, chapterNum + 1);
    } else if (bookIdx >= 0 && bookIdx < BIBLE_BOOKS.length - 1) {
      onChangePassage(BIBLE_BOOKS[bookIdx + 1].code, 1);
    }
  };

  const handleFlipSpreadNext = () => {
    if (spreadIndex < totalSpreads - 1) {
      triggerFlipAnimation('next');
      const next = spreadIndex + 1;
      setSpreadIndex(next);
      setActivePageIndex(next * 2);
      setSelectedVerse(null);
    } else if (hasNextChapter) {
      triggerFlipAnimation('next');
      goNextChapter();
    }
  };

  const handleFlipSpreadPrev = () => {
    if (spreadIndex > 0) {
      triggerFlipAnimation('prev');
      const prev = spreadIndex - 1;
      setSpreadIndex(prev);
      setActivePageIndex(prev * 2);
      setSelectedVerse(null);
    } else if (hasPrevChapter) {
      triggerFlipAnimation('prev');
      goPrevChapter(true);
    }
  };

  const handleFlipMobileNext = () => {
    if (mobilePageIndex < totalPages - 1) {
      triggerFlipAnimation('next');
      const next = mobilePageIndex + 1;
      setMobilePageIndex(next);
      setActivePageIndex(next);
      setSelectedVerse(null);
    } else if (hasNextChapter) {
      triggerFlipAnimation('next');
      goNextChapter();
    }
  };

  const handleFlipMobilePrev = () => {
    if (mobilePageIndex > 0) {
      triggerFlipAnimation('prev');
      const prev = mobilePageIndex - 1;
      setMobilePageIndex(prev);
      setActivePageIndex(prev);
      setSelectedVerse(null);
    } else if (hasPrevChapter) {
      triggerFlipAnimation('prev');
      goPrevChapter(true);
    }
  };

  // Keyboard arrow page flipping (when not editing text)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        if (window.innerWidth >= 1024) handleFlipSpreadNext();
        else handleFlipMobileNext();
      } else if (e.key === 'ArrowLeft') {
        if (window.innerWidth >= 1024) handleFlipSpreadPrev();
        else handleFlipMobilePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const toggleHighlight = (verseNum: number, color: HighlightColorId) => {
    const existing = spread.highlights[verseNum];
    const nextHighlights = { ...spread.highlights };
    if (existing && existing.color === color) {
      delete nextHighlights[verseNum];
    } else {
      nextHighlights[verseNum] = {
        verse: verseNum,
        color,
        updatedAt: new Date().toISOString(),
      };
    }
    onUpdateSpread({
      ...spread,
      highlights: nextHighlights,
      updatedAt: new Date().toISOString(),
    });
  };

  const clearVerseHighlight = (verseNum: number) => {
    const nextHighlights = { ...spread.highlights };
    delete nextHighlights[verseNum];
    onUpdateSpread({
      ...spread,
      highlights: nextHighlights,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddNote = (targetPage: number, verse?: number) => {
    const pageNotes = spread.notes.filter((n) => (n.pageIndex ?? 0) === targetPage);
    const offset = (pageNotes.length * 15) % 50;
    const newNote: MarginNote = {
      id: `note-${Date.now()}`,
      pageIndex: targetPage,
      verse,
      title: verse ? `Reflection on v. ${verse}` : 'Margin Note',
      body: '',
      paperStyle: 'vellum',
      x: 6,
      y: 8 + offset,
      width: 86,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onUpdateSpread({
      ...spread,
      notes: [...spread.notes, newNote],
      updatedAt: new Date().toISOString(),
    });
    setActivePageIndex(targetPage);
    setToolMode('note');
    setSelectedItemId(newNote.id);
  };

  const handleUpdateNote = (noteId: string, patch: Partial<MarginNote>) => {
    onUpdateSpread({
      ...spread,
      notes: spread.notes.map((n) =>
        n.id === noteId
          ? { ...n, ...patch, updatedAt: new Date().toISOString() }
          : n
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDeleteNote = (noteId: string) => {
    onUpdateSpread({
      ...spread,
      notes: spread.notes.filter((n) => n.id !== noteId),
      updatedAt: new Date().toISOString(),
    });
  };

  const handlePlaceSticker = (stickerId: string) => {
    const pageStickers = spread.stickers.filter(
      (s) => (s.pageIndex ?? 0) === activePageIndex
    );
    const idx = pageStickers.length;
    const newSticker: PlacedSticker = {
      id: `sticker-${Date.now()}`,
      pageIndex: activePageIndex,
      stickerId,
      x: 16 + ((idx * 18) % 55),
      y: 14 + ((idx * 19) % 62),
      scale: 1,
      rotation: ((idx % 5) - 2) * 6,
    };
    onUpdateSpread({
      ...spread,
      stickers: [...spread.stickers, newSticker],
      updatedAt: new Date().toISOString(),
    });
    setSelectedItemId(newSticker.id);
  };

  const handleUpdateSticker = (id: string, patch: Partial<PlacedSticker>) => {
    onUpdateSpread({
      ...spread,
      stickers: spread.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDeleteSticker = (id: string) => {
    onUpdateSpread({
      ...spread,
      stickers: spread.stickers.filter((s) => s.id !== id),
      updatedAt: new Date().toISOString(),
    });
    if (selectedItemId === id) setSelectedItemId(null);
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 800, 0.8);
      const newPhoto: PhotoKeepsake = {
        id: `photo-${Date.now()}`,
        pageIndex: activePageIndex,
        dataUrl,
        caption: `${bookMeta.name} ${chapterNum}`,
        x: 12,
        y: 22,
        scale: 0.95,
        rotation: -2,
        createdAt: new Date().toISOString(),
      };
      onUpdateSpread({
        ...spread,
        photos: [...spread.photos, newPhoto],
        updatedAt: new Date().toISOString(),
      });
      setSelectedItemId(newPhoto.id);
    } catch {
      // Ignore invalid image
    } finally {
      e.target.value = '';
    }
  };

  const handleInsertArtPrint = (print: (typeof CURATED_ART_PRINTS)[number]) => {
    const newPhoto: PhotoKeepsake = {
      id: `photo-${Date.now()}`,
      pageIndex: activePageIndex,
      dataUrl: print.dataUrl,
      caption: print.defaultCaption,
      x: 12,
      y: 24,
      scale: 0.9,
      rotation: 2,
      createdAt: new Date().toISOString(),
    };
    onUpdateSpread({
      ...spread,
      photos: [...spread.photos, newPhoto],
      updatedAt: new Date().toISOString(),
    });
    setSelectedItemId(newPhoto.id);
  };

  const handleUpdatePhoto = (id: string, patch: Partial<PhotoKeepsake>) => {
    onUpdateSpread({
      ...spread,
      photos: spread.photos.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDeletePhoto = (id: string) => {
    onUpdateSpread({
      ...spread,
      photos: spread.photos.filter((p) => p.id !== id),
      updatedAt: new Date().toISOString(),
    });
    if (selectedItemId === id) setSelectedItemId(null);
  };

  const handleAddStrokeForPage = (pageIdx: number, stroke: DrawingStroke) => {
    onUpdateSpread({
      ...spread,
      strokes: [...spread.strokes, { ...stroke, pageIndex: pageIdx }],
      updatedAt: new Date().toISOString(),
    });
  };

  const handleEraseStroke = (strokeId: string) => {
    onUpdateSpread({
      ...spread,
      strokes: spread.strokes.filter((s) => s.id !== strokeId),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleUndoStrokeOnActivePage = () => {
    const idxToRemove = [...spread.strokes]
      .reverse()
      .findIndex((s) => (s.pageIndex ?? 0) === activePageIndex);
    if (idxToRemove === -1) return;
    const actualIdx = spread.strokes.length - 1 - idxToRemove;
    onUpdateSpread({
      ...spread,
      strokes: spread.strokes.filter((_, i) => i !== actualIdx),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleClearStrokesOnActivePage = () => {
    onUpdateSpread({
      ...spread,
      strokes: spread.strokes.filter(
        (s) => (s.pageIndex ?? 0) !== activePageIndex
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const filteredStickers = useMemo(() => {
    const q = stickerSearch.trim().toLowerCase();
    return STICKER_CATALOG.filter((s) => {
      if (
        stickerCategory !== 'All' &&
        s.category !== stickerCategory &&
        s.subCategory !== stickerCategory
      ) {
        return false;
      }
      if (q && !s.label.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [stickerCategory, stickerSearch]);

  const visibleStickers = filteredStickers.slice(0, stickerLimit);

  const itemsForPage = (pageIdx: number) => ({
    notes: spread.notes.filter((n) => (n.pageIndex ?? 0) === pageIdx),
    strokes: spread.strokes.filter((s) => (s.pageIndex ?? 0) === pageIdx),
    stickers: spread.stickers.filter((st) => (st.pageIndex ?? 0) === pageIdx),
    photos: spread.photos.filter((p) => (p.pageIndex ?? 0) === pageIdx),
  });

  const leftItems = itemsForPage(leftPageIndex);
  const rightItems = itemsForPage(rightPageIndex);
  const mobileItems = itemsForPage(mobilePageIndex);

  return (
    <div className="min-h-[calc(100vh-4rem)] pb-32 lg:pb-28">
      {/* Passage, Translation & Book Page Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left: Book / Chapter Picker & Page Flipper */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsNavOpen(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FBF8F3] border border-[#E4DDD0] hover:border-[#4E6E58] flex items-center gap-2 text-sm font-semibold text-[#1F2421] transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-[#4E6E58]" aria-hidden="true" />
              <span>
                {bookMeta.name} {chapterNum}
              </span>
            </button>

            {/* Desktop Spread Flip Controls */}
            <div className="hidden lg:flex items-center gap-1.5 bg-[#FBF8F3] border border-[#E4DDD0] rounded-xl p-1">
              <button
                type="button"
                onClick={handleFlipSpreadPrev}
                disabled={spreadIndex === 0 && !hasPrevChapter}
                aria-label="Flip to previous spread"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#1F2421] hover:bg-[#EFE9DC] disabled:opacity-35 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 text-xs font-medium text-[#5E645D] tabular-nums whitespace-nowrap">
                Pages {leftPageIndex + 1}–{Math.min(rightPageIndex + 1, totalPages)} / {totalPages}
              </span>
              <button
                type="button"
                onClick={handleFlipSpreadNext}
                disabled={spreadIndex >= totalSpreads - 1 && !hasNextChapter}
                aria-label="Flip to next spread"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#1F2421] hover:bg-[#EFE9DC] disabled:opacity-35 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Single-Page Flip Controls */}
            <div className="flex lg:hidden items-center gap-1 bg-[#FBF8F3] border border-[#E4DDD0] rounded-xl p-1">
              <button
                type="button"
                onClick={handleFlipMobilePrev}
                disabled={mobilePageIndex === 0 && !hasPrevChapter}
                aria-label="Previous page"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#1F2421] hover:bg-[#EFE9DC] disabled:opacity-35"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 text-xs font-medium text-[#5E645D] tabular-nums whitespace-nowrap">
                p. {mobilePageIndex + 1}/{totalPages}
              </span>
              <button
                type="button"
                onClick={handleFlipMobileNext}
                disabled={mobilePageIndex >= totalPages - 1 && !hasNextChapter}
                aria-label="Next page"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#1F2421] hover:bg-[#EFE9DC] disabled:opacity-35"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right: Margin Paper Style, Translation & Parallel Compare */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden sm:flex items-center gap-1 p-1 bg-[#EAE3D5] rounded-xl">
              {(['dotted', 'lined', 'plain'] as MarginPaperBg[]).map((bg) => (
                <button
                  key={bg}
                  type="button"
                  onClick={() => setMarginPaper(bg)}
                  className={`min-h-[34px] px-2.5 text-xs font-medium rounded-lg capitalize transition-colors ${
                    marginPaper === bg
                      ? 'bg-[#FBF8F3] text-[#1F2421] shadow-xs'
                      : 'text-[#5E645D] hover:text-[#1F2421]'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>

            <select
              aria-label="Bible Translation"
              value={translation}
              onChange={(e) => {
                const next = e.target.value as TranslationCode;
                setTranslation(next);
                if (next !== 'NIV') onUpdateBibleTranslation(next);
              }}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FBF8F3] border border-[#E4DDD0] text-sm font-medium text-[#1F2421] focus-visible:outline-2 focus-visible:outline-[#4E6E58]"
            >
              {TRANSLATIONS.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.code}
                  {t.code === 'NIV' && !nivConfigured ? ' (Key Req.)' : ''}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                setCompareTranslation((prev) =>
                  prev ? null : translation === 'KJV' ? 'BSB' : 'KJV'
                )
              }
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                compareTranslation
                  ? 'bg-[#4E6E58] text-[#FBF8F3] border-[#4E6E58]'
                  : 'bg-[#FBF8F3] text-[#1F2421] border-[#E4DDD0] hover:bg-[#EFE9DC]'
              }`}
            >
              <Columns2 className="w-4 h-4" aria-hidden="true" />
              <span>{compareTranslation ? `vs ${compareTranslation}` : 'Compare'}</span>
            </button>

            {compareTranslation && (
              <select
                aria-label="Comparison translation"
                value={compareTranslation}
                onChange={(e) =>
                  setCompareTranslation(e.target.value as TranslationCode)
                }
                className="min-h-[44px] px-2.5 py-2 rounded-xl bg-[#FBF8F3] border border-[#E4DDD0] text-xs font-medium text-[#1F2421]"
              >
                {TRANSLATIONS.filter((t) => t.code !== 'NIV' || nivConfigured).map(
                  (t) => (
                    <option key={t.code} value={t.code}>
                      {t.code}
                    </option>
                  )
                )}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* OPEN BOOK WITH 3D FLIPPING PAGES */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 book-perspective">
        <div
          onTouchStart={(e) => {
            if (toolMode === 'draw') return;
            const t = e.touches[0];
            swipeStartRef.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchEnd={(e) => {
            if (toolMode === 'draw' || !swipeStartRef.current) return;
            const t = e.changedTouches[0];
            const dx = t.clientX - swipeStartRef.current.x;
            const dy = t.clientY - swipeStartRef.current.y;
            swipeStartRef.current = null;
            if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5) {
              if (dx < 0) {
                if (window.innerWidth >= 1024) handleFlipSpreadNext();
                else handleFlipMobileNext();
              } else {
                if (window.innerWidth >= 1024) handleFlipSpreadPrev();
                else handleFlipMobilePrev();
              }
            }
          }}
          className="relative rounded-3xl p-2 sm:p-3.5 shadow-xl border border-[#CFC4B0]"
          style={{
            backgroundColor: '#D9CEBA',
            boxShadow:
              '0 18px 42px -12px rgba(31, 36, 33, 0.16), inset 0 1px 0 rgba(255,255,255,0.45)',
          }}
        >
          {/* Satin Bookmark Ribbon Peeking at Top */}
          <div
            className="hidden sm:block absolute -top-2 right-16 w-4 h-9 rounded-b-sm shadow-xs z-30"
            style={{
              backgroundColor: bible.ribbonColor,
              clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)',
            }}
            aria-hidden="true"
          />

          {/* Stacked Paper Edge Layers on Outer Left & Right */}
          <div
            className="hidden lg:block absolute inset-y-4 left-1.5 w-2 rounded-l-xl bg-gradient-to-r from-[#EFE9DC] to-[#F9F6EE] border-l border-[#C9BEAA] pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="hidden lg:block absolute inset-y-4 right-1.5 w-2 rounded-r-xl bg-gradient-to-l from-[#EFE9DC] to-[#F9F6EE] border-r border-[#C9BEAA] pointer-events-none"
            aria-hidden="true"
          />

          {/* Desktop / Landscape Tablet: Two-Page Book Spread */}
          <div className="hidden lg:grid lg:grid-cols-2 rounded-2xl overflow-hidden border border-[#D4CBB8] relative bg-[#FBF8F3]">
            <BookPagePane
              side="left"
              pageIndex={leftPageIndex}
              totalPages={totalPages}
              bookName={bookMeta.name}
              chapterNum={chapterNum}
              translation={translation}
              compareTranslation={compareTranslation}
              verses={pages[leftPageIndex] ?? []}
              compareVerses={compareData?.verses}
              highlights={spread.highlights}
              notes={leftItems.notes}
              strokes={leftItems.strokes}
              stickers={leftItems.stickers}
              photos={leftItems.photos}
              isActivePage={activePageIndex === leftPageIndex}
              toolMode={toolMode}
              drawTool={drawTool}
              inkColor={inkColor}
              strokeWidth={strokeWidth}
              selectedVerse={selectedVerse}
              selectedItemId={selectedItemId}
              marginPaper={marginPaper}
              loading={loading}
              errorBanner={errorBanner}
              canFlipPrev={spreadIndex > 0 || hasPrevChapter}
              canFlipNext={false}
              onActivatePage={() => setActivePageIndex(leftPageIndex)}
              onSelectVerse={setSelectedVerse}
              onToggleHighlight={toggleHighlight}
              onClearHighlight={clearVerseHighlight}
              onAddNote={handleAddNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
              onUpdateSticker={handleUpdateSticker}
              onDeleteSticker={handleDeleteSticker}
              onUpdatePhoto={handleUpdatePhoto}
              onDeletePhoto={handleDeletePhoto}
              onSelectItem={setSelectedItemId}
              onAddStroke={(s) => handleAddStrokeForPage(leftPageIndex, s)}
              onEraseStroke={handleEraseStroke}
              onFlipPrev={handleFlipSpreadPrev}
              onFlipNext={handleFlipSpreadNext}
              onFallbackTranslation={() => {
                setTranslation('BSB');
                onUpdateBibleTranslation('BSB');
              }}
            />

            <BookPagePane
              side="right"
              pageIndex={rightPageIndex}
              totalPages={totalPages}
              bookName={bookMeta.name}
              chapterNum={chapterNum}
              translation={translation}
              compareTranslation={compareTranslation}
              verses={pages[rightPageIndex] ?? []}
              compareVerses={compareData?.verses}
              highlights={spread.highlights}
              notes={rightItems.notes}
              strokes={rightItems.strokes}
              stickers={rightItems.stickers}
              photos={rightItems.photos}
              isActivePage={activePageIndex === rightPageIndex}
              toolMode={toolMode}
              drawTool={drawTool}
              inkColor={inkColor}
              strokeWidth={strokeWidth}
              selectedVerse={selectedVerse}
              selectedItemId={selectedItemId}
              marginPaper={marginPaper}
              loading={loading}
              errorBanner={errorBanner}
              canFlipPrev={false}
              canFlipNext={spreadIndex < totalSpreads - 1 || hasNextChapter}
              onActivatePage={() => setActivePageIndex(rightPageIndex)}
              onSelectVerse={setSelectedVerse}
              onToggleHighlight={toggleHighlight}
              onClearHighlight={clearVerseHighlight}
              onAddNote={handleAddNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
              onUpdateSticker={handleUpdateSticker}
              onDeleteSticker={handleDeleteSticker}
              onUpdatePhoto={handleUpdatePhoto}
              onDeletePhoto={handleDeletePhoto}
              onSelectItem={setSelectedItemId}
              onAddStroke={(s) => handleAddStrokeForPage(rightPageIndex, s)}
              onEraseStroke={handleEraseStroke}
              onFlipPrev={handleFlipSpreadPrev}
              onFlipNext={handleFlipSpreadNext}
              onFallbackTranslation={() => {
                setTranslation('BSB');
                onUpdateBibleTranslation('BSB');
              }}
            />

            {/* 3D Animated Turning Page Leaf Overlay (Desktop) */}
            {flipAnim === 'next' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 right-0 w-1/2 bg-gradient-to-r from-[#F5F0E4] via-[#FBF8F3] to-[#EDE5D5] border-l border-[#D8CFC0] z-40 animate-page-turn-next shadow-2xl"
              />
            )}
            {flipAnim === 'prev' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 left-0 w-1/2 bg-gradient-to-l from-[#F5F0E4] via-[#FBF8F3] to-[#EDE5D5] border-r border-[#D8CFC0] z-40 animate-page-turn-prev shadow-2xl"
              />
            )}
          </div>

          {/* Mobile / Portrait Tablet: Single Flippable Page (Each page has BOTH Scripture & Margin Space!) */}
          <div className="lg:hidden rounded-2xl overflow-hidden border border-[#D4CBB8] relative bg-[#FBF8F3]">
            <BookPagePane
              side="right"
              pageIndex={mobilePageIndex}
              totalPages={totalPages}
              bookName={bookMeta.name}
              chapterNum={chapterNum}
              translation={translation}
              compareTranslation={compareTranslation}
              verses={pages[mobilePageIndex] ?? []}
              compareVerses={compareData?.verses}
              highlights={spread.highlights}
              notes={mobileItems.notes}
              strokes={mobileItems.strokes}
              stickers={mobileItems.stickers}
              photos={mobileItems.photos}
              isActivePage
              toolMode={toolMode}
              drawTool={drawTool}
              inkColor={inkColor}
              strokeWidth={strokeWidth}
              selectedVerse={selectedVerse}
              selectedItemId={selectedItemId}
              marginPaper={marginPaper}
              loading={loading}
              errorBanner={errorBanner}
              canFlipPrev={mobilePageIndex > 0 || hasPrevChapter}
              canFlipNext={mobilePageIndex < totalPages - 1 || hasNextChapter}
              onActivatePage={() => setActivePageIndex(mobilePageIndex)}
              onSelectVerse={setSelectedVerse}
              onToggleHighlight={toggleHighlight}
              onClearHighlight={clearVerseHighlight}
              onAddNote={handleAddNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
              onUpdateSticker={handleUpdateSticker}
              onDeleteSticker={handleDeleteSticker}
              onUpdatePhoto={handleUpdatePhoto}
              onDeletePhoto={handleDeletePhoto}
              onSelectItem={setSelectedItemId}
              onAddStroke={(s) => handleAddStrokeForPage(mobilePageIndex, s)}
              onEraseStroke={handleEraseStroke}
              onFlipPrev={handleFlipMobilePrev}
              onFlipNext={handleFlipMobileNext}
              onFallbackTranslation={() => {
                setTranslation('BSB');
                onUpdateBibleTranslation('BSB');
              }}
            />

            {/* 3D Animated Turning Page Leaf Overlay (Mobile) */}
            {flipAnim === 'next' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F5F0E4] via-[#FBF8F3] to-[#EDE5D5] z-40 animate-page-turn-next shadow-2xl"
              />
            )}
            {flipAnim === 'prev' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#F5F0E4] via-[#FBF8F3] to-[#EDE5D5] z-40 animate-page-turn-prev shadow-2xl"
              />
            )}
          </div>
        </div>
      </div>

      {/* FLOATING CREATIVE STUDIO TOOL DOCK & CONTEXT TRAY */}
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-3xl flex flex-col items-center gap-2">
        {/* Contextual Tool Tray */}
        {toolMode === 'draw' && (
          <div className="w-full rounded-2xl bg-[#FBF8F3]/96 backdrop-blur-md border border-[#DFD6C5] shadow-lg p-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-1 bg-[#EFE9DC] p-1 rounded-xl">
              {(
                [
                  { id: 'pen', label: 'Pen' },
                  { id: 'brush', label: 'Brush' },
                  { id: 'highlighter', label: 'Marker' },
                  { id: 'eraser', label: 'Eraser' },
                ] as { id: DrawTool; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDrawTool(t.id)}
                  className={`min-h-[36px] px-2.5 sm:px-3 text-xs font-medium rounded-lg transition-colors ${
                    drawTool === t.id
                      ? 'bg-white text-[#1F2421] shadow-xs'
                      : 'text-[#5E645D] hover:text-[#1F2421]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              {INK_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.name}
                  aria-label={c.name}
                  onClick={() => {
                    setInkColor(c.hex);
                    if (drawTool === 'eraser') setDrawTool('pen');
                  }}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    inkColor === c.hex && drawTool !== 'eraser'
                      ? 'border-[#1F2421] scale-110'
                      : 'border-white'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              {[2, 4, 7].map((w) => (
                <button
                  key={w}
                  type="button"
                  aria-label={`Stroke thickness ${w}`}
                  onClick={() => setStrokeWidth(w)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                    strokeWidth === w
                      ? 'border-[#4E6E58] bg-[#EEF3EE]'
                      : 'border-[#E4DDD0] bg-white'
                  }`}
                >
                  <span
                    className="rounded-full bg-[#1F2421]"
                    style={{ width: w + 3, height: w + 3 }}
                  />
                </button>
              ))}
              <button
                type="button"
                title={`Undo stroke on Page ${activePageIndex + 1}`}
                onClick={handleUndoStrokeOnActivePage}
                className="min-h-[36px] px-2.5 rounded-lg border border-[#E4DDD0] bg-white text-[#1F2421] hover:bg-[#EFE9DC]"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                title={`Clear doodles on Page ${activePageIndex + 1}`}
                onClick={handleClearStrokesOnActivePage}
                className="min-h-[36px] px-2.5 rounded-lg border border-[#E4DDD0] bg-white text-[#9E494D] hover:bg-[#F5E7E7]"
              >
                <Eraser className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {toolMode === 'sticker' && (
          <div className="w-full rounded-2xl bg-[#FBF8F3]/96 backdrop-blur-md border border-[#DFD6C5] shadow-lg p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1 overflow-x-auto">
                {(
                  [
                    'Washi',
                    'Botanical',
                    'Vintage',
                    'Scripture',
                    'Quotes',
                    'Cozy',
                    'Months',
                    'All',
                  ] as const
                ).map(
                  (cat) => {
                    const count =
                      cat === 'All'
                        ? STICKER_CATALOG.length
                        : STICKER_CATALOG.filter(
                            (s) => s.category === cat || s.subCategory === cat
                          ).length;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setStickerCategory(cat);
                          setStickerLimit(105);
                        }}
                        className={`min-h-[32px] px-2.5 text-xs font-medium rounded-lg whitespace-nowrap tabular-nums ${
                          stickerCategory === cat
                            ? 'bg-[#4E6E58] text-white'
                            : 'text-[#5E645D] hover:bg-[#EFE9DC]'
                        }`}
                      >
                        {cat} ({count})
                      </button>
                    );
                  }
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={stickerSearch}
                  onChange={(e) => {
                    setStickerSearch(e.target.value);
                    setStickerLimit(105);
                  }}
                  placeholder="Search stickers..."
                  className="min-h-[32px] w-36 sm:w-44 px-2.5 py-1 rounded-lg bg-white border border-[#DED6C6] text-xs text-[#1F2421] focus-visible:outline-2 focus-visible:outline-[#4E6E58]"
                />
                <span className="text-[11px] text-[#7D847B] hidden sm:inline whitespace-nowrap">
                  Page {activePageIndex + 1}
                </span>
              </div>
            </div>
            <div
              className={`max-h-56 overflow-y-auto grid gap-2 pr-1 ${
                stickerCategory === 'Washi'
                  ? 'grid-cols-3 sm:grid-cols-5'
                  : 'grid-cols-4 sm:grid-cols-6'
              }`}
            >
              {visibleStickers.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handlePlaceSticker(st.id)}
                  className="p-2 rounded-xl bg-white border border-[#E4DDD0] hover:border-[#4E6E58] flex flex-col items-center justify-center gap-1 transition-colors"
                >
                  <StickerArt
                    stickerId={st.id}
                    className={
                      st.aspect === 'tape'
                        ? 'w-full h-10'
                        : st.aspect === 'wide'
                          ? 'w-14 h-12'
                          : 'w-12 h-12'
                    }
                  />
                  <span className="text-[10px] text-[#5E645D] truncate w-full text-center">
                    {st.label}
                  </span>
                </button>
              ))}
            </div>
            {filteredStickers.length > visibleStickers.length && (
              <div className="mt-2 pt-2 border-t border-[#EAE3D5] flex justify-center">
                <button
                  type="button"
                  onClick={() => setStickerLimit((prev) => prev + 60)}
                  className="min-h-[34px] px-4 py-1 rounded-lg bg-[#EFE9DC] hover:bg-[#E4DCCB] text-xs font-medium text-[#1F2421] transition-colors"
                >
                  Show more ({filteredStickers.length - visibleStickers.length} remaining)
                </button>
              </div>
            )}
          </div>
        )}

        {toolMode === 'photo' && (
          <div className="w-full rounded-2xl bg-[#FBF8F3]/96 backdrop-blur-md border border-[#DFD6C5] shadow-lg p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadPhoto}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#4E6E58] text-[#FBF8F3] text-xs font-medium inline-flex items-center gap-2 hover:bg-[#415D4A]"
              >
                <ImagePlus className="w-4 h-4" />
                <span>Upload Photo</span>
              </button>
              {CURATED_ART_PRINTS.map((print) => (
                <button
                  key={print.id}
                  type="button"
                  onClick={() => handleInsertArtPrint(print)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#E4DDD0] hover:border-[#4E6E58] text-xs font-medium text-[#1F2421] inline-flex items-center gap-2"
                >
                  <img
                    src={print.dataUrl}
                    alt={print.title}
                    className="w-6 h-6 rounded object-cover"
                  />
                  <span>Insert Botanical Print</span>
                </button>
              ))}
            </div>
            <span className="text-xs text-[#5E645D]">
              Adding to Page {activePageIndex + 1}
            </span>
          </div>
        )}

        {toolMode === 'highlight' && (
          <div className="w-full rounded-2xl bg-[#FBF8F3]/96 backdrop-blur-md border border-[#DFD6C5] shadow-lg px-4 py-2.5 flex items-center justify-between gap-3">
            <p className="text-xs text-[#525851]">
              Tap any verse on either page to paint a pastel highlight or attach a note.
            </p>
            <div className="flex items-center gap-1.5 shrink-0">
              {(Object.keys(HIGHLIGHT_COLORS) as HighlightColorId[]).map((c) => (
                <span
                  key={c}
                  className="w-4 h-4 rounded-full border border-black/10"
                  style={{ backgroundColor: HIGHLIGHT_COLORS[c].swatch }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Main Studio Dock */}
        <div className="w-full rounded-2xl bg-[#FBF8F3]/95 backdrop-blur-md border border-[#D8CFC0] shadow-lg px-2 py-1.5 flex items-center justify-around gap-1">
          {[
            { id: 'read' as StudioToolMode, label: 'Read', icon: BookOpen },
            { id: 'highlight' as StudioToolMode, label: 'Highlight', icon: Highlighter },
            { id: 'draw' as StudioToolMode, label: 'Doodle', icon: PenTool },
            {
              id: 'note' as StudioToolMode,
              label: 'Write',
              icon: MessageSquarePlus,
              action: () => handleAddNote(activePageIndex, selectedVerse ?? undefined),
            },
            { id: 'sticker' as StudioToolMode, label: 'Stickers', icon: Sticker },
            { id: 'photo' as StudioToolMode, label: 'Photos', icon: ImagePlus },
          ].map((item) => {
            const Icon = item.icon;
            const active = toolMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setToolMode(item.id);
                  item.action?.();
                }}
                className={`flex-1 min-h-[44px] px-2 py-1.5 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#4E6E58] text-[#FBF8F3]'
                    : 'text-[#525851] hover:bg-[#EFE9DC] hover:text-[#1F2421]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Book & Chapter Navigator Modal */}
      <BookNavigatorModal
        isOpen={isNavOpen}
        currentBookCode={bookCode}
        currentChapter={chapterNum}
        onSelect={onChangePassage}
        onClose={() => setIsNavOpen(false)}
      />
    </div>
  );
}
