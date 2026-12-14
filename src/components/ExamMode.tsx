import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Hourglass, RotateCcw, Shuffle, Eye } from 'lucide-react';
import type { DiagramAsset, ExamTicket, LabId } from '../data/types';
import {
  GRADE_LABELS,
  allocationOf,
  attemptPace,
  clock,
  digestPace,
  isExamAttempt,
  isExamSession,
  lastGradeMap,
  paceOf,
  summarizeAttempts,
  type ExamAttempt,
  type ExamGrade,
  type ExamSession,
} from '../utils/examStats';
import { TicketView } from './TicketView';

const HISTORY_STORAGE_KEY = 'dm_compendium_exam_v1';
const SESSION_STORAGE_KEY = 'dm_compendium_exam_session_v1';
const GRADE_TARGETS = [45, 60, 90] as const;
const MAX_LOG = 200;

interface ExamModeProps {
  tickets: ExamTicket[];
  diagrams: Record<string, DiagramAsset>;
  studiedIds: Set<string>;
  onToggleStudied: (questionId: string) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenQuestion: (ticketId: number, questionNumber: number) => void;
}

const GRADE_STYLES: Record<ExamGrade, string> = {
  recalled: 'bg-teal-600 text-white hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500',
  partial: 'bg-amber-500 text-white hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-500',
  missed: 'bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500',
};

function loadHistory(): ExamAttempt[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isExamAttempt);
  } catch {
    return [];
  }
}

function loadSession(): ExamSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isExamSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function ExamMode({
  tickets,
  diagrams,
  studiedIds,
  onToggleStudied,
  onOpenLab,
  onOpenQuestion,
}: ExamModeProps) {
  const [history, setHistory] = useState<ExamAttempt[]>(() => loadHistory());
  const [resumed] = useState<ExamSession | null>(() => {
    const saved = loadSession();
    return saved && tickets.some((t) => t.id === saved.ticketId) ? saved : null;
  });
  const [drawnId, setDrawnId] = useState<number | null>(() => resumed?.ticketId ?? null);
  const [revealed, setRevealed] = useState<boolean>(() => resumed?.revealed ?? false);
  const [seconds, setSeconds] = useState<number>(() => resumed?.seconds ?? 0);
  const [running, setRunning] = useState<boolean>(() => resumed?.running ?? false);
  const [target, setTarget] = useState<number>(() => resumed?.target ?? 45);
  const [done, setDone] = useState<Record<string, number>>(() => {
    const clean: Record<string, number> = {};
    for (const [id, at] of Object.entries(resumed?.done ?? {})) {
      if (Number.isFinite(at) && at >= 0) clean[id] = at;
    }
    return clean;
  });
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!confirmClear) return;
    const id = window.setTimeout(() => setConfirmClear(false), 10000);
    return () => window.clearTimeout(id);
  }, [confirmClear]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage write errors
    }
  }, [history]);

  useEffect(() => {
    try {
      if (drawnId === null) {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
        return;
      }
      const session: ExamSession = {
        ticketId: drawnId,
        seconds,
        revealed,
        running,
        target,
        done,
      };
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage write errors
    }
  }, [drawnId, seconds, revealed, running, target, done]);

  const drawn = useMemo(
    () => tickets.find((t) => t.id === drawnId) ?? null,
    [tickets, drawnId]
  );

  const lastGrade = useMemo(() => lastGradeMap(history), [history]);
  const summary = useMemo(
    () => summarizeAttempts(history, tickets.map((t) => t.id)),
    [history, tickets]
  );
  const digest = useMemo(() => digestPace(history, tickets), [history, tickets]);

  const draw = () => {
    const pool = tickets.filter((t) => t.id !== drawnId);
    const next = pool[Math.floor(Math.random() * pool.length)];
    setDrawnId(next.id);
    setRevealed(false);
    setSeconds(0);
    setRunning(true);
    setDone({});
  };

  const startTicket = (ticketId: number) => {
    setDrawnId(ticketId);
    setRevealed(false);
    setSeconds(0);
    setRunning(true);
    setDone({});
  };

  const stopAndClear = () => {
    setDrawnId(null);
    setRevealed(false);
    setRunning(false);
    setSeconds(0);
    setDone({});
  };

  const tick = (questionId: string) => {
    setDone((prev) => {
      const next = { ...prev };
      if (questionId in next) delete next[questionId];
      else next[questionId] = seconds;
      return next;
    });
  };

  const grade = (value: ExamGrade) => {
    if (!drawn) return;
    setRunning(false);
    const run = paceOf(done, drawn.questions.map((q) => q.id), target);
    const splits = run.ids.length
      ? Object.fromEntries(run.ids.map((id, i) => [id, run.splits[i]]))
      : undefined;
    setHistory((prev) =>
      [{ ticketId: drawn.id, grade: value, seconds, at: Date.now(), splits }, ...prev].slice(
        0,
        MAX_LOG
      )
    );
  };

  const overTarget = seconds >= target * 60;
  const pace = drawn ? paceOf(done, drawn.questions.map((q) => q.id), target) : null;
  const numberById = new Map(
    drawn ? drawn.questions.map((q) => [q.id, q.number] as const) : []
  );
  const alloc = drawn ? allocationOf(drawn.questions.map((q) => q.estimatedPages), target) : [];
  const allocById = new Map(
    drawn ? drawn.questions.map((q, i) => [q.id, alloc[i]] as const) : []
  );
  const allotted = pace ? pace.ids.reduce((sum, id) => sum + (allocById.get(id) ?? 0), 0) : 0;
  const overPlan = pace !== null && pace.doneCount > 0 && pace.spent > allotted;
  const unwritten = pace ? pace.totalQuestions - pace.doneCount : 0;

  return (
    <div className="space-y-6">
      {/* Control bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 print:hidden dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <Shuffle className="h-4 w-4 text-blue-700 dark:text-blue-400" />
            Exam draw
          </div>
          <button
            type="button"
            onClick={draw}
            className="rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {drawn ? 'Draw another ticket' : 'Draw a random ticket'}
          </button>
          {drawn && (
            <button
              type="button"
              onClick={stopAndClear}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear
            </button>
          )}

          <div className="ml-auto flex items-center gap-2">
            <label
              className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
              title="The course material states no exam duration — these budgets are self-imposed practice targets."
            >
              Exam target (tap to change)
            </label>
            {GRADE_TARGETS.map((minutes) => (
              <button
                key={minutes}
                type="button"
                onClick={() => setTarget(minutes)}
                className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                  target === minutes
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {minutes}m
              </button>
            ))}
          </div>

          <div
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-sm tabular-nums ${
              overTarget
                ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <Hourglass className="h-3.5 w-3.5" />
            {clock(seconds)}
            <span className="text-xs text-slate-500 dark:text-slate-400">/ {target}:00</span>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              disabled={!drawn}
              className="ml-1 rounded border border-slate-300 px-1.5 py-0.5 text-2xs font-bold uppercase disabled:opacity-40 dark:border-slate-600"
            >
              {running ? 'Pause' : 'Run'}
            </button>
          </div>
        </div>

        {/* Ticket coverage chips */}
        <p className="mt-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
          Ticket coverage — tap a ticket to open it and start the clock
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {tickets.map((t) => {
            const g = lastGrade.get(t.id);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => startTicket(t.id)}
                title={g ? `Last attempt: ${GRADE_LABELS[g]}` : 'Not attempted yet'}
                className={`rounded-md border px-2 py-1 text-xs font-semibold transition ${
                  drawn?.id === t.id
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-400 dark:bg-blue-500'
                    : g === 'recalled'
                      ? 'border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-300'
                      : g === 'partial'
                        ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                        : g === 'missed'
                          ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                }`}
              >
                {t.code.replace('Ticket ', 'T')}
              </button>
            );
          })}
        </div>

        <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700 print:hidden dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
          <b className="text-slate-900 dark:text-slate-100">What to do:</b> choose a time budget first —{' '}
          <b>45m</b>, <b>60m</b> or <b>90m</b> beside <b>Exam target (tap to change)</b>. The course
          material states no exam duration, so these are self-imposed practice targets; the clock turns
          red once you pass it. Then either tap a chip in <b>Ticket coverage</b> or press{' '}
          <b>Draw a random ticket</b>: a tap starts a timed attempt on that ticket immediately, so write
          nothing until you have picked. Chip colours are your last grade — teal recalled, amber
          partial, rose missed, grey never attempted. <b>Run / Pause</b> only controls the stopwatch and
          stays greyed until a ticket is on the table. Every question row carries an{' '}
          <b>≈ MM:SS share</b> — your target split by that answer&rsquo;s handwritten-page estimate, so the
          longest answer gets the most minutes and the numbers move when you change the target. As you
          finish each answer on paper, press{' '}
          <b>Mark done</b> beside that question — it stamps the current reading, and the <b>Pace:</b>{' '}
          strip under the question list splits your time per answer, compares the total against those
          shares, and says what each unwritten answer can still afford; the strip turns red once you have
          spent more than the ticked answers were allotted or your average is slower than the time that
          remains. Press the teal{' '}
          <b>Marked</b> button again to drop a tick, and the ticks survive a reload along with the rest of
          the attempt — <b>Draw another ticket</b> or <b>Clear</b> wipes them. Answer all three questions
          on paper, then press{' '}
          <b>Reveal model answers</b> (it stops the clock and opens the full ticket below) and mark
          yourself <b>Recalled</b>, <b>Partial</b> or <b>Missed</b> — one tap logs the attempt at the
          elapsed time under <b>Recent attempts</b>, and the ticks you made ride along so that logged
          line keeps its per-answer writing times. <b>Clear</b> takes the ticket off the table without
          erasing the log; <b>Clear log</b> needs a second tap, and the armed button names how many
          stored attempts it will erase.
        </p>

        {/* Readiness line */}
        <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
          {summary.ticketsCovered === 0 ? (
            'No graded attempts yet. Attempts stay on this machine.'
          ) : (
            <>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {summary.ticketsCovered}/{tickets.length}
              </span>{' '}
              tickets graded · {summary.counts.recalled} recalled · {summary.counts.partial} partial
              · {summary.counts.missed} missed · {summary.ticketsMissing} still untouched ·{' '}
              {summary.gradedAttempts} attempt{summary.gradedAttempts === 1 ? '' : 's'} logged
            </>
          )}
        </p>
      </section>

      {!drawn && (
        <section className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-slate-100">
            No ticket on the table
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
            Draw one of the 12 tickets, answer all three questions on paper inside your target time,
            then reveal and grade yourself. Attempts stay on this machine.
          </p>
        </section>
      )}

      {drawn && (
        <section className="rounded-xl border border-slate-300 bg-white p-5 sm:p-6 print:border-0 print:p-0 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="text-xs font-bold tracking-wider text-blue-700 uppercase dark:text-blue-400">
                {drawn.code} · {drawn.domainTags.join(' / ')}
              </div>
              <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-slate-100">
                {drawn.shortTitle}
              </h2>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {drawn.questions.length} questions · ~{drawn.questions.reduce((a, q) => a + q.estimatedPages, 0)}{' '}
              handwritten pages
            </div>
          </div>

          {/* Question paper */}
          <ol className="mt-4 space-y-3">
            {drawn.questions.map((q, qi) => (
              <li
                key={q.id}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/40"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                    {q.number}
                  </span>
                  <span className="font-serif text-sm font-bold text-slate-900 dark:text-slate-100">
                    {q.title}
                  </span>
                  <span className="rounded-full border border-slate-300 px-2 py-0.5 font-mono text-2xs font-semibold text-slate-600 dark:border-slate-600 dark:text-slate-300">
                    ≈ {clock(alloc[qi])} share
                  </span>
                  <span className="ml-auto rounded-full bg-slate-200 px-2 py-0.5 text-2xs font-semibold text-slate-700 uppercase dark:bg-slate-800 dark:text-slate-300">
                    {q.kind} · {q.estimatedPages.toFixed(1)} pp
                  </span>
                  <button
                    type="button"
                    onClick={() => tick(q.id)}
                    className={`rounded-lg border px-2.5 py-1 text-2xs font-semibold transition ${
                      q.id in done
                        ? 'border-teal-300 bg-teal-600 text-white hover:bg-teal-700 dark:border-teal-700'
                        : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {q.id in done ? `Marked ${clock(done[q.id])} — undo` : 'Mark done'}
                  </button>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{q.summary}</p>
              </li>
            ))}
          </ol>

          {pace && pace.doneCount > 0 && (
            <div
              className={`mt-3 rounded-lg border px-4 py-3 text-xs leading-relaxed print:hidden ${
                (pace.budget !== null && pace.average > pace.budget) || overPlan
                  ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                  : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-300'
              }`}
            >
              <b className="text-slate-900 dark:text-slate-100">Pace:</b>{' '}
              {pace.ids.map((id, i) => (
                <span key={id}>
                  {i > 0 && <span> · </span>}Q{numberById.get(id)} wrote in {clock(pace.splits[i])}
                </span>
              ))}{' '}
              — averaging {clock(pace.average)} per answer, with {clock(pace.spent)} spent of the{' '}
              {clock(allotted)} allotted to {pace.doneCount === 1 ? 'it' : 'them'}.
              {pace.budget === null ? (
                <>
                  {' '}
                  All {pace.totalQuestions} ticked at {clock(pace.spent)}, which leaves{' '}
                  {clock(pace.left)} of your {target}:00 target spare for checking.
                </>
              ) : (
                <>
                  {' '}
                  {clock(pace.left)} remains for the {unwritten}{' '}
                  {unwritten === 1 ? 'answer' : 'answers'} not written yet — {clock(pace.budget)} each,
                  so you are running{' '}
                  {pace.average <= pace.budget
                    ? `${clock(pace.budget - pace.average)} under`
                    : `${clock(pace.average - pace.budget)} over`}{' '}
                  that pace per answer.
                </>
              )}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2 print:hidden">
            {!revealed ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setRevealed(true);
                    setRunning(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                >
                  <Eye className="h-4 w-4" />
                  Reveal model answers
                </button>
                <span className="text-xs text-slate-600 dark:text-slate-400">
                  Answer all {drawn.questions.length} questions on paper first — revealing the model
                  answers stops the stopwatch, so grade the run you actually wrote.
                </span>
              </>
            ) : (
              <>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Grade yourself:
                </span>
                {(Object.keys(GRADE_LABELS) as ExamGrade[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => grade(g)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${GRADE_STYLES[g]}`}
                  >
                    {GRADE_LABELS[g]}
                  </button>
                ))}
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  one tap logs this attempt at {clock(seconds)} · model answers are open below
                </span>
              </>
            )}
          </div>
        </section>
      )}

      {drawn && revealed && (
        <TicketView
          ticket={drawn}
          diagrams={diagrams}
          studiedIds={studiedIds}
          kindFilter="all"
          onToggleStudied={onToggleStudied}
          onOpenLab={onOpenLab}
        />
      )}

      {history.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 print:hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold tracking-wider text-slate-600 uppercase dark:text-slate-400">
              Recent attempts
            </h3>
            <div className="flex items-center gap-2">
              {confirmClear && (
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (!confirmClear) {
                    setConfirmClear(true);
                    return;
                  }
                  setHistory([]);
                  setConfirmClear(false);
                }}
                className={`text-xs font-semibold ${
                  confirmClear
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-500 hover:text-rose-600 dark:text-slate-400'
                }`}
              >
                {confirmClear
                  ? `Erase ${history.length} stored ${history.length === 1 ? 'attempt' : 'attempts'}?`
                  : 'Clear log'}
              </button>
            </div>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Each line keeps the writing time of every answer you pressed <b>Mark done</b> for, listed in
            question order with the slowest one named and how many answers were ticked — so a run graded
            without any tick is the only kind that shows no pace line. <b>Clear log</b> is a two-tap
            action: the first tap arms it and the button then names how many stored attempts it will
            erase, the second tap erases them, and <b>Cancel</b> — or ten seconds of doing nothing —
            puts it back.
          </p>
          {digest.runs > 0 && (
            <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
              <b className="text-slate-900 dark:text-slate-100">Pace digest:</b> {digest.answers}{' '}
              {digest.answers === 1 ? 'answer' : 'answers'} measured across {digest.runs} timed{' '}
              {digest.runs === 1 ? 'run' : 'runs'} — averaging <b>{clock(digest.average)}</b> per answer.
              Costliest so far:
              <ul className="mt-1.5 space-y-1">
                {digest.slowest.slice(0, 3).map((q) => (
                  <li key={q.key} className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenQuestion(q.ticketId, q.number)}
                      className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      {q.ticketCode} · Q{q.number}
                    </button>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {clock(q.average)}
                      {q.samples > 1
                        ? ` avg over ${q.samples} runs, worst ${clock(q.worst)}`
                        : ' in 1 run'}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-1.5">
                Tap a <b>Ticket NN · Qn</b> button to read that worked answer in the Study Guide — it
                opens the ticket and scrolls straight to the question. Your drawn ticket, its stopwatch
                and its ticks stay on the table while you read, so come back to <b>Exam Mode</b> and
                try to beat the recorded time.
              </p>
            </div>
          )}
          <ul className="mt-3 space-y-1.5">
            {history.slice(0, 10).map((a, idx) => {
              const t = tickets.find((x) => x.id === a.ticketId);
              const run = t ? attemptPace(a.splits, t.questions.map((q) => q.id)) : null;
              const label = (id: string) => {
                const q = t?.questions.find((x) => x.id === id);
                return q ? `Q${q.number}` : id;
              };
              return (
                <li key={idx} className="text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className={`h-3.5 w-3.5 ${
                        a.grade === 'recalled'
                          ? 'text-teal-600 dark:text-teal-400'
                          : a.grade === 'partial'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                      }`}
                    />
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {t?.code ?? `Ticket ${a.ticketId}`}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {GRADE_LABELS[a.grade]}
                    </span>
                    <span className="ml-auto font-mono text-slate-400 dark:text-slate-500">
                      {clock(a.seconds)} · {new Date(a.at).toLocaleDateString()}
                    </span>
                  </div>
                  {run && run.entries.length > 0 && (
                    <p className="mt-1 font-mono text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      {run.entries.map((e) => `${label(e.id)} ${clock(e.seconds)}`).join(' · ')} —
                      {run.slowest ? ` slowest ${label(run.slowest.id)} ${clock(run.slowest.seconds)}` : ''} ·{' '}
                      {run.written} of {run.total} answers ticked
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
