import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { BIBLE_BOOKS } from '../data/bibleBooks';

interface BookNavigatorModalProps {
  isOpen: boolean;
  currentBookCode: string;
  currentChapter: number;
  onSelect: (bookCode: string, chapter: number) => void;
  onClose: () => void;
}

export function BookNavigatorModal({
  isOpen,
  currentBookCode,
  currentChapter,
  onSelect,
  onClose,
}: BookNavigatorModalProps) {
  const [testament, setTestament] = useState<'OT' | 'NT'>(
    BIBLE_BOOKS.find((b) => b.code === currentBookCode)?.testament ?? 'OT'
  );
  const [selectedBookCode, setSelectedBookCode] = useState(currentBookCode);
  const [query, setQuery] = useState('');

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
      aria-label="Bible Book and Chapter Navigator"
    >
      <div className="w-full sm:max-w-3xl max-h-[86vh] bg-[#FBF8F3] rounded-t-3xl sm:rounded-3xl border border-[#E4DDD0] shadow-xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E4DDD0] flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-[#1F2421]">
            Jump to Passage
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close passage picker"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5E645D] hover:bg-[#EFE9DC] hover:text-[#1F2421]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Testament Tabs */}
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

        {/* Split Books & Chapters */}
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
              <span className="text-xs text-[#5E645D]">
                {activeBook.category}
              </span>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
              {Array.from({ length: activeBook.chapters }, (_, i) => i + 1).map(
                (ch) => {
                  const isCurrent =
                    activeBook.code === currentBookCode && ch === currentChapter;
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => {
                        onSelect(activeBook.code, ch);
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
      </div>
    </div>
  );
}
