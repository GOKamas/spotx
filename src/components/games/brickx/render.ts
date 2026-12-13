/** Σχεδίαση του BRICK X στο canvas */
import { BALL_R, COLORS, H, PADDLE_H, PADDLE_TOP, W, type State } from './engine';

const CAPSULE_COLOR = { E: '#33d6ff', M: '#ff4fb8', S: '#ff9a1a', C: '#3dff6e', L: '#ff2a2a' } as const;

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function draw(ctx: CanvasRenderingContext2D, s: State, time: number) {
  // ---- Φόντο ----
  ctx.fillStyle = '#0b0b0b';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }

  // ---- Τούβλα ----
  for (const b of s.bricks) {
    const base = COLORS[b.kind];
    roundRect(ctx, b.x, b.y, b.w, b.h, 3);
    if (b.kind === 's' || b.kind === 'G') {
      const g = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
      if (b.kind === 'G') {
        // χρυσό που "γυαλίζει"
        const shine = (Math.sin(time / 500 + b.x / 60) + 1) / 2;
        g.addColorStop(0, '#8a6408');
        g.addColorStop(0.3 + shine * 0.4, '#ffe27a');
        g.addColorStop(1, '#a87b0c');
      } else {
        g.addColorStop(0, '#f2f4f6');
        g.addColorStop(0.5, '#9aa3ad');
        g.addColorStop(1, '#dfe3e8');
      }
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = base;
    }
    ctx.fill();
    // ανάγλυφο: φως πάνω, σκιά κάτω
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(b.x + 2, b.y + 2, b.w - 4, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(b.x + 2, b.y + b.h - 4, b.w - 4, 3);
    // ραγισμένο ασημένιο (έχει ήδη φάει χτύπημα)
    if (b.kind === 's' && b.hits === 1) {
      ctx.strokeStyle = 'rgba(0,0,0,0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(b.x + b.w * 0.3, b.y + 2);
      ctx.lineTo(b.x + b.w * 0.45, b.y + b.h * 0.55);
      ctx.lineTo(b.x + b.w * 0.38, b.y + b.h - 2);
      ctx.moveTo(b.x + b.w * 0.45, b.y + b.h * 0.55);
      ctx.lineTo(b.x + b.w * 0.7, b.y + b.h * 0.4);
      ctx.stroke();
    }
    if (b.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${(b.flash / 120) * 0.8})`;
      roundRect(ctx, b.x, b.y, b.w, b.h, 3);
      ctx.fill();
    }
  }

  // ---- Power-ups ----
  for (const c of s.capsules) {
    const color = CAPSULE_COLOR[c.kind];
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    roundRect(ctx, c.x - 15, c.y - 8, 30, 16, 8);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0b0b0b';
    ctx.stroke();
    ctx.fillStyle = '#0b0b0b';
    ctx.font = '900 12px "Roboto Condensed Variable", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(c.kind === 'L' ? '♥' : c.kind, c.x, c.y + 1);
  }

  // ---- Ρακέτα ----
  const px = s.paddleX - s.paddleW / 2;
  const glue = s.timers.C > 0;
  ctx.shadowColor = glue ? '#3dff6e' : '#ffd400';
  ctx.shadowBlur = 14;
  roundRect(ctx, px, PADDLE_TOP, s.paddleW, PADDLE_H, PADDLE_H / 2);
  ctx.fillStyle = '#ffd400';
  ctx.fill();
  ctx.shadowBlur = 0;
  // κόκκινες "μύτες" στις άκρες
  ctx.fillStyle = '#ff2a2a';
  roundRect(ctx, px, PADDLE_TOP, 14, PADDLE_H, PADDLE_H / 2);
  ctx.fill();
  roundRect(ctx, px + s.paddleW - 14, PADDLE_TOP, 14, PADDLE_H, PADDLE_H / 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(px + 8, PADDLE_TOP + 2, s.paddleW - 16, 2);
  if (glue) {
    ctx.fillStyle = '#3dff6e';
    ctx.fillRect(px + 14, PADDLE_TOP - 2, s.paddleW - 28, 3);
  }

  // ---- Μπάλες ----
  for (const ball of s.balls) {
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  // ---- Σωματίδια ----
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 400));
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
}
