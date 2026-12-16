import { useEffect, useRef, useState } from 'react';
import { BackupModal } from './components/BackupModal';
import { BookshelfView } from './components/BookshelfView';
import { CoverStudioView } from './components/CoverStudioView';
import { JournalIndexView } from './components/JournalIndexView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OpenBookSpread } from './components/OpenBookSpread';
import { TopBar } from './components/TopBar';
import { getBibleStatus } from './services/bibleApi';
import {
  deleteBibleEdition,
  importJournalBackup,
  loadJournalState,
  saveBibleEdition,
  saveChapterSpread,
  STARTER_BIBLES,
} from './services/journalStore';
import {
  AppView,
  BibleEdition,
  ChapterSpread,
  TranslationCode,
} from './types/digible';

function createEmptySpread(
  bibleId: string,
  bookCode: string,
  chapter: number
): ChapterSpread {
  return {
    id: `${bibleId}:${bookCode}:${chapter}`,
    bibleId,
    bookCode,
    chapter,
    highlights: {},
    sectionHighlights: {},
    completedSections: [],
    notes: [],
    strokes: [],
    stickers: [],
    photos: [],
    updatedAt: new Date().toISOString(),
  };
}

export default function App() {
  const [bibles, setBibles] = useState<BibleEdition[]>(STARTER_BIBLES);
  const [spreads, setSpreads] = useState<Record<string, ChapterSpread>>({});
  const [activeView, setActiveView] = useState<AppView>('shelf');
  const [activeBibleId, setActiveBibleId] = useState<string>(STARTER_BIBLES[0].id);
  const [activeReadingMode, setActiveReadingMode] = useState<'plan' | 'chapter'>('plan');
  const [activeDay, setActiveDay] = useState<number>(1);
  const [activeBookCode, setActiveBookCode] = useState<string>('PSA');
  const [activeChapter, setActiveChapter] = useState<number>(23);
  const [nivConfigured, setNivConfigured] = useState<boolean>(false);
  const [isBackupOpen, setIsBackupOpen] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState<boolean>(false);

  const spreadSaveTimer = useRef<number | null>(null);

  useEffect(() => {
    loadJournalState().then((data) => {
      if (data.bibles.length > 0) {
        const first = data.bibles[0];
        setBibles(data.bibles);
        setActiveBibleId(first.id);
        setActiveReadingMode(first.readingMode ?? 'plan');
        setActiveDay(first.lastDay ?? 1);
        setActiveBookCode(first.lastBookCode);
        setActiveChapter(first.lastChapter);
      }
      setSpreads(data.spreads);
      setHydrated(true);
    });

    getBibleStatus().then((status) => {
      setNivConfigured(status.nivConfigured);
    });
  }, []);

  const activeBible =
    bibles.find((b) => b.id === activeBibleId) ?? bibles[0] ?? STARTER_BIBLES[0];

  const activeSpreadId =
    activeReadingMode === 'plan'
      ? `${activeBible.id}:PLAN:${activeDay}`
      : `${activeBible.id}:${activeBookCode}:${activeChapter}`;

  const activeSpread =
    spreads[activeSpreadId] ??
    createEmptySpread(
      activeBible.id,
      activeReadingMode === 'plan' ? 'PLAN' : activeBookCode,
      activeReadingMode === 'plan' ? activeDay : activeChapter
    );

  const handleOpenBible = (bibleId: string) => {
    const found = bibles.find((b) => b.id === bibleId);
    if (!found) return;
    setActiveBibleId(found.id);
    setActiveReadingMode(found.readingMode ?? 'plan');
    setActiveDay(found.lastDay ?? 1);
    setActiveBookCode(found.lastBookCode);
    setActiveChapter(found.lastChapter);
    setActiveView('reader');
  };

  const handleEditCover = (bibleId: string) => {
    setActiveBibleId(bibleId);
    setActiveView('covers');
  };

  const handleCreateNewBible = () => {
    const newEdition: BibleEdition = {
      id: `bible-${Date.now()}`,
      title: 'Evening Reflections',
      subtitle: '1-Year Bible Journal',
      monogram: 'ER',
      paletteId: 'cornflower-mist',
      motif: 'wreath',
      foilColor: '#28362B',
      ribbonColor: '#6D8BA6',
      defaultTranslation: 'BSB',
      readingMode: 'plan',
      lastDay: 1,
      ntChaptersPerDay: 1,
      lastBookCode: 'PSA',
      lastChapter: 23,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setBibles((prev) => [...prev, newEdition]);
    setActiveBibleId(newEdition.id);
    setActiveReadingMode('plan');
    setActiveDay(1);
    setActiveView('covers');
    saveBibleEdition(newEdition);
  };

  const handleSaveBible = (updated: BibleEdition) => {
    setBibles((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    saveBibleEdition(updated);
  };

  const handleAddCreatedBible = (created: BibleEdition) => {
    const withPlan: BibleEdition = {
      ...created,
      readingMode: created.readingMode ?? 'plan',
      lastDay: created.lastDay ?? 1,
      ntChaptersPerDay: created.ntChaptersPerDay ?? 1,
    };
    setBibles((prev) => [...prev, withPlan]);
    setActiveBibleId(withPlan.id);
    saveBibleEdition(withPlan);
  };

  const handleDeleteBible = (bibleId: string) => {
    const remaining = bibles.filter((b) => b.id !== bibleId);
    if (remaining.length === 0) return;
    setBibles(remaining);
    if (activeBibleId === bibleId) {
      const next = remaining[0];
      setActiveBibleId(next.id);
      setActiveReadingMode(next.readingMode ?? 'plan');
      setActiveDay(next.lastDay ?? 1);
      setActiveBookCode(next.lastBookCode);
      setActiveChapter(next.lastChapter);
    }
    deleteBibleEdition(bibleId);
  };

  const handleChangeDay = (day: number) => {
    const clamped = Math.max(1, Math.min(365, day));
    setActiveReadingMode('plan');
    setActiveDay(clamped);
    const updatedBible: BibleEdition = {
      ...activeBible,
      readingMode: 'plan',
      lastDay: clamped,
      updatedAt: new Date().toISOString(),
    };
    setBibles((prev) =>
      prev.map((b) => (b.id === updatedBible.id ? updatedBible : b))
    );
    saveBibleEdition(updatedBible);
  };

  const handleChangeNtPace = (pace: 1 | 2) => {
    const updatedBible: BibleEdition = {
      ...activeBible,
      ntChaptersPerDay: pace,
      updatedAt: new Date().toISOString(),
    };
    setBibles((prev) =>
      prev.map((b) => (b.id === updatedBible.id ? updatedBible : b))
    );
    saveBibleEdition(updatedBible);
  };

  const handleChangePassage = (bookCode: string, chapter: number) => {
    setActiveReadingMode('chapter');
    setActiveBookCode(bookCode);
    setActiveChapter(chapter);
    const updatedBible: BibleEdition = {
      ...activeBible,
      readingMode: 'chapter',
      lastBookCode: bookCode,
      lastChapter: chapter,
      updatedAt: new Date().toISOString(),
    };
    setBibles((prev) =>
      prev.map((b) => (b.id === updatedBible.id ? updatedBible : b))
    );
    saveBibleEdition(updatedBible);
  };

  const handleUpdateBibleTranslation = (translation: TranslationCode) => {
    const updatedBible: BibleEdition = {
      ...activeBible,
      defaultTranslation: translation,
      updatedAt: new Date().toISOString(),
    };
    setBibles((prev) =>
      prev.map((b) => (b.id === updatedBible.id ? updatedBible : b))
    );
    saveBibleEdition(updatedBible);
  };

  const handleUpdateSpread = (updated: ChapterSpread) => {
    setSpreads((prev) => ({ ...prev, [updated.id]: updated }));
    if (spreadSaveTimer.current) {
      window.clearTimeout(spreadSaveTimer.current);
    }
    spreadSaveTimer.current = window.setTimeout(() => {
      saveChapterSpread(updated);
    }, 350);
  };

  const handleOpenPassageFromIndex = (
    bibleId: string,
    bookCode: string,
    chapter: number
  ) => {
    setActiveBibleId(bibleId);
    if (bookCode === 'PLAN') {
      setActiveReadingMode('plan');
      setActiveDay(chapter);
    } else {
      setActiveReadingMode('chapter');
      setActiveBookCode(bookCode);
      setActiveChapter(chapter);
    }
    setActiveView('reader');
  };

  const handleImportBackup = async (
    importedBibles: BibleEdition[],
    importedSpreads: ChapterSpread[]
  ) => {
    await importJournalBackup(importedBibles, importedSpreads);
    const spreadMap: Record<string, ChapterSpread> = {};
    for (const s of importedSpreads) spreadMap[s.id] = s;
    setBibles(importedBibles);
    setSpreads(spreadMap);
    if (importedBibles[0]) {
      const first = importedBibles[0];
      setActiveBibleId(first.id);
      setActiveReadingMode(first.readingMode ?? 'plan');
      setActiveDay(first.lastDay ?? 1);
      setActiveBookCode(first.lastBookCode);
      setActiveChapter(first.lastChapter);
    }
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#F4EFE6] flex items-center justify-center">
        <p className="font-display text-xl text-[#4E6E58]">Opening Love the Word...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4EFE6] text-[#1F2421]">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        onOpenBackup={() => setIsBackupOpen(true)}
      />

      <main>
        {activeView === 'shelf' && (
          <BookshelfView
            bibles={bibles}
            spreads={spreads}
            activeBibleId={activeBible.id}
            onOpenBible={handleOpenBible}
            onEditCover={handleEditCover}
            onCreateNewBible={handleCreateNewBible}
            onDeleteBible={handleDeleteBible}
          />
        )}

        {activeView === 'reader' && (
          <OpenBookSpread
            bible={activeBible}
            spread={activeSpread}
            spreads={spreads}
            readingMode={activeReadingMode}
            dayNum={activeDay}
            bookCode={activeBookCode}
            chapterNum={activeChapter}
            nivConfigured={nivConfigured}
            onChangeDay={handleChangeDay}
            onChangePassage={handleChangePassage}
            onChangeNtPace={handleChangeNtPace}
            onUpdateSpread={handleUpdateSpread}
            onUpdateBibleTranslation={handleUpdateBibleTranslation}
          />
        )}

        {activeView === 'covers' && (
          <CoverStudioView
            bible={activeBible}
            onSaveBible={handleSaveBible}
            onCreateNewBible={handleAddCreatedBible}
            onOpenReader={() => setActiveView('reader')}
          />
        )}

        {activeView === 'index' && (
          <JournalIndexView
            bibles={bibles}
            spreads={spreads}
            onOpenPassage={handleOpenPassageFromIndex}
          />
        )}
      </main>

      <BackupModal
        isOpen={isBackupOpen}
        bibles={bibles}
        spreads={spreads}
        nivConfigured={nivConfigured}
        onImport={handleImportBackup}
        onClose={() => setIsBackupOpen(false)}
      />

      <OfflineIndicator />
    </div>
  );
}
