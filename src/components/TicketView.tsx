import React from 'react';
import {
  CheckCircle2,
  Circle,
  FlaskConical,
} from 'lucide-react';
import type { ContentBlock, DiagramAsset, ExamTicket, LabId, QuestionKind } from '../data/types';
import { estimateTicketPages } from '../utils/mathEngine';

interface TicketViewProps {
  ticket: ExamTicket;
  diagrams: Record<string, DiagramAsset>;
  studiedIds: Set<string>;
  kindFilter: 'all' | QuestionKind;
  onToggleStudied: (questionId: string) => void;
  onOpenLab: (labId: LabId) => void;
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
          className="rounded-xl border border-blue-200 bg-blue-50/60 p-5"
        >
          <div className="mb-1 text-[11px] font-bold tracking-wider text-blue-800 uppercase">
            Key Definition
          </div>
          <h4 className="font-serif text-base font-bold text-slate-900">
            {block.title}
          </h4>
          <p className="mt-2 text-sm leading-7 text-slate-700">{block.body}</p>
          {block.formula && (
            <div className="mt-3 overflow-x-auto rounded-lg border border-blue-200 bg-white px-3.5 py-2.5 font-mono text-xs text-slate-900 sm:text-[13px]">
              {block.formula}
            </div>
          )}
          {block.bullets && block.bullets.length > 0 && (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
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
            <h4 className="font-serif text-base font-bold text-slate-900">
              {block.heading}
            </h4>
          )}
          {block.paragraphs.map((p, i) => (
            <p key={i} className="text-sm leading-7 text-slate-700">
              {p}
            </p>
          ))}
          {block.bullets && block.bullets.length > 0 && (
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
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
          className="rounded-xl border border-slate-300 bg-slate-50/80 p-5"
        >
          <div className="mb-1 text-[11px] font-bold tracking-wider text-slate-600 uppercase">
            Key Rule &amp; Proof
          </div>
          <h4 className="font-serif text-base font-bold text-slate-900">
            {block.title}
          </h4>
          <p className="mt-2 text-sm leading-7 text-slate-800">
            <span className="font-semibold text-slate-900">Rule: </span>
            {block.statement}
          </p>
          <div className="mt-4 border-t border-slate-200 pt-3">
            <div className="mb-2 text-xs font-bold tracking-wide text-slate-600 uppercase">
              Why It Works (Step-by-Step)
            </div>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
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
          className="rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="mb-1 text-[11px] font-bold tracking-wider text-teal-800 uppercase">
            Worked Example
          </div>
          <h4 className="font-serif text-base font-bold text-slate-900">
            {block.title}
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            <span className="font-semibold text-slate-900">Setup: </span>
            {block.setup}
          </p>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
            {block.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <p className="mt-3 border-t border-dashed border-slate-200 pt-3 text-sm font-medium text-slate-800">
            <span className="font-bold text-teal-800">Conclusion: </span>
            {block.conclusion}
          </p>
        </div>
      );

    case 'solution':
      return (
        <div
          key={idx}
          className="rounded-xl border border-amber-200 bg-amber-50/50 p-5"
        >
          <div className="mb-1 text-[11px] font-bold tracking-wider text-amber-800 uppercase">
            Step-by-Step Practical Solution
          </div>
          <h4 className="font-serif text-base font-bold text-slate-900">
            {block.title}
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-slate-800">
            <span className="font-semibold text-slate-900">Problem: </span>
            {block.problem}
          </p>
          <ol className="mt-4 space-y-3">
            {block.steps.map((step, i) => (
              <li
                key={i}
                className="rounded-lg border border-amber-200/80 bg-white p-3.5 text-sm"
              >
                <div className="font-semibold text-slate-900">{step.label}</div>
                <p className="mt-1 leading-relaxed text-slate-700">{step.detail}</p>
                {step.math && (
                  <div className="mt-2 overflow-x-auto rounded border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900">
                    {step.math}
                  </div>
                )}
              </li>
            ))}
          </ol>
          <div className="mt-4 rounded-lg border border-amber-300 bg-white px-4 py-3 text-sm text-slate-900">
            <span className="font-bold text-amber-900">Final Answer: </span>
            {block.finalAnswer}
          </div>
        </div>
      );

    case 'table':
      return (
        <figure key={idx} className="my-2">
          <figcaption className="mb-2 text-xs font-semibold text-slate-600">
            {block.caption}
          </figcaption>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table
              className={`w-full border-collapse text-center text-xs tabular-nums sm:text-sm ${
                block.variant === 'matrix' ? 'font-mono' : ''
              }`}
            >
              <thead className="bg-slate-100 text-slate-900">
                <tr>
                  {block.headers.map((h, i) => (
                    <th
                      key={i}
                      className="border-b border-r border-slate-200 px-3 py-2 font-semibold last:border-r-0"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {block.rows.map((row, rIdx) => {
                  const isSummary =
                    block.highlightLastRow && rIdx === block.rows.length - 1;
                  return (
                    <tr
                      key={rIdx}
                      className={isSummary ? 'bg-blue-50 font-semibold text-slate-900' : 'bg-white text-slate-700'}
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="border-r border-slate-200 px-3 py-2 last:border-r-0"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </figure>
      );

    case 'diagram': {
      const asset = diagrams[block.diagramId];
      if (!asset) return null;
      return (
        <figure
          key={idx}
          className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
        >
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-2">
            <span className="font-mono text-xs font-semibold text-blue-700">
              {asset.figureNumber}
            </span>
            <span className="text-sm font-semibold text-slate-900">{asset.title}</span>
          </div>
          <div
            className="flex justify-center overflow-x-auto py-1 [&_svg]:h-auto [&_svg]:max-w-full"
            dangerouslySetInnerHTML={{ __html: asset.svg }}
          />
          <figcaption className="mt-3 border-t border-slate-100 pt-2.5 text-xs leading-relaxed text-slate-600">
            {asset.caption}
          </figcaption>
        </figure>
      );
    }

    case 'callout':
      return (
        <div
          key={idx}
          className="rounded-xl border border-teal-200 bg-teal-50/60 p-5"
        >
          <div className="mb-2 text-[11px] font-bold tracking-wider text-teal-800 uppercase">
            {block.label}
          </div>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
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
}: TicketViewProps) {
  const totalPages = estimateTicketPages(ticket);
  const visibleQuestions =
    kindFilter === 'all'
      ? ticket.questions
      : ticket.questions.filter((q) => q.kind === kindFilter);

  const studiedInTicket = ticket.questions.filter((q) => studiedIds.has(q.id)).length;

  return (
    <article
      id={`ticket-${ticket.id}`}
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 print:border-none print:p-0"
    >
      {/* Ticket Header */}
      <header className="border-b border-slate-200 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500">
          <span>
            <span className="font-mono text-blue-700">{ticket.code}</span>
            {' · '}
            {ticket.domainTags.join(' / ')}
            {' · '}
            ~{totalPages} handwritten pages
          </span>
          <span className="font-mono text-slate-600">
            {studiedInTicket} / 3 questions studied
          </span>
        </div>

        <h2 className="mt-2 font-serif text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {ticket.shortTitle}
        </h2>
      </header>

      {/* Questions */}
      <div className="divide-y divide-slate-200">
        {visibleQuestions.map((question) => {
          const isStudied = studiedIds.has(question.id);
          return (
            <section key={question.id} id={question.id} className="py-8 first:pt-7 last:pb-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-3xl">
                  <div className="text-xs font-semibold text-blue-700">
                    Question {question.number}
                    {' · '}
                    {question.kind === 'theory' ? 'Theoretical' : 'Practical Worked Solution'}
                    {' · '}
                    ~{question.estimatedPages} handwritten pages
                  </div>
                  <h3 className="mt-1.5 font-serif text-xl font-bold text-slate-900">
                    {question.number}. {question.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {question.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 print:hidden">
                  {question.labLink && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(question.labLink!)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 transition hover:bg-blue-100"
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      {question.labLink === 'spatial3d'
                        ? 'Open 3D Graph Lab'
                        : question.labLink === 'boolean'
                          ? 'Open Boolean / Post Lab'
                          : question.labLink === 'graphProps'
                            ? 'Open Graph Metrics Lab'
                            : 'Open Interactive Lab'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleStudied(question.id)}
                    aria-pressed={isStudied}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      isStudied
                        ? 'border-teal-300 bg-teal-50 text-teal-900 hover:bg-teal-100'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isStudied ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
                        Studied
                      </>
                    ) : (
                      <>
                        <Circle className="h-3.5 w-3.5 text-slate-400" />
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
