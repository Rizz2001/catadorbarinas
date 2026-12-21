'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Animación progresiva al hacer scroll con respaldo automático de visibilidad:
 * nunca deja tarjetas ocultas en teléfonos antiguos si el observer tarda o falla.
 */
export function ScrollReveal({ children, className, delayMs = 0 }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const triggerEnter = () => setHasEntered(true);

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.95) {
      const immediateTimer = window.setTimeout(triggerEnter, 0);
      return () => window.clearTimeout(immediateTimer);
    }

    const failsafeTimer = window.setTimeout(triggerEnter, 950);

    if (typeof IntersectionObserver === 'undefined') {
      const fallbackTimer = window.setTimeout(triggerEnter, 0);
      return () => {
        window.clearTimeout(failsafeTimer);
        window.clearTimeout(fallbackTimer);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight)) {
          triggerEnter();
          observer.disconnect();
        }
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => {
      window.clearTimeout(failsafeTimer);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: hasEntered && delayMs > 0 ? `${delayMs}ms` : undefined }}
      className={cn(
        'transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
        hasEntered ? 'opacity-100 translate-y-0' : 'opacity-90 translate-y-3',
        className
      )}
    >
      {children}
    </div>
  );
}
