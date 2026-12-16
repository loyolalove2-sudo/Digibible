import { STICKER_META_MAP } from '../data/stickerLibrary';
import { CoverMotifId } from '../types/digible';

interface StickerArtProps {
  stickerId: string;
  className?: string;
}

// Graceful mapping for starter/legacy IDs so existing saved spreads still display uploaded artwork
const LEGACY_ID_MAP: Record<string, string> = {
  'eucalyptus-sprig': 'sheet-eucalyptus',
  'washi-sage': 'w13-02',
  'chamomile-stem': 'moti-daisy-stem',
  'olive-branch': 'moti-olive-sprig',
};

export function StickerArt({ stickerId, className = 'w-20 h-20' }: StickerArtProps) {
  const resolvedId = LEGACY_ID_MAP[stickerId] ?? (STICKER_META_MAP[stickerId] ? stickerId : 'sheet-eucalyptus');
  const meta = STICKER_META_MAP[resolvedId];

  return (
    <img
      src={`/assets/stickers/${resolvedId}.png`}
      alt={meta?.label ?? 'Journaling sticker'}
      draggable={false}
      className={`${className} object-contain select-none pointer-events-none drop-shadow-[0_2px_3px_rgba(58,43,32,0.22)]`}
    />
  );
}

export function CoverMotifSvg({
  motif,
  color,
}: {
  motif: CoverMotifId;
  color: string;
}) {
  switch (motif) {
    case 'eucalyptus':
      return (
        <svg viewBox="0 0 120 140" className="w-24 h-28" fill="none">
          <path d="M36 120 C52 84, 66 56, 86 20" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          <ellipse cx="46" cy="92" rx="13" ry="7" transform="rotate(-38 46 92)" stroke={color} strokeWidth="1.3" />
          <ellipse cx="66" cy="84" rx="12" ry="6.5" transform="rotate(24 66 84)" stroke={color} strokeWidth="1.3" />
          <ellipse cx="56" cy="66" rx="12" ry="6.5" transform="rotate(-42 56 66)" stroke={color} strokeWidth="1.3" />
          <ellipse cx="75" cy="56" rx="11" ry="6" transform="rotate(22 75 56)" stroke={color} strokeWidth="1.3" />
          <ellipse cx="72" cy="36" rx="10" ry="5.5" transform="rotate(-36 72 36)" stroke={color} strokeWidth="1.3" />
        </svg>
      );
    case 'wildflower':
      return (
        <svg viewBox="0 0 120 140" className="w-24 h-28" fill="none">
          <path d="M60 122 V38 M60 94 C44 82, 38 66, 36 52 M60 84 C76 74, 82 60, 84 48" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="60" cy="34" r="6" stroke={color} strokeWidth="1.4" />
          <circle cx="36" cy="48" r="5" stroke={color} strokeWidth="1.3" />
          <circle cx="84" cy="44" r="5" stroke={color} strokeWidth="1.3" />
          <path d="M48 26 Q60 18 72 26" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'olive-chamomile':
      return (
        <svg viewBox="0 0 120 140" className="w-24 h-28" fill="none">
          <path d="M44 120 C50 86, 56 54, 42 26" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M68 120 C70 92, 74 68, 84 42" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
          <ellipse cx="36" cy="72" rx="9" ry="4.5" transform="rotate(-30 36 72)" stroke={color} strokeWidth="1.3" />
          <ellipse cx="56" cy="60" rx="9" ry="4.5" transform="rotate(28 56 60)" stroke={color} strokeWidth="1.3" />
          <circle cx="84" cy="36" r="8" stroke={color} strokeWidth="1.3" />
          <circle cx="84" cy="36" r="3" fill={color} />
        </svg>
      );
    case 'wreath':
      return (
        <svg viewBox="0 0 120 140" className="w-24 h-28" fill="none">
          <circle cx="60" cy="70" r="38" stroke={color} strokeWidth="1.4" strokeDasharray="3 4" />
          <circle cx="60" cy="70" r="32" stroke={color} strokeWidth="1.2" />
          <path d="M60 28 L60 112 M26 70 L94 70" stroke={color} strokeWidth="0.9" strokeOpacity="0.45" />
        </svg>
      );
    case 'sunburst':
      return (
        <svg viewBox="0 0 120 140" className="w-24 h-28" fill="none">
          <circle cx="60" cy="70" r="14" stroke={color} strokeWidth="1.5" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line key={deg} x1="60" y1="48" x2="60" y2="32" stroke={color} strokeWidth="1.4" strokeLinecap="round" transform={`rotate(${deg} 60 70)`} />
          ))}
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 140" className="w-24 h-28" fill="none">
          <rect x="22" y="20" width="76" height="100" rx="4" stroke={color} strokeWidth="1.4" />
          <rect x="28" y="26" width="64" height="88" rx="2" stroke={color} strokeWidth="0.9" strokeOpacity="0.6" />
        </svg>
      );
  }
}
