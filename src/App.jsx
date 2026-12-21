import { useEffect, useId, useState } from 'react';
import { Check, Download, Share2 } from 'lucide-react';
import StarryCanvas from './components/StarryCanvas';
import CountdownBadge from './components/CountdownBadge';
import GreetingCard from './components/GreetingCard';
import { CARD_THEMES, UNIVERSAL_WISH } from './data/presets';
import { buildShareUrl, readFromUrl } from './utils/shareLink';
import { downloadCardPng } from './utils/exportCardPng';

export default function App() {
  const initial = readFromUrl();
  const [receivedName] = useState(initial.receivedName);
  const [myName, setMyName] = useState('');
  const [themeId, setThemeId] = useState(initial.theme);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const nameInputId = useId();

  useEffect(() => {
    if (initial.receivedName) {
      setBurstTrigger(1);
    }
  }, [initial.receivedName]);

  // Shows the sender's received name until the recipient types their own name to pass it on
  const displayedName = myName.trim() || receivedName;

  const handleShare = async () => {
    const shareName = myName.trim() || receivedName;
    const shareUrl = buildShareUrl(shareName, themeId);
    const title = shareName
      ? `${shareName} te souhaite ${UNIVERSAL_WISH.headline}`
      : UNIVERSAL_WISH.headline;
    const text = shareName
      ? `🎉 ${shareName} te souhaite une Bonne Année 2027 ! Ouvre ton vœu ici :`
      : `🎉 ${UNIVERSAL_WISH.headline} 🌍`;

    setBurstTrigger((n) => n + 1);

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${text} ${shareUrl}`)}`,
        '_blank',
        'noopener,noreferrer'
      );
    }
  };

  const handleDownload = async () => {
    try {
      setIsExporting(true);
      await downloadCardPng(themeId, displayedName);
      setBurstTrigger((n) => n + 1);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-[#FFF8F0] text-[#1E1035]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 15% -5%, rgba(255, 59, 127, 0.2), transparent 60%), radial-gradient(ellipse 75% 50% at 90% 10%, rgba(255, 184, 0, 0.24), transparent 58%), radial-gradient(ellipse 70% 50% at 50% 100%, rgba(124, 58, 237, 0.14), transparent 60%)',
        }}
      />

      <StarryCanvas burstTrigger={burstTrigger} />

      <header className="relative z-20 mx-auto flex w-full max-w-md items-center justify-between px-4 pt-4 pb-2">
        <span className="font-display inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#1E1035]">
          <span aria-hidden="true">🎉</span>
          <span>
            Vœux <span className="pop-gradient-text">2027</span>
          </span>
        </span>
        <CountdownBadge />
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 pt-1 pb-6">
        <GreetingCard themeId={themeId} senderName={displayedName} />

        {/* 4 Color Dots */}
        <div role="group" aria-label="Choisir une couleur" className="flex items-center gap-3">
          {Object.values(CARD_THEMES).map((theme) => {
            const active = theme.id === themeId;
            return (
              <button
                key={theme.id}
                type="button"
                aria-label={theme.name}
                aria-pressed={active}
                onClick={() => setThemeId(theme.id)}
                className={`h-8 w-8 cursor-pointer rounded-full border-2 transition active:scale-90 ${
                  active
                    ? 'scale-110 border-[#1E1035] ring-2 ring-[#FF2E79]/40 ring-offset-2 ring-offset-[#FFF8F0]'
                    : 'border-white shadow-sm hover:scale-105'
                }`}
                style={{ background: theme.swatch }}
              />
            );
          })}
        </div>

        {/* Name Input to Pass the Wish On */}
        <div className="w-full">
          <label htmlFor={nameInputId} className="sr-only">
            Écris ton nom pour partager ce vœu
          </label>
          <input
            id={nameInputId}
            type="text"
            maxLength={48}
            value={myName}
            onChange={(e) => setMyName(e.target.value)}
            placeholder={
              receivedName
                ? 'À ton tour ! Écris ton nom pour envoyer…'
                : 'Écris ton nom pour envoyer ce vœu…'
            }
            className="min-h-[50px] w-full rounded-2xl border-2 border-[#1E1035]/12 bg-white/95 px-4 text-center text-sm font-bold text-[#1E1035] placeholder-[#8E74A6] shadow-xs transition focus:border-[#FF2E79] focus:outline-none"
          />
        </div>

        {/* 2 Direct Action Buttons */}
        <div className="grid w-full grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF2E79] via-[#FF5E3A] to-[#FF9F1C] px-4 text-sm font-extrabold text-white shadow-[0_12px_26px_rgba(255,46,121,0.3)] transition hover:brightness-105 active:scale-95"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                <span>Lien copié !</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                <span>Partager 🌍</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={isExporting}
            className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[#1E1035]/12 bg-white px-4 text-sm font-bold text-[#1E1035] shadow-xs transition hover:border-[#FF2E79] active:scale-95 disabled:opacity-60"
          >
            <Download className="h-4 w-4 text-[#FF2E79]" />
            <span>{isExporting ? 'Export…' : 'Télécharger'}</span>
          </button>
        </div>
      </main>
    </div>
  );
}
