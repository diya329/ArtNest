import { useState } from 'react';
import { Palette } from 'lucide-react';
import type { ArtworkCategory } from '../types/artnest';

interface ArtworkVisualProps {
  imageUrl?: string;
  visualPreset?: string;
  title: string;
  category: ArtworkCategory;
  className?: string;
}

function PresetIllustration({ preset, title }: { preset?: string; title: string }) {
  if (preset === 'digital-galaxy') {
    return (
      <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={title}>
        <defs>
          <linearGradient id="galBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EDE8FA" />
            <stop offset="55%" stopColor="#DCEEF8" />
            <stop offset="100%" stopColor="#FBECE4" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#galBg)" />
        <circle cx="290" cy="82" r="46" fill="#FEF3C7" stroke="#E5B94C" strokeWidth="2" />
        <ellipse cx="290" cy="82" rx="74" ry="18" fill="none" stroke="#8E7CE8" strokeWidth="3" transform="rotate(-14 290 82)" />
        <circle cx="110" cy="96" r="24" fill="#C7D2FE" />
        <rect x="86" y="168" width="44" height="58" rx="10" fill="#F9B89D" />
        <polygon points="86,168 108,148 130,168" fill="#D96B43" />
        <rect x="178" y="138" width="52" height="72" rx="12" fill="#B9E4D2" />
        <polygon points="178,138 204,114 230,138" fill="#3C8D6E" />
        <rect x="270" y="182" width="38" height="48" rx="9" fill="#DDD4F9" />
        <polygon points="270,182 289,165 308,182" fill="#5B3FD9" />
        <circle cx="62" cy="54" r="4" fill="#5B3FD9" />
        <circle cx="176" cy="52" r="3" fill="#D96B43" />
        <circle cx="348" cy="148" r="4" fill="#3C8D6E" />
        <path d="M40 250 Q140 226 220 248 T370 242" fill="none" stroke="#8E7CE8" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (preset === 'origami-cranes') {
    return (
      <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={title}>
        <rect width="400" height="300" fill="#EFF8F4" />
        <rect y="206" width="400" height="94" fill="#E1F2EA" />
        <circle cx="318" cy="68" r="32" fill="#FCE7A2" />
        {/* Crane 1 */}
        <g transform="translate(54,90)">
          <polygon points="48,70 96,42 132,74 74,94" fill="#9BD7C1" />
          <polygon points="96,42 126,12 140,34 114,56" fill="#6BB89C" />
          <polygon points="48,70 10,36 44,54" fill="#7AC8AC" />
        </g>
        {/* Crane 2 */}
        <g transform="translate(160,64) scale(0.92)">
          <polygon points="48,70 96,42 132,74 74,94" fill="#C9BCEF" />
          <polygon points="96,42 126,12 140,34 114,56" fill="#8B74DA" />
          <polygon points="48,70 10,36 44,54" fill="#A996E6" />
        </g>
        {/* Crane 3 */}
        <g transform="translate(244,126) scale(0.84)">
          <polygon points="48,70 96,42 132,74 74,94" fill="#FAD0BE" />
          <polygon points="96,42 126,12 140,34 114,56" fill="#E28765" />
          <polygon points="48,70 10,36 44,54" fill="#F2AE93" />
        </g>
      </svg>
    );
  }

  if (preset === 'pastel-botanical') {
    return (
      <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={title}>
        <rect width="400" height="300" fill="#FEF9F2" />
        <rect x="24" y="20" width="352" height="260" rx="8" fill="#FFFFFF" stroke="#E8DFD3" strokeWidth="2" />
        <path d="M120 250 C118 190 124 140 132 76" fill="none" stroke="#5A9A78" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="96" cy="180" rx="22" ry="9" fill="#A8DBC1" transform="rotate(-28 96 180)" />
        <ellipse cx="148" cy="156" rx="22" ry="9" fill="#A8DBC1" transform="rotate(24 148 156)" />
        <ellipse cx="102" cy="122" rx="18" ry="8" fill="#8CC8AA" transform="rotate(-24 102 122)" />
        <circle cx="132" cy="74" r="18" fill="#D5C6FA" />
        <circle cx="132" cy="74" r="7" fill="#F5C451" />
        <path d="M242 250 C244 185 248 138 256 90" fill="none" stroke="#5A9A78" strokeWidth="4" strokeLinecap="round" />
        <circle cx="256" cy="88" r="24" fill="#FCD5C5" />
        <circle cx="256" cy="88" r="9" fill="#D96B43" />
        <ellipse cx="224" cy="164" rx="24" ry="10" fill="#B5E3CC" transform="rotate(-30 224 164)" />
        <ellipse cx="278" cy="188" rx="24" ry="10" fill="#B5E3CC" transform="rotate(25 278 188)" />
        <path d="M312 248 L312 146" fill="none" stroke="#76A88D" strokeWidth="3" strokeLinecap="round" />
        <circle cx="312" cy="138" r="14" fill="#FDE68A" />
        <circle cx="312" cy="138" r="5" fill="#C98A2C" />
      </svg>
    );
  }

  if (preset === 'tempera-rocket') {
    return (
      <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={title}>
        <rect width="400" height="300" fill="#F3EFFB" />
        <circle cx="80" cy="72" r="18" fill="#FDE68A" />
        <circle cx="322" cy="86" r="28" fill="#FAD2C3" />
        <g transform="translate(160,52) rotate(12 40 90)">
          <path d="M40 8 C66 44 72 96 66 146 L14 146 C8 96 14 44 40 8 Z" fill="#FFFFFF" stroke="#5B3FD9" strokeWidth="3" />
          <path d="M40 8 C54 28 60 46 62 56 L18 56 C20 46 26 28 40 8 Z" fill="#D96B43" />
          <circle cx="40" cy="88" r="16" fill="#C7E9DC" stroke="#3C8D6E" strokeWidth="3" />
          <polygon points="14,120 -8,154 14,146" fill="#8B74DA" />
          <polygon points="66,120 88,154 66,146" fill="#8B74DA" />
          <path d="M24 146 L40 184 L56 146 Z" fill="#F5B841" />
        </g>
        <circle cx="70" cy="236" r="36" fill="#FFFFFF" />
        <circle cx="118" cy="242" r="28" fill="#FFFFFF" />
        <circle cx="290" cy="240" r="32" fill="#FFFFFF" />
        <circle cx="332" cy="246" r="24" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={title}>
      <rect width="400" height="300" fill="#FAF6F0" />
      <g transform="translate(50,30)">
        <rect x="0" y="0" width="90" height="70" rx="8" fill="#DDD4F9" />
        <rect x="102" y="0" width="90" height="70" rx="8" fill="#CBEFE0" />
        <rect x="204" y="0" width="96" height="70" rx="8" fill="#FCD9C9" />
        <rect x="0" y="82" width="140" height="74" rx="8" fill="#FDE9B4" />
        <rect x="152" y="82" width="148" height="74" rx="8" fill="#E3DDF8" />
        <rect x="0" y="168" width="92" height="72" rx="8" fill="#FCD9C9" />
        <rect x="104" y="168" width="92" height="72" rx="8" fill="#D5EEF8" />
        <rect x="208" y="168" width="92" height="72" rx="8" fill="#CBEFE0" />
        <circle cx="150" cy="118" r="28" fill="#FFFFFF" opacity="0.85" />
        <circle cx="150" cy="118" r="14" fill="#D96B43" />
      </g>
    </svg>
  );
}

export function ArtworkVisual({
  imageUrl,
  visualPreset,
  title,
  category,
  className = '',
}: ArtworkVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={`${title} — children's ${category.toLowerCase()} artwork`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (visualPreset) {
    return (
      <div className={`w-full h-full overflow-hidden ${className}`}>
        <PresetIllustration preset={visualPreset} title={title} />
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F4F0FA] via-[#EFF8F4] to-[#FDF3EE] text-[#5B3FD9] p-6 text-center ${className}`}
    >
      <Palette className="w-8 h-8 opacity-80" aria-hidden="true" />
      <span className="text-sm font-medium text-[#1C1926] line-clamp-2">{title}</span>
    </div>
  );
}
