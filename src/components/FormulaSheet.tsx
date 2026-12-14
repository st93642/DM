import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Eye, EyeOff, Printer } from 'lucide-react';
import type { ExamTicket } from '../data/types';
import {
  groupFormulaEntries,
  type FormulaEntry,
  type FormulaEntryKind,
} from '../utils/formulaSheet';

interface FormulaSheetProps {
  tickets: ExamTicket[];
  entries: FormulaEntry[];
  onJumpToEntry: (ticketId: number, questionNumber: number) => void;
}

type SheetFilter = 'all' | FormulaEntryKind;

const FILTERS: Array<{ id: SheetFilter; label: string }> = [
  { id: 'all', label: 'Everything' },
  { id: 'formula', label: 'Formulas' },
  { id: 'rule', label: 'Rules & theorems' },
];

export function FormulaSheet({ tickets, entries, onJumpToEntry }: FormulaSheetProps) {
  const [filter, setFilter] = useState<SheetFilter>('all');
  const [recall, setRecall] = useState<boolean>(false);

  const groups = useMemo(() => {
    const kept = filter === 'all' ? entries : entries.filter((e) => e.kind === filter);
    return groupFormulaEntries(kept, tickets);
  }, [entries, filter, tickets]);

  const shown = groups.reduce((acc, g) => acc + g.entries.length, 0);
  const formulaCount = entries.filter((e) => e.kind === 'formula').length;

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 print:hidden dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Formula &amp; theorem sheet
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {formulaCount} formulas + {entries.length - formulaCount} rules pulled straight from the
            ticket answers
          </span>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  filter === f.id
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setRecall((r) => !r)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {recall ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {recall ? 'Show text' : 'Recall mode'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>
          </div>
        </div>
        <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700 print:hidden dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
          <b className="text-slate-900 dark:text-slate-100">What to do:</b> start on{' '}
          <b>Everything</b> to see what the ticket answers contribute ({formulaCount} formulas +{' '}
          {entries.length - formulaCount} rules across all {groups.length} tickets, grouped by ticket and
          labelled <b>Q1…Q3</b>), then narrow with <b>Formulas</b> or <b>Rules &amp; theorems</b> — every
          ticket carries at least one of each, so both views still hold {groups.length} cards while the
          entry count changes ({shown} here). When a line is too thin to reconstruct the answer from,
          press <b>Open Ticket NN · Qn</b> under it — the Study Guide opens that ticket and lands on that
          question with the full definition, proof and worked solution. For self-testing press{' '}
          <b>Recall mode</b>: every
          statement blurs, so write the rule on paper first and press <b>Show text</b> to mark yourself.
          Finish with <b>Print / PDF</b> for a two-column paper copy — note the browser dialog prints
          the blur exactly as the screen shows it, so switch recall mode off before printing a sheet you
          intend to read.
        </p>
      </section>

      <section className="formula-sheet columns-1 gap-4 sm:columns-2">
        {groups.map((group) => (
          <div
            key={group.ticketId}
            className="print-avoid-break mb-4 break-inside-avoid rounded-xl border border-slate-200 bg-slate-50/70 p-4 print:border-slate-300 print:bg-white dark:border-slate-800 dark:bg-slate-900/60"
          >
            <div className="mb-2 border-b border-slate-200 pb-1.5 print:border-slate-300 dark:border-slate-800">
              <div className="text-xs font-bold tracking-wider text-blue-700 uppercase dark:text-blue-400">
                {group.ticketCode}
              </div>
              <h3 className="font-serif text-sm font-bold text-slate-900 print:text-[12px] dark:text-slate-100">
                {group.ticketTitle}
              </h3>
            </div>
            <ul className="space-y-2">
              {group.entries.map((e) => (
                <li
                  key={e.id}
                  className="print-avoid-break rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-950/40"
                >
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-2xs font-bold text-slate-400">
                      Q{e.questionNumber}
                    </span>
                    <span className="text-xs font-bold text-slate-900 print:text-[11px] dark:text-slate-100">
                      {e.label}
                    </span>
                    <span
                      className={`ml-auto rounded-full px-1.5 py-0.5 text-2xs font-bold uppercase ${
                        e.kind === 'formula'
                          ? 'bg-blue-50 text-blue-700 print:border print:border-blue-300 dark:bg-blue-950/50 dark:text-blue-300'
                          : 'bg-slate-100 text-slate-600 print:border print:border-slate-300 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {e.kind === 'formula' ? 'formula' : 'rule'}
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-xs leading-5 text-slate-700 print:text-[11px] print:leading-4 dark:text-slate-300 ${
                      e.kind === 'formula' ? 'font-mono' : ''
                    } ${recall ? 'select-none blur-[3px]' : ''}`}
                  >
                    {e.text}
                  </p>
                  <div className="mt-1.5 flex justify-end print:hidden">
                    <button
                      type="button"
                      onClick={() => onJumpToEntry(e.ticketId, e.questionNumber)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-2xs font-semibold text-slate-600 transition hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:text-blue-400"
                    >
                      <ArrowUpRight className="h-3 w-3" />
                      Open {e.ticketCode} · Q{e.questionNumber}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
