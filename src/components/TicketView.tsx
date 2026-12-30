import React from 'react';
import {
  CheckCircle2,
  Circle,
  FlaskConical,
} from 'lucide-react';
import type { ContentBlock, DiagramAsset, ExamTicket, LabId, QuestionKind } from '../data/types';
import { estimateTicketPages } from '../utils/mathEngine';
import { LAB_BUTTON } from './InteractiveLabs';
import { TableScroll } from './TableScroll';
import { BreakText } from './BreakText';

interface TicketViewProps {
  ticket: ExamTicket;
  diagrams: Record<string, DiagramAsset>;
  studiedIds: Set<string>;
  kindFilter: 'all' | QuestionKind;
  onToggleStudied: (questionId: string) => void;
  onOpenLab: (labId: LabId) => void;
  asPageHeading?: boolean;
}

function renderBlock(
  block: ContentBlock,
  idx: number,
  diagrams: Record<string, DiagramAsset>
) {
  switch (block.type) {
    case 'definition':
      return (
        <div
          key={idx}
          className="rounded-xl border border-blue-200 bg-blue-50/60 p-5 dark:border-blue-900/70 dark:bg-blue-950/35"
        >
          <div className="mb-1 text-xs font-bold tracking-wider text-blue-800 uppercase dark:text-blue-400">
            Key Definition
          </div>
          <h4 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
            {block.title}
          </h4>
          <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">{block.body}</p>
          {block.formula && (
            <div className="mt-3 overflow-x-auto rounded-lg border border-blue-200 bg-white px-3.5 py-2.5 font-mono text-xs text-slate-900 sm:text-sm dark:border-blue-900/70 dark:bg-slate-950 dark:text-slate-100">
              {block.formula}
            </div>
          )}
          {block.bullets && block.bullets.length > 0 && (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {block.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          )}
        </div>
      );

    case 'prose':
      return (
        <div key={idx} className="space-y-2.5">
          {block.heading && (
            <h4 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
              {block.heading}
            </h4>
          )}
          {block.paragraphs.map((p, i) => (
            <p key={i} className="text-sm leading-7 text-slate-700 dark:text-slate-300">
              {p}
            </p>
          ))}
          {block.bullets && block.bullets.length > 0 && (
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {block.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          )}
        </div>
      );

    case 'theorem':
      return (
        <div
          key={idx}
          className="rounded-xl border border-slate-300 bg-slate-50/80 p-5 dark:border-slate-700 dark:bg-slate-950/60"
        >
          <div className="mb-1 text-xs font-bold tracking-wider text-slate-600 uppercase dark:text-slate-400">
            Key Rule &amp; Proof
          </div>
          <h4 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
            {block.title}
          </h4>
          <p className="mt-2 text-sm leading-7 text-slate-800 dark:text-slate-200">
            <span className="font-semibold text-slate-900 dark:text-white">Rule: </span>
            {block.statement}
          </p>
          <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
            <div className="mb-2 text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400">
              Why It Works (Step-by-Step)
            </div>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {block.proof.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        </div>
      );

    case 'example':
      return (
        <div
          key={idx}
          className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700/80 dark:bg-slate-950/40"
        >
          <div className="mb-1 text-xs font-bold tracking-wider text-teal-800 uppercase dark:text-teal-400">
            Worked Example
          </div>
          <h4 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
            {block.title}
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-slate-100">Setup: </span>
            {block.setup}
          </p>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {block.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <p className="mt-3 border-t border-dashed border-slate-200 pt-3 text-sm font-medium text-slate-800 dark:border-slate-700 dark:text-slate-200">
            <span className="font-bold text-teal-800 dark:text-teal-400">Conclusion: </span>
            {block.conclusion}
          </p>
        </div>
      );

    case 'solution':
      return (
        <div
          key={idx}
          className="rounded-xl border border-amber-200 bg-amber-50/50 p-5 dark:border-amber-900/60 dark:bg-amber-950/25"
        >
          <div className="mb-1 text-xs font-bold tracking-wider text-amber-800 uppercase dark:text-amber-400">
            Step-by-Step Practical Solution
          </div>
          <h4 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
            {block.title}
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
            <span className="font-semibold text-slate-900 dark:text-white">Problem: </span>
            {block.problem}
          </p>
          <ol className="mt-4 space-y-3">
            {block.steps.map((step, i) => (
              <li
                key={i}
                className="rounded-lg border border-amber-200/80 bg-white p-3.5 text-sm dark:border-amber-900/50 dark:bg-slate-900"
              >
                <div className="font-semibold text-slate-900 dark:text-slate-100">{step.label}</div>
                <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">{step.detail}</p>
                {step.math && (
                  <div className="mt-2 overflow-x-auto rounded border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                    {step.math}
                  </div>
                )}
              </li>
            ))}
          </ol>
          <div className="mt-4 rounded-lg border border-amber-300 bg-white px-4 py-3 text-sm text-slate-900 dark:border-amber-800/70 dark:bg-slate-900 dark:text-slate-100">
            <span className="font-bold text-amber-900 dark:text-amber-300">Final Answer: </span>
            {block.finalAnswer}
          </div>
        </div>
      );

    case 'table':
      return (
        <figure key={idx} className="my-2">
          <figcaption className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
            {block.caption}
          </figcaption>
          <TableScroll
            stack={block.variant !== 'matrix'}
            matrix={block.variant === 'matrix'}
            className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
          >
            <table
              className={`w-full border-collapse text-center text-xs tabular-nums sm:text-sm ${
                block.variant === 'matrix' ? 'font-mono' : ''
              }`}
            >
              <thead className="bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                <tr>
                  {block.headers.map((h, i) => (
                    <th
                      key={i}
                      className="border-b border-r border-slate-200 px-3 py-2 font-semibold last:border-r-0 dark:border-slate-700"
                    >
                      <BreakText text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {block.rows.map((row, rIdx) => {
                  const isSummary =
                    block.highlightLastRow && rIdx === block.rows.length - 1;
                  return (
                    <tr
                      key={rIdx}
                      className={
                        isSummary
                          ? 'bg-blue-50 font-semibold text-slate-900 dark:bg-blue-950/60 dark:text-blue-100'
                          : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="border-r border-slate-200 px-3 py-2 last:border-r-0 dark:border-slate-700"
                        >
                          <BreakText text={cell} />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableScroll>
        </figure>
      );

    case 'diagram': {
      const asset = diagrams[block.diagramId];
      if (!asset) return null;
      return (
        <figure
          key={idx}
          className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-2 dark:border-slate-800">
            <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
              {asset.figureNumber}
            </span>
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {asset.title}
            </span>
          </div>
          <div
            className="fig-plate flex justify-center overflow-x-auto p-3 [&_svg]:h-auto [&_svg]:max-w-full"
            dangerouslySetInnerHTML={{ __html: asset.svg }}
          />
          <figcaption className="mt-3 border-t border-slate-100 pt-2.5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
            {asset.caption}
          </figcaption>
        </figure>
      );
    }

    case 'callout':
      return (
        <div
          key={idx}
          className="rounded-xl border border-teal-200 bg-teal-50/60 p-5 dark:border-teal-900/70 dark:bg-teal-950/35"
        >
          <div className="mb-2 text-xs font-bold tracking-wider text-teal-800 uppercase dark:text-teal-400">
            {block.label}
          </div>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {block.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      );
  }
}

export function TicketView({
  ticket,
  diagrams,
  studiedIds,
  kindFilter,
  onToggleStudied,
  onOpenLab,
  asPageHeading = false,
}: TicketViewProps) {
  const Heading = asPageHeading ? 'h1' : 'h2';
  const totalPages = estimateTicketPages(ticket);
  const visibleQuestions =
    kindFilter === 'all'
      ? ticket.questions
      : ticket.questions.filter((q) => q.kind === kindFilter);

  const studiedInTicket = ticket.questions.filter((q) => studiedIds.has(q.id)).length;

  return (
    <article
      id={`ticket-${ticket.id}`}
      className="rounded-xl border border-slate-200 bg-white p-3 sm:p-8 print:border-none print:p-0 dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Ticket Header */}
      <header className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span>
            <span className="font-mono text-blue-700 dark:text-blue-400">{ticket.code}</span>
            {' · '}
            {ticket.domainTags.join(' / ')}
            {' · '}
            ~{totalPages} handwritten pages
          </span>
          <span className="font-mono text-slate-600 dark:text-slate-400">
            {studiedInTicket} / 3 questions studied
          </span>
        </div>

        <Heading className="mt-2 font-serif text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          {ticket.shortTitle}
        </Heading>
      </header>

      <p className="info-box mt-4 text-xs leading-relaxed text-slate-700 print:hidden dark:text-slate-300">
        <b className="text-slate-900 dark:text-slate-100">What to do:</b> work the ticket in exam order,
        Q1 → Q3. The line above each question says whether it is a <b>Theoretical</b> question or a{' '}
        <b>Practical Worked Solution</b> and how many handwritten pages it is expected to cost — that is
        the length to aim for on paper. Every question is built from the same blocks: <b>Key
        Definition</b> (copy the formula box verbatim), <b>Key Rule &amp; Proof</b> (the numbered proof
        you reproduce), <b>Worked Example</b> (Setup → steps → Conclusion), <b>Step-by-Step Practical
        Solution</b> (each step&apos;s math line, then the boxed <b>Final Answer</b>), tables and figures
        in the course&apos;s own notation, and an <b>Exam Strategy</b>, <b>Common Pitfall</b> or{' '}
        <b>Engineering Application</b> card. Read only the question summary first, write the answer cold,
        then compare line by line — the block where you diverge is the one to rewrite tomorrow. Tap{' '}
        <b>Mark Studied</b> on a question you can now do from memory: it becomes <b>Studied</b>, drives
        the counter in the header (<b>x / 3 questions studied</b>) and the <b>Exam Readiness</b> bar at
        the bottom of the main navigation sidebar (open the menu on smaller screens), and is kept on this device only. Where a question has a bench, the
        button names its destination (<b>Open 3D Graph Lab</b>, <b>Open Boolean / Post Lab</b>,{' '}
        <b>Open Graph Metrics Lab</b>, <b>Open Turing Machine Lab</b>, <b>Open DFA &amp; Mealy Lab</b>,{' '}
        <b>Open Logic Gates Lab</b>, <b>Open Dijkstra / Flow Lab</b>) so you can re-run the computation
        instead of trusting the printed numbers.
      </p>

      {/* Questions */}
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {visibleQuestions.map((question) => {
          const isStudied = studiedIds.has(question.id);
          return (
            <section key={question.id} id={question.id} className="py-8 first:pt-7 last:pb-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-3xl">
                  <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                    Question {question.number}
                    {' · '}
                    {question.kind === 'theory' ? 'Theoretical' : 'Practical Worked Solution'}
                    {' · '}
                    ~{question.estimatedPages} handwritten pages
                  </div>
                  <h3 className="mt-1.5 font-serif text-xl font-bold text-slate-900 dark:text-slate-100">
                    {question.number}. {question.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {question.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 print:hidden">
                  {question.labLink && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(question.labLink!)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 transition hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60"
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      {LAB_BUTTON[question.labLink]}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleStudied(question.id)}
                    aria-pressed={isStudied}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      isStudied
                        ? 'border-teal-300 bg-teal-50 text-teal-900 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300 dark:hover:bg-teal-900/60'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {isStudied ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
                        Studied
                      </>
                    ) : (
                      <>
                        <Circle className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                        Mark Studied
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-6 space-y-5">
                {question.sections.map((block, bIdx) => renderBlock(block, bIdx, diagrams))}
              </div>
            </section>
          );
        })}
      </div>
    </article>
  );
}
