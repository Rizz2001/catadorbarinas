import {
  DEFAULT_SEASONAL_EFFECT,
  type SeasonalShape,
  type SeasonalThemePreset,
} from '@/constants/seasonal-effects';
import type { SeasonalEffectConfig, SeasonalIntensity, SeasonalThemeId } from '@/types/seasonal';

export interface SeasonalParticle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftPhase: number;
  driftSpeed: number;
  driftAmp: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  color: string;
  variant: number;
}

const VALID_THEMES = new Set<SeasonalThemeId>([
  'none', 'navidad', 'carnaval', 'halloween', 'pascua', 'san_valentin', 'ano_nuevo',
]);

const VALID_INTENSITIES = new Set<SeasonalIntensity>(['sutil', 'normal', 'festivo']);

export function resolveSeasonalEffect(
  raw?: Partial<SeasonalEffectConfig> | null
): SeasonalEffectConfig {
  if (!raw) return DEFAULT_SEASONAL_EFFECT;
  return {
    active: Boolean(raw.active),
    theme: raw.theme && VALID_THEMES.has(raw.theme) ? raw.theme : DEFAULT_SEASONAL_EFFECT.theme,
    intensity:
      raw.intensity && VALID_INTENSITIES.has(raw.intensity)
        ? raw.intensity
        : DEFAULT_SEASONAL_EFFECT.intensity,
  };
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function createParticle(
  width: number,
  height: number,
  preset: SeasonalThemePreset,
  baseOpacity: number,
  spawnTop = false
): SeasonalParticle {
  const [minSize, maxSize] = preset.sizeRange;
  const [minSpeed, maxSpeed] = preset.speedRange;
  return {
    x: Math.random() * width,
    y: spawnTop ? -randomBetween(10, 40) : Math.random() * height,
    size: randomBetween(minSize, maxSize),
    speedY: randomBetween(minSpeed, maxSpeed),
    driftPhase: Math.random() * Math.PI * 2,
    driftSpeed: randomBetween(0.01, 0.028),
    driftAmp: randomBetween(0.25, 0.9),
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: randomBetween(-0.035, 0.035),
    opacity: baseOpacity * randomBetween(0.55, 1),
    color: preset.colors[Math.floor(Math.random() * preset.colors.length)],
    variant: Math.random(),
  };
}

function drawSnowflake(ctx: CanvasRenderingContext2D, p: SeasonalParticle) {
  if (p.variant < 0.55) {
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.lineWidth = Math.max(1, p.size * 0.14);
  ctx.lineCap = 'round';
  const r = p.size * 0.65;
  for (let i = 0; i < 3; i += 1) {
    const angle = (i * Math.PI) / 3;
    const dx = Math.cos(angle) * r;
    const dy = Math.sin(angle) * r;
    ctx.beginPath();
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);
    ctx.stroke();
  }
}

function drawConfetti(ctx: CanvasRenderingContext2D, p: SeasonalParticle) {
  const spin = Math.cos(p.driftPhase * 2.2);
  ctx.scale(1, Math.max(0.28, Math.abs(spin)));
  ctx.fillRect(-p.size * 0.55, -p.size * 0.3, p.size * 1.1, p.size * 0.6);
}

function drawHeart(ctx: CanvasRenderingContext2D, s: number) {
  const r = s * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.45);
  ctx.bezierCurveTo(-r * 1.1, -r * 0.25, -r * 0.6, -r * 1.15, 0, -r * 0.35);
  ctx.bezierCurveTo(r * 0.6, -r * 1.15, r * 1.1, -r * 0.25, 0, r * 0.45);
  ctx.fill();
}

function drawPetal(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.58, s * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSparkle(ctx: CanvasRenderingContext2D, p: SeasonalParticle) {
  if (p.variant < 0.5) {
    drawConfetti(ctx, p);
    return;
  }
  const r = p.size * 0.7;
  ctx.beginPath();
  for (let i = 0; i < 4; i += 1) {
    const angle = (i * Math.PI) / 2;
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    ctx.lineTo(Math.cos(angle + Math.PI / 4) * (r * 0.28), Math.sin(angle + Math.PI / 4) * (r * 0.28));
  }
  ctx.closePath();
  ctx.fill();
}

function drawSpooky(ctx: CanvasRenderingContext2D, p: SeasonalParticle) {
  if (p.variant > 0.72) {
    const s = p.size * 0.72;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.2);
    ctx.quadraticCurveTo(-s * 0.7, -s * 0.55, -s * 1.1, s * 0.05);
    ctx.quadraticCurveTo(-s * 0.5, s * 0.15, 0, s * 0.45);
    ctx.quadraticCurveTo(s * 0.5, s * 0.15, s * 1.1, s * 0.05);
    ctx.quadraticCurveTo(s * 0.7, -s * 0.55, 0, s * 0.2);
    ctx.fill();
    return;
  }
  drawPetal(ctx, p.size);
}

export function renderParticle(
  ctx: CanvasRenderingContext2D,
  p: SeasonalParticle,
  shape: SeasonalShape
) {
  ctx.save();
  ctx.globalAlpha = p.opacity;
  ctx.fillStyle = p.color;
  ctx.strokeStyle = p.color;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);

  if (shape === 'snowflake') drawSnowflake(ctx, p);
  else if (shape === 'confetti') drawConfetti(ctx, p);
  else if (shape === 'heart') drawHeart(ctx, p.size);
  else if (shape === 'petal') drawPetal(ctx, p.size);
  else if (shape === 'sparkle') drawSparkle(ctx, p);
  else drawSpooky(ctx, p);

  ctx.restore();
}
