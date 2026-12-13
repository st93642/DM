import { TICKETS_1_TO_4 } from './tickets1to4';
import { TICKETS_5_TO_8 } from './tickets5to8';
import { TICKETS_9_TO_12 } from './tickets9to12';
import type { ExamTicket } from './types';

export const EXAM_TICKETS: ExamTicket[] = [
  ...TICKETS_1_TO_4,
  ...TICKETS_5_TO_8,
  ...TICKETS_9_TO_12,
];

export { DIAGRAMS } from './diagrams';
export type { ContentBlock, DiagramAsset, ExamTicket, LabId, QuestionKind, TicketQuestion } from './types';
