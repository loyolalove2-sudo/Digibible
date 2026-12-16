import { GENERATED_IMAGES } from '../data/craftAssets';
import { BibleEdition, ChapterSpread } from '../types/digible';

const DB_NAME = 'digible_journal_db';
const DB_VERSION = 1;
const STORE_BIBLES = 'bibles';
const STORE_SPREADS = 'spreads';
const STORE_META = 'meta';

const FALLBACK_KEY = 'digible_journal_fallback_v1';

export const STARTER_BIBLES: BibleEdition[] = [
  {
    id: 'bible-daily-sage',
    title: 'Morning Stillness',
    subtitle: '1-Year Bible Journal',
    monogram: 'MS',
    paletteId: 'sage-linen',
    coverImage: GENERATED_IMAGES.coverSage,
    motif: 'eucalyptus',
    foilColor: '#B9924A',
    ribbonColor: '#4E6E58',
    defaultTranslation: 'BSB',
    readingMode: 'plan',
    lastDay: 1,
    ntChaptersPerDay: 1,
    lastBookCode: 'PSA',
    lastChapter: 23,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-03-01T08:00:00.000Z',
  },
  {
    id: 'bible-peony-gospels',
    title: 'Gospels & Grace',
    subtitle: '1-Year Margin Study',
    monogram: 'GG',
    paletteId: 'peony-linen',
    coverImage: GENERATED_IMAGES.coverPeony,
    motif: 'wildflower',
    foilColor: '#F3EAD8',
    ribbonColor: '#C98486',
    defaultTranslation: 'WEB',
    readingMode: 'plan',
    lastDay: 1,
    ntChaptersPerDay: 1,
    lastBookCode: 'JHN',
    lastChapter: 3,
    createdAt: '2026-03-05T08:00:00.000Z',
    updatedAt: '2026-03-05T08:00:00.000Z',
  },
  {
    id: 'bible-buttercream-classic',
    title: 'Genesis & Wisdom',
    subtitle: '365-Day Notebook',
    monogram: 'GW',
    paletteId: 'buttercream-craft',
    coverImage: GENERATED_IMAGES.coverButtercream,
    motif: 'olive-chamomile',
    foilColor: '#28362B',
    ribbonColor: '#C79A4B',
    defaultTranslation: 'KJV',
    readingMode: 'plan',
    lastDay: 1,
    ntChaptersPerDay: 1,
    lastBookCode: 'GEN',
    lastChapter: 1,
    createdAt: '2026-03-10T08:00:00.000Z',
    updatedAt: '2026-03-10T08:00:00.000Z',
  },
];

export const STARTER_SPREADS: ChapterSpread[] = [
  {
    id: 'bible-daily-sage:PLAN:1',
    bibleId: 'bible-daily-sage',
    bookCode: 'PLAN',
    chapter: 1,
    highlights: {},
    sectionHighlights: {
      'GEN:1:1': { verse: 1, color: 'buttercup', updatedAt: '2026-03-01T08:10:00.000Z' },
      'PSA:1:2': { verse: 2, color: 'sage', updatedAt: '2026-03-01T08:11:00.000Z' },
      'PRO:1:7': { verse: 7, color: 'peony', updatedAt: '2026-03-01T08:12:00.000Z' },
    },
    completedSections: [],
    notes: [
      {
        id: 'note-plan-day1-1',
        pageIndex: 0,
        verse: 1,
        verseRef: 'Gen 1:1',
        title: 'Day 1 · Beginning with God',
        body: 'Starting the 1-year journey through Scripture—Genesis 1–3, Matthew 1, Psalm 1, and Proverbs 1 together on one page.',
        paperStyle: 'linen',
        x: 6,
        y: 12,
        width: 84,
        createdAt: '2026-03-01T08:15:00.000Z',
        updatedAt: '2026-03-01T08:15:00.000Z',
      },
    ],
    strokes: [],
    stickers: [
      {
        id: 'sticker-plan-day1-1',
        pageIndex: 0,
        stickerId: 'w13-02',
        x: 10,
        y: 4,
        scale: 0.9,
        rotation: -3,
      },
      {
        id: 'sticker-plan-day1-2',
        pageIndex: 0,
        stickerId: 'sheet-eucalyptus',
        x: 64,
        y: 14,
        scale: 0.95,
        rotation: -10,
      },
    ],
    photos: [],
    updatedAt: '2026-03-01T08:20:00.000Z',
  },
  {
    id: 'bible-daily-sage:PSA:23',
    bibleId: 'bible-daily-sage',
    bookCode: 'PSA',
    chapter: 23,
    highlights: {
      1: { verse: 1, color: 'sage', updatedAt: '2026-03-01T08:10:00.000Z' },
      2: { verse: 2, color: 'sage', updatedAt: '2026-03-01T08:11:00.000Z' },
      3: { verse: 3, color: 'buttercup', updatedAt: '2026-03-01T08:12:00.000Z' },
    },
    notes: [
      {
        id: 'note-starter-1',
        pageIndex: 0,
        verse: 2,
        title: 'Quiet Waters',
        body: 'Rest is not earned at the end of striving—the Shepherd leads us into green pastures first so our souls can be restored.',
        paperStyle: 'linen',
        x: 6,
        y: 12,
        width: 84,
        createdAt: '2026-03-01T08:15:00.000Z',
        updatedAt: '2026-03-01T08:15:00.000Z',
      },
      {
        id: 'note-starter-2',
        pageIndex: 1,
        verse: 5,
        title: 'Gratitude Prayer',
        body: 'Thankful for steady grace and an overflowing cup even in busy seasons.',
        paperStyle: 'sage-tint',
        x: 8,
        y: 56,
        width: 82,
        createdAt: '2026-03-01T08:18:00.000Z',
        updatedAt: '2026-03-01T08:18:00.000Z',
      },
    ],
    strokes: [],
    stickers: [
      {
        id: 'sticker-starter-1',
        pageIndex: 1,
        stickerId: 'sheet-eucalyptus',
        x: 64,
        y: 18,
        scale: 1.0,
        rotation: -12,
      },
      {
        id: 'sticker-starter-2',
        pageIndex: 0,
        stickerId: 'w13-02',
        x: 10,
        y: 4,
        scale: 0.9,
        rotation: -4,
      },
    ],
    photos: [
      {
        id: 'photo-starter-1',
        pageIndex: 1,
        dataUrl: GENERATED_IMAGES.botanicalPrint,
        caption: 'Beside still waters',
        x: 12,
        y: 10,
        scale: 0.9,
        rotation: -2,
        createdAt: '2026-03-01T08:20:00.000Z',
      },
    ],
    updatedAt: '2026-03-01T08:20:00.000Z',
  },
];

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_BIBLES)) {
          db.createObjectStore(STORE_BIBLES, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_SPREADS)) {
          db.createObjectStore(STORE_SPREADS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readFallback(): { bibles: BibleEdition[]; spreads: ChapterSpread[]; initialized: boolean } {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore
  }
  return { bibles: [], spreads: [], initialized: false };
}

function writeFallback(data: { bibles: BibleEdition[]; spreads: ChapterSpread[]; initialized: boolean }) {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }
}

export async function loadJournalState(): Promise<{
  bibles: BibleEdition[];
  spreads: Record<string, ChapterSpread>;
}> {
  const db = await openDb();
  if (!db) {
    const fb = readFallback();
    if (!fb.initialized) {
      writeFallback({ bibles: STARTER_BIBLES, spreads: STARTER_SPREADS, initialized: true });
      const spreadMap: Record<string, ChapterSpread> = {};
      for (const s of STARTER_SPREADS) spreadMap[s.id] = s;
      return { bibles: STARTER_BIBLES, spreads: spreadMap };
    }
    const spreadMap: Record<string, ChapterSpread> = {};
    for (const s of fb.spreads) spreadMap[s.id] = s;
    return { bibles: fb.bibles, spreads: spreadMap };
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction([STORE_BIBLES, STORE_SPREADS, STORE_META], 'readonly');
      const biblesReq = tx.objectStore(STORE_BIBLES).getAll();
      const spreadsReq = tx.objectStore(STORE_SPREADS).getAll();
      const initReq = tx.objectStore(STORE_META).get('initialized');

      tx.oncomplete = async () => {
        const initialized = Boolean(initReq.result?.value);
        let bibles = (biblesReq.result || []) as BibleEdition[];
        let spreadsArr = (spreadsReq.result || []) as ChapterSpread[];

        if (!initialized && bibles.length === 0) {
          bibles = STARTER_BIBLES;
          spreadsArr = STARTER_SPREADS;
          await seedStarterData(db);
        }

        const spreads: Record<string, ChapterSpread> = {};
        for (const s of spreadsArr) spreads[s.id] = s;
        resolve({ bibles, spreads });
      };

      tx.onerror = () => {
        const spreadMap: Record<string, ChapterSpread> = {};
        for (const s of STARTER_SPREADS) spreadMap[s.id] = s;
        resolve({ bibles: STARTER_BIBLES, spreads: spreadMap });
      };
    } catch {
      const spreadMap: Record<string, ChapterSpread> = {};
      for (const s of STARTER_SPREADS) spreadMap[s.id] = s;
      resolve({ bibles: STARTER_BIBLES, spreads: spreadMap });
    }
  });
}

async function seedStarterData(db: IDBDatabase): Promise<void> {
  return new Promise((resolve) => {
    const tx = db.transaction([STORE_BIBLES, STORE_SPREADS, STORE_META], 'readwrite');
    for (const b of STARTER_BIBLES) tx.objectStore(STORE_BIBLES).put(b);
    for (const s of STARTER_SPREADS) tx.objectStore(STORE_SPREADS).put(s);
    tx.objectStore(STORE_META).put({ key: 'initialized', value: true });
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function saveBibleEdition(bible: BibleEdition): Promise<void> {
  const db = await openDb();
  if (!db) {
    const fb = readFallback();
    const next = fb.bibles.filter((b) => b.id !== bible.id);
    next.push(bible);
    writeFallback({ ...fb, bibles: next, initialized: true });
    return;
  }
  return new Promise((resolve) => {
    const tx = db.transaction([STORE_BIBLES, STORE_META], 'readwrite');
    tx.objectStore(STORE_BIBLES).put(bible);
    tx.objectStore(STORE_META).put({ key: 'initialized', value: true });
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function deleteBibleEdition(bibleId: string): Promise<void> {
  const db = await openDb();
  if (!db) {
    const fb = readFallback();
    writeFallback({
      bibles: fb.bibles.filter((b) => b.id !== bibleId),
      spreads: fb.spreads.filter((s) => s.bibleId !== bibleId),
      initialized: true,
    });
    return;
  }
  return new Promise((resolve) => {
    const tx = db.transaction([STORE_BIBLES, STORE_SPREADS], 'readwrite');
    tx.objectStore(STORE_BIBLES).delete(bibleId);
    const spreadsReq = tx.objectStore(STORE_SPREADS).getAll();
    spreadsReq.onsuccess = () => {
      const all = (spreadsReq.result || []) as ChapterSpread[];
      for (const s of all) {
        if (s.bibleId === bibleId) tx.objectStore(STORE_SPREADS).delete(s.id);
      }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function saveChapterSpread(spread: ChapterSpread): Promise<void> {
  const db = await openDb();
  if (!db) {
    const fb = readFallback();
    const next = fb.spreads.filter((s) => s.id !== spread.id);
    next.push(spread);
    writeFallback({ ...fb, spreads: next, initialized: true });
    return;
  }
  return new Promise((resolve) => {
    const tx = db.transaction([STORE_SPREADS, STORE_META], 'readwrite');
    tx.objectStore(STORE_SPREADS).put(spread);
    tx.objectStore(STORE_META).put({ key: 'initialized', value: true });
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function importJournalBackup(
  bibles: BibleEdition[],
  spreads: ChapterSpread[]
): Promise<void> {
  const db = await openDb();
  if (!db) {
    writeFallback({ bibles, spreads, initialized: true });
    return;
  }
  return new Promise((resolve) => {
    const tx = db.transaction([STORE_BIBLES, STORE_SPREADS, STORE_META], 'readwrite');
    tx.objectStore(STORE_BIBLES).clear();
    tx.objectStore(STORE_SPREADS).clear();
    for (const b of bibles) tx.objectStore(STORE_BIBLES).put(b);
    for (const s of spreads) tx.objectStore(STORE_SPREADS).put(s);
    tx.objectStore(STORE_META).put({ key: 'initialized', value: true });
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export function compressImageFile(file: File, maxDimension = 900, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}
