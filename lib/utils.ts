export function money(n: number): string {
  return 'EGP ' + n.toLocaleString('en-US');
}

/** Business day in Africa/Cairo (UTC+2), as YYYY-MM-DD. */
export function todayStr(d: Date = new Date()): string {
  return new Date(d.getTime() + 2 * 3600 * 1000).toISOString().slice(0, 10);
}

export function dateStr(d: Date): string {
  return new Date(d.getTime() + 2 * 3600 * 1000).toISOString().slice(0, 10);
}

export function fmtDateTime(d: Date | null | undefined): string {
  if (!d) return '-';
  return new Date(d.getTime() + 2 * 3600 * 1000)
    .toISOString()
    .replace('T', ' ')
    .slice(0, 16);
}

export function fmtTime(d: Date | null | undefined): string {
  if (!d) return '-';
  return new Date(d.getTime() + 2 * 3600 * 1000).toISOString().slice(11, 16);
}

export function hoursLeft(due: Date): number {
  return Math.round(((due.getTime() - Date.now()) / 3600000) * 10) / 10;
}

export function avg(values: number[]): number {
  if (!values.length) return 0;
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
}

export function pct(part: number, total: number): number {
  if (!total) return 0;
  return Math.round((part / total) * 1000) / 10;
}

export function ref(prefix: string): string {
  return prefix + '-' + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(Math.random() * 90 + 10);
}

export function slotsFor(clinic: { opensAt: string; closesAt: string; dailyCapacity: number }): string[] {
  const [oh, om] = clinic.opensAt.split(':').map(Number);
  const [ch] = clinic.closesAt.split(':').map(Number);
  const out: string[] = [];
  let minutes = oh * 60 + (om || 0);
  const end = ch * 60;
  const step = 15;
  while (minutes < end && out.length < 40) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    out.push(String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'));
    minutes += step;
  }
  return out;
}

/** One readable line of vitals, or a dash when nothing was recorded. */
export function vitalsSummary(v: {
  temperature?: number | null;
  systolic?: number | null;
  diastolic?: number | null;
  pulse?: number | null;
  spo2?: number | null;
  weightKg?: number | null;
  heightCm?: number | null;
} | null | undefined): string {
  if (!v) return '-';
  const bits: string[] = [];
  if (v.temperature != null) bits.push(v.temperature.toFixed(1) + ' \u00b0C');
  if (v.systolic != null || v.diastolic != null) bits.push((v.systolic ?? '-') + '/' + (v.diastolic ?? '-') + ' mmHg');
  if (v.pulse != null) bits.push(v.pulse + ' bpm');
  if (v.spo2 != null) bits.push('SpO2 ' + v.spo2 + '%');
  if (v.weightKg != null) bits.push(v.weightKg + ' kg');
  if (v.heightCm != null) bits.push(v.heightCm + ' cm');
  return bits.length ? bits.join(' \u00b7 ') : '-';
}
