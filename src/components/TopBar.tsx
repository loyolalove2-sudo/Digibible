import { Download } from 'lucide-react';
import { AppView } from '../types/digible';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenBackup: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'shelf', label: 'Bookshelf' },
  { id: 'reader', label: 'Reader' },
  { id: 'covers', label: 'Cover Studio' },
  { id: 'index', label: 'Journal Index' },
];

export function TopBar({ activeView, onNavigate, onOpenBackup }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#FBF8F3]/92 backdrop-blur-md border-b border-[#E4DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-13 sm:h-15 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('shelf')}
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1F2421] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4E6E58] rounded"
        >
          Love the Word
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#4E6E58] ${
                  isActive
                    ? 'text-[#1F2421] border-[#4E6E58]'
                    : 'text-[#5E645D] border-transparent hover:text-[#1F2421] hover:border-[#D4CBBA]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Install App & Backup Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onOpenBackup}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-[#FBF8F3] bg-[#4E6E58] hover:bg-[#415D4A] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E6E58]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Backup</span>
          </button>
        </div>
      </div>

      {/* Compact Mobile Nav Strip (kept sleek within 15% total mobile sticky height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden flex items-center justify-around border-t border-[#ECE6DA] bg-[#FBF8F3] px-2"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`min-h-[44px] px-2 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'text-[#1F2421] border-[#4E6E58]'
                  : 'text-[#5E645D] border-transparent'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
