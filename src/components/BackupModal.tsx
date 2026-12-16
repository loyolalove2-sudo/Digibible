import React, { useRef, useState } from 'react';
import { Check, Download, Upload, X } from 'lucide-react';
import { BibleEdition, ChapterSpread } from '../types/digible';

interface BackupModalProps {
  isOpen: boolean;
  bibles: BibleEdition[];
  spreads: Record<string, ChapterSpread>;
  nivConfigured: boolean;
  onImport: (bibles: BibleEdition[], spreads: ChapterSpread[]) => Promise<void>;
  onClose: () => void;
}

export function BackupModal({
  isOpen,
  bibles,
  spreads,
  nivConfigured,
  onImport,
  onClose,
}: BackupModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    const payload = {
      app: 'Love the Word',
      exportedAt: new Date().toISOString(),
      bibles,
      spreads: Object.values(spreads),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `love-the-word-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Backup archive downloaded.');
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (
        !Array.isArray(parsed?.bibles) ||
        !Array.isArray(parsed?.spreads) ||
        parsed.bibles.length === 0
      ) {
        setStatusMessage('Invalid Love the Word backup file.');
        return;
      }
      await onImport(parsed.bibles, parsed.spreads);
      setStatusMessage('Journal library restored successfully.');
    } catch {
      setStatusMessage('Could not read the selected JSON backup file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F2421]/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Backup and Translation Settings"
    >
      <div className="w-full max-w-lg rounded-3xl bg-[#FBF8F3] border border-[#E4DDD0] shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E4DDD0] flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[#1F2421]">
            Journal Backup &amp; Translations
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close backup modal"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5E645D] hover:bg-[#EFE9DC]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-[#1F2421]">
              Local Journal Storage
            </h3>
            <p className="mt-1 text-sm text-[#5E645D] leading-relaxed">
              Your {bibles.length} Bible editions and {Object.keys(spreads).length} annotated
              chapter spreads are saved automatically in this browser. Export a backup file
              anytime to transfer to your tablet or phone.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#4E6E58] hover:bg-[#415D4A] text-[#FBF8F3] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export .JSON</span>
            </button>

            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#EFE9DC] hover:bg-[#E5DEC9] text-[#1F2421] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>Import Backup</span>
            </button>
          </div>

          {statusMessage && (
            <p className="text-xs font-medium text-[#4E6E58] inline-flex items-center gap-1.5">
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>{statusMessage}</span>
            </p>
          )}

          <div className="pt-4 border-t border-[#ECE6DA]">
            <h3 className="text-sm font-semibold text-[#1F2421]">
              Translation Availability
            </h3>
            <p className="mt-1 text-xs text-[#5E645D] leading-relaxed">
              BSB (Berean Standard Bible), WEB, KJV, ASV, and BBE are ready across all 66
              books.{' '}
              {nivConfigured
                ? 'NIV is active via your server API_BIBLE_KEY.'
                : 'To unlock NIV (New International Version), add an API_BIBLE_KEY secret in your environment settings.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
