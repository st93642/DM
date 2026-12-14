import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Eye, EyeOff, Printer, Search as SearchIcon, X } from 'lucide-react';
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

/** One case-insensitive haystack per entry: what it says, and where it came from. */
function matchesTerm(entry: FormulaEntry, term: string): boolean {
  if (!term) return true;
  const hay = `${entry.ticketCode} Q${entry.questionNumber} ${entry.questionTitle} ${entry.label} ${entry.text}`.toLowerCase();
  return term
    .toLowerCase()
    .split(/\s+/)
    .every((part) => hay.includes(part));
}

export function FormulaSheet({ tickets, entries, onJumpToEntry }: FormulaSheetProps) {
  const [filter, setFilter] = useState<SheetFilter>('all');
  const [term, setTerm] = useState<string>('');
  const [recall, setRecall] = useState<boolean>(false);

  const groups = useMemo(() => {
    const kept = entries
      .filter((e) => filter === 'all' || e.kind === filter)
      .filter((e) => matchesTerm(e, term.trim()));
    return groupFormulaEntries(kept, tickets);
  }, [entries, filter, term, tickets]);

  const shown = groups.reduce((acc, g) => acc + g.entries.length, 0);
  const cardsByKind = useMemo(
    () =>
      groupFormulaEntries(
        filter === 'all' ? entries : entries.filter((e) => e.kind === filter),
        tickets
      ).length,
    [entries, filter, tickets]
  );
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
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="search"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Euler, Mealy, Dijkstra..."
              aria-label="Search the formula and theorem sheet"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
            />
          </div>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {shown} of {entries.length} entries shown
          </span>
          {term !== '' && (
            <button
              type="button"
              onClick={() => setTerm('')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <X className="h-3.5 w-3.5" />
              Clear search
            </button>
          )}
        </div>
        <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700 print:hidden dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
          <b className="text-slate-900 dark:text-slate-100">What to do:</b> start on{' '}
          <b>Everything</b> to see what the ticket answers contribute ({formulaCount} formulas +{' '}
          {entries.length - formulaCount} rules across all {tickets.length} tickets, grouped by ticket and
          labelled <b>Q1…Q3</b>), then narrow with <b>Formulas</b> or <b>Rules &amp; theorems</b> — every
          ticket carries at least one of each, so both of those views still hold {cardsByKind} cards while
          the entry count changes. To get to one rule, type words in the <b>search box</b> beside the{' '}
          <b>{shown} of {entries.length} entries shown</b> counter: a line survives only if it contains
          every word you typed, and the counter tells you how many lines survived — try <b>Euler</b>,{' '}
          <b>Mealy</b>, <b>Dijkstra</b>, or two words together like <b>Euler formula</b>. If the counter
          reaches <b>0 of {entries.length}</b> the sheet holds no line phrased with that word, and{' '}
          <b>Clear search</b> puts the whole sheet back. When a line is too thin to reconstruct the answer from,
          press <b>Open Ticket NN · Qn</b> under it — the Study Guide opens that ticket and lands on that
          question with the full definition, proof and worked solution. For self-testing press{' '}
          <b>Recall mode</b>: every statement blurs, so write the rule on paper first and press{' '}
          <b>Show text</b> to mark yourself. Finish with <b>Print / PDF</b> for a two-column paper copy —
          note the browser dialog prints the blur exactly as the screen shows it, so switch recall mode off
          before printing a sheet you intend to read.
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

      {shown === 0 && (
        <section className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-8 text-center print:hidden dark:border-slate-700 dark:bg-slate-900/40">
          <h3 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
            No sheet entry contains “{term.trim()}”
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
            {entries.length} entries across {tickets.length} tickets are collected from the ticket answers
            — drop one of your words, press <b>Everything</b>, or use <b>Clear search</b> to see the whole
            sheet again.
          </p>
        </section>
      )}
    </div>
  );
}
