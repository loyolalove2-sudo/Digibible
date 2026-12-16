import { BIBLE_BOOKS } from './bibleBooks';
import {
  ChapterSpread,
  DailyPlanReading,
  PlanChapterRef,
  PlanSectionKind,
} from '../types/digible';

export const TOTAL_PLAN_DAYS = 365;
export const TOTAL_BIBLE_CHAPTERS = 1189;

const SHORT_BOOK_NAMES: Record<string, string> = {
  GEN: 'Gen', EXO: 'Exod', LEV: 'Lev', NUM: 'Num', DEU: 'Deut',
  JOS: 'Josh', JDG: 'Judg', RUT: 'Ruth', '1SA': '1 Sam', '2SA': '2 Sam',
  '1KI': '1 Kgs', '2KI': '2 Kgs', '1CH': '1 Chr', '2CH': '2 Chr',
  EZR: 'Ezra', NEH: 'Neh', EST: 'Esth', JOB: 'Job', PSA: 'Ps', PRO: 'Prov',
  ECC: 'Eccl', SNG: 'Song', ISA: 'Isa', JER: 'Jer', LAM: 'Lam', EZK: 'Ezek',
  DAN: 'Dan', HOS: 'Hos', JOL: 'Joel', AMO: 'Amos', OBA: 'Obad', JON: 'Jonah',
  MIC: 'Mic', NAM: 'Nah', HAB: 'Hab', ZEP: 'Zeph', HAG: 'Hag', ZEC: 'Zech', MAL: 'Mal',
  MAT: 'Matt', MRK: 'Mark', LUK: 'Luke', JHN: 'John', ACT: 'Acts', ROM: 'Rom',
  '1CO': '1 Cor', '2CO': '2 Cor', GAL: 'Gal', EPH: 'Eph', PHP: 'Phil', COL: 'Col',
  '1TH': '1 Thess', '2TH': '2 Thess', '1TI': '1 Tim', '2TI': '2 Tim', TIT: 'Titus',
  PHM: 'Phlm', HEB: 'Heb', JAS: 'Jas', '1PE': '1 Pet', '2PE': '2 Pet',
  '1JN': '1 John', '2JN': '2 John', '3JN': '3 John', JUD: 'Jude', REV: 'Rev',
};

export function getShortBookName(code: string, fallbackName?: string): string {
  return SHORT_BOOK_NAMES[code] ?? fallbackName ?? code;
}

interface PoolEntry {
  bookCode: string;
  bookName: string;
  chapter: number;
}

// 748 Old Testament chapters excluding Psalms (150) & Proverbs (31) which have dedicated daily slots
const OT_SEQUENCE: PoolEntry[] = BIBLE_BOOKS.filter(
  (b) => b.testament === 'OT' && b.code !== 'PSA' && b.code !== 'PRO'
).flatMap((book) =>
  Array.from({ length: book.chapters }, (_, i) => ({
    bookCode: book.code,
    bookName: book.name,
    chapter: i + 1,
  }))
);

// All 260 New Testament chapters
const NT_SEQUENCE: PoolEntry[] = BIBLE_BOOKS.filter(
  (b) => b.testament === 'NT'
).flatMap((book) =>
  Array.from({ length: book.chapters }, (_, i) => ({
    bookCode: book.code,
    bookName: book.name,
    chapter: i + 1,
  }))
);

function formatChapterGroup(refs: PlanChapterRef[]): string {
  if (refs.length === 0) return '';
  const groups: { code: string; name: string; start: number; end: number }[] = [];
  for (const r of refs) {
    const last = groups[groups.length - 1];
    if (last && last.code === r.bookCode && r.chapter === last.end + 1) {
      last.end = r.chapter;
    } else {
      groups.push({
        code: r.bookCode,
        name: getShortBookName(r.bookCode, r.bookName),
        start: r.chapter,
        end: r.chapter,
      });
    }
  }
  return groups
    .map((g) => (g.start === g.end ? `${g.name} ${g.start}` : `${g.name} ${g.start}–${g.end}`))
    .join(', ');
}

export function getDailyPlanReading(
  dayInput: number,
  ntChaptersPerDay: 1 | 2 = 1
): DailyPlanReading {
  const day = Math.max(1, Math.min(TOTAL_PLAN_DAYS, Math.floor(dayInput)));

  // 3 Old Testament chapters every day (completes all 748 non-PSA/PRO OT chapters on Day 250)
  const otStart = (day - 1) * 3;
  const ot: PlanChapterRef[] = [0, 1, 2].map((offset) => {
    const absIdx = otStart + offset;
    const item = OT_SEQUENCE[absIdx % OT_SEQUENCE.length];
    return {
      section: 'ot' as PlanSectionKind,
      bookCode: item.bookCode,
      bookName: item.bookName,
      chapter: item.chapter,
      passNumber: Math.floor(absIdx / OT_SEQUENCE.length) + 1,
    };
  });

  // New Testament chapter(s) every day (completes all 260 NT chapters on Day 260 at 1/day, or Day 130 at 2/day)
  const ntStart = (day - 1) * ntChaptersPerDay;
  const nt: PlanChapterRef[] = Array.from({ length: ntChaptersPerDay }, (_, offset) => {
    const absIdx = ntStart + offset;
    const item = NT_SEQUENCE[absIdx % NT_SEQUENCE.length];
    return {
      section: 'nt' as PlanSectionKind,
      bookCode: item.bookCode,
      bookName: item.bookName,
      chapter: item.chapter,
      passNumber: Math.floor(absIdx / NT_SEQUENCE.length) + 1,
    };
  });

  // 1 Psalm every day (cycles cleanly through all 150 Psalms)
  const psalmIdx = day - 1;
  const psalm: PlanChapterRef = {
    section: 'psalm',
    bookCode: 'PSA',
    bookName: 'Psalms',
    chapter: (psalmIdx % 150) + 1,
    passNumber: Math.floor(psalmIdx / 150) + 1,
  };

  // 1 Proverb every day (cycles cleanly through all 31 Proverbs)
  const proverbIdx = day - 1;
  const proverb: PlanChapterRef = {
    section: 'proverb',
    bookCode: 'PRO',
    bookName: 'Proverbs',
    chapter: (proverbIdx % 31) + 1,
    passNumber: Math.floor(proverbIdx / 31) + 1,
  };

  const allChapters = [...ot, ...nt, psalm, proverb];
  const summaryLabel = `${formatChapterGroup(ot)} · ${formatChapterGroup(nt)} · Ps ${psalm.chapter} · Prov ${proverb.chapter}`;

  return {
    day,
    ot,
    nt,
    psalm,
    proverb,
    allChapters,
    summaryLabel,
  };
}

export function formatSectionChapters(refs: PlanChapterRef[]): string {
  return formatChapterGroup(refs);
}

export function computeYearlyProgress(
  spreads: Record<string, ChapterSpread>,
  bibleId: string,
  ntChaptersPerDay: 1 | 2 = 1
): {
  completedDays: number;
  partialDays: number;
  uniqueChaptersRead: number;
  percentBibleComplete: number;
} {
  let completedDays = 0;
  let partialDays = 0;
  const uniqueChapters = new Set<string>();

  for (let d = 1; d <= TOTAL_PLAN_DAYS; d++) {
    const spread = spreads[`${bibleId}:PLAN:${d}`];
    if (!spread?.completedSections || spread.completedSections.length === 0) continue;

    const done = new Set<PlanSectionKind>(spread.completedSections);
    if (done.size === 4) {
      completedDays++;
    } else if (done.size > 0) {
      partialDays++;
    }

    const plan = getDailyPlanReading(d, ntChaptersPerDay);
    if (done.has('ot')) {
      for (const ch of plan.ot) uniqueChapters.add(`${ch.bookCode}:${ch.chapter}`);
    }
    if (done.has('nt')) {
      for (const ch of plan.nt) uniqueChapters.add(`${ch.bookCode}:${ch.chapter}`);
    }
    if (done.has('psalm')) {
      uniqueChapters.add(`PSA:${plan.psalm.chapter}`);
    }
    if (done.has('proverb')) {
      uniqueChapters.add(`PRO:${plan.proverb.chapter}`);
    }
  }

  return {
    completedDays,
    partialDays,
    uniqueChaptersRead: uniqueChapters.size,
    percentBibleComplete: Math.min(
      100,
      Math.round((uniqueChapters.size / TOTAL_BIBLE_CHAPTERS) * 100)
    ),
  };
}
