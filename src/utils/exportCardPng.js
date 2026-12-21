import { CARD_THEMES, UNIVERSAL_WISH } from '../data/presets';

function wrapLines(ctx, text, maxWidth) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  if (words.length === 0) return lines;
  let current = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

export async function downloadCardPng(themeId, senderName = '') {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const theme = CARD_THEMES[themeId] || CARD_THEMES['disco-minuit'];
  const cleanName = senderName.trim();
  const width = 1200;
  const height = 1600;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const bgGrad = ctx.createLinearGradient(0, 0, width * 0.85, height);
  bgGrad.addColorStop(0, theme.bgFrom);
  bgGrad.addColorStop(0.52, theme.bgVia);
  bgGrad.addColorStop(1, theme.bgTo);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  const glowA = ctx.createRadialGradient(width * 0.18, height * 0.18, 0, width * 0.18, height * 0.18, 800);
  glowA.addColorStop(0, theme.blobA);
  glowA.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, width, height);

  const glowB = ctx.createRadialGradient(width * 0.84, height * 0.84, 0, width * 0.84, height * 0.84, 820);
  glowB.addColorStop(0, theme.blobB);
  glowB.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, width, height);

  const confetti = [
    [0.11, 0.12, 34, 16, -0.45, false],
    [0.86, 0.14, 38, 16, 0.55, false],
    [0.2, 0.24, 20, 20, 0, true],
    [0.8, 0.28, 28, 14, -0.7, false],
    [0.13, 0.78, 36, 16, 0.35, false],
    [0.87, 0.76, 34, 16, -0.5, false],
    [0.24, 0.89, 18, 18, 0, true],
    [0.75, 0.88, 30, 14, 0.8, false],
  ];

  confetti.forEach(([rx, ry, cw, ch, rot, isCircle], idx) => {
    ctx.save();
    ctx.translate(width * rx, height * ry);
    ctx.rotate(rot);
    ctx.fillStyle = theme.confettiColors[idx % theme.confettiColors.length];
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    if (isCircle) ctx.arc(0, 0, cw / 2, 0, Math.PI * 2);
    else ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 8);
    ctx.fill();
    ctx.restore();
  });

  const padX = 90;
  const topY = 152;
  const eyebrow = UNIVERSAL_WISH.eyebrow.toUpperCase();
  ctx.font = '700 23px "Plus Jakarta Sans", sans-serif';
  const eyebrowW = ctx.measureText(eyebrow).width + 52;
  const pillH = 54;

  ctx.save();
  ctx.fillStyle = theme.badgeBg;
  ctx.beginPath();
  ctx.roundRect(padX, topY - pillH / 2, eyebrowW, pillH, pillH / 2);
  ctx.fill();
  ctx.fillStyle = theme.textPrimary;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(eyebrow, padX + eyebrowW / 2, topY + 1);
  ctx.restore();

  ctx.save();
  ctx.translate(width - padX - 89, topY);
  ctx.rotate(-0.06);
  ctx.fillStyle = theme.stampBg;
  ctx.beginPath();
  ctx.roundRect(-89, -29, 178, 58, 29);
  ctx.fill();
  ctx.font = '800 31px "Bricolage Grotesque", sans-serif';
  ctx.fillStyle = theme.stampText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('2027 ✦', 0, 2);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxW = width * 0.78;
  ctx.font = '800 96px "Bricolage Grotesque", sans-serif';
  const headlineLines = wrapLines(ctx, UNIVERSAL_WISH.headline, maxW);
  const headlineLineH = 104;

  ctx.font = '500 36px "Plus Jakarta Sans", sans-serif';
  const messageLines = wrapLines(ctx, UNIVERSAL_WISH.message, maxW);
  const messageLineH = 58;

  const stickerBox = 148;
  const nameBadgeH = cleanName ? 68 : 0;
  const nameGap = cleanName ? 34 : 0;
  const totalH =
    stickerBox +
    38 +
    nameBadgeH +
    nameGap +
    headlineLines.length * headlineLineH +
    34 +
    messageLines.length * messageLineH;
  let y = height * 0.51 - totalH / 2;

  ctx.save();
  ctx.fillStyle = theme.badgeBg;
  ctx.strokeStyle = theme.accentBorder;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(width / 2 - stickerBox / 2, y, stickerBox, stickerBox, 36);
  ctx.fill();
  ctx.stroke();
  ctx.font = '78px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  ctx.fillText('🌍', width / 2, y + stickerBox / 2 + 4);
  ctx.restore();

  y += stickerBox + 38;

  if (cleanName) {
    const label = `${cleanName} te souhaite`;
    ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
    const bw = Math.min(maxW, ctx.measureText(label).width + 68);
    ctx.save();
    ctx.fillStyle = theme.stampBg;
    ctx.beginPath();
    ctx.roundRect(width / 2 - bw / 2, y, bw, nameBadgeH, nameBadgeH / 2);
    ctx.fill();
    ctx.fillStyle = theme.stampText;
    ctx.fillText(label, width / 2, y + nameBadgeH / 2 + 2);
    ctx.restore();
    y += nameBadgeH + nameGap;
  }

  ctx.font = '800 96px "Bricolage Grotesque", sans-serif';
  ctx.fillStyle = theme.accentSoft;
  for (const line of headlineLines) {
    ctx.fillText(line, width / 2, y + headlineLineH / 2);
    y += headlineLineH;
  }

  y += 34;
  ctx.font = '500 36px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = theme.textSecondary;
  for (const line of messageLines) {
    ctx.fillText(line, width / 2, y + messageLineH / 2);
    y += messageLineH;
  }

  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = theme.textMuted;
  ctx.fillText('2026  ✦  🌍  ✦  2027', width / 2, height * 0.915);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png', 1);
  });

  const slug = cleanName
    ? cleanName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 24)
    : '';

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = slug ? `voeu-2027-${slug}.png` : 'voeu-2027.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
