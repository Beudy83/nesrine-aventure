// Illustrated character portraits cropped from real sprites (+ compass emblem for Narrator)
import { getSprite } from './sprites.js';

const PORTRAIT_MAP = {
  nesrine: { sprite: 'nesrine_idle', cropY: 0.0, cropH: 0.56, bg: ['#1b3b70', '#0c1b38'] },
  yasmine: { sprite: 'yasmine', cropY: 0.0, cropH: 0.46, bg: ['#5e3a18', '#261608'] },
  marouan: { sprite: 'marouan', cropY: 0.0, cropH: 0.46, bg: ['#1d4354', '#0c1f29'] },
  boss0:   { sprite: 'boss0_malakor', cropY: 0.05, cropH: 0.65, bg: ['#451245', '#17051a'] },
  boss1:   { sprite: 'boss1_drakeclat', cropY: 0.0, cropH: 0.62, bg: ['#0e4736', '#061c16'] },
  boss2:   { sprite: 'boss2_vipersang', cropY: 0.0, cropH: 0.52, bg: ['#52161e', '#1c060a'] },
  boss3:   { sprite: 'boss3_vexor', cropY: 0.0, cropH: 0.62, bg: ['#182d59', '#091124'] }
};

export function drawPortrait(canvas, characterId, talkPhase = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const info = PORTRAIT_MAP[characterId];
  const [c1, c2] = info ? info.bg : ['#2c1f4d', '#140e28'];
  const g = ctx.createRadialGradient(w * 0.5, h * 0.35, 6, w * 0.5, h * 0.5, w * 0.72);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  if (info) {
    const img = getSprite(info.sprite);
    if (img) {
      const bob = talkPhase > 0 ? Math.sin(talkPhase * 14) * 1.5 : 0;
      const sh = img.naturalHeight * info.cropH;
      const sw = img.naturalWidth;
      const sy = img.naturalHeight * info.cropY;
      const scale = Math.max(w / sw, h / sh) * 0.96;
      const dw = sw * scale;
      const dh = sh * scale;
      ctx.drawImage(img, 0, sy, sw, sh, (w - dw) * 0.5, (h - dh) * 0.5 + bob + 2, dw, dh);
      return;
    }
  }

  // Narrator glowing golden compass emblem (or fallback while loading)
  ctx.save();
  ctx.translate(w / 2, h / 2);
  const s = w / 88;
  ctx.scale(s, s);
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f6c453';
  for (let i = 0; i < 8; i++) {
    ctx.save(); ctx.rotate((i * Math.PI) / 4);
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(4, -6); ctx.lineTo(0, -10); ctx.lineTo(-4, -6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#fff6d6';
  ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
