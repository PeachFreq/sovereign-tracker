const API = 'http://192.168.68.58:8765';

export interface TodayResponse {
  date: string;
  answers: boolean[] | null;
  score: number | null;
  exists: boolean;
}

export interface WeekDay {
  date: string;
  day: string;
  answers: boolean[] | null;
  score: number | null;
}

export interface WeekReport {
  week_start: string;
  grid: WeekDay[];
  stats: {
    days_logged: number;
    avg_score: number;
    max_score: number;
    sovereign_blocks: number;
    hit_rates: Record<string, number>;
  } | null;
  streak: number;
  questions: string[];
}

export async function getToday(): Promise<TodayResponse> {
  const res = await fetch(`${API}/today`);
  return res.json();
}

export async function submitEntry(date: string, answers: boolean[]) {
  const res = await fetch(`${API}/entry`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, answers }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getWeekReport(target?: string): Promise<WeekReport> {
  const url = target ? `${API}/report/week?target=${target}` : `${API}/report/week`;
  const res = await fetch(url);
  return res.json();
}
