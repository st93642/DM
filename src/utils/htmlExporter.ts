import type { ContentBlock, DiagramAsset, ExamTicket } from '../data/types';
import { estimateTicketPages } from './mathEngine';
import { collectFormulaEntries, groupFormulaEntries } from './formulaSheet';

function esc(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderBlockHtml(
  block: ContentBlock,
  diagrams: Record<string, DiagramAsset>
): string {
  switch (block.type) {
    case 'definition':
      return `<div class="panel panel-def">
        <div class="panel-title">${esc(block.title)}</div>
        <p>${esc(block.body)}</p>
        ${block.formula ? `<div class="formula">${esc(block.formula)}</div>` : ''}
        ${
          block.bullets?.length
            ? `<ul>${block.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
            : ''
        }
      </div>`;

    case 'prose':
      return `<div class="prose-block">
        ${block.heading ? `<h4>${esc(block.heading)}</h4>` : ''}
        ${block.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
        ${
          block.bullets?.length
            ? `<ul>${block.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
            : ''
        }
      </div>`;

    case 'theorem':
      return `<div class="panel panel-thm">
        <div class="panel-title">${esc(block.title)}</div>
        <p class="thm-stmt"><strong>Rule:</strong> ${esc(block.statement)}</p>
        <div class="proof-head">Why It Works (Step-by-Step)</div>
        <ol>${block.proof.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      </div>`;

    case 'example':
      return `<div class="panel panel-ex">
        <div class="panel-title">${esc(block.title)}</div>
        <p><strong>Setup:</strong> ${esc(block.setup)}</p>
        <ol>${block.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        <p class="conclusion"><strong>Conclusion:</strong> ${esc(block.conclusion)}</p>
      </div>`;

    case 'solution':
      return `<div class="panel panel-sol">
        <div class="panel-title">${esc(block.title)}</div>
        <p><strong>Problem:</strong> ${esc(block.problem)}</p>
        <ol class="sol-steps">${block.steps
          .map(
            (s) =>
              `<li><strong>${esc(s.label)}:</strong> ${esc(s.detail)}${
                s.math ? `<div class="formula">${esc(s.math)}</div>` : ''
              }</li>`
          )
          .join('')}</ol>
        <p class="final-ans"><strong>Final Answer:</strong> ${esc(block.finalAnswer)}</p>
      </div>`;

    case 'table':
      return `<figure class="table-wrap">
        <figcaption>${esc(block.caption)}</figcaption>
        <table class="${block.variant === 'matrix' ? 'matrix' : 'data-table'}">
          <thead><tr>${block.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>
            ${block.rows
              .map(
                (row, rIdx) =>
                  `<tr class="${
                    block.highlightLastRow && rIdx === block.rows.length - 1
                      ? 'summary-row'
                      : ''
                  }">${row.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`
              )
              .join('')}
          </tbody>
        </table>
      </figure>`;

    case 'diagram': {
      const asset = diagrams[block.diagramId];
      if (!asset) return '';
      return `<figure class="fig-wrap">
        <div class="fig-title">${esc(asset.figureNumber)} — ${esc(asset.title)}</div>
        <div class="svg-box">${asset.svg}</div>
        <figcaption>${esc(asset.caption)}</figcaption>
      </figure>`;
    }

    case 'callout':
      return `<div class="panel panel-note">
        <div class="panel-title">${esc(block.label)}</div>
        <ul>${block.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
      </div>`;
  }
}

export function buildStandaloneExamHtml(
  tickets: ExamTicket[],
  diagrams: Record<string, DiagramAsset>,
  practiceProblems: import('../data/types').PracticeProblem[] = [],
  initialTheme: 'light' | 'dark' = 'light'
): string {
  const totalPages =
    Math.round(tickets.reduce((acc, t) => acc + estimateTicketPages(t), 0) * 10) / 10;
  const totalAnswers = tickets.reduce((acc, t) => acc + t.questions.length, 0);

  const sheetGroups = groupFormulaEntries(collectFormulaEntries(tickets), tickets);
  const sheetCount = sheetGroups.reduce((acc, g) => acc + g.entries.length, 0);
  const sheetSection =
    sheetGroups.length > 0
      ? `<section class="ticket" id="formula-sheet">
      <header class="ticket-head">
        <div class="ticket-kicker">Cram sheet &middot; ${sheetCount} formulas &amp; rules collected from every ticket answer</div>
        <h2>Formula &amp; Theorem Sheet</h2>
      </header>
      <div class="sheet-grid">${sheetGroups
        .map(
          (g) => `<div class="sheet-group">
        <div class="sheet-ticket">${esc(g.ticketCode)} &mdash; ${esc(g.ticketTitle)}</div>
        <ul>${g.entries
          .map(
            (e) => `<li>
          <span class="sheet-kind">${e.kind === 'formula' ? 'formula' : 'rule'}</span>
          <strong>Q${e.questionNumber}. ${esc(e.label)}</strong>
          <div class="sheet-text${e.kind === 'formula' ? ' mono' : ''}">${esc(e.text)}</div>
          <a class="sheet-jump" href="#${esc(e.questionId)}">Open the full Q${e.questionNumber} answer &darr;</a>
        </li>`
          )
          .join('')}</ul>
      </div>`
        )
        .join('')}</div>
    </section>`
      : '';

  const navLinks = [
    ...(sheetGroups.length > 0
      ? [
          `<a href="#formula-sheet"><span class="tcode">Sheet</span> Formula &amp; Theorem Sheet (${sheetCount})</a>`,
        ]
      : []),
    ...tickets.map(
      (t) =>
        `<a href="#ticket-${t.id}"><span class="tcode">${esc(t.code)}</span> ${esc(
          t.shortTitle
        )}</a>`
    ),
    ...(practiceProblems.length > 0
      ? [
          `<a href="#practice-appendix"><span class="tcode">Appendix</span> ${practiceProblems.length} Official Practice Test Problems</a>`,
        ]
      : []),
  ].join('\n      ');

  const ticketSections = tickets
    .map((ticket) => {
      const pages = estimateTicketPages(ticket);
      const questionsHtml = ticket.questions
        .map(
          (q) => `<article class="question" id="${esc(q.id)}">
        <div class="q-meta">Question ${q.number} &middot; ${
            q.kind === 'theory' ? 'Theoretical' : 'Practical Worked Solution'
          } &middot; ~${q.estimatedPages} handwritten pages</div>
        <h3>${q.number}. ${esc(q.title)}</h3>
        <p class="q-summary">${esc(q.summary)}</p>
        ${q.sections.map((b) => renderBlockHtml(b, diagrams)).join('\n        ')}
      </article>`
        )
        .join('\n      ');

      return `<section class="ticket" id="ticket-${ticket.id}">
      <header class="ticket-head">
        <div class="ticket-kicker">${esc(ticket.code)} &middot; ${esc(
        ticket.domainTags.join(' / ')
      )} &middot; ~${pages} handwritten pages</div>
        <h2>${esc(ticket.shortTitle)}</h2>
      </header>
      ${questionsHtml}
    </section>`;
    })
    .join('\n\n    ');

  const practiceSection =
    practiceProblems.length > 0
      ? `<section class="ticket" id="practice-appendix">
      <header class="ticket-head">
        <div class="ticket-kicker">Course Supplement Appendix &middot; ${practiceProblems.length} Verified Solutions</div>
        <h2>Official Practice Test Problems (1–${practiceProblems.length})</h2>
      </header>
      ${practiceProblems
        .map((p) => {
          const diagHtml =
            p.diagramId && diagrams[p.diagramId]
              ? renderBlockHtml({ type: 'diagram', diagramId: p.diagramId }, diagrams)
              : '';
          return `<article class="question" id="${esc(p.id)}">
        <div class="q-meta">Problem ${String(p.number).padStart(2, '0')} &middot; ${esc(
            p.sourceNote
          )}</div>
        <h3>${p.number}. ${esc(p.title)}</h3>
        <p class="q-summary">${esc(p.prompt)}</p>
        ${diagHtml}
        <div class="panel panel-note"><div class="panel-title">Quick Answer</div><p>${esc(
          p.finalAnswerSummary
        )}</p></div>
        ${p.solutionBlocks.map((b) => renderBlockHtml(b, diagrams)).join('\n        ')}
      </article>`;
        })
        .join('\n      ')}
    </section>`
      : '';

  return `<!DOCTYPE html>
<html lang="en" data-theme="${initialTheme}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Discrete Mathematics Exam Study Guide — ${tickets.length} Tickets &amp; ${practiceProblems.length} Practice Problems (Offline)</title>
<style>
  :root {
    --bg: #f8fafc; --surface: #ffffff; --surface-alt: #fcfcfd; --ink: #0f172a; --muted: #475569;
    --line: #e2e8f0; --border-strong: #cbd5e1; --accent: #1d4ed8; --accent-soft: #eff6ff;
    --accent-border: #bfdbfe; --thm-bg: #f8fafc; --table-head: #f1f5f9;
    --teal: #0f766e; --teal-soft: #f0fdfa; --teal-border: #99f6e4;
    --amber: #92400e; --amber-soft: #fffbeb; --amber-border: #fde68a;
  }
  [data-theme="dark"] {
    --bg: #020617; --surface: #0f172a; --surface-alt: #131c31; --ink: #f1f5f9; --muted: #94a3b8;
    --line: #1e293b; --border-strong: #334155; --accent: #60a5fa; --accent-soft: #172554;
    --accent-border: #1e3a8a; --thm-bg: #0b1220; --table-head: #1e293b;
    --teal: #2dd4bf; --teal-soft: #042f2e; --teal-border: #115e59;
    --amber: #fbbf24; --amber-soft: #271b08; --amber-border: #78350f;
  }
  * { box-sizing: border-box; }
  html { font-size: 17.5px; }
  body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--ink); line-height: 1.68; display: flex; }
  nav.sidebar { width: 290px; height: 100vh; position: sticky; top: 0; overflow-y: auto; background: #0f172a; color: #f8fafc; padding: 24px 16px; flex-shrink: 0; border-right: 1px solid #1e293b; }
  nav.sidebar h1 { font-family: Georgia, "Times New Roman", serif; font-size: 1.15rem; margin: 0 0 6px; color: #ffffff; }
  nav.sidebar .meta { font-size: 0.78rem; color: #94a3b8; margin: 0 0 14px; }
  footer.doc-foot { max-width: 1120px; margin: 26px auto 0; padding: 14px 24px 30px; border-top: 1px solid var(--line); font-size: 0.78rem; color: var(--muted); display: flex; flex-wrap: wrap; gap: 6px 16px; justify-content: space-between; }
  footer.doc-foot a { font-weight: 600; color: var(--accent); text-decoration: none; }
  nav.sidebar .btn-row { display: flex; gap: 8px; margin-bottom: 16px; }
  nav.sidebar .print-btn { flex: 1; padding: 8px 10px; border: 1px solid #334155; background: #1e293b; color: #f8fafc; border-radius: 8px; font-weight: 600; font-size: 0.78rem; cursor: pointer; }
  nav.sidebar .print-btn:hover { background: #334155; }
  nav.sidebar a { display: block; color: #cbd5e1; text-decoration: none; padding: 7px 10px; border-radius: 6px; font-size: 0.82rem; margin-bottom: 4px; line-height: 1.35; }
  nav.sidebar a:hover { background: #1e293b; color: #ffffff; }
  nav.sidebar .tcode { display: inline-block; font-family: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace; font-weight: 600; color: #93c5fd; margin-right: 6px; }
  main { flex: 1; max-width: 980px; margin: 0 auto; padding: 36px 44px 80px; }
  header.doc-hero { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 30px 34px; margin-bottom: 32px; }
  header.doc-hero h1 { font-family: Georgia, serif; margin: 0 0 10px; font-size: 2rem; line-height: 1.2; }
  header.doc-hero p { margin: 0; color: var(--muted); }
  section.ticket { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 30px 34px; margin-bottom: 36px; }
  .ticket-head { border-bottom: 1px solid var(--line); padding-bottom: 14px; margin-bottom: 24px; }
  .ticket-kicker { font-size: 0.82rem; color: var(--muted); font-weight: 600; margin-bottom: 6px; }
  .ticket-head h2 { font-family: Georgia, serif; margin: 0; font-size: 1.55rem; color: var(--ink); }
  article.question { padding-bottom: 26px; margin-bottom: 26px; border-bottom: 1px solid var(--line); }
  article.question:last-child { border-bottom: none; padding-bottom: 0; margin-bottom: 0; }
  .q-meta { font-size: 0.8rem; color: var(--accent); font-weight: 600; margin-bottom: 4px; }
  article.question h3 { font-family: Georgia, serif; font-size: 1.28rem; margin: 0 0 8px; }
  .q-summary { color: var(--muted); margin: 0 0 16px; font-size: 0.95rem; }
  h4 { margin: 16px 0 8px; font-size: 1.02rem; }
  p { margin: 0 0 10px; }
  ul, ol { margin: 0 0 12px; padding-left: 22px; }
  li { margin-bottom: 5px; }
  .panel { border: 1px solid var(--line); border-radius: 10px; padding: 16px 20px; margin: 14px 0; background: var(--surface-alt); }
  .panel-def { background: var(--accent-soft); border-color: var(--accent-border); }
  .panel-thm { background: var(--thm-bg); border-color: var(--border-strong); }
  .panel-sol { background: var(--amber-soft); border-color: var(--amber-border); }
  .panel-note { background: var(--teal-soft); border-color: var(--teal-border); }
  .panel-title { font-weight: 700; font-size: 0.96rem; margin-bottom: 8px; color: var(--ink); }
  .proof-head { font-weight: 700; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); margin: 10px 0 6px; }
  .formula { font-family: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace; background: var(--surface); border: 1px solid var(--line); border-radius: 6px; padding: 8px 12px; margin: 8px 0; font-size: 0.88rem; overflow-x: auto; color: var(--ink); }
  .final-ans, .conclusion { margin-top: 10px; padding-top: 8px; border-top: 1px dashed var(--border-strong); }
  .table-wrap { margin: 16px 0; overflow-x: auto; }
  .table-wrap figcaption { font-size: 0.84rem; color: var(--muted); margin-bottom: 8px; font-weight: 600; }
  table { border-collapse: collapse; width: 100%; font-size: 0.88rem; font-variant-numeric: tabular-nums; }
  table.matrix { width: auto; min-width: 60%; margin: 0 auto; font-family: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace; }
  th, td { border: 1px solid var(--border-strong); padding: 7px 10px; text-align: center; }
  th { background: var(--table-head); font-weight: 700; color: var(--ink); }
  tr.summary-row td { background: var(--accent-soft); font-weight: 700; }
  .fig-wrap { border: 1px solid var(--line); border-radius: 10px; padding: 16px; margin: 16px 0; background: var(--surface); text-align: center; }
  .fig-title { font-weight: 700; font-size: 0.9rem; margin-bottom: 10px; color: var(--ink); }
  .svg-box { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; display: inline-block; max-width: 100%; overflow-x: auto; }
  .svg-box svg { max-width: 100%; height: auto; }
  .fig-wrap figcaption { font-size: 0.82rem; color: var(--muted); margin-top: 8px; text-align: left; }
  .sheet-grid { columns: 2; column-gap: 14px; }
  .sheet-group { break-inside: avoid; margin-bottom: 12px; border: 1px solid var(--line); border-radius: 10px; padding: 12px 14px; background: var(--surface-alt); }
  .sheet-ticket { font-weight: 700; font-size: 0.86rem; margin-bottom: 6px; color: var(--accent); }
  .sheet-group ul { list-style: none; padding-left: 0; margin: 0; }
  .sheet-group li { margin-bottom: 9px; font-size: 0.8rem; line-height: 1.45; break-inside: avoid; }
  .sheet-kind { display: inline-block; font-size: 0.6rem; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; padding: 1px 5px; border-radius: 999px; border: 1px solid var(--border-strong); color: var(--muted); margin-right: 5px; }
  .sheet-text { margin-top: 2px; color: var(--ink); }
  .sheet-text.mono { font-family: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace; font-size: 0.78rem; }
  .sheet-jump { display: inline-block; margin-top: 4px; font-size: 0.64rem; font-weight: 700; color: var(--accent); text-decoration: none; border: 1px solid var(--accent-border); background: var(--accent-soft); border-radius: 999px; padding: 1px 8px; }
  .sheet-jump:hover { text-decoration: underline; }
  @media (max-width: 900px) { body { flex-direction: column; } nav.sidebar { width: 100%; height: auto; position: static; } main { padding: 20px; width: 100%; min-width: 0; } .sheet-grid { columns: 1; } }
  @media print { html { font-size: 16px; } :root, [data-theme="dark"] { --bg: #ffffff; --surface: #ffffff; --surface-alt: #fcfcfd; --ink: #0f172a; --muted: #475569; --line: #cbd5e1; --border-strong: #cbd5e1; } nav.sidebar { display: none !important; } main { max-width: 100%; padding: 0; } section.ticket { break-after: page; border: none; padding: 0; } .panel, .fig-wrap { break-inside: avoid; } .sheet-grid { columns: 2; } .sheet-group li { font-size: 0.72rem; } .sheet-jump { display: none; } }
</style>
</head>
<body>
  <nav class="sidebar">
    <h1>Discrete Math Study Guide</h1>
    <p class="meta">Offline Document &middot; ${tickets.length} Tickets &middot; ${totalAnswers} Answers${practiceProblems.length ? ` &middot; ${practiceProblems.length} Practice Problems` : ''} &middot; ~${totalPages} Pages</p>
    <div class="btn-row">
      <button class="print-btn" onclick="window.print()">Print / PDF</button>
      <button class="print-btn" id="theme-toggle" onclick="toggleTheme()">${
        initialTheme === 'dark' ? 'Light Mode' : 'Dark Mode'
      }</button>
    </div>
    ${navLinks}
  </nav>
  <main>
    <header class="doc-hero">
      <h1>Discrete Mathematics, Graph Theory, Logic &amp; Automata — Exam Study Guide</h1>
      <p>Complete offline study document covering all ${tickets.length} exam tickets (~4.5–5.5 handwritten pages per ticket), clear step-by-step solutions using official course notation, embedded diagrams, all ${practiceProblems.length} solved practice test problems, and a ${sheetCount}-entry formula &amp; theorem cram sheet.</p>
    </header>
    ${sheetSection}
    ${ticketSections}
    ${practiceSection}
  </main>
  <footer class="doc-foot">
    <span>&copy; 2026 &middot; Discrete Math Compendium &mdash; a self-contained offline study document.</span>
    <a href="https://sias.lv" target="_blank" rel="noreferrer">sias.lv</a>
  </footer>
  <script>
    function toggleTheme() {
      var el = document.documentElement;
      var next = el.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      el.setAttribute('data-theme', next);
      var btn = document.getElementById('theme-toggle');
      if (btn) btn.textContent = next === 'dark' ? 'Light Mode' : 'Dark Mode';
    }
  </script>
</body>
</html>`;
}

