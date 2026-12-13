import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Menu,
  Printer,
  Search as SearchIcon,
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

type NavView = 'guide' | 'labs';
type GuideMode = 'tickets' | 'practice';

const STORAGE_KEY = 'dm_compendium_studied_v1';
const PRACTICE_STORAGE_KEY = 'dm_compendium_practice_v1';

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

  const handleDownloadHtml = () => {
    const html = buildStandaloneExamHtml(EXAM_TICKETS, DIAGRAMS, PRACTICE_PROBLEMS);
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
    { id: 'labs', label: 'Interactive Labs' },
  ];

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col gap-3.5">
      {/* Mode Switcher: 12 Exam Tickets vs 16 Practice Test Problems */}
      <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setGuideMode('tickets')}
          className={`rounded-md py-1.5 text-xs font-semibold transition ${
            guideMode === 'tickets'
              ? 'bg-white text-blue-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Tickets (12)
        </button>
        <button
          type="button"
          onClick={() => setGuideMode('practice')}
          className={`rounded-md py-1.5 text-xs font-semibold transition ${
            guideMode === 'practice'
              ? 'bg-white text-blue-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Practice Bank ({PRACTICE_PROBLEMS.length})
        </button>
      </div>

      {/* Progress Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        {guideMode === 'tickets' ? (
          <>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Exam Readiness</span>
              <span className="font-mono text-slate-900">{studiedIds.size} / {totalAnswers} studied</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-teal-600 transition-all duration-300"
                style={{ width: `${Math.round((studiedIds.size / totalAnswers) * 100)}%` }}
              />
            </div>
            <div className="mt-2 text-[11px] text-slate-500">
              {EXAM_TICKETS.length} tickets · {totalAnswers} answers · ~{totalPagesAll} handwritten pages
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Practice Progress</span>
              <span className="font-mono text-slate-900">
                {solvedPracticeIds.size} / {PRACTICE_PROBLEMS.length} solved
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-teal-600 transition-all duration-300"
                style={{
                  width: `${Math.round(
                    (solvedPracticeIds.size / PRACTICE_PROBLEMS.length) * 100
                  )}%`,
                }}
              />
            </div>
            <div className="mt-2 text-[11px] text-slate-500">
              Official course test sheet · 16 verified problems
            </div>
          </>
        )}
      </div>

      {/* Search & Filter */}
      <div className="space-y-2.5">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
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
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>

        {guideMode === 'tickets' ? (
          <>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
              {(['all', 'theory', 'practical'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setKindFilter(kind)}
                  className={`rounded-md py-1.5 text-xs font-semibold capitalize transition ${
                    kindFilter === kind
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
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
                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {showAllTickets ? 'Viewing All 12' : 'Show All 12'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-4 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
            {(['all', 'logic', 'sets', 'graphs'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPracticeCategory(cat)}
                className={`rounded-md py-1.5 text-xs font-semibold capitalize transition ${
                  practiceCategory === cat
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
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
            <p className="rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-500">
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
                      ? 'border-blue-600 bg-blue-50 text-blue-950'
                      : 'border-transparent bg-transparent text-slate-700 hover:border-slate-200 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span
                      className={
                        isSelected ? 'font-bold text-blue-700' : 'font-semibold text-slate-500'
                      }
                    >
                      {ticket.code}
                    </span>
                    <span className="text-slate-500">
                      ~{pages} pp · {doneCount}/3
                    </span>
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug text-slate-900">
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
                className="block rounded-lg border border-transparent px-3 py-2 text-left text-slate-700 transition hover:border-slate-200 hover:bg-white"
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="font-semibold text-blue-700">
                    Problem {String(p.number).padStart(2, '0')}
                  </span>
                  <span className={done ? 'font-semibold text-teal-700' : 'text-slate-400'}>
                    {done ? 'Solved' : p.category}
                  </span>
                </div>
                <div className="mt-0.5 line-clamp-1 text-xs font-medium text-slate-900">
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
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* Strict 3-Zone Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs print:hidden">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex min-w-0 items-center gap-2">
            {view === 'guide' && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open tickets navigation"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setView('guide')}
              className="truncate font-serif text-base font-bold tracking-tight text-slate-900 hover:text-blue-700 sm:text-lg"
            >
              Discrete Math Compendium
            </button>
          </div>

          {/* Zone 2: Primary Navigation (4 concise single-line links) */}
          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-1 md:flex"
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
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-700 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-800 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
          >
            <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Download .HTML</span>
          </button>
        </div>

        {/* Compact Mobile Section Switcher */}
        <nav
          aria-label="Mobile sections"
          className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-3 py-1.5 md:hidden"
        >
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  active ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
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
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-[#f8fafc] p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-serif text-base font-bold text-slate-900">
                Exam Tickets (01–12)
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close tickets drawer"
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200"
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
                  diagrams={DIAGRAMS}
                  solvedIds={solvedPracticeIds}
                  onToggleSolved={handleToggleSolvedPractice}
                  onJumpToTicket={handleJumpToTicket}
                  onOpenLab={handleOpenLab}
                />
              ) : (
                <>
                  {!showAllTickets && filteredTickets.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 print:hidden">
                      <div className="text-xs font-medium text-slate-600">
                        Showing <span className="font-semibold text-slate-900">{activeTicket.code}</span> of{' '}
                        {filteredTickets.length} matching ticket{filteredTickets.length === 1 ? '' : 's'} · Complete
                        expanded exam answers (4.5–5.5 handwritten pages per ticket)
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
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          Prev Ticket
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
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                        >
                          Next Ticket
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {filteredTickets.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                      <h2 className="font-serif text-xl font-bold text-slate-900">
                        No matching exam tickets
                      </h2>
                      <p className="mt-2 text-sm text-slate-600">
                        Try clearing your search term or switching the question filter back to All.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setKindFilter('all');
                        }}
                        className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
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
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-4 sm:px-5 print:hidden">
                        <button
                          type="button"
                          disabled={!prevTicket}
                          onClick={() => {
                            if (prevTicket) {
                              setSelectedTicketId(prevTicket.id);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          }}
                          className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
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
                          className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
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

        {view === 'labs' && <InteractiveLabs initialLab={activeLab} />}
      </main>
    </div>
  );
}
