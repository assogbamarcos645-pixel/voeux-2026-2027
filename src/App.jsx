import { useEffect, useId, useState } from 'react';
import { Check, Download, Share2 } from 'lucide-react';
import StarryCanvas from './components/StarryCanvas';
import CountdownBadge from './components/CountdownBadge';
import GreetingCard from './components/GreetingCard';
import { CARD_THEMES, UNIVERSAL_WISH } from './data/presets';
import { buildShareUrl, readFromUrl } from './utils/shareLink';
import { downloadCardPng } from './utils/exportCardPng';

function WhatsAppIcon({ className = 'h-5 w-5' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.33.16 11.9c0 2.1.55 4.15 1.59 5.96L0 24l6.33-1.66a11.88 11.88 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.8h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.76.99 1-3.66-.24-.38a9.88 9.88 0 0 1-1.52-5.26c0-5.46 4.45-9.9 9.93-9.9 2.65 0 5.14 1.03 7.01 2.91a9.84 9.84 0 0 1 2.9 7c0 5.46-4.45 9.89-9.91 9.89Zm5.44-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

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

  const displayedName = myName.trim() || receivedName;

  const getSharePayload = () => {
    const shareName = myName.trim() || receivedName;
    const shareUrl = buildShareUrl(shareName, themeId);
    const title = shareName
      ? `${shareName} te souhaite ${UNIVERSAL_WISH.headline}`
      : UNIVERSAL_WISH.headline;
    const text = shareName
      ? `🎉 ${shareName} te souhaite une Bonne Année 2027 ! Ouvre ton vœu ici :`
      : `🎉 ${UNIVERSAL_WISH.headline} 🌍 Ouvre ton vœu ici :`;
    return { shareUrl, title, text };
  };

  const handleWhatsAppShare = () => {
    const { shareUrl, text } = getSharePayload();
    setBurstTrigger((n) => n + 1);
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${text} ${shareUrl}`)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleNativeShare = async () => {
    const { shareUrl, title, text } = getSharePayload();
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
      window.prompt('Copie ton lien :', shareUrl);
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

        {/* Dedicated WhatsApp + Native Share + Download */}
        <div className="flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] px-5 text-sm font-extrabold text-white shadow-[0_12px_26px_rgba(37,211,102,0.32)] transition hover:brightness-105 active:scale-95"
          >
            <WhatsAppIcon className="h-5 w-5" />
            <span>Envoyer sur WhatsApp</span>
          </button>

          <div className="grid w-full grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF2E79] via-[#FF5E3A] to-[#FF9F1C] px-4 text-sm font-extrabold text-white shadow-[0_10px_22px_rgba(255,46,121,0.26)] transition hover:brightness-105 active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Lien copié !</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" />
                  <span>Partager</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={isExporting}
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[#1E1035]/12 bg-white px-4 text-sm font-bold text-[#1E1035] shadow-xs transition hover:border-[#FF2E79] active:scale-95 disabled:opacity-60"
            >
              <Download className="h-4 w-4 text-[#FF2E79]" />
              <span>{isExporting ? 'Export…' : 'Télécharger'}</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
