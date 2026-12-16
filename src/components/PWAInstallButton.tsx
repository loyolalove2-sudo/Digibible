import { useState } from 'react';
import { ExternalLink, MonitorSmartphone, TabletSmartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, isEmbedded, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const currentHref = typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E6E58] ${
          isInstallable
            ? 'bg-[#2F4A37] text-[#FBF8F3] hover:bg-[#23392A]'
            : 'bg-[#FBF8F3] text-[#1F2421] border border-[#D8CFC0] hover:bg-[#EFE9DC]'
        }`}
      >
        <TabletSmartphone className="w-4 h-4 text-current" aria-hidden="true" />
        <span>Install App</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-pwa-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#FBF8F3] border border-[#DFD6C5] shadow-2xl p-6 text-[#1F2421]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#4E6E58]/12 flex items-center justify-center text-[#4E6E58]">
                  <MonitorSmartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="install-pwa-title" className="font-display text-lg font-semibold text-[#1F2421]">
                    {isIOS ? 'Install on iPad / iPhone' : 'Install on Android Tablet'}
                  </h2>
                  <p className="text-xs text-[#5E645D]">
                    Runs fullscreen offline with your saved Bible journals
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close install instructions"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg text-[#5E645D] hover:bg-[#EFE9DC] hover:text-[#1F2421]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isEmbedded && (
              <div className="mt-4 rounded-xl border border-[#D8CFC0] bg-[#EFE9DC]/65 p-3.5 text-xs text-[#3F453F] space-y-2.5">
                <p>
                  You are viewing Love the Word inside an embedded preview frame. Browsers only allow app installation from a full browser tab.
                </p>
                <a
                  href={currentHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2F4A37] px-3 py-2 text-xs font-medium text-[#FBF8F3] hover:bg-[#23392A] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open in Full Browser Tab</span>
                </a>
              </div>
            )}

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-[#3F453F] list-decimal list-inside">
                <li>Open your Love the Word link directly in <strong>Safari</strong>.</li>
                <li>Tap the <strong>Share</strong> icon in the toolbar.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-[#3F453F] list-decimal list-inside">
                <li>Open your HTTPS site (such as your Netlify URL) directly in <strong>Google Chrome</strong>, outside Incognito or in-app browsers.</li>
                <li>Tap the <strong>three-dot menu (⋮)</strong> in the top-right corner of Chrome.</li>
                <li>Tap <strong>Add to Home screen</strong>, then choose <strong>Install</strong> (or <strong>Install app</strong>).</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[42px] rounded-xl bg-[#4E6E58] hover:bg-[#415D4A] text-[#FBF8F3] text-sm font-medium transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
