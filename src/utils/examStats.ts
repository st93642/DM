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
  /** questionId -> stopwatch reading when the student tapped "Done" for that answer. */
  done?: Record<string, number>;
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

/** Seconds spent on each question, taken in the order the taps were made. */
export interface QuestionPace {
  /** Ticked question ids, earliest tap first. */
  ids: string[];
  /** One entry per ticked question, in the same order: the gap from the previous tick. */
  splits: number[];
  doneCount: number;
  totalQuestions: number;
  /** Elapsed reading of the last tick — the span spent on everything ticked so far. */
  spent: number;
  /** `spent / doneCount`, 0 while nothing is ticked. */
  average: number;
  /** Seconds of the target still unused after the last tick. */
  left: number;
  /** `left / (totalQuestions - doneCount)`, null once every question is ticked. */
  budget: number | null;
}

export function paceOf(
  ticks: Record<string, number>,
  questionIds: string[],
  targetMinutes: number
): QuestionPace {
  const ordered = questionIds
    .filter((id) => Number.isFinite(ticks[id]))
    .map((id) => ({ id, at: Math.max(0, ticks[id]) }))
    .sort((a, b) => a.at - b.at);
  const splits = ordered.map((entry, i) => (i === 0 ? entry.at : entry.at - ordered[i - 1].at));
  const spent = ordered.length ? ordered[ordered.length - 1].at : 0;
  const doneCount = ordered.length;
  const remaining = questionIds.length - doneCount;
  const left = Math.max(0, targetMinutes * 60 - spent);
  return {
    ids: ordered.map((entry) => entry.id),
    splits,
    doneCount,
    totalQuestions: questionIds.length,
    spent,
    average: doneCount ? spent / doneCount : 0,
    left,
    budget: remaining > 0 ? left / remaining : null,
  };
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
