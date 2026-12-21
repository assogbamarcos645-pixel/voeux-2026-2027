import { useEffect, useState } from 'react';

const TARGET_2027 = new Date('2027-01-01T00:00:00').getTime();

function computeTimeLeft() {
  const diff = TARGET_2027 - Date.now();
  if (diff <= 0) {
    return { arrived: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { arrived: false, days, hours, minutes, seconds };
}

export default function CountdownBadge() {
  const [time, setTime] = useState(() => computeTimeLeft());

  useEffect(() => {
    const id = window.setInterval(() => setTime(computeTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (time.arrived) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF2E79] to-[#FF7A00] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm">
        🎉 Bonne Année 2027 !
      </span>
    );
  }

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <div
      aria-label="Compte à rebours vers 2027"
      className="inline-flex items-center gap-2 rounded-full border-2 border-[#FF2E79]/20 bg-white/95 px-3 py-1.5 text-xs shadow-xs"
    >
      <span className="h-2 w-2 rounded-full bg-[#FF2E79]" />
      <span className="font-mono font-bold tabular-nums text-[#1E1035]">
        {time.days}j {pad(time.hours)}h
        <span className="hidden sm:inline"> {pad(time.minutes)}m {pad(time.seconds)}s</span>
      </span>
    </div>
  );
}
