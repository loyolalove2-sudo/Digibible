import { BUNDLED_CHAPTERS, getBookMeta } from '../data/bibleBooks';
import { BibleChapterData, TranslationCode } from '../types/digible';

const MEMORY_CACHE = new Map<string, BibleChapterData>();
const CHAPTER_CACHE_PREFIX = 'digible:chapter:';

export interface ChapterFetchResult {
  chapter: BibleChapterData | null;
  errorCode?: 'NIV_REQUIRES_KEY' | 'FETCH_FAILED';
  errorMessage?: string;
}

export async function getBibleStatus(): Promise<{ nivConfigured: boolean }> {
  try {
    const res = await fetch('/api/bible/status');
    if (res.ok) {
      return (await res.json()) as { nivConfigured: boolean };
    }
  } catch {
    // Ignore if running purely static
  }
  return { nivConfigured: false };
}

export async function fetchBibleChapter(
  translation: TranslationCode,
  bookCode: string,
  chapterNum: number
): Promise<ChapterFetchResult> {
  const key = `${translation}:${bookCode}:${chapterNum}`;
  const inMem = MEMORY_CACHE.get(key);
  if (inMem) {
    return { chapter: inMem };
  }

  // Check localStorage cache
  try {
    const raw = localStorage.getItem(CHAPTER_CACHE_PREFIX + key);
    if (raw) {
      const parsed = JSON.parse(raw) as BibleChapterData;
      if (parsed && Array.isArray(parsed.verses) && parsed.verses.length > 0) {
        MEMORY_CACHE.set(key, parsed);
        return { chapter: parsed };
      }
    }
  } catch {
    // Ignore storage read issues
  }

  // Try server proxy first
  try {
    const res = await fetch(
      `/api/bible/chapter?translation=${encodeURIComponent(translation)}&book=${encodeURIComponent(bookCode)}&chapter=${chapterNum}`
    );
    if (res.ok) {
      const data = (await res.json()) as BibleChapterData;
      MEMORY_CACHE.set(key, data);
      try {
        localStorage.setItem(CHAPTER_CACHE_PREFIX + key, JSON.stringify(data));
      } catch {
        // Ignore quota errors on chapter cache
      }
      return { chapter: data };
    }
    if (res.status === 403) {
      const errBody = await res.json().catch(() => ({}));
      return {
        chapter: null,
        errorCode: 'NIV_REQUIRES_KEY',
        errorMessage:
          errBody?.message ||
          'NIV requires a licensed API_BIBLE_KEY in server Secrets. Switch to BSB, WEB, KJV, ASV, or BBE.',
      };
    }
  } catch {
    // Fall through to direct browser CORS fallback
  }

  // Direct CORS fallback for non-NIV translations
  if (translation !== 'NIV') {
    const helloAoId =
      translation === 'BSB'
        ? 'BSB'
        : translation === 'WEB'
        ? 'ENGWEBP'
        : translation === 'KJV'
        ? 'eng_kjv'
        : translation === 'ASV'
        ? 'eng_asv'
        : 'eng_bbe';

    try {
      const res = await fetch(
        `https://bible.helloao.org/api/${helloAoId}/${bookCode}/${chapterNum}.json`
      );
      if (res.ok) {
        const json = await res.json();
        const content = json?.chapter?.content;
        if (Array.isArray(content)) {
          const verses: { number: number; text: string; heading?: string }[] = [];
          let pendingHeading: string | undefined;
          for (const item of content) {
            if (item?.type === 'heading' && Array.isArray(item.content)) {
              pendingHeading = item.content
                .map((c: any) => (typeof c === 'string' ? c : c?.text ?? ''))
                .join(' ')
                .trim();
            } else if (item?.type === 'verse' && typeof item.number === 'number') {
              const txt = (item.content || [])
                .map((c: any) => (typeof c === 'string' ? c : c?.text ?? ''))
                .join(' ')
                .replace(/\s+/g, ' ')
                .trim();
              if (txt) {
                verses.push({
                  number: item.number,
                  text: txt,
                  ...(pendingHeading ? { heading: pendingHeading } : {}),
                });
                pendingHeading = undefined;
              }
            }
          }
          if (verses.length > 0) {
            const chapterData: BibleChapterData = {
              translation,
              bookCode,
              bookName: getBookMeta(bookCode).name,
              chapter: chapterNum,
              verses,
              source: 'api',
            };
            MEMORY_CACHE.set(key, chapterData);
            return { chapter: chapterData };
          }
        }
      }
    } catch {
      // Fall through to bundled
    }
  }

  // Bundled starter chapter fallback
  const bundled = BUNDLED_CHAPTERS[key];
  if (bundled) {
    MEMORY_CACHE.set(key, bundled);
    return { chapter: bundled };
  }

  return {
    chapter: null,
    errorCode: translation === 'NIV' ? 'NIV_REQUIRES_KEY' : 'FETCH_FAILED',
    errorMessage:
      translation === 'NIV'
        ? 'NIV requires a licensed API_BIBLE_KEY in server Secrets.'
        : 'Unable to load this chapter right now. Check your connection or try another translation.',
  };
}
