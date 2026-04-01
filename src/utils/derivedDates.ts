/** Dias entre hoje (meia-noite local) e a data ISO indicada (positivo = futuro). */
export function daysFromToday(isoDate: string): number {
  const end = new Date(isoDate);
  if (Number.isNaN(end.getTime())) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.round((end.getTime() - today.getTime()) / 86400000);
}
