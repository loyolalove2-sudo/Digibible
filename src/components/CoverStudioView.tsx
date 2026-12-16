import { useState } from 'react';
import { BookOpen, Check, Sparkles } from 'lucide-react';
import { TRANSLATIONS } from '../data/bibleBooks';
import {
  COVER_MOTIFS,
  COVER_PALETTES,
  FOIL_COLORS,
  RIBBON_COLORS,
} from '../data/craftAssets';
import { BibleEdition, TranslationCode } from '../types/digible';
import { CoverPreview } from './CoverPreview';

interface CoverStudioViewProps {
  bible: BibleEdition;
  onSaveBible: (updated: BibleEdition) => void;
  onCreateNewBible: (created: BibleEdition) => void;
  onOpenReader: () => void;
}

export function CoverStudioView({
  bible,
  onSaveBible,
  onCreateNewBible,
  onOpenReader,
}: CoverStudioViewProps) {
  const [draft, setDraft] = useState<BibleEdition>(bible);
  const [savedNotice, setSavedNotice] = useState(false);

  // Sync draft when switching which bible is being edited
  if (draft.id !== bible.id) {
    setDraft(bible);
  }

  const updateDraft = (patch: Partial<BibleEdition>) => {
    const next = {
      ...draft,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    setDraft(next);
    onSaveBible(next);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1400);
  };

  const handleSaveAsNewEdition = () => {
    const id = `bible-${Date.now()}`;
    const newEdition: BibleEdition = {
      ...draft,
      id,
      title: `${draft.title} Copy`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onCreateNewBible(newEdition);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E4DDD0]">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#5E645D]">
            Bookbinding &amp; Covers
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#1F2421] text-balance">
            Customize Your Bible Cover
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {savedNotice && (
            <span className="text-xs font-medium text-[#4E6E58] inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Saved
            </span>
          )}
          <button
            type="button"
            onClick={handleSaveAsNewEdition}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#1F2421] bg-[#EFE9DC] hover:bg-[#E5DEC9] rounded-xl transition-colors"
          >
            Save as New Edition
          </button>
          <button
            type="button"
            onClick={onOpenReader}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 text-sm font-medium text-[#FBF8F3] bg-[#4E6E58] hover:bg-[#415D4A] rounded-xl transition-colors"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Open Spread</span>
          </button>
        </div>
      </div>

      {/* Balanced 2-Column Studio */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Stage: Live Book Cover Preview */}
        <div className="lg:col-span-5 rounded-3xl bg-[#F7F3EA] border border-[#E4DDD0] p-8 flex flex-col items-center justify-center min-h-[420px]">
          <CoverPreview bible={draft} size="lg" />
          <p className="mt-10 text-xs text-[#5E645D] text-center max-w-xs">
            Changes apply instantaneously to your bookshelf and reading ribbon.
          </p>
        </div>

        {/* Right Controls: Material, Color, Foil & Engraving */}
        <div className="lg:col-span-7 rounded-3xl bg-[#FBF8F3] border border-[#E4DDD0] p-6 sm:p-8 space-y-7">
          {/* Title, Subtitle, Monogram */}
          <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
            <div className="sm:col-span-4">
              <label
                htmlFor="cover-title"
                className="block text-xs font-medium text-[#5E645D] mb-1.5"
              >
                Cover Title
              </label>
              <input
                id="cover-title"
                type="text"
                maxLength={36}
                value={draft.title}
                onChange={(e) => updateDraft({ title: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#DED6C6] text-sm text-[#1F2421] focus-visible:outline-2 focus-visible:outline-[#4E6E58]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="cover-monogram"
                className="block text-xs font-medium text-[#5E645D] mb-1.5"
              >
                Monogram
              </label>
              <input
                id="cover-monogram"
                type="text"
                maxLength={12}
                value={draft.monogram}
                onChange={(e) => updateDraft({ monogram: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#DED6C6] text-sm text-[#1F2421] uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-[#4E6E58]"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="cover-subtitle"
                className="block text-xs font-medium text-[#5E645D] mb-1.5"
              >
                Subtitle
              </label>
              <input
                id="cover-subtitle"
                type="text"
                maxLength={42}
                value={draft.subtitle}
                onChange={(e) => updateDraft({ subtitle: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#DED6C6] text-sm text-[#1F2421] focus-visible:outline-2 focus-visible:outline-[#4E6E58]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="cover-translation"
                className="block text-xs font-medium text-[#5E645D] mb-1.5"
              >
                Default Translation
              </label>
              <select
                id="cover-translation"
                value={draft.defaultTranslation}
                onChange={(e) =>
                  updateDraft({ defaultTranslation: e.target.value as TranslationCode })
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#DED6C6] text-sm text-[#1F2421] focus-visible:outline-2 focus-visible:outline-[#4E6E58]"
              >
                {TRANSLATIONS.map((t) => (
                  <option key={t.code} value={t.code}>
                    {t.code} — {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Botanical Cloth & Pastel Cover Swatches */}
          <div>
            <p className="text-xs font-medium text-[#5E645D] mb-3">
              Bookcloth &amp; Pastel Craft Finish
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {COVER_PALETTES.map((p) => {
                const isSelected = draft.paletteId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      updateDraft({
                        paletteId: p.id,
                        coverImage: p.textureImage,
                      })
                    }
                    className={`min-h-[48px] p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                      isSelected
                        ? 'border-[#4E6E58] bg-[#F2F6F2] ring-1 ring-[#4E6E58]'
                        : 'border-[#E4DDD0] bg-white hover:border-[#C9BFA9]'
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-lg shrink-0 border border-black/10 overflow-hidden flex items-center justify-center"
                      style={{ backgroundColor: p.coverBg }}
                    >
                      {p.textureImage && (
                        <Sparkles className="w-3.5 h-3.5 text-white drop-shadow" aria-hidden="true" />
                      )}
                    </span>
                    <span className="text-xs font-medium text-[#1F2421] leading-tight">
                      {p.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Embossed Botanical Motif (available for custom pastel finishes or toggle off photo texture) */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-[#5E645D]">
                Botanical Foil Motif
              </p>
              {draft.coverImage && (
                <button
                  type="button"
                  onClick={() => updateDraft({ coverImage: undefined })}
                  className="text-xs font-medium text-[#4E6E58] hover:underline"
                >
                  Switch to custom pastel linen to emboss motif
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {COVER_MOTIFS.map((m) => {
                const isSelected = draft.motif === m.id && !draft.coverImage;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      updateDraft({
                        motif: m.id,
                        coverImage: undefined,
                      })
                    }
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium text-left transition-colors ${
                      isSelected
                        ? 'border-[#4E6E58] bg-[#EEF3EE] text-[#1F2421]'
                        : 'border-[#E4DDD0] bg-white text-[#525851] hover:border-[#C9BFA9]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Foil & Ribbon Colors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-medium text-[#5E645D] mb-2.5">
                Foil &amp; Ink Stamping
              </p>
              <div className="flex flex-wrap gap-2.5">
                {FOIL_COLORS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    title={f.name}
                    aria-label={f.name}
                    onClick={() => updateDraft({ foilColor: f.hex })}
                    className={`w-11 h-11 rounded-full border-2 flex items-center justify-center transition-transform ${
                      draft.foilColor === f.hex
                        ? 'border-[#4E6E58] scale-105'
                        : 'border-[#DED6C6]'
                    }`}
                    style={{ backgroundColor: f.hex }}
                  >
                    {draft.foilColor === f.hex && (
                      <Check
                        className={`w-4 h-4 ${
                          f.id === 'forest-ink' ? 'text-white' : 'text-[#1F2421]'
                        }`}
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#5E645D] mb-2.5">
                Satin Bookmark Ribbon
              </p>
              <div className="flex flex-wrap gap-2.5">
                {RIBBON_COLORS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    title={r.name}
                    aria-label={r.name}
                    onClick={() => updateDraft({ ribbonColor: r.hex })}
                    className={`w-11 h-11 rounded-full border-2 flex items-center justify-center transition-transform ${
                      draft.ribbonColor === r.hex
                        ? 'border-[#1F2421] scale-105'
                        : 'border-[#DED6C6]'
                    }`}
                    style={{ backgroundColor: r.hex }}
                  >
                    {draft.ribbonColor === r.hex && (
                      <Check
                        className={`w-4 h-4 ${
                          r.id === 'linen' ? 'text-[#1F2421]' : 'text-white'
                        }`}
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
