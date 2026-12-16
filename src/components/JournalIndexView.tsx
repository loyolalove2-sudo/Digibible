import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { getBookMeta } from '../data/bibleBooks';
import { getDailyPlanReading } from '../data/yearlyPlan';
import { HIGHLIGHT_COLORS } from '../data/craftAssets';
import { BibleEdition, ChapterSpread } from '../types/digible';

interface JournalIndexViewProps {
  bibles: BibleEdition[];
  spreads: Record<string, ChapterSpread>;
  onOpenPassage: (bibleId: string, bookCode: string, chapter: number) => void;
}

export function JournalIndexView({
  bibles,
  spreads,
  onOpenPassage,
}: JournalIndexViewProps) {
  const [bibleFilter, setBibleFilter] = useState<string>('all');
  const [kindFilter, setKindFilter] = useState<'all' | 'notes' | 'highlights' | 'art'>('all');

  const annotatedSpreads = useMemo(() => {
    return Object.values(spreads)
      .filter((s) => {
        if (bibleFilter !== 'all' && s.bibleId !== bibleFilter) return false;
        const hasNotes = s.notes.length > 0;
        const hasHighlights =
          Object.keys(s.highlights).length > 0 ||
          Object.keys(s.sectionHighlights ?? {}).length > 0;
        const hasArt = s.strokes.length > 0 || s.stickers.length > 0 || s.photos.length > 0;

        if (kindFilter === 'notes') return hasNotes;
        if (kindFilter === 'highlights') return hasHighlights;
        if (kindFilter === 'art') return hasArt;
        return hasNotes || hasHighlights || hasArt;
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [spreads, bibleFilter, kindFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E4DDD0]">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#5E645D]">
            Study Archive
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#1F2421]">
            Journal Index
          </h1>
          <p className="mt-2 text-sm text-[#5E645D]">
            Revisit your highlighted daily spreads, margin notes, sketches, and keepsake pages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by Bible edition"
            value={bibleFilter}
            onChange={(e) => setBibleFilter(e.target.value)}
            className="min-h-[42px] px-3 py-1.5 rounded-xl bg-[#FBF8F3] border border-[#E4DDD0] text-sm text-[#1F2421]"
          >
            <option value="all">All Bible Editions</option>
            {bibles.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 bg-[#EAE3D5] rounded-xl">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'notes', label: 'Notes' },
                { id: 'highlights', label: 'Highlights' },
                { id: 'art', label: 'Art & Photos' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setKindFilter(tab.id)}
                className={`min-h-[34px] px-3 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  kindFilter === tab.id
                    ? 'bg-white text-[#1F2421] shadow-xs'
                    : 'text-[#5E645D] hover:text-[#1F2421]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {annotatedSpreads.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-[#FBF8F3] border border-[#E4DDD0] p-12 text-center">
          <BookOpen className="w-8 h-8 text-[#8FA993] mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-display text-xl font-semibold text-[#1F2421]">
            No matching journal spreads yet
          </h2>
          <p className="mt-1.5 text-sm text-[#5E645D] max-w-md mx-auto">
            Open any reading day or chapter to highlight verses, jot down margin reflections, or
            decorate with botanical stickers and sketches.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {annotatedSpreads.map((spread) => {
            const bible = bibles.find((b) => b.id === spread.bibleId);
            const isPlan = spread.bookCode === 'PLAN';
            const planReading = isPlan
              ? getDailyPlanReading(spread.chapter, bible?.ntChaptersPerDay ?? 1)
              : null;
            const book = isPlan ? null : getBookMeta(spread.bookCode);
            const highlightEntries = [
              ...Object.entries(spread.highlights).map(([v, hl]) => ({
                key: `v:${v}`,
                label: `v.${hl.verse}`,
                color: hl.color,
              })),
              ...Object.entries(spread.sectionHighlights ?? {}).map(([refKey, hl]) => {
                const [bCode, ch] = refKey.split(':');
                return {
                  key: refKey,
                  label: `${bCode} ${ch}:${hl.verse}`,
                  color: hl.color,
                };
              }),
            ];
            const previewNote = spread.notes[0];

            return (
              <article
                key={spread.id}
                className="rounded-2xl bg-[#FBF8F3] border border-[#E4DDD0] p-6 flex flex-col justify-between hover:border-[#C2B8A3] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5E645D]">
                    <span className="truncate">{bible?.title ?? 'Bible Journal'}</span>
                    <span className="shrink-0 tabular-nums">
                      {new Date(spread.updatedAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-2xl font-semibold text-[#1F2421]">
                    {isPlan ? `Day ${spread.chapter} · 1-Year Plan` : `${book?.name} ${spread.chapter}`}
                  </h2>
                  {planReading && (
                    <p className="mt-0.5 text-xs text-[#4E6E58] font-medium">
                      {planReading.summaryLabel}
                    </p>
                  )}

                  {/* Unboxed counts */}
                  <p className="mt-1 text-xs text-[#5E645D] tabular-nums">
                    {highlightEntries.length} highlights · {spread.notes.length} notes ·{' '}
                    {spread.stickers.length} stickers · {spread.photos.length} photos
                  </p>

                  {/* Highlight swatch strip */}
                  {highlightEntries.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {highlightEntries.slice(0, 8).map((hl) => (
                        <span
                          key={hl.key}
                          className="text-[11px] font-medium px-1.5 py-0.5 rounded text-[#1F2421] tabular-nums"
                          style={{ backgroundColor: HIGHLIGHT_COLORS[hl.color].bg }}
                        >
                          {hl.label}
                        </span>
                      ))}
                    </div>
                  )}

                  {previewNote && (
                    <div className="mt-4 pt-3 border-t border-[#ECE6DA]">
                      <p className="text-xs font-medium text-[#4E6E58]">
                        {previewNote.title}
                      </p>
                      <p className="mt-1 font-serif text-sm text-[#3F453F] line-clamp-3 leading-relaxed">
                        {previewNote.body || 'Blank margin note card'}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onOpenPassage(spread.bibleId, spread.bookCode, spread.chapter)
                  }
                  className="mt-6 w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#EFE9DC] hover:bg-[#4E6E58] text-[#1F2421] hover:text-[#FBF8F3] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Open Spread</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
