import { useState } from 'react';
import { CARD_THEMES, UNIVERSAL_WISH } from '../data/presets';

const CONFETTI_POSITIONS = [
  { x: 46, y: 58, w: 12, h: 6, r: -28 },
  { x: 342, y: 66, w: 14, h: 6, r: 34 },
  { x: 82, y: 120, w: 8, h: 8, r: 15, circle: true },
  { x: 318, y: 138, w: 10, h: 5, r: -42 },
  { x: 52, y: 392, w: 13, h: 6, r: 22 },
  { x: 344, y: 378, w: 12, h: 6, r: -30 },
  { x: 96, y: 444, w: 7, h: 7, r: 0, circle: true },
  { x: 298, y: 438, w: 11, h: 5, r: 48 },
];

export default function GreetingCard({ themeId, senderName = '' }) {
  const theme = CARD_THEMES[themeId] || CARD_THEMES['disco-minuit'];
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 20 });
  const cleanName = senderName.trim();

  const handlePointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 20 });

  return (
    <div
      className="mx-auto aspect-[3/4] w-full max-w-[355px] sm:max-w-[390px]"
      style={{ perspective: '1100px' }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      <article
        aria-label={
          cleanName ? `${cleanName} te souhaite ${UNIVERSAL_WISH.headline}` : UNIVERSAL_WISH.headline
        }
        className="relative h-full w-full overflow-hidden rounded-[32px] shadow-[0_28px_70px_-14px_rgba(30,16,53,0.34)] transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          background: `linear-gradient(145deg, ${theme.bgFrom} 0%, ${theme.bgVia} 52%, ${theme.bgTo} 100%)`,
          border: `2px solid ${theme.accentBorder}`,
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 400 500"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <filter id="popGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="34" />
            </filter>
          </defs>
          <g filter="url(#popGlow)">
            <circle cx="70" cy="80" r="110" fill={theme.blobA} />
            <circle cx="340" cy="410" r="130" fill={theme.blobB} />
          </g>

          {CONFETTI_POSITIONS.map((c, idx) => {
            const fill = theme.confettiColors[idx % theme.confettiColors.length];
            if (c.circle) {
              return <circle key={idx} cx={c.x} cy={c.y} r={c.w / 2} fill={fill} fillOpacity="0.88" />;
            }
            return (
              <rect
                key={idx}
                x={c.x - c.w / 2}
                y={c.y - c.h / 2}
                width={c.w}
                height={c.h}
                rx="3"
                fill={fill}
                fillOpacity="0.88"
                transform={`rotate(${c.r} ${c.x} ${c.y})`}
              />
            );
          })}

          <path
            d="M336 105 L339 114 L348 117 L339 120 L336 129 L333 120 L324 117 L333 114 Z"
            fill={theme.accent}
            fillOpacity="0.9"
          />
          <path
            d="M64 340 L66.5 347 L73.5 349.5 L66.5 352 L64 359 L61.5 352 L54.5 349.5 L61.5 347 Z"
            fill={theme.accent}
            fillOpacity="0.85"
          />
        </svg>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,${
              theme.isLight ? 0.45 : 0.16
            }), transparent 55%)`,
          }}
        />

        <div className="relative z-20 flex h-full w-full flex-col justify-between px-6 py-7 text-center sm:px-9 sm:py-9">
          <header className="flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.16em] uppercase"
              style={{ backgroundColor: theme.badgeBg, color: theme.textPrimary }}
            >
              {UNIVERSAL_WISH.eyebrow}
            </span>

            <span
              className="font-display inline-flex -rotate-3 items-center rounded-full px-3.5 py-1 text-xs font-extrabold tracking-wide shadow-md"
              style={{ backgroundColor: theme.stampBg, color: theme.stampText }}
            >
              2027 ✦
            </span>
          </header>

          <div className="my-2 flex flex-col items-center justify-center gap-3.5">
            <div
              aria-hidden="true"
              className="flex h-15 w-15 items-center justify-center rounded-2xl text-3xl shadow-lg sm:h-16 sm:w-16 sm:text-4xl"
              style={{
                backgroundColor: theme.badgeBg,
                border: `1.5px solid ${theme.accentBorder}`,
              }}
            >
              🌍
            </div>

            {cleanName && (
              <span
                className="font-display inline-flex items-center rounded-full px-4 py-1 text-sm font-extrabold tracking-tight shadow-sm sm:text-base"
                style={{
                  backgroundColor: theme.stampBg,
                  color: theme.stampText,
                }}
              >
                {cleanName} te souhaite
              </span>
            )}

            <h1
              className="font-display text-3xl leading-[1.04] font-extrabold tracking-tight sm:text-[2.55rem]"
              style={{ color: theme.accentSoft }}
            >
              {UNIVERSAL_WISH.headline}
            </h1>

            <p
              className="max-w-[32ch] text-sm leading-relaxed font-medium sm:text-[15px]"
              style={{ color: theme.textSecondary }}
            >
              {UNIVERSAL_WISH.message}
            </p>
          </div>

          <footer className="flex flex-col items-center">
            <span
              className="text-[11px] font-bold tracking-[0.26em] uppercase"
              style={{ color: theme.textMuted }}
            >
              2026 ✦ 🌍 ✦ 2027
            </span>
          </footer>
        </div>
      </article>
    </div>
  );
}
