import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Circle, FlaskConical } from 'lucide-react';
import type { ContentBlock, DiagramAsset, LabId, PracticeProblem } from '../data/types';
import { TableScroll } from './TableScroll';
import { BreakText } from './BreakText';

interface PracticeBankViewProps {
  problems: PracticeProblem[];
  totalCount: number;
  diagrams: Record<string, DiagramAsset>;
  solvedIds: Set<string>;
  onToggleSolved: (problemId: string) => void;
  onJumpToTicket: (ticketId: number) => void;
  onOpenLab: (labId: LabId) => void;
}

function renderPracticeBlock(
  block: ContentBlock,
  idx: number,
  diagrams: Record<string, DiagramAsset>
): React.ReactNode {
  switch (block.type) {
    case 'prose':
      return (
        <div key={idx} className="space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {block.heading && (
            <h4 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
              {block.heading}
            </h4>
          )}
          {block.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      );

    case 'theorem':
      return (
        <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950/60">
          <div className="font-serif text-sm font-bold text-slate-900 dark:text-slate-100">
            {block.title}
          </div>
          <p className="mt-1.5 text-sm text-slate-800 dark:text-slate-200">{block.statement}</p>
          <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
            {block.proof.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>
      );

    case 'solution':
      return (
        <div key={idx} className="rounded-lg border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900/60 dark:bg-amber-950/25">
          <div className="font-serif text-sm font-bold text-slate-900 dark:text-slate-100">
            {block.title}
          </div>
          <ol className="mt-2.5 space-y-2 text-sm text-slate-800 dark:text-slate-200">
            {block.steps.map((s, i) => (
              <li key={i} className="rounded-md border border-amber-200/70 bg-white px-3.5 py-2.5 dark:border-amber-900/50 dark:bg-slate-900">
                <div className="font-semibold text-slate-900 dark:text-slate-100">{s.label}</div>
                <p className="mt-0.5 text-slate-700 dark:text-slate-300">{s.detail}</p>
                {s.math && (
                  <div className="mt-1.5 overflow-x-auto rounded bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                    {s.math}
                  </div>
                )}
              </li>
            ))}
          </ol>
          <div className="mt-3 border-t border-amber-200 pt-2.5 text-sm font-semibold text-slate-900 dark:border-amber-900/60 dark:text-amber-200">
            Final Answer:{' '}
            <span className="font-normal text-slate-800 dark:text-slate-200">
              {block.finalAnswer}
            </span>
          </div>
        </div>
      );

    case 'table':
      return (
        <figure key={idx} className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          <figcaption className="border-b border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {block.caption}
          </figcaption>
          <TableScroll stack={block.variant !== 'matrix'} matrix={block.variant === 'matrix'} hintClassName="border-t border-[var(--border-hairline)] px-3.5 py-1.5">
          <table
            className={`w-full border-collapse text-center text-xs tabular-nums ${
              block.variant === 'matrix' ? 'font-mono' : ''
            }`}
          >
            <thead className="bg-slate-100/80 text-slate-900 dark:bg-slate-800/80 dark:text-slate-100">
              <tr>
                {block.headers.map((h, i) => (
                  <th key={i} className="border-b border-slate-200 px-3 py-2 font-semibold dark:border-slate-700">
                    <BreakText text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {block.rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={
                    block.highlightLastRow && rIdx === block.rows.length - 1
                      ? 'bg-blue-50/70 font-semibold text-slate-900 dark:bg-blue-950/60 dark:text-blue-100'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }
                >
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-1.5 text-slate-800 dark:text-slate-200">
                      <BreakText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          </TableScroll>
        </figure>
      );

    case 'callout':
      return (
        <div key={idx} className="rounded-lg border border-teal-200 bg-teal-50/70 p-4 text-sm text-teal-950 dark:border-teal-900/70 dark:bg-teal-950/35 dark:text-teal-100">
          <div className="text-xs font-bold tracking-wide text-teal-800 uppercase dark:text-teal-400">
            {block.label}
          </div>
          <ul className="mt-1.5 list-disc space-y-1 pl-5">
            {block.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      );

    case 'diagram': {
      const asset = diagrams[block.diagramId];
      if (!asset) return null;
      return (
        <figure key={idx} className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            {asset.figureNumber} — {asset.title}
          </div>
          <div
            className="fig-plate overflow-x-auto p-3"
            dangerouslySetInnerHTML={{ __html: asset.svg }}
          />
        </figure>
      );
    }

    default:
      return null;
  }
}

export function PracticeBankView({
  problems,
  totalCount,
  diagrams,
  solvedIds,
  onToggleSolved,
  onJumpToTicket,
  onOpenLab,
}: PracticeBankViewProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(['tp-01']));

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setExpandedIds(new Set(problems.map((p) => p.id)));
  const collapseAll = () => setExpandedIds(new Set());

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold tracking-wide text-blue-700 uppercase dark:text-blue-400">
              Official Course Supplement · Test-Problems Sheet
            </div>
            <h1 className="mt-1 font-serif text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-50">
              {totalCount} Verified Practice Test Problems
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Section A of the official December course test sheet plus every worked ticket answer from
              Section B—truth tables, combinational circuits, De Morgan proofs, quantifiers, set rosters,
              adjacency and incidence matrices, Dijkstra, degree tables, Turing machines, and finite
              automata—with toggleable step-by-step worked solutions.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={expandAll}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Show All Solutions
            </button>
            <button
              type="button"
              onClick={collapseAll}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Hide All
            </button>
          </div>
        </div>

        <p className="info-box mt-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          <b className="text-slate-900 dark:text-slate-100">What to do:</b> this is the test sheet, so
          answer before you unfold. Narrow the list with the search box and the five chips (<b>all /
          logic / sets / graphs / automata</b>) at the top of the sidebar, then open one problem with{' '}
          <b>Show Step-by-Step Solution</b> — the card prints the prompt and its figure, then a{' '}
          <b>Quick Answer</b> line, and only after that the worked blocks (theorem proofs, numbered
          steps with their math lines, matrices and truth tables, the boxed <b>Final Answer</b>).{' '}
          <b>Show All Solutions</b> opens every problem at once for marking and <b>Hide All</b> puts them
          back; the button on a single card toggles to <b>Hide Step-by-Step Solution</b> while it is
          open. Tap <b>Mark Solved</b> once you can reproduce the answer cold — it becomes{' '}
          <b>Completed</b>, feeds the <b>Practice Progress</b> bar and the <b>Solved</b> labels in the
          sidebar list, and stays on this device. The <b>Ticket NN</b> chips on the right of each card
          jump to the ticket holding the theory behind that problem, and <b>Try in Interactive Lab</b>{' '}
          appears only on problems that have a bench to re-run. The line above each title gives the
          problem number, its source note and its category, so you can tell the December sheet&apos;s
          Section A from the worked Section B answers.
        </p>
      </section>

      {problems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          No practice problems match your current search or category filter.
        </div>
      ) : (
        <div className="space-y-4">
          {problems.map((p) => {
            const isExpanded = expandedIds.has(p.id);
            const isSolved = solvedIds.has(p.id);
            const diagram = p.diagramId ? diagrams[p.diagramId] : undefined;

            return (
              <article
                key={p.id}
                id={p.id}
                className="rounded-xl border border-slate-200 bg-white p-3 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-bold text-blue-700 dark:text-blue-400">
                        Problem {String(p.number).padStart(2, '0')}
                      </span>
                      <span>·</span>
                      <span>{p.sourceNote}</span>
                      <span>·</span>
                      <span className="capitalize text-slate-600 dark:text-slate-300">{p.category}</span>
                    </div>
                    <h2 className="mt-1 font-serif text-lg font-bold text-slate-900 sm:text-xl dark:text-slate-100">
                      {p.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSolved(p.id)}
                    aria-pressed={isSolved}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      isSolved
                        ? 'border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {isSolved ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                    )}
                    {isSolved ? 'Completed' : 'Mark Solved'}
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{p.prompt}</p>

                {diagram && (
                  <figure className="mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-950/60">
                    <div className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {diagram.figureNumber} — {diagram.title}
                    </div>
                    <div
                      className="fig-plate overflow-x-auto p-3"
                      dangerouslySetInnerHTML={{ __html: diagram.svg }}
                    />
                  </figure>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleExpand(p.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" />
                          Hide Step-by-Step Solution
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" />
                          Show Step-by-Step Solution
                        </>
                      )}
                    </button>

                    {p.labLink && (
                      <button
                        type="button"
                        onClick={() => onOpenLab(p.labLink!)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60"
                      >
                        <FlaskConical className="h-3.5 w-3.5" />
                        Try in Interactive Lab
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>Related:</span>
                    {p.relatedTickets.map((tid) => (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => onJumpToTicket(tid)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-0.5 font-mono text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:text-blue-400"
                      >
                        Ticket {String(tid).padStart(2, '0')}
                      </button>
                    ))}
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 space-y-4 border-t border-slate-200 pt-4 dark:border-slate-800">
                    <div className="rounded-lg border border-teal-200 bg-teal-50/70 px-4 py-3 text-sm text-teal-950 dark:border-teal-900/70 dark:bg-teal-950/40 dark:text-teal-200">
                      <span className="font-semibold">Quick Answer:</span> {p.finalAnswerSummary}
                    </div>
                    {p.solutionBlocks.map((b, i) => renderPracticeBlock(b, i, diagrams))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
