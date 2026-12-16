import { useState } from 'react';
import { COVER_PALETTES } from '../data/craftAssets';
import { BibleEdition } from '../types/digible';
import { CoverMotifSvg } from './StickerArt';

interface CoverPreviewProps {
  bible: BibleEdition;
  size?: 'sm' | 'md' | 'lg';
  tilted?: boolean;
}

export function CoverPreview({
  bible,
  size = 'md',
  tilted = false,
}: CoverPreviewProps) {
  const [imgError, setImgError] = useState(false);
  const palette =
    COVER_PALETTES.find((p) => p.id === bible.paletteId) ?? COVER_PALETTES[0];
  const hasPhotoCover = Boolean(bible.coverImage) && !imgError;

  const sizeClasses =
    size === 'sm'
      ? 'w-32 h-44'
      : size === 'lg'
      ? 'w-64 sm:w-72 h-88 sm:h-96'
      : 'w-48 h-64';

  return (
    <div
      className={`relative select-none transition-transform duration-200 ${sizeClasses} ${
        tilted ? '-rotate-2 hover:rotate-0' : ''
      }`}
    >
      {/* Satin Ribbon Bookmark extending past bottom edge */}
      <div
        className="absolute bottom-[-18px] right-7 w-4 h-12 shadow-sm transition-colors duration-200"
        style={{
          backgroundColor: bible.ribbonColor,
          clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)',
        }}
        aria-hidden="true"
      />

      {/* Page edge stack thickness */}
      <div
        className="absolute top-1.5 bottom-1.5 right-[-5px] w-2 rounded-r-sm bg-[#F4EFE4] border-y border-r border-[#D6CEC0]"
        aria-hidden="true"
      />

      {/* Main Book Cover Body */}
      <div
        className="relative w-full h-full rounded-r-xl rounded-l-sm overflow-hidden shadow-md border flex flex-col justify-between"
        style={{
          backgroundColor: palette.coverBg,
          borderColor: palette.subtleBorder,
        }}
      >
        {/* Optional Generated Botanical Cloth Texture */}
        {hasPhotoCover && (
          <img
            src={bible.coverImage}
            alt={`${bible.title} book cover`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Spine Crease Shadow */}
        <div
          className="absolute inset-y-0 left-0 w-4 pointer-events-none"
          style={{
            background: `linear-gradient(to right, ${palette.spineBg}CC, rgba(0,0,0,0.08) 70%, transparent 100%)`,
          }}
          aria-hidden="true"
        />

        {/* Delicate Stitched Inset Border (rendered when custom pastel cover or subtle overlay) */}
        <div
          className="absolute inset-2.5 rounded-r-lg rounded-l-xs border border-dashed pointer-events-none"
          style={{
            borderColor: hasPhotoCover ? 'rgba(255,255,255,0.45)' : `${bible.foilColor}55`,
          }}
          aria-hidden="true"
        />

        {/* Cover Content Overlay */}
        <div
          className={`relative z-10 flex flex-col items-center justify-between h-full px-5 py-5 text-center ${
            hasPhotoCover
              ? 'bg-gradient-to-b from-[#FAF7F0]/88 via-transparent to-[#FAF7F0]/88'
              : ''
          }`}
        >
          {/* Top Engraved Title */}
          <div className="pt-1">
            <p
              className="font-display font-semibold leading-tight tracking-tight text-balance"
              style={{
                color: hasPhotoCover ? '#232824' : bible.foilColor,
                fontSize: size === 'lg' ? '1.35rem' : size === 'sm' ? '0.85rem' : '1.05rem',
              }}
            >
              {bible.title || 'Untitled Bible'}
            </p>
            {bible.subtitle && size !== 'sm' && (
              <p
                className="mt-1 text-[11px] font-sans tracking-wide opacity-80"
                style={{ color: hasPhotoCover ? '#444A44' : bible.foilColor }}
              >
                {bible.subtitle}
              </p>
            )}
          </div>

          {/* Center Motif (explicit on custom pastel covers) */}
          {!hasPhotoCover && (
            <div className="my-auto flex items-center justify-center">
              <CoverMotifSvg motif={bible.motif} color={bible.foilColor} />
            </div>
          )}

          {/* Bottom Monogram Stamp */}
          <div className="pb-1">
            <span
              className="inline-block font-display text-xs tracking-[0.2em] uppercase"
              style={{ color: hasPhotoCover ? '#384039' : bible.foilColor }}
            >
              {bible.monogram || 'HOLY BIBLE'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
