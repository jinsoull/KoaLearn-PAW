import React from "react";

export function KoalaMascot({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="28" cy="46" r="22" fill="#A7ABA4" />
      <circle cx="28" cy="46" r="12" fill="#D9C9BC" />
      <circle cx="92" cy="46" r="22" fill="#A7ABA4" />
      <circle cx="92" cy="46" r="12" fill="#D9C9BC" />
      <circle cx="60" cy="64" r="36" fill="#C3C7C0" />
      <ellipse cx="60" cy="70" rx="11" ry="15" fill="#4A3B31" />
      <path
        d="M38 58 Q44 64 50 58"
        stroke="#3B2E26"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M70 58 Q76 64 82 58"
        stroke="#3B2E26"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WoodBrandPanel({ subtitle }: { subtitle?: string }) {
  return (
    <aside className="relative hidden lg:flex lg:w-[500px] xl:w-[540px] shrink-0 flex-col justify-between overflow-hidden bg-koa-wood p-12 xl:p-14 text-white">
      {/* Playful Koala, Eucalyptus Leaf & Honey Sparkle Background Pattern */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 520 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <circle cx="480" cy="110" r="135" fill="#7C5740" opacity="0.38" />
        <circle cx="40" cy="740" r="145" fill="#7C5740" opacity="0.32" />
        <circle cx="460" cy="660" r="95" fill="#7C5740" opacity="0.28" />

        {/* Eucalyptus branches */}
        <g
          opacity="0.32"
          stroke="#A8E0BC"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M500 18 Q425 110 455 225" />
          <path
            d="M444 88 C402 70 386 100 418 122 C436 134 450 112 444 88 Z"
            fill="#A8E0BC"
            fillOpacity="0.35"
          />
          <path
            d="M444 152 C486 132 502 162 470 186 C452 198 438 174 444 152 Z"
            fill="#A8E0BC"
            fillOpacity="0.35"
          />
          <path d="M26 630 Q76 710 44 815" />
          <path
            d="M52 690 C92 672 108 702 78 724 C60 736 46 714 52 690 Z"
            fill="#A8E0BC"
            fillOpacity="0.35"
          />
          <path
            d="M52 755 C12 740 -2 770 28 790 C46 802 58 780 52 755 Z"
            fill="#A8E0BC"
            fillOpacity="0.35"
          />
        </g>

        {/* Cute Koala Doodles */}
        <g
          opacity="0.30"
          stroke="#FFF4E0"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g transform="translate(36, 130) rotate(-14) scale(0.72)">
            <circle cx="26" cy="46" r="20" fill="#FFF4E0" fillOpacity="0.16" />
            <circle cx="94" cy="46" r="20" fill="#FFF4E0" fillOpacity="0.16" />
            <circle cx="60" cy="64" r="34" fill="#FFF4E0" fillOpacity="0.18" />
            <ellipse cx="60" cy="70" rx="8" ry="11" fill="#FFF4E0" />
            <circle cx="43" cy="60" r="4" fill="#FFF4E0" />
            <path d="M80 56 L71 61 L80 66" />
          </g>
          <g transform="translate(365, 470) rotate(12) scale(0.88)">
            <circle cx="26" cy="46" r="20" fill="#FFF4E0" fillOpacity="0.16" />
            <circle cx="94" cy="46" r="20" fill="#FFF4E0" fillOpacity="0.16" />
            <circle cx="60" cy="64" r="34" fill="#FFF4E0" fillOpacity="0.18" />
            <ellipse cx="60" cy="70" rx="8" ry="11" fill="#FFF4E0" />
            <path d="M38 60 Q44 52 50 60" />
            <path d="M70 60 Q76 52 82 60" />
          </g>
          <g transform="translate(380, 710) rotate(-10) scale(0.68)">
            <circle cx="26" cy="46" r="20" fill="#FFF4E0" fillOpacity="0.16" />
            <circle cx="94" cy="46" r="20" fill="#FFF4E0" fillOpacity="0.16" />
            <circle cx="60" cy="64" r="34" fill="#FFF4E0" fillOpacity="0.18" />
            <ellipse cx="60" cy="70" rx="8" ry="11" fill="#FFF4E0" />
            <path d="M38 58 Q44 65 50 58" />
            <path d="M70 58 Q76 65 82 58" />
            <path d="M90 22 H102 L90 34 H102" />
          </g>
        </g>

        {/* Honey-gold sparkles */}
        <g opacity="0.48" fill="#FFE382">
          <path d="M355 185 L359 173 L363 185 L375 189 L363 193 L359 205 L355 193 L343 189 Z" />
          <path d="M165 215 L168 206 L171 215 L180 218 L171 221 L168 230 L165 221 L156 218 Z" />
          <circle cx="478" cy="340" r="5" />
          <circle cx="48" cy="410" r="4" />
          <path d="M350 665 L353 656 L356 665 L365 668 L356 671 L353 680 L350 671 L341 668 Z" />
          <circle cx="130" cy="725" r="4.5" />
        </g>
      </svg>

      {/* Top Brand Logo */}
      <div className="relative z-10 flex items-center gap-3">
        <KoalaMascot size={40} />
        <span className="font-display text-2xl font-semibold tracking-tight text-white">
          KoaLearn
        </span>
      </div>

      {/* Center Hero Copy */}
      <div className="relative z-10 flex flex-col gap-5">
        <KoalaMascot size={84} />
        <h1 className="font-display text-4xl font-semibold leading-[1.18] text-white">
          Belajar teratur, sedikit-sedikit asal jalan.
        </h1>
        <p className="max-w-md text-[15px] leading-relaxed text-koa-wood-text">
          {subtitle ||
            "Simpan materi kuliah, latihan kuis & flashcard, catat jadwal UTS/UAS, dan jaga streak belajarmu di satu tempat."}
        </p>
      </div>

      {/* Bottom Badge Card */}
      <div className="relative z-10 rounded-2xl bg-koa-wood-active/90 px-5 py-4 backdrop-blur-xs">
        <p className="text-sm font-bold text-koa-honey">
          KoaLearn · Kelompok 7 PAW-A
        </p>
        <p className="mt-0.5 text-[13px] text-koa-wood-text">
          Platform belajar mandiri all-in-one untuk mahasiswa.
        </p>
      </div>
    </aside>
  );
}
