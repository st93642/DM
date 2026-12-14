import type { ExamTicket } from '../data/types';

export type FormulaEntryKind = 'formula' | 'rule';

export interface FormulaEntry {
  /** Stable id: question id + kind + position inside that question. */
  id: string;
  ticketId: number;
  ticketCode: string;
  questionNumber: number;
  questionId: string;
  questionTitle: string;
  kind: FormulaEntryKind;
  label: string;
  text: string;
}

export interface FormulaGroup {
  ticketId: number;
  ticketCode: string;
  ticketTitle: string;
  entries: FormulaEntry[];
}

/**
 * Pulls every compact expression the guide already states — definitions that carry a
 * `formula` and theorems that carry a `statement` — so the sheet can never drift from the answers.
 */
export function collectFormulaEntries(tickets: ExamTicket[]): FormulaEntry[] {
  const entries: FormulaEntry[] = [];
  for (const ticket of tickets) {
    for (const question of ticket.questions) {
      let formulas = 0;
      let rules = 0;
      for (const block of question.sections) {
        if (block.type === 'definition' && block.formula?.trim()) {
          entries.push({
            id: `${question.id}-formula-${formulas++}`,
            ticketId: ticket.id,
            ticketCode: ticket.code,
            questionNumber: question.number,
            questionId: question.id,
            questionTitle: question.title,
            kind: 'formula',
            label: block.title,
            text: block.formula.trim(),
          });
        } else if (block.type === 'theorem' && block.statement?.trim()) {
          entries.push({
            id: `${question.id}-rule-${rules++}`,
            ticketId: ticket.id,
            ticketCode: ticket.code,
            questionNumber: question.number,
            questionId: question.id,
            questionTitle: question.title,
            kind: 'rule',
            label: block.title,
            text: block.statement.trim(),
          });
        }
      }
    }
  }
  return entries;
}

/** One group per ticket, in the order the tickets are given; empty tickets are dropped. */
export function groupFormulaEntries(entries: FormulaEntry[], tickets: ExamTicket[]): FormulaGroup[] {
  const byTicket = new Map<number, FormulaEntry[]>();
  for (const entry of entries) {
    const bucket = byTicket.get(entry.ticketId);
    if (bucket) bucket.push(entry);
    else byTicket.set(entry.ticketId, [entry]);
  }
  const groups: FormulaGroup[] = [];
  for (const ticket of tickets) {
    const bucket = byTicket.get(ticket.id);
    if (!bucket) continue;
    groups.push({
      ticketId: ticket.id,
      ticketCode: ticket.code,
      ticketTitle: ticket.shortTitle,
      entries: bucket,
    });
  }
  return groups;
}
