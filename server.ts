import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

interface CachedChapter {
  translation: string;
  bookCode: string;
  bookName: string;
  chapter: number;
  verses: { number: number; text: string; heading?: string }[];
  source: 'api';
}

const chapterCache = new Map<string, CachedChapter>();

// Mapping to Free Use Bible API (bible.helloao.org) IDs and bible-api.com IDs
const HELLOAO_IDS: Record<string, string[]> = {
  BSB: ['BSB'],
  WEB: ['ENGWEBP', 'eng_web', 'WEB'],
  KJV: ['eng_kjv', 'KJV'],
  ASV: ['eng_asv', 'ASV'],
  BBE: ['eng_bbe', 'BBE'],
};

const BIBLE_API_IDS: Record<string, string> = {
  WEB: 'web',
  KJV: 'kjv',
  ASV: 'asv',
  BBE: 'bbe',
};

const BOOK_NAMES: Record<string, string> = {
  GEN: 'Genesis', EXO: 'Exodus', LEV: 'Leviticus', NUM: 'Numbers', DEU: 'Deuteronomy',
  JOS: 'Joshua', JDG: 'Judges', RUT: 'Ruth', '1SA': '1 Samuel', '2SA': '2 Samuel',
  '1KI': '1 Kings', '2KI': '2 Kings', '1CH': '1 Chronicles', '2CH': '2 Chronicles',
  EZR: 'Ezra', NEH: 'Nehemiah', EST: 'Esther', JOB: 'Job', PSA: 'Psalms', PRO: 'Proverbs',
  ECC: 'Ecclesiastes', SNG: 'Song of Solomon', ISA: 'Isaiah', JER: 'Jeremiah',
  LAM: 'Lamentations', EZK: 'Ezekiel', DAN: 'Daniel', HOS: 'Hosea', JOL: 'Joel',
  AMO: 'Amos', OBA: 'Obadiah', JON: 'Jonah', MIC: 'Micah', NAM: 'Nahum', HAB: 'Habakkuk',
  ZEP: 'Zephaniah', HAG: 'Haggai', ZEC: 'Zechariah', MAL: 'Malachi',
  MAT: 'Matthew', MRK: 'Mark', LUK: 'Luke', JHN: 'John', ACT: 'Acts', ROM: 'Romans',
  '1CO': '1 Corinthians', '2CO': '2 Corinthians', GAL: 'Galatians', EPH: 'Ephesians',
  PHP: 'Philippians', COL: 'Colossians', '1TH': '1 Thessalonians', '2TH': '2 Thessalonians',
  '1TI': '1 Timothy', '2TI': '2 Timothy', TIT: 'Titus', PHM: 'Philemon', HEB: 'Hebrews',
  JAS: 'James', '1PE': '1 Peter', '2PE': '2 Peter', '1JN': '1 John', '2JN': '2 John',
  '3JN': '3 John', JUD: 'Jude', REV: 'Revelation',
};

function extractHelloAoVerses(payload: any): { number: number; text: string; heading?: string }[] {
  const content = payload?.chapter?.content;
  if (!Array.isArray(content)) return [];

  const verses: { number: number; text: string; heading?: string }[] = [];
  let pendingHeading: string | undefined;

  for (const item of content) {
    if (item?.type === 'heading' && Array.isArray(item.content)) {
      const headingText = item.content
        .map((c: any) => (typeof c === 'string' ? c : c?.text ?? ''))
        .join(' ')
        .trim();
      if (headingText) pendingHeading = headingText;
    } else if (item?.type === 'verse' && typeof item.number === 'number') {
      const parts: string[] = [];
      if (Array.isArray(item.content)) {
        for (const chunk of item.content) {
          if (typeof chunk === 'string') {
            parts.push(chunk);
          } else if (chunk && typeof chunk.text === 'string') {
            parts.push(chunk.text);
          } else if (chunk && chunk.lineBreak) {
            parts.push(' ');
          }
        }
      }
      const cleanText = parts.join(' ').replace(/\s+/g, ' ').trim();
      if (cleanText) {
        verses.push({
          number: item.number,
          text: cleanText,
          ...(pendingHeading ? { heading: pendingHeading } : {}),
        });
        pendingHeading = undefined;
      }
    }
  }

  return verses;
}

async function fetchFromHelloAo(translation: string, book: string, chapter: number): Promise<CachedChapter | null> {
  const candidates = HELLOAO_IDS[translation] ?? [translation];
  for (const id of candidates) {
    try {
      const url = `https://bible.helloao.org/api/${encodeURIComponent(id)}/${encodeURIComponent(book)}/${chapter}.json`;
      const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
      if (!res.ok) continue;
      const data = await res.json();
      const verses = extractHelloAoVerses(data);
      if (verses.length > 0) {
        return {
          translation,
          bookCode: book,
          bookName: BOOK_NAMES[book] ?? book,
          chapter,
          verses,
          source: 'api',
        };
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}

async function fetchFromBibleApi(translation: string, book: string, chapter: number): Promise<CachedChapter | null> {
  const apiId = BIBLE_API_IDS[translation];
  if (!apiId) return null;
  try {
    const url = `https://bible-api.com/data/${apiId}/${encodeURIComponent(book)}/${chapter}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data?.verses) || data.verses.length === 0) return null;
    const verses = data.verses.map((v: any) => ({
      number: Number(v.verse),
      text: String(v.text ?? '').replace(/\s+/g, ' ').trim(),
    }));
    return {
      translation,
      bookCode: book,
      bookName: BOOK_NAMES[book] ?? book,
      chapter,
      verses,
      source: 'api',
    };
  } catch {
    return null;
  }
}

async function fetchNivFromApiBible(book: string, chapter: number): Promise<CachedChapter | null> {
  const apiKey = process.env.API_BIBLE_KEY?.trim();
  if (!apiKey) return null;
  const nivBibleId = process.env.API_BIBLE_NIV_ID?.trim() || '78a9f6124f344018-01';
  try {
    const url = `https://api.scripture.api.bible/v1/bibles/${encodeURIComponent(nivBibleId)}/chapters/${encodeURIComponent(book)}.${chapter}?content-type=text&include-verse-numbers=true`;
    const res = await fetch(url, {
      headers: { 'api-key': apiKey },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const payload = await res.json();
    const raw = String(payload?.data?.content ?? '').trim();
    if (!raw) return null;

    const verseRegex = /\[(\d+)\]\s*([^[]+)/g;
    const verses: { number: number; text: string }[] = [];
    let match: RegExpExecArray | null;
    while ((match = verseRegex.exec(raw)) !== null) {
      verses.push({
        number: Number(match[1]),
        text: match[2].replace(/\s+/g, ' ').trim(),
      });
    }
    if (verses.length === 0) return null;
    return {
      translation: 'NIV',
      bookCode: book,
      bookName: BOOK_NAMES[book] ?? book,
      chapter,
      verses,
      source: 'api',
    };
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/bible/status', (_req, res) => {
    res.json({
      nivConfigured: Boolean(process.env.API_BIBLE_KEY?.trim()),
    });
  });

  app.get('/api/bible/chapter', async (req, res) => {
    const translation = String(req.query.translation || 'BSB').toUpperCase();
    const book = String(req.query.book || 'PSA').toUpperCase();
    const chapter = Number(req.query.chapter || 23);

    if (!/^[A-Z0-9]{3}$/.test(book) || !Number.isInteger(chapter) || chapter < 1 || chapter > 150) {
      res.status(400).json({ error: 'INVALID_REFERENCE', message: 'Invalid Bible book or chapter.' });
      return;
    }

    if (!['BSB', 'WEB', 'KJV', 'ASV', 'BBE', 'NIV'].includes(translation)) {
      res.status(400).json({ error: 'UNSUPPORTED_TRANSLATION', message: 'Unsupported translation code.' });
      return;
    }

    const cacheKey = `${translation}:${book}:${chapter}`;
    const cached = chapterCache.get(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    if (translation === 'NIV') {
      if (!process.env.API_BIBLE_KEY?.trim()) {
        res.status(403).json({
          error: 'NIV_REQUIRES_KEY',
          message: 'NIV is copyrighted by Biblica and requires an API_BIBLE_KEY in server environment secrets. Switch to BSB, WEB, KJV, ASV, or BBE for instant free access.',
        });
        return;
      }
      const nivData = await fetchNivFromApiBible(book, chapter);
      if (nivData) {
        if (chapterCache.size > 300) {
          const oldestKey = chapterCache.keys().next().value;
          if (oldestKey) chapterCache.delete(oldestKey);
        }
        chapterCache.set(cacheKey, nivData);
        res.json(nivData);
        return;
      }
      res.status(502).json({ error: 'NIV_FETCH_FAILED', message: 'Could not load NIV passage from API.Bible.' });
      return;
    }

    let result = await fetchFromHelloAo(translation, book, chapter);
    if (!result) {
      result = await fetchFromBibleApi(translation, book, chapter);
    }

    if (!result) {
      res.status(502).json({ error: 'UPSTREAM_UNAVAILABLE', message: 'Unable to fetch chapter from scripture services.' });
      return;
    }

    if (chapterCache.size > 300) {
      const oldestKey = chapterCache.keys().next().value;
      if (oldestKey) chapterCache.delete(oldestKey);
    }
    chapterCache.set(cacheKey, result);
    res.json(result);
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Love the Word server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
