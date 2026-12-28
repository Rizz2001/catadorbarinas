'use client';

import { useEffect, useState } from 'react';

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

function getEndOfCaracasDayMs(now: Date): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Caracas',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const s = Number(parts.find((p) => p.type === 'second')?.value ?? '0');
  const elapsedTodayMs = (h * 3600 + m * 60 + s) * 1000;
  const fullDayMs = 24 * 3600 * 1000;
  return now.getTime() + Math.max(1000, fullDayMs - elapsedTodayMs);
}

function calculateTimeLeft(targetDate: string | Date): TimeLeft {
  const now = new Date();
  const parsedMs = targetDate ? new Date(targetDate).getTime() : NaN;
  const fallbackToDailyCycle = !Number.isFinite(parsedMs) || parsedMs <= now.getTime();
  const targetMs = fallbackToDailyCycle ? getEndOfCaracasDayMs(now) : parsedMs;
  const difference = Math.max(0, targetMs - now.getTime());

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
    isExpired: false,
  };
}

export function useCountdown(targetDate: string | Date): TimeLeft {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft(targetDate));

  useEffect(() => {
    const sync = () => setTimeLeft(calculateTimeLeft(targetDate));
    const immediate = window.setTimeout(sync, 0);
    const timer = window.setInterval(sync, 1000);

    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(timer);
    };
  }, [targetDate]);

  return timeLeft;
}
