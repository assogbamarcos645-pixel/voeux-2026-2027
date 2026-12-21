import { useEffect, useRef } from 'react';

const CONFETTI_COLORS = [
  '#FF2E79',
  '#FF7A00',
  '#FFD60A',
  '#7C3AED',
  '#06B6D4',
  '#10B981',
];

export default function StarryCanvas({ burstTrigger = 0 }) {
  const canvasRef = useRef(null);
  const burstRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const ambientCount = Math.min(36, Math.max(18, Math.floor((width * height) / 42000)));
    const pieces = Array.from({ length: ambientCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      w: Math.random() * 7 + 5,
      h: Math.random() * 4 + 3,
      vy: Math.random() * 0.55 + 0.25,
      vx: (Math.random() - 0.5) * 0.35,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.03,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      alpha: Math.random() * 0.32 + 0.2,
    }));

    const drawPiece = (p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 2);
      ctx.fill();
      ctx.restore();
    };

    if (reducedMotion) {
      ctx.clearRect(0, 0, width, height);
      pieces.forEach(drawPiece);
      return () => window.removeEventListener('resize', resize);
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of pieces) {
        p.y += p.vy;
        p.x += p.vx;
        p.rot += p.vrot;

        if (p.y > height + 16) {
          p.y = -16;
          p.x = Math.random() * width;
        }
        if (p.x > width + 16) p.x = -16;
        if (p.x < -16) p.x = width + 16;

        drawPiece(p);
      }

      const bursts = burstRef.current;
      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.14;
        b.vx *= 0.985;
        b.rot += b.vrot;
        b.life -= b.decay;

        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.globalAlpha = Math.min(1, b.life);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 2);
        ctx.fill();
        ctx.restore();
      }

      animationId = window.requestAnimationFrame(render);
    };

    render();

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useEffect(() => {
    if (!burstTrigger) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const origins = [
      { x: window.innerWidth * 0.2, y: window.innerHeight * 0.35, dir: 0.4 },
      { x: window.innerWidth * 0.8, y: window.innerHeight * 0.35, dir: -0.4 },
      { x: window.innerWidth * 0.5, y: window.innerHeight * 0.25, dir: 0 },
    ];

    origins.forEach((origin, idx) => {
      window.setTimeout(() => {
        for (let i = 0; i < 38; i += 1) {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 7.5 + 3;
          burstRef.current.push({
            x: origin.x,
            y: origin.y,
            vx: Math.cos(angle) * speed + origin.dir * 3,
            vy: Math.sin(angle) * speed - 3.5,
            w: Math.random() * 9 + 5,
            h: Math.random() * 5 + 3,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.24,
            life: 1.2,
            decay: Math.random() * 0.013 + 0.011,
            color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          });
        }
      }, idx * 140);
    });
  }, [burstTrigger]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
