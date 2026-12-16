import { BookOpen, Palette, Plus, Trash2 } from 'lucide-react';
import { getBookMeta } from '../data/bibleBooks';
import { GENERATED_IMAGES } from '../data/craftAssets';
import { BibleEdition, ChapterSpread } from '../types/digible';
import { CoverPreview } from './CoverPreview';

interface BookshelfViewProps {
  bibles: BibleEdition[];
  spreads: Record<string, ChapterSpread>;
  activeBibleId: string;
  onOpenBible: (bibleId: string) => void;
  onEditCover: (bibleId: string) => void;
  onCreateNewBible: () => void;
  onDeleteBible: (bibleId: string) => void;
}

export function BookshelfView({
  bibles,
  spreads,
  activeBibleId,
  onOpenBible,
  onEditCover,
  onCreateNewBible,
  onDeleteBible,
}: BookshelfViewProps) {
  function countJournalEntries(bibleId: string): { notes: number; highlights: number } {
    let notes = 0;
    let highlights = 0;
    for (const s of Object.values(spreads)) {
      if (s.bibleId === bibleId) {
        notes += s.notes.length;
        highlights +=
          Object.keys(s.highlights).length +
          Object.keys(s.sectionHighlights ?? {}).length;
      }
    }
    return { notes, highlights };
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] relative">
      {/* Subtle Linen Desk Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#E4DDD0] bg-[#F7F3EA]">
        <img
          src={GENERATED_IMAGES.deskLinen}
          alt="Woven linen desk background"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#FBF8F3]/92 via-[#FBF8F3]/80 to-[#FBF8F3]/65"
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#5E645D]">
              Personal Study Studio
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#1F2421] leading-tight text-balance">
              Your Bible Bookshelf &amp; Creative Margins
            </h1>
            <p className="mt-3 text-base text-[#525851] leading-relaxed max-w-xl">
              Open a journal edition to read your daily 1-Year Plan (3 Old Testament chapters, New
              Testament, Psalm &amp; Proverb on every page), highlight verses, sketch, and collect
              botanical stickers.
            </p>
          </div>
          <div className="shrink-0">
            <button
              type="button"
              onClick={onCreateNewBible}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-[#FBF8F3] bg-[#4E6E58] hover:bg-[#415D4A] rounded-xl shadow-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E6E58]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Craft New Bible</span>
            </button>
          </div>
        </div>
      </section>

      {/* Bookshelf Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bibles.map((bible) => {
            const bookMeta = getBookMeta(bible.lastBookCode);
            const counts = countJournalEntries(bible.id);
            const isCurrent = bible.id === activeBibleId;
            const isPlanMode = (bible.readingMode ?? 'plan') === 'plan';
            const dayNum = bible.lastDay ?? 1;

            return (
              <article
                key={bible.id}
                className={`group rounded-2xl bg-[#FBF8F3] border transition-all duration-150 p-6 flex flex-col items-center text-center ${
                  isCurrent
                    ? 'border-[#4E6E58]/50 shadow-sm'
                    : 'border-[#E4DDD0] hover:border-[#C9BFA9]'
                }`}
              >
                <div className="py-4 mb-4">
                  <button
                    type="button"
                    onClick={() => onOpenBible(bible.id)}
                    className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4E6E58] rounded-xl transition-transform duration-200 group-hover:-translate-y-1"
                    aria-label={`Open ${bible.title}`}
                  >
                    <CoverPreview bible={bible} size="md" tilted />
                  </button>
                </div>

                <h2 className="font-display text-xl font-semibold text-[#1F2421]">
                  {bible.title}
                </h2>

                {/* Unboxed metadata line per Zero-Pill Discipline */}
                <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-xs text-[#5E645D] tabular-nums">
                  <span>{bible.defaultTranslation}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {isPlanMode ? `Day ${dayNum} / 365` : `${bookMeta.name} ${bible.lastChapter}`}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{counts.highlights} highlights</span>
                  <span aria-hidden="true">·</span>
                  <span>{counts.notes} notes</span>
                </div>

                <div className="mt-6 w-full flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenBible(bible.id)}
                    className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-sm font-medium text-[#FBF8F3] bg-[#4E6E58] hover:bg-[#415D4A] rounded-xl transition-colors"
                  >
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    <span>Open Spread</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditCover(bible.id)}
                    aria-label={`Customize cover for ${bible.title}`}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 text-sm font-medium text-[#1F2421] bg-[#EFE9DC] hover:bg-[#E6DEC9] rounded-xl transition-colors"
                  >
                    <Palette className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Cover</span>
                  </button>
                  {bibles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteBible(bible.id)}
                      aria-label={`Delete ${bible.title}`}
                      className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-[#7D6668] hover:text-[#9E494D] hover:bg-[#F5E7E7] rounded-xl transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
