'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import {
  getSeasonalThemePreset,
  SEASONAL_INTENSITY_CONFIG,
} from '@/constants/seasonal-effects';
import {
  createParticle,
  renderParticle,
  resolveSeasonalEffect,
  type SeasonalParticle,
} from '@/lib/seasonalCanvas';
import type { SeasonalEffectConfig } from '@/types/seasonal';

interface SeasonalOverlayProps {
  initialEffect?: Partial<SeasonalEffectConfig> | null;
  overrideEffect?: SeasonalEffectConfig;
  contained?: boolean;
}

/**
 * Capa visual atmosférica en Canvas 2D (nieve, confeti, pétalos, Halloween, etc.).
 * Usa pointer-events-none para no interferir nunca con clics ni scroll y se desactiva en /admin/*.
 */
export function SeasonalOverlay({
  initialEffect = null,
  overrideEffect,
  contained = false,
}: SeasonalOverlayProps) {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const storeEffect = useStoreConfigStore((state) => state.config?.efecto_temporada);
  const hasLoaded = useStoreConfigStore((state) => state.hasLoaded);

  const effect = overrideEffect
    ? resolveSeasonalEffect(overrideEffect)
    : resolveSeasonalEffect(hasLoaded && storeEffect ? storeEffect : initialEffect ?? storeEffect);

  const isDisabledRoute = !contained && pathname.startsWith('/admin');
  const preset = effect.active && !isDisabledRoute ? getSeasonalThemePreset(effect.theme) : null;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !preset) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const intensityCfg = SEASONAL_INTENSITY_CONFIG[effect.intensity];
    let width = 0;
    let height = 0;
    let particles: SeasonalParticle[] = [];
    let rafId = 0;

    const setupSize = () => {
      const rect = contained
        ? canvas.parentElement?.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };
      width = Math.max(1, Math.round(rect?.width ?? window.innerWidth));
      height = Math.max(1, Math.round(rect?.height ?? window.innerHeight));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = contained
        ? Math.max(12, Math.round(intensityCfg.mobileCount * 0.9))
        : width < 640
          ? intensityCfg.mobileCount
          : intensityCfg.desktopCount;

      particles = Array.from({ length: targetCount }, () =>
        createParticle(width, height, preset, intensityCfg.opacity, false)
      );
    };

    setupSize();

    const tick = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          p.driftPhase += p.driftSpeed;
          p.y += p.speedY;
          p.x += Math.sin(p.driftPhase) * p.driftAmp;
          p.rotation += p.rotationSpeed;

          if (p.y > height + 24 || p.x < -30 || p.x > width + 30) {
            particles[i] = createParticle(width, height, preset, intensityCfg.opacity, true);
          } else {
            renderParticle(ctx, p, preset.shape);
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', setupSize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', setupSize);
    };
  }, [contained, effect.intensity, preset]);

  if (!preset) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={
        contained
          ? 'absolute inset-0 z-10 pointer-events-none select-none'
          : 'fixed inset-0 z-40 pointer-events-none select-none'
      }
    />
  );
}
