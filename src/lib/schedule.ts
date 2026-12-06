export const STORE_TIMEZONE = 'America/Caracas';
export const STORE_OPEN_HOUR = 8;
export const STORE_OPEN_MINUTE = 0;
export const STORE_CLOSE_HOUR = 20;
export const STORE_CLOSE_MINUTE = 40;
export const STORE_HOURS_DISPLAY = 'Lunes a Domingo: 8:00 AM - 8:40 PM';

const OPEN_TOTAL_MINUTES = STORE_OPEN_HOUR * 60 + STORE_OPEN_MINUTE;
const CLOSE_TOTAL_MINUTES = STORE_CLOSE_HOUR * 60 + STORE_CLOSE_MINUTE;

export interface StoreScheduleStatus {
  isOpen: boolean;
  openTimeLabel: string;
  closeTimeLabel: string;
  currentCaracasTime: string;
  closedMessage: string;
}

function getCaracasClock(date: Date): { hours: number; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: STORE_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '0';
  const minStr = parts.find((p) => p.type === 'minute')?.value ?? '0';
  return {
    hours: Number(hourStr),
    minutes: Number(minStr),
  };
}

function format12h(hours24: number, minutes: number): string {
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hour12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
}

/**
 * Evalúa si la tienda está dentro del horario operativo oficial de Venezuela
 * (8:00 AM a 8:40 PM, zona horaria America/Caracas).
 */
export function getStoreScheduleStatus(now: Date = new Date()): StoreScheduleStatus {
  const { hours, minutes } = getCaracasClock(now);
  const currentTotalMinutes = hours * 60 + minutes;
  const isOpen =
    currentTotalMinutes >= OPEN_TOTAL_MINUTES && currentTotalMinutes < CLOSE_TOTAL_MINUTES;

  const openTimeLabel = '8:00 AM';
  const closeTimeLabel = '8:40 PM';
  const currentCaracasTime = format12h(hours, minutes);
  const beforeOpening = currentTotalMinutes < OPEN_TOTAL_MINUTES;

  const closedMessage = beforeOpening
    ? `Nuestro horario de pedidos es de ${openTimeLabel} a ${closeTimeLabel} (hora de Venezuela). Abrimos hoy a las ${openTimeLabel}.`
    : `Nuestro horario de pedidos es de ${openTimeLabel} a ${closeTimeLabel} (hora de Venezuela). Te esperamos mañana a partir de las ${openTimeLabel}.`;

  return {
    isOpen,
    openTimeLabel,
    closeTimeLabel,
    currentCaracasTime,
    closedMessage,
  };
}
