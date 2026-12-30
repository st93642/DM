import React, { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Download,
  FlaskConical,
  List,
  Menu,
  Monitor,
  Moon,
  Printer,
  Search as SearchIcon,
  Sigma,
  Sun,
  X,
  type LucideIcon,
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
import { loadExportFonts } from './utils/exportFonts';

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

// Keeps keyboard focus inside an open drawer and hands it back to its opener on close.
function useDrawerFocus(
  open: boolean,
  drawerRef: RefObject<HTMLElement | null>,
  openerRef: RefObject<HTMLElement | null>
) {
  useEffect(() => {
    const drawer = drawerRef.current;
    if (!open || !drawer) return;
    const opener = openerRef.current;
    const focusable = () =>
      Array.from(
        drawer.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input, select, textarea')
      ).filter((el) => el.getClientRects().length > 0);

    const start = drawer.querySelector<HTMLElement>('[aria-current]') ?? focusable()[0];
    start?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !drawer.contains(active);
      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      opener?.focus({ preventScroll: true });
    };
  }, [open, drawerRef, openerRef]);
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
  const [navOpen, setNavOpen] = useState<boolean>(false);
  const [studiedIds, setStudiedIds] = useState<Set<string>>(() => loadIdSet(STORAGE_KEY));
  const [solvedPracticeIds, setSolvedPracticeIds] = useState<Set<string>>(() =>
    loadIdSet(PRACTICE_STORAGE_KEY)
  );

  // Cross-tab context links
  const [activeLab, setActiveLab] = useState<LabId>('spatial3d');

  const isDark = theme === 'dark' || (theme === 'system' && systemDark);

  const navRef = useRef<HTMLElement>(null);
  const navOpenerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listOpenerRef = useRef<HTMLButtonElement>(null);
  useDrawerFocus(navOpen, navRef, navOpenerRef);
  useDrawerFocus(mobileMenuOpen && view === 'guide', listRef, listOpenerRef);

  // Drawers only exist below 1024px.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => {
      if (mq.matches) {
        setNavOpen(false);
        setMobileMenuOpen(false);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Escape closes whichever drawer is open.
  useEffect(() => {
    if (!navOpen && !mobileMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNavOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navOpen, mobileMenuOpen]);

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

  // Show the selected ticket and fit each list to whole rows, so no row is cut off.
  useEffect(() => {
    const timers = new Map<HTMLElement, number>();

    const fitList = (list: HTMLElement, followSelected: boolean) => {
      const current = list.scrollTop;
      list.style.maxHeight = '';
      if (list.clientHeight === 0) return;

      const style = getComputedStyle(list);
      const padding = parseFloat(style.paddingTop);
      const available = list.clientHeight - padding - parseFloat(style.paddingBottom);
      const origin = list.getBoundingClientRect().top + list.clientTop - list.scrollTop;
      const rows: { top: number; bottom: number; selected: boolean }[] = [];

      list.querySelectorAll<HTMLElement>(':scope > .ticket-item').forEach((item) => {
        const box = item.getBoundingClientRect();
        const top = box.top - origin;
        const bottom = box.bottom - origin;
        const selected = item.getAttribute('aria-current') === 'true';
        const last = rows[rows.length - 1];
        if (last && Math.abs(last.top - top) < 2) {
          last.bottom = Math.max(last.bottom, bottom);
          last.selected = last.selected || selected;
        } else {
          rows.push({ top, bottom, selected });
        }
      });

      if (rows.length === 0) return;
      if (rows[rows.length - 1].bottom - rows[0].top <= available + 0.5) {
        list.scrollTop = 0;
        return;
      }

      const selected = followSelected ? rows.findIndex((row) => row.selected) : -1;
      let bestStart = -1;
      let bestEnd = -1;
      let bestDistance = Infinity;
      for (let start = 0; start < rows.length; start++) {
        let end = start;
        while (end + 1 < rows.length && rows[end + 1].bottom - rows[start].top <= available + 0.5) {
          end++;
        }
        if (selected >= 0 && (selected < start || selected > end)) continue;
        const distance = Math.abs(rows[start].top - padding - current);
        if (distance < bestDistance) {
          bestStart = start;
          bestEnd = end;
          bestDistance = distance;
        }
      }
      if (bestStart < 0) return;

      const contentHeight = rows[bestEnd].bottom - rows[bestStart].top;
      const frameHeight =
        style.boxSizing === 'border-box'
          ? padding * 2 + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
          : 0;
      list.style.maxHeight = String(contentHeight + frameHeight) + 'px';
      list.scrollTop = Math.max(0, rows[bestStart].top - padding);
    };

    const alignAll = () => {
      document.querySelectorAll<HTMLElement>('nav.ticket-list').forEach((list) => fitList(list, true));
    };
    alignAll();

    const onScroll = (event: Event) => {
      const list = event.target;
      if (!(list instanceof HTMLElement) || !list.matches('nav.ticket-list')) return;
      window.clearTimeout(timers.get(list));
      timers.set(
        list,
        window.setTimeout(() => {
          timers.delete(list);
          // Check before resizing, so an already aligned list stays still.
          const first = list.getBoundingClientRect();
          const top = first.top + list.clientTop;
          const bottom = top + list.clientHeight;
          const cut = Array.from(list.querySelectorAll(':scope > .ticket-item')).some((item) => {
            const box = item.getBoundingClientRect();
            return (
              (box.top < top - 0.5 && box.bottom > top + 0.5) ||
              (box.top < bottom - 0.5 && box.bottom > bottom + 0.5)
            );
          });
          if (cut) fitList(list, false);
        }, 150)
      );
    };

    window.addEventListener('resize', alignAll);
    document.addEventListener('scroll', onScroll, true);
    let disposed = false;
    document.fonts.ready.then(() => {
      if (!disposed) alignAll();
    });
    return () => {
      disposed = true;
      window.removeEventListener('resize', alignAll);
      document.removeEventListener('scroll', onScroll, true);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [activeTicket.id, view, guideMode, showAllTickets, mobileMenuOpen, filteredTickets, filteredPractice]);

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

  const handleDownloadHtml = async () => {
    const fontCss = await loadExportFonts();
    const html = buildStandaloneExamHtml(
      EXAM_TICKETS,
      DIAGRAMS,
      PRACTICE_PROBLEMS,
      isDark ? 'dark' : 'light',
      fontCss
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

  const navItems: Array<{ id: NavView; label: string; icon: LucideIcon }> = [
    { id: 'guide', label: 'Study Guide', icon: BookOpen },
    { id: 'exam', label: 'Exam Mode', icon: ClipboardCheck },
    { id: 'sheet', label: 'Formula Sheet', icon: Sigma },
    { id: 'labs', label: 'Interactive Labs', icon: FlaskConical },
  ];
  const currentSection = navItems.find((item) => item.id === view)?.label ?? '';
  const readiness = Math.round((studiedIds.size / totalAnswers) * 100);

  const goToView = (next: NavView) => {
    setView(next);
    setNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const switchGuideMode = (next: GuideMode) => {
    if (next !== guideMode) window.scrollTo({ top: 0, behavior: 'instant' });
    setGuideMode(next);
  };

  // When the ticket list sits above the content, jump down to the chosen ticket.
  const scrollToTicket = () => {
    const column = document.getElementById('guide-column');
    const width = window.innerWidth;
    if (column && width >= 1024 && width < 1280) {
      column.scrollIntoView({ behavior: 'instant', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const renderSidebarContent = () => (
    <div className="guide-controls flex h-full flex-col gap-3">
      {/* Mode Switcher: 12 Exam Tickets vs Practice Test Problems */}
      <div className="segmented grid-cols-[auto_1fr]">
        <button
          type="button"
          onClick={() => switchGuideMode('tickets')}
          aria-pressed={guideMode === 'tickets'}
        >
          Tickets (12)
        </button>
        <button
          type="button"
          onClick={() => switchGuideMode('practice')}
          aria-pressed={guideMode === 'practice'}
        >
          Practice Bank ({PRACTICE_PROBLEMS.length})
        </button>
      </div>

      {/* Practice Progress (Exam Readiness lives in the main sidebar) */}
      {guideMode === 'practice' && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-x-2 text-[14px] font-semibold">
            <span>Practice Progress</span>
            <span className="text-[var(--accent-primary)] tabular-nums">
              {solvedPracticeIds.size} / {PRACTICE_PROBLEMS.length} solved
            </span>
          </div>
          <div className="progress-track mt-3">
            <div
              className="progress-fill"
              style={{
                width: `${Math.round(
                  (solvedPracticeIds.size / PRACTICE_PROBLEMS.length) * 100
                )}%`,
              }}
            />
          </div>
          <div className="mt-2 text-[14px] text-[var(--text-muted)]">
            Official course test sheet · {PRACTICE_PROBLEMS.length} verified problems
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div className="guide-filters space-y-2.5">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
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
            className="form-field"
          />
        </div>

        {guideMode === 'tickets' ? (
          <>
            <div className="segmented grid-cols-3">
              {(['all', 'theory', 'practical'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setKindFilter(kind)}
                  aria-pressed={kindFilter === kind}
                  className="capitalize"
                >
                  {kind}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowAllTickets((v) => !v)}
                aria-pressed={showAllTickets}
                className="secondary-button flex-1"
              >
                {showAllTickets ? 'Viewing All 12' : 'Show All 12'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="secondary-button"
              >
                <Printer className="h-4 w-4" />
                Print
              </button>
            </div>
          </>
        ) : (
          <div className="segmented grid-cols-3">
            {(['all', 'logic', 'sets', 'graphs', 'automata'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPracticeCategory(cat)}
                aria-pressed={practiceCategory === cat}
                className="capitalize"
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Navigation List */}
      {guideMode === 'tickets' ? (
        <nav aria-label="Exam Tickets" className="ticket-list min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
          {filteredTickets.length === 0 ? (
            <p className="p-3 text-[14px] text-[var(--text-muted)]">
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
                    scrollToTicket();
                  }}
                  aria-current={isSelected ? 'true' : undefined}
                  className="ticket-item"
                >
                  <div className="ticket-label flex items-center justify-between gap-2">
                    <span className="ticket-code">{ticket.code}</span>
                    <span className="tabular-nums">
                      ~{pages} pp · {doneCount}/3
                    </span>
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[15px] font-semibold leading-snug">
                    {ticket.shortTitle}
                  </div>
                </button>
              );
            })
          )}
        </nav>
      ) : (
        <nav aria-label="Practice Test Problems" className="ticket-list min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
          {filteredPractice.map((p) => {
            const done = solvedPracticeIds.has(p.id);
            return (
              <a
                key={p.id}
                href={`#${p.id}`}
                onClick={() => setMobileMenuOpen(false)}
                className="ticket-item"
              >
                <div className="ticket-label flex items-center justify-between gap-2">
                  <span className="ticket-code">
                    Problem {String(p.number).padStart(2, '0')}
                  </span>
                  <span className={done ? 'text-[var(--accent-secondary)]' : ''}>
                    {done ? 'Solved' : p.category}
                  </span>
                </div>
                <div className="mt-0.5 line-clamp-2 text-[15px] font-medium leading-snug">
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
    <div className="flex min-h-dvh bg-[var(--bg-page)] text-[var(--text-primary)]">
      {navOpen && <div className="sidebar-backdrop print:hidden" onClick={() => setNavOpen(false)} />}

      {/* Main navigation: fixed sidebar on desktop, left drawer on smaller screens */}
      <aside
        ref={navRef}
        id="app-sidebar"
        className="app-sidebar print:hidden"
        data-open={navOpen}
        role={navOpen ? 'dialog' : undefined}
        aria-modal={navOpen ? true : undefined}
        aria-label={navOpen ? 'Navigation' : undefined}
      >
        <div className="flex h-[var(--bar-height)] shrink-0 items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-3">
          <button
            type="button"
            onClick={() => goToView('guide')}
            className="app-brand flex min-w-0 items-center gap-2 text-left font-display text-[15.5px] leading-tight font-bold tracking-[-0.045em]"
          >
            <svg width="28" height="28" viewBox="0 0 40 40" fill="none" aria-hidden="true" className="shrink-0">
              <path d="M20 8 7 31h26Z" stroke="#9381FF" strokeWidth="3.5" strokeLinejoin="round" />
              <circle cx="20" cy="8" r="6.5" fill="#654DF8" />
              <circle cx="7" cy="31" r="6.5" fill="#5842E5" />
              <circle cx="33" cy="31" r="6.5" fill="#9381FF" />
            </svg>
            <span className="whitespace-nowrap">Discrete Math <span className="text-[var(--accent-primary)]">Compendium</span></span>
          </button>
          <button
            type="button"
            onClick={() => setNavOpen(false)}
            aria-label="Close navigation"
            className="icon-button min-[1024px]:hidden"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Primary sections" className="min-h-0 flex-1 overflow-y-auto px-4 py-6">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => goToView(id)}
              aria-current={view === id ? 'page' : undefined}
              className="nav-item mb-1"
            >
              <Icon size={19} aria-hidden="true" className="shrink-0" />
              {label}
            </button>
          ))}
        </nav>

        <div className="mx-6 shrink-0 border-t border-[var(--border-hairline)] py-6">
          <div className="flex items-center justify-between text-[14px] font-semibold">
            Exam Readiness
            <span className="text-[var(--accent-primary)] tabular-nums">{readiness}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Exam Readiness"
            aria-valuenow={readiness}
            aria-valuemin={0}
            aria-valuemax={100}
            className="progress-track mt-3"
          >
            <div className="progress-fill" style={{ width: `${readiness}%` }} />
          </div>
          <p className="mt-2 text-[14px] text-[var(--text-muted)]">
            {studiedIds.size} / {totalAnswers} studied
          </p>
          <p className="mt-1 text-[13px] leading-snug text-[var(--text-muted)]">
            {EXAM_TICKETS.length} tickets · {totalAnswers} answers · ~{totalPagesAll} handwritten pages
          </p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-[var(--bar-height)] items-center gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 sm:px-6 min-[1024px]:px-8 print:hidden">
        <button
          ref={navOpenerRef}
          type="button"
          onClick={() => setNavOpen(true)}
          aria-label="Open navigation"
          aria-controls="app-sidebar"
          aria-expanded={navOpen}
          className="icon-button min-[1024px]:hidden"
        >
          <Menu size={21} aria-hidden="true" />
        </button>
        <div className="header-title min-w-0 truncate text-[15px] font-semibold">{currentSection}</div>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() =>
              setTheme((t) => THEME_ORDER[(THEME_ORDER.indexOf(t) + 1) % THEME_ORDER.length])
            }
            aria-label={THEME_LABELS[theme]}
            title={`${THEME_LABELS[theme]} (click to change)`}
            className="icon-button"
          >
            {theme === 'system' ? (
              <Monitor size={19} aria-hidden="true" />
            ) : isDark ? (
              <Sun size={20} aria-hidden="true" />
            ) : (
              <Moon size={19} aria-hidden="true" />
            )}
          </button>

          <button type="button" onClick={handleDownloadHtml} className="primary-button shrink-0">
            <Download size={17} aria-hidden="true" />
            <span className="hidden sm:inline">Download .HTML</span>
            <span className="sm:hidden">.HTML</span>
          </button>
        </div>
      </header>

      {/* Mobile ticket list drawer */}
      {mobileMenuOpen && view === 'guide' && (
        <div className="fixed inset-0 z-50 flex min-[1024px]:hidden print:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div
            ref={listRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="list-drawer-title"
            className="relative z-10 flex h-full w-[min(90%,20rem)] flex-col bg-[var(--bg-surface)] shadow-xl"
          >
            <div className="flex h-[var(--bar-height)] shrink-0 items-center justify-between border-b border-[var(--border-hairline)] px-4">
              <span id="list-drawer-title" className="font-display text-[18px] font-bold">
                {guideMode === 'practice' ? 'Practice Bank' : 'Exam Tickets (01–12)'}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={guideMode === 'practice' ? 'Close practice drawer' : 'Close tickets drawer'}
                className="icon-button"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden p-3">{renderSidebarContent()}</div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-[1240px] px-4 py-5 sm:px-7 sm:py-8 xl:px-10">
        {view === 'guide' && (
          <div className="flex flex-col items-stretch gap-6 xl:flex-row xl:items-start">
            <button
              ref={listOpenerRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={guideMode === 'practice' ? 'Open practice navigation' : 'Open tickets navigation'}
              className="secondary-button self-start min-[1024px]:hidden print:hidden"
            >
              <List size={17} aria-hidden="true" />
              {guideMode === 'tickets' ? 'Tickets and filters' : 'Practice problems and filters'}
            </button>

            {/* Ticket list: above the content on mid-size screens, beside it from 1280px */}
            <aside className="ticket-panel hidden shrink-0 min-[1024px]:block xl:sticky xl:top-[calc(var(--bar-height)+1.5rem)] xl:h-[calc(100dvh-var(--bar-height)-3rem)] xl:w-72 print:hidden">
              {renderSidebarContent()}
            </aside>

            {/* Study Guide Reading Column */}
            <div id="guide-column" className="min-w-0 flex-1 space-y-6">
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
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={!prevTicket}
                          onClick={() => {
                            if (prevTicket) {
                              setSelectedTicketId(prevTicket.id);
                              scrollToTicket();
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
                              scrollToTicket();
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
                      <h1 className="font-serif text-xl font-bold text-slate-900 dark:text-slate-100">
                        No matching exam tickets
                      </h1>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Try clearing your search term or switching the question filter back to All.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setKindFilter('all');
                        }}
                        className="primary-button mt-4"
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : showAllTickets ? (
                    <div className="space-y-8">
                      {filteredTickets.map((ticket, i) => (
                        <TicketView
                          key={ticket.id}
                          asPageHeading={i === 0}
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
                        asPageHeading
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
                              scrollToTicket();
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
                              scrollToTicket();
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

      <footer className="mx-auto max-w-[1240px] px-4 pb-8 sm:px-7 xl:px-10">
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
    </div>
  );
}
