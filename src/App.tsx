import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Menu,
  Monitor,
  Moon,
  Printer,
  Search as SearchIcon,
  Sun,
  X,
} from 'lucide-react';
import { DIAGRAMS, EXAM_TICKETS, type LabId, type QuestionKind } from './data/tickets';
import { PRACTICE_PROBLEMS } from './data/supplements';
import type { PracticeCategory } from './data/types';
import { estimateTicketPages, filterPracticeProblems, filterTickets } from './utils/mathEngine';
import { buildStandaloneExamHtml } from './utils/htmlExporter';
import { TicketView } from './components/TicketView';
import { PracticeBankView } from './components/PracticeBankView';
import { InteractiveLabs } from './components/InteractiveLabs';
import { ExamMode } from './components/ExamMode';
import { FormulaSheet } from './components/FormulaSheet';
import { collectFormulaEntries } from './utils/formulaSheet';

type NavView = 'guide' | 'exam' | 'sheet' | 'labs';
type GuideMode = 'tickets' | 'practice';
type ThemeMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'dm_compendium_studied_v1';
const PRACTICE_STORAGE_KEY = 'dm_compendium_practice_v1';
const THEME_STORAGE_KEY = 'dm_compendium_theme_v1';

const FORMULA_ENTRIES = collectFormulaEntries(EXAM_TICKETS);

const THEME_ORDER: ThemeMode[] = ['system', 'light', 'dark'];
const THEME_LABELS: Record<ThemeMode, string> = {
  system: 'Follow the system theme',
  light: 'Light mode',
  dark: 'Dark mode',
};

function loadInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'system';
}

function loadIdSet(key: string): Set<string> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((x): x is string => typeof x === 'string'));
    }
  } catch {
    // Ignore storage read errors
  }
  return new Set();
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadInitialTheme());
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [view, setView] = useState<NavView>('guide');
  const [guideMode, setGuideMode] = useState<GuideMode>('tickets');
  const [selectedTicketId, setSelectedTicketId] = useState<number>(1);
  const [showAllTickets, setShowAllTickets] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [kindFilter, setKindFilter] = useState<'all' | QuestionKind>('all');
  const [practiceCategory, setPracticeCategory] = useState<'all' | PracticeCategory>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [studiedIds, setStudiedIds] = useState<Set<string>>(() => loadIdSet(STORAGE_KEY));
  const [solvedPracticeIds, setSolvedPracticeIds] = useState<Set<string>>(() =>
    loadIdSet(PRACTICE_STORAGE_KEY)
  );

  // Cross-tab context links
  const [activeLab, setActiveLab] = useState<LabId>('spatial3d');

  const isDark = theme === 'dark' || (theme === 'system' && systemDark);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Dark text on white paper is unreadable, so the dark class is dropped for the print run.
  useEffect(() => {
    const onBeforePrint = () => setIsPrinting(true);
    const onAfterPrint = () => setIsPrinting(false);
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', onAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark && !isPrinting);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme, isDark, isPrinting]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(studiedIds)));
    } catch {
      // Ignore storage write errors
    }
  }, [studiedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PRACTICE_STORAGE_KEY,
        JSON.stringify(Array.from(solvedPracticeIds))
      );
    } catch {
      // Ignore storage write errors
    }
  }, [solvedPracticeIds]);

  const filteredTickets = useMemo(
    () => filterTickets(EXAM_TICKETS, searchQuery, kindFilter),
    [searchQuery, kindFilter]
  );

  const filteredPractice = useMemo(
    () => filterPracticeProblems(PRACTICE_PROBLEMS, searchQuery, practiceCategory),
    [searchQuery, practiceCategory]
  );

  const activeTicket = useMemo(() => {
    const exact = filteredTickets.find((t) => t.id === selectedTicketId);
    return exact ?? filteredTickets[0] ?? EXAM_TICKETS[0];
  }, [filteredTickets, selectedTicketId]);

  const totalAnswers = useMemo(
    () => EXAM_TICKETS.reduce((sum, t) => sum + t.questions.length, 0),
    []
  );

  const totalPagesAll = useMemo(
    () =>
      Math.round(
        EXAM_TICKETS.reduce((sum, t) => sum + estimateTicketPages(t), 0) * 10
      ) / 10,
    []
  );

  const handleToggleStudied = (questionId: string) => {
    setStudiedIds((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  };

  const handleToggleSolvedPractice = (problemId: string) => {
    setSolvedPracticeIds((prev) => {
      const next = new Set(prev);
      if (next.has(problemId)) next.delete(problemId);
      else next.add(problemId);
      return next;
    });
  };

  const handleJumpToTicket = (ticketId: number) => {
    setGuideMode('tickets');
    setSelectedTicketId(ticketId);
    setShowAllTickets(false);
    setSearchQuery('');
    setKindFilter('all');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // A cram-sheet entry is a quote, so it has to lead back to the answer it was quoted from.
  const handleJumpToEntry = (ticketId: number, questionNumber: number) => {
    const question = EXAM_TICKETS.find((t) => t.id === ticketId)?.questions.find(
      (q) => q.number === questionNumber
    );
    if (!question) return;
    setView('guide');
    setGuideMode('tickets');
    setSelectedTicketId(ticketId);
    setShowAllTickets(false);
    setSearchQuery('');
    setKindFilter('all');
    setMobileMenuOpen(false);
    window.setTimeout(() => {
      document.getElementById(question.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleDownloadHtml = () => {
    const html = buildStandaloneExamHtml(
      EXAM_TICKETS,
      DIAGRAMS,
      PRACTICE_PROBLEMS,
      isDark ? 'dark' : 'light'
    );
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Discrete_Math_Expanded_12_Tickets_and_Practice.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleOpenLab = (labId: LabId) => {
    setActiveLab(labId);
    setView('labs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentIdxInFiltered = filteredTickets.findIndex((t) => t.id === activeTicket.id);
  const prevTicket =
    currentIdxInFiltered > 0 ? filteredTickets[currentIdxInFiltered - 1] : null;
  const nextTicket =
    currentIdxInFiltered >= 0 && currentIdxInFiltered < filteredTickets.length - 1
      ? filteredTickets[currentIdxInFiltered + 1]
      : null;

  const navItems: Array<{ id: NavView; label: string }> = [
    { id: 'guide', label: 'Study Guide' },
    { id: 'exam', label: 'Exam Mode' },
    { id: 'sheet', label: 'Formula Sheet' },
    { id: 'labs', label: 'Interactive Labs' },
  ];

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col gap-3.5">
      {/* Mode Switcher: 12 Exam Tickets vs 16 Practice Test Problems */}
      <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setGuideMode('tickets')}
          className={`rounded-md py-1.5 text-xs font-semibold transition ${
            guideMode === 'tickets'
              ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
          }`}
        >
          Tickets (12)
        </button>
        <button
          type="button"
          onClick={() => setGuideMode('practice')}
          className={`rounded-md py-1.5 text-xs font-semibold transition ${
            guideMode === 'practice'
              ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
          }`}
        >
          Practice Bank ({PRACTICE_PROBLEMS.length})
        </button>
      </div>

      {/* Progress Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
        {guideMode === 'tickets' ? (
          <>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span>Exam Readiness</span>
              <span className="font-mono text-slate-900 dark:text-slate-100">
                {studiedIds.size} / {totalAnswers} studied
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full bg-teal-600 transition-all duration-300 dark:bg-teal-500"
                style={{ width: `${Math.round((studiedIds.size / totalAnswers) * 100)}%` }}
              />
            </div>
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {EXAM_TICKETS.length} tickets · {totalAnswers} answers · ~{totalPagesAll} handwritten pages
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span>Practice Progress</span>
              <span className="font-mono text-slate-900 dark:text-slate-100">
                {solvedPracticeIds.size} / {PRACTICE_PROBLEMS.length} solved
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full bg-teal-600 transition-all duration-300 dark:bg-teal-500"
                style={{
                  width: `${Math.round(
                    (solvedPracticeIds.size / PRACTICE_PROBLEMS.length) * 100
                  )}%`,
                }}
              />
            </div>
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Official course test sheet · 16 verified problems
            </div>
          </>
        )}
      </div>

      {/* Search & Filter */}
      <div className="space-y-2.5">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              guideMode === 'tickets'
                ? 'Search theorems, Dijkstra, Post...'
                : 'Search practice problems...'
            }
            aria-label={
              guideMode === 'tickets' ? 'Search exam tickets' : 'Search practice test problems'
            }
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
          />
        </div>

        {guideMode === 'tickets' ? (
          <>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
              {(['all', 'theory', 'practical'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setKindFilter(kind)}
                  className={`rounded-md py-1.5 text-xs font-semibold capitalize transition ${
                    kindFilter === kind
                      ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {kind}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowAllTickets((v) => !v)}
                className={`flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  showAllTickets
                    ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {showAllTickets ? 'Viewing All 12' : 'Show All 12'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-5 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
            {(['all', 'logic', 'sets', 'graphs', 'automata'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPracticeCategory(cat)}
                className={`rounded-md py-1.5 text-xs font-semibold capitalize transition ${
                  practiceCategory === cat
                    ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Navigation List */}
      {guideMode === 'tickets' ? (
        <nav aria-label="Exam Tickets" className="flex-1 space-y-1 overflow-y-auto pr-1">
          {filteredTickets.length === 0 ? (
            <p className="rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              No tickets match &ldquo;{searchQuery}&rdquo;.
            </p>
          ) : (
            filteredTickets.map((ticket) => {
              const isSelected = !showAllTickets && activeTicket.id === ticket.id;
              const doneCount = ticket.questions.filter((q) => studiedIds.has(q.id)).length;
              const pages = estimateTicketPages(ticket);
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => {
                    setSelectedTicketId(ticket.id);
                    setShowAllTickets(false);
                    setMobileMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`w-full rounded-lg border px-3 py-2.5 text-left transition ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50 text-blue-950 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-100'
                      : 'border-transparent bg-transparent text-slate-700 hover:border-slate-200 hover:bg-white dark:text-slate-300 dark:hover:border-slate-800 dark:hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span
                      className={
                        isSelected
                          ? 'font-bold text-blue-700 dark:text-blue-300'
                          : 'font-semibold text-slate-500 dark:text-slate-400'
                      }
                    >
                      {ticket.code}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      ~{pages} pp · {doneCount}/3
                    </span>
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug text-slate-900 dark:text-slate-100">
                    {ticket.shortTitle}
                  </div>
                </button>
              );
            })
          )}
        </nav>
      ) : (
        <nav aria-label="Practice Test Problems" className="flex-1 space-y-1 overflow-y-auto pr-1">
          {filteredPractice.map((p) => {
            const done = solvedPracticeIds.has(p.id);
            return (
              <a
                key={p.id}
                href={`#${p.id}`}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg border border-transparent px-3 py-2 text-left text-slate-700 transition hover:border-slate-200 hover:bg-white dark:text-slate-300 dark:hover:border-slate-800 dark:hover:bg-slate-900"
              >
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="font-semibold text-blue-700 dark:text-blue-400">
                    Problem {String(p.number).padStart(2, '0')}
                  </span>
                  <span
                    className={
                      done
                        ? 'font-semibold text-teal-700 dark:text-teal-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }
                  >
                    {done ? 'Solved' : p.category}
                  </span>
                </div>
                <div className="mt-0.5 line-clamp-1 text-xs font-medium text-slate-900 dark:text-slate-100">
                  {p.title}
                </div>
              </a>
            );
          })}
        </nav>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Strict 3-Zone Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs print:hidden dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex min-w-0 items-center gap-2">
            {view === 'guide' && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open tickets navigation"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Menu className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setView('guide')}
              className="truncate font-serif text-base font-bold tracking-tight text-slate-900 hover:text-blue-700 sm:text-lg dark:text-slate-50 dark:hover:text-blue-400"
            >
              Discrete Math Compendium
            </button>
          </div>

          {/* Zone 2: Primary Navigation */}
          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-1 lg:flex"
          >
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                    active
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + Primary Export Action */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setTheme((t) => THEME_ORDER[(THEME_ORDER.indexOf(t) + 1) % THEME_ORDER.length])
              }
              aria-label={THEME_LABELS[theme]}
              title={`${THEME_LABELS[theme]} (click to change)`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 sm:h-9 sm:w-9 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              {theme === 'system' ? (
                <Monitor className="h-4 w-4" />
              ) : isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-700 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-800 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Download .HTML</span>
              <span className="sm:hidden">.HTML</span>
            </button>
          </div>
        </div>

        {/* Compact Mobile Section Switcher */}
        <nav
          aria-label="Mobile sections"
          className="flex flex-wrap items-center gap-1 border-t border-slate-100 px-3 py-1.5 lg:hidden dark:border-slate-800"
        >
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && view === 'guide' && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 dark:bg-black/65"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-[#f8fafc] p-4 shadow-xl dark:bg-slate-950">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
                Exam Tickets (01–12)
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close tickets drawer"
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden">{renderSidebarContent()}</div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8">
        {view === 'guide' && (
          <div className="flex items-start gap-8">
            {/* Desktop Sticky Sidebar */}
            <aside className="sticky top-24 hidden h-[calc(100vh-7.5rem)] w-72 shrink-0 lg:block print:hidden">
              {renderSidebarContent()}
            </aside>

            {/* Study Guide Reading Column */}
            <div className="min-w-0 flex-1 space-y-6">
              {guideMode === 'practice' ? (
                <PracticeBankView
                  problems={filteredPractice}
                  totalCount={PRACTICE_PROBLEMS.length}
                  diagrams={DIAGRAMS}
                  solvedIds={solvedPracticeIds}
                  onToggleSolved={handleToggleSolvedPractice}
                  onJumpToTicket={handleJumpToTicket}
                  onOpenLab={handleOpenLab}
                />
              ) : (
                <>
                  {!showAllTickets && filteredTickets.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 print:hidden dark:border-slate-800 dark:bg-slate-900">
                      <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        Showing <span className="font-semibold text-slate-900 dark:text-slate-100">{activeTicket.code}</span> of{' '}
                        {filteredTickets.length} matching ticket{filteredTickets.length === 1 ? '' : 's'} · Complete
                        expanded exam answers (~5–6 handwritten pages per ticket)
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={!prevTicket}
                          onClick={() => {
                            if (prevTicket) {
                              setSelectedTicketId(prevTicket.id);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          {prevTicket ? `Prev: ${prevTicket.code}` : 'First ticket here'}
                        </button>
                        <button
                          type="button"
                          disabled={!nextTicket}
                          onClick={() => {
                            if (nextTicket) {
                              setSelectedTicketId(nextTicket.id);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          {nextTicket ? `Next: ${nextTicket.code}` : 'Last ticket here'}
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {filteredTickets.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
                      <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-slate-100">
                        No matching exam tickets
                      </h2>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Try clearing your search term or switching the question filter back to All.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setKindFilter('all');
                        }}
                        className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : showAllTickets ? (
                    <div className="space-y-8">
                      {filteredTickets.map((ticket) => (
                        <TicketView
                          key={ticket.id}
                          ticket={ticket}
                          diagrams={DIAGRAMS}
                          studiedIds={studiedIds}
                          kindFilter={kindFilter}
                          onToggleStudied={handleToggleStudied}
                          onOpenLab={handleOpenLab}
                        />
                      ))}
                    </div>
                  ) : (
                    <>
                      <TicketView
                        ticket={activeTicket}
                        diagrams={DIAGRAMS}
                        studiedIds={studiedIds}
                        kindFilter={kindFilter}
                        onToggleStudied={handleToggleStudied}
                        onOpenLab={handleOpenLab}
                      />

                      {/* Bottom Ticket Pagination */}
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-4 sm:px-5 print:hidden dark:border-slate-800 dark:bg-slate-900">
                        <button
                          type="button"
                          disabled={!prevTicket}
                          onClick={() => {
                            if (prevTicket) {
                              setSelectedTicketId(prevTicket.id);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          }}
                          className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <ChevronLeft className="h-4 w-4 shrink-0" />
                          <span className="truncate">
                            {prevTicket ? `${prevTicket.code}: ${prevTicket.shortTitle}` : 'Start of Compendium'}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={!nextTicket}
                          onClick={() => {
                            if (nextTicket) {
                              setSelectedTicketId(nextTicket.id);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          }}
                          className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <span className="truncate">
                            {nextTicket ? `${nextTicket.code}: ${nextTicket.shortTitle}` : 'End of Compendium'}
                          </span>
                          <ChevronRight className="h-4 w-4 shrink-0" />
                        </button>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {view === 'exam' && (
          <div className="mx-auto max-w-5xl">
            <ExamMode
              tickets={EXAM_TICKETS}
              diagrams={DIAGRAMS}
              studiedIds={studiedIds}
              onToggleStudied={handleToggleStudied}
              onOpenLab={handleOpenLab}
              onOpenQuestion={handleJumpToEntry}
            />
          </div>
        )}

        {view === 'sheet' && (
          <div className="mx-auto max-w-5xl">
            <FormulaSheet
              tickets={EXAM_TICKETS}
              entries={FORMULA_ENTRIES}
              onJumpToEntry={handleJumpToEntry}
            />
          </div>
        )}

        {view === 'labs' && <InteractiveLabs initialLab={activeLab} isDark={isDark} />}
      </main>

      <footer className="mx-auto max-w-[1400px] px-4 pb-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>© 2026 · Discrete Math Compendium — studied offline, nothing leaves this device.</span>
          <a
            href="https://sias.lv"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-blue-700 hover:underline dark:text-blue-400"
          >
            sias.lv
          </a>
        </div>
      </footer>
    </div>
  );
}
