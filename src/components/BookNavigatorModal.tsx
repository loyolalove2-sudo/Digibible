import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { BIBLE_BOOKS } from '../data/bibleBooks';
import {
  computeYearlyProgress,
  formatSectionChapters,
  getDailyPlanReading,
  TOTAL_BIBLE_CHAPTERS,
  TOTAL_PLAN_DAYS,
} from '../data/yearlyPlan';
import { ChapterSpread } from '../types/digible';

interface BookNavigatorModalProps {
  isOpen: boolean;
  bibleId: string;
  readingMode: 'plan' | 'chapter';
  currentDay: number;
  ntChaptersPerDay: 1 | 2;
  currentBookCode: string;
  currentChapter: number;
  spreads: Record<string, ChapterSpread>;
  onSelectDay: (day: number) => void;
  onSelectChapter: (bookCode: string, chapter: number) => void;
  onChangeNtPace: (pace: 1 | 2) => void;
  onClose: () => void;
}

const MONTH_RANGES = [
  { label: 'M1 (1–31)', start: 1, end: 31 },
  { label: 'M2 (32–59)', start: 32, end: 59 },
  { label: 'M3 (60–90)', start: 60, end: 90 },
  { label: 'M4 (91–120)', start: 91, end: 120 },
  { label: 'M5 (121–151)', start: 121, end: 151 },
  { label: 'M6 (152–181)', start: 152, end: 181 },
  { label: 'M7 (182–212)', start: 182, end: 212 },
  { label: 'M8 (213–243)', start: 213, end: 243 },
  { label: 'M9 (244–273)', start: 244, end: 273 },
  { label: 'M10 (274–304)', start: 274, end: 304 },
  { label: 'M11 (305–334)', start: 305, end: 334 },
  { label: 'M12 (335–365)', start: 335, end: 365 },
];

export function BookNavigatorModal({
  isOpen,
  bibleId,
  readingMode,
  currentDay,
  ntChaptersPerDay,
  currentBookCode,
  currentChapter,
  spreads,
  onSelectDay,
  onSelectChapter,
  onChangeNtPace,
  onClose,
}: BookNavigatorModalProps) {
  const [navTab, setNavTab] = useState<'plan' | 'chapter'>(readingMode);
  const [monthIdx, setMonthIdx] = useState(() => {
    const found = MONTH_RANGES.findIndex(
      (m) => currentDay >= m.start && currentDay <= m.end
    );
    return found >= 0 ? found : 0;
  });
  const [planQuery, setPlanQuery] = useState('');

  const [testament, setTestament] = useState<'OT' | 'NT'>(
    BIBLE_BOOKS.find((b) => b.code === currentBookCode)?.testament ?? 'OT'
  );
  const [selectedBookCode, setSelectedBookCode] = useState(currentBookCode);
  const [query, setQuery] = useState('');

  const progress = useMemo(
    () => computeYearlyProgress(spreads, bibleId, ntChaptersPerDay),
    [spreads, bibleId, ntChaptersPerDay]
  );

  const dayList = useMemo(() => {
    const q = planQuery.trim().toLowerCase();
    const list: ReturnType<typeof getDailyPlanReading>[] = [];

    if (q) {
      for (let d = 1; d <= TOTAL_PLAN_DAYS; d++) {
        const plan = getDailyPlanReading(d, ntChaptersPerDay);
        const dayText = `day ${d} ${plan.summaryLabel} ${plan.allChapters
          .map((c) => `${c.bookName} ${c.chapter}`)
          .join(' ')}`.toLowerCase();
        if (dayText.includes(q)) {
          list.push(plan);
        }
      }
      return list;
    }

    const range = MONTH_RANGES[monthIdx] ?? MONTH_RANGES[0];
    for (let d = range.start; d <= range.end; d++) {
      list.push(getDailyPlanReading(d, ntChaptersPerDay));
    }
    return list;
  }, [monthIdx, planQuery, ntChaptersPerDay]);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return BIBLE_BOOKS.filter((b) => b.name.toLowerCase().includes(q));
    }
    return BIBLE_BOOKS.filter((b) => b.testament === testament);
  }, [query, testament]);

  const activeBook =
    BIBLE_BOOKS.find((b) => b.code === selectedBookCode) ?? BIBLE_BOOKS[0];

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F2421]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="1-Year Bible Plan and Chapter Navigator"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-3xl max-h-[88vh] bg-[#FBF8F3] rounded-t-3xl sm:rounded-3xl border border-[#E4DDD0] shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Mode Switch */}
        <div className="px-5 py-4 border-b border-[#E4DDD0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-xl font-semibold text-[#1F2421]">
              {navTab === 'plan' ? '1-Year Bible Reading Plan' : 'Browse Any Chapter'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#EAE3D5] rounded-xl">
              <button
                type="button"
                onClick={() => setNavTab('plan')}
                className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  navTab === 'plan'
                    ? 'bg-white text-[#1F2421] shadow-xs'
                    : 'text-[#5E645D] hover:text-[#1F2421]'
                }`}
              >
                1-Year Plan (365)
              </button>
              <button
                type="button"
                onClick={() => setNavTab('chapter')}
                className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  navTab === 'chapter'
                    ? 'bg-white text-[#1F2421] shadow-xs'
                    : 'text-[#5E645D] hover:text-[#1F2421]'
                }`}
              >
                Single Chapter
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigator"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#5E645D] hover:bg-[#EFE9DC] hover:text-[#1F2421]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {navTab === 'plan' ? (
          <>
            {/* 1-Year Goal Progress & Controls */}
            <div className="px-5 py-3.5 border-b border-[#ECE6DA] bg-[#F7F3EA] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#1F2421] tabular-nums">
                    {progress.completedDays} / {TOTAL_PLAN_DAYS} days completed ·{' '}
                    {progress.uniqueChaptersRead} / {TOTAL_BIBLE_CHAPTERS} Bible chapters (
                    {progress.percentBibleComplete}%)
                  </p>
                  <div className="mt-1.5 w-64 sm:w-80 h-2 rounded-full bg-[#E4DDD0] overflow-hidden">
                    <div
                      className="h-full bg-[#4E6E58] transition-all duration-300"
                      style={{ width: `${progress.percentBibleComplete}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-[#5E645D] whitespace-nowrap">NT per page:</span>
                  <div className="flex items-center gap-1 p-0.5 bg-[#EAE3D5] rounded-lg">
                    {([1, 2] as const).map((pace) => (
                      <button
                        key={pace}
                        type="button"
                        onClick={() => onChangeNtPace(pace)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                          ntChaptersPerDay === pace
                            ? 'bg-white text-[#1F2421] shadow-xs'
                            : 'text-[#5E645D] hover:text-[#1F2421]'
                        }`}
                      >
                        {pace} ch
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#7D847B] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={planQuery}
                    onChange={(e) => setPlanQuery(e.target.value)}
                    placeholder="Find a day or book (e.g. Day 45, Isaiah 53, Romans 8)..."
                    className="w-full min-h-[40px] pl-10 pr-3 py-1.5 rounded-xl bg-white border border-[#DED6C6] text-sm text-[#1F2421] focus-visible:outline-2 focus-visible:outline-[#4E6E58]"
                  />
                </div>
              </div>

              {!planQuery.trim() && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {MONTH_RANGES.map((m, idx) => (
                    <button
                      key={m.label}
                      type="button"
                      onClick={() => setMonthIdx(idx)}
                      className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap tabular-nums transition-colors ${
                        monthIdx === idx
                          ? 'bg-[#4E6E58] text-white'
                          : 'bg-white border border-[#E4DDD0] text-[#5E645D] hover:text-[#1F2421]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Daily Plan Cards */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {dayList.map((plan) => {
                const isCurrent = readingMode === 'plan' && plan.day === currentDay;
                const spread = spreads[`${bibleId}:PLAN:${plan.day}`];
                const doneCount = spread?.completedSections?.length ?? 0;
                const isComplete = doneCount === 4;

                return (
                  <button
                    key={plan.day}
                    type="button"
                    onClick={() => {
                      onSelectDay(plan.day);
                      onClose();
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors flex items-start justify-between gap-2.5 ${
                      isCurrent
                        ? 'bg-[#4E6E58] text-[#FBF8F3] border-[#4E6E58]'
                        : 'bg-white border-[#E4DDD0] text-[#1F2421] hover:border-[#4E6E58] hover:bg-[#F5F8F5]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-semibold tabular-nums">
                          Day {plan.day}
                        </span>
                        {doneCount > 0 && !isComplete && (
                          <span
                            className={`text-[10px] font-medium tabular-nums ${
                              isCurrent ? 'text-[#DCE7DD]' : 'text-[#4E6E58]'
                            }`}
                          >
                            {doneCount}/4 read
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-1 text-xs leading-snug ${
                          isCurrent ? 'text-[#E7F0E8]' : 'text-[#5E645D]'
                        }`}
                      >
                        OT: {formatSectionChapters(plan.ot)} · NT:{' '}
                        {formatSectionChapters(plan.nt)} · Ps {plan.psalm.chapter} · Prov{' '}
                        {plan.proverb.chapter}
                      </p>
                    </div>
                    {isComplete && (
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                          isCurrent
                            ? 'bg-white/20 text-white'
                            : 'bg-[#E5EFE6] text-[#2F4A37]'
                        }`}
                        aria-label="Day completed"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}

              {dayList.length === 0 && (
                <p className="col-span-full py-10 text-center text-sm text-[#5E645D]">
                  No reading days match “{planQuery}”.
                </p>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Classic Single-Chapter Browser */}
            <div className="px-5 py-3 border-b border-[#ECE6DA] flex flex-col sm:flex-row gap-3 sm:items-center justify-between bg-[#F7F3EA]">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#7D847B] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter books (e.g. Psalms, John, Romans)"
                  className="w-full min-h-[42px] pl-10 pr-3 py-1.5 rounded-xl bg-white border border-[#DED6C6] text-sm text-[#1F2421] focus-visible:outline-2 focus-visible:outline-[#4E6E58]"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#EAE3D5] rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setTestament('OT');
                    setQuery('');
                  }}
                  className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    testament === 'OT' && !query
                      ? 'bg-white text-[#1F2421] shadow-xs'
                      : 'text-[#5E645D] hover:text-[#1F2421]'
                  }`}
                >
                  Old Testament
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTestament('NT');
                    setQuery('');
                  }}
                  className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    testament === 'NT' && !query
                      ? 'bg-white text-[#1F2421] shadow-xs'
                      : 'text-[#5E645D] hover:text-[#1F2421]'
                  }`}
                >
                  New Testament
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-[#ECE6DA]">
              <div className="sm:col-span-5 p-3 space-y-1 max-h-[38vh] sm:max-h-[54vh] overflow-y-auto">
                {filteredBooks.map((book) => {
                  const isSelected = book.code === activeBook.code;
                  return (
                    <button
                      key={book.code}
                      type="button"
                      onClick={() => setSelectedBookCode(book.code)}
                      className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl text-left flex items-center justify-between text-sm transition-colors ${
                        isSelected
                          ? 'bg-[#4E6E58] text-[#FBF8F3] font-medium'
                          : 'text-[#1F2421] hover:bg-[#EFE9DC]'
                      }`}
                    >
                      <span>{book.name}</span>
                      <span
                        className={`text-xs tabular-nums ${
                          isSelected ? 'text-[#DCE7DD]' : 'text-[#7D847B]'
                        }`}
                      >
                        {book.chapters} ch
                      </span>
                    </button>
                  );
                })}
                {filteredBooks.length === 0 && (
                  <p className="py-8 text-center text-sm text-[#5E645D]">
                    No books match “{query}”.
                  </p>
                )}
              </div>

              <div className="sm:col-span-7 p-4 sm:p-5 overflow-y-auto max-h-[40vh] sm:max-h-[54vh]">
                <div className="flex items-baseline justify-between mb-3">
                  <h3 className="font-display text-lg font-semibold text-[#1F2421]">
                    {activeBook.name}
                  </h3>
                  <span className="text-xs text-[#5E645D]">{activeBook.category}</span>
                </div>
                <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                  {Array.from({ length: activeBook.chapters }, (_, i) => i + 1).map(
                    (ch) => {
                      const isCurrent =
                        readingMode === 'chapter' &&
                        activeBook.code === currentBookCode &&
                        ch === currentChapter;
                      return (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => {
                            onSelectChapter(activeBook.code, ch);
                            onClose();
                          }}
                          className={`min-h-[44px] rounded-xl text-sm font-medium tabular-nums transition-colors ${
                            isCurrent
                              ? 'bg-[#4E6E58] text-[#FBF8F3]'
                              : 'bg-white border border-[#E4DDD0] text-[#1F2421] hover:border-[#4E6E58] hover:bg-[#F2F6F2]'
                          }`}
                        >
                          {ch}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
