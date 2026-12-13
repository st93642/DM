export type ExamGrade = 'recalled' | 'partial' | 'missed';

export interface ExamAttempt {
  ticketId: number;
  grade: ExamGrade;
  seconds: number;
  at: number;
}

export const GRADE_LABELS: Record<ExamGrade, string> = {
  recalled: 'Recalled',
  partial: 'Partial',
  missed: 'Missed',
};

export function isExamAttempt(value: unknown): value is ExamAttempt {
  if (!value || typeof value !== 'object') return false;
  const a = value as Partial<ExamAttempt>;
  return (
    typeof a.ticketId === 'number' &&
    typeof a.seconds === 'number' &&
    typeof a.grade === 'string' &&
    a.grade in GRADE_LABELS &&
    typeof a.at === 'number'
  );
}

/** The ticket currently on the table, so a reload or tab switch cannot lose a running attempt. */
export interface ExamSession {
  ticketId: number;
  seconds: number;
  revealed: boolean;
  running: boolean;
  target: number;
}

export function isExamSession(value: unknown): value is ExamSession {
  if (!value || typeof value !== 'object') return false;
  const s = value as Partial<ExamSession>;
  return (
    typeof s.ticketId === 'number' &&
    typeof s.seconds === 'number' &&
    s.seconds >= 0 &&
    typeof s.revealed === 'boolean' &&
    typeof s.running === 'boolean' &&
    typeof s.target === 'number'
  );
}

export function clock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** History is newest-first, so the first hit per ticket is the latest grade. */
export function lastGradeMap(history: ExamAttempt[]): Map<number, ExamGrade> {
  const map = new Map<number, ExamGrade>();
  for (const attempt of history) {
    if (!map.has(attempt.ticketId)) map.set(attempt.ticketId, attempt.grade);
  }
  return map;
}

export interface AttemptSummary {
  gradedAttempts: number;
  ticketsCovered: number;
  ticketsMissing: number;
  counts: Record<ExamGrade, number>;
}

/** Snapshot of the whole attempt log against a ticket list; grades count once per ticket. */
export function summarizeAttempts(history: ExamAttempt[], ticketIds: number[]): AttemptSummary {
  const latest = lastGradeMap(history);
  const counts: Record<ExamGrade, number> = { recalled: 0, partial: 0, missed: 0 };
  for (const grade of latest.values()) counts[grade] += 1;
  return {
    gradedAttempts: history.length,
    ticketsCovered: latest.size,
    ticketsMissing: ticketIds.filter((id) => !latest.has(id)).length,
    counts,
  };
}
