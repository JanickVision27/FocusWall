export function secondsRemaining(endAt: number, now = Date.now()): number {
  return Math.max(0, Math.ceil((endAt - now) / 1000));
}
export function sessionTotals(records: { date: string; seconds: number; done: boolean }[], now = new Date()) {
  const today = now.toDateString();
  const start = new Date(now); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const week = records.filter(r => new Date(r.date) >= start && new Date(r.date) <= now);
  return { dailySeconds: records.filter(r => new Date(r.date).toDateString() === today).reduce((a, r) => a + r.seconds, 0), weeklySeconds: week.reduce((a, r) => a + r.seconds, 0), completed: records.filter(r => r.done).length };
}
