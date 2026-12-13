export type QuestionKind = 'theory' | 'practical';

export type LabId = 'spatial3d' | 'tm' | 'dfa' | 'circuit' | 'boolean' | 'dijkstra' | 'graphProps';

export type ContentBlock =
  | {
      type: 'definition';
      title: string;
      body: string;
      formula?: string;
      bullets?: string[];
    }
  | {
      type: 'prose';
      heading?: string;
      paragraphs: string[];
      bullets?: string[];
    }
  | {
      type: 'theorem';
      title: string;
      statement: string;
      proof: string[];
    }
  | {
      type: 'example';
      title: string;
      setup: string;
      steps: string[];
      conclusion: string;
    }
  | {
      type: 'solution';
      title: string;
      problem: string;
      steps: Array<{
        label: string;
        detail: string;
        math?: string;
      }>;
      finalAnswer: string;
    }
  | {
      type: 'table';
      caption: string;
      headers: string[];
      rows: string[][];
      variant?: 'data' | 'matrix';
      highlightLastRow?: boolean;
    }
  | {
      type: 'diagram';
      diagramId: string;
    }
  | {
      type: 'callout';
      label:
        | 'Exam Strategy'
        | 'Common Pitfall'
        | 'Engineering Application'
        | 'Key Formula Sheet';
      items: string[];
    };

export interface TicketQuestion {
  id: string;
  number: 1 | 2 | 3;
  title: string;
  kind: QuestionKind;
  estimatedPages: number;
  summary: string;
  labLink?: LabId;
  sections: ContentBlock[];
}

export interface ExamTicket {
  id: number;
  code: string;
  shortTitle: string;
  domainTags: string[];
  questions: [TicketQuestion, TicketQuestion, TicketQuestion];
}

export interface DiagramAsset {
  id: string;
  figureNumber: string;
  title: string;
  caption: string;
  svg: string;
}

export type PracticeCategory = 'logic' | 'sets' | 'graphs' | 'automata';

export interface PracticeProblem {
  id: string;
  number: number;
  title: string;
  category: PracticeCategory;
  relatedTickets: number[];
  sourceNote: string;
  prompt: string;
  labLink?: LabId;
  diagramId?: string;
  finalAnswerSummary: string;
  solutionBlocks: ContentBlock[];
}

