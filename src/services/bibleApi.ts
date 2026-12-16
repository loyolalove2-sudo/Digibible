import { BUNDLED_CHAPTERS, getBookMeta } from '../data/bibleBooks';
import {
  BibleChapterData,
  PlanChapterRef,
  TranslationCode,
} from '../types/digible';

const MEMORY_CACHE = new Map<string, BibleChapterData>();
const IN_FLIGHT = new Map<string, Promise<ChapterFetchResult>>();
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

function saveToLocalStorageBounded(key: string, data: BibleChapterData) {
  try {
    localStorage.setItem(CHAPTER_CACHE_PREFIX + key, JSON.stringify(data));
  } catch {
    // Quota exceeded — keep memory & service worker CacheStorage primary without failing
    try {
      const keysToPrune: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(CHAPTER_CACHE_PREFIX)) keysToPrune.push(k);
      }
      for (const k of keysToPrune.slice(0, Math.ceil(keysToPrune.length / 2))) {
        localStorage.removeItem(k);
      }
      localStorage.setItem(CHAPTER_CACHE_PREFIX + key, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }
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

  const pending = IN_FLIGHT.get(key);
  if (pending) {
    return pending;
  }

  const work = (async (): Promise<ChapterFetchResult> => {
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
        saveToLocalStorageBounded(key, data);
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
              saveToLocalStorageBounded(key, chapterData);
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
  })();

  IN_FLIGHT.set(key, work);
  try {
    return await work;
  } finally {
    IN_FLIGHT.delete(key);
  }
}

export async function fetchChaptersBatch(
  translation: TranslationCode,
  refs: Pick<PlanChapterRef, 'bookCode' | 'chapter'>[]
): Promise<{
  chapters: Record<string, BibleChapterData>;
  errorMessage: string | null;
}> {
  const uniqueMap = new Map<string, Pick<PlanChapterRef, 'bookCode' | 'chapter'>>();
  for (const r of refs) {
    uniqueMap.set(`${r.bookCode}:${r.chapter}`, r);
  }

  const entries = Array.from(uniqueMap.entries());
  const results = await Promise.all(
    entries.map(async ([k, ref]) => {
      const res = await fetchBibleChapter(translation, ref.bookCode, ref.chapter);
      return { k, res };
    })
  );

  const chapters: Record<string, BibleChapterData> = {};
  let firstError: string | null = null;
  for (const { k, res } of results) {
    if (res.chapter) {
      chapters[k] = res.chapter;
    } else if (!firstError && res.errorMessage) {
      firstError = res.errorMessage;
    }
  }

  return {
    chapters,
    errorMessage: Object.keys(chapters).length === 0 ? firstError : null,
  };
}
