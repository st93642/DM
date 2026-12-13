import { useMemo, useState } from 'react';
import { Check, Lightbulb, X } from 'lucide-react';
import {
  QUANT_PRESETS,
  QUANT_STRUCTURES,
  checkQuant,
  explainQuant,
  negateQuant,
  parseQuant,
  quantText,
  type QuantStructureId,
} from '../utils/mathEngine';

const DOMAINS = Object.keys(QUANT_STRUCTURES) as QuantStructureId[];

/**
 * Ticket 4 Q3 as a machine you can argue with: a quantified statement is typed (or picked), then
 * every ∀ and ∃ is unrolled into the explicit conjunction or disjunction over a domain small enough
 * to count, and ¬ is pushed inward one complete formula per line.
 */
export function QuantifierBench() {
  const [structId, setStructId] = useState<QuantStructureId>('numbers');
  const [source, setSource] = useState<string>(QUANT_PRESETS[0].source);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [revealed, setRevealed] = useState(false);

  const dom = QUANT_STRUCTURES[structId];
  const parsed = useMemo(() => parseQuant(source, dom), [source, dom]);
  const problem = parsed.ok ? checkQuant(parsed.ast, dom) : parsed.error;
  const ast = parsed.ok && !problem ? parsed.ast : null;
  const explain = useMemo(() => (ast ? explainQuant(ast, dom) : null), [ast, dom]);
  const neg = useMemo(() => (ast ? negateQuant(ast, dom) : null), [ast, dom]);
  const presets = QUANT_PRESETS.filter((p) => p.structure === structId);
  const decided = answer !== null || revealed;
  const correct = answer !== null && explain ? answer === explain.value : null;

  const usePreset = (text: string) => {
    setSource(text);
    setAnswer(null);
    setRevealed(false);
  };

  const useDomain = (id: QuantStructureId) => {
    const first = QUANT_PRESETS.find((p) => p.structure === id);
    setStructId(id);
    if (first) setSource(first.source);
    setAnswer(null);
    setRevealed(false);
  };

  return (
    <div className="space-y-4 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/25">
      <div>
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Predicates &amp; quantifiers on a domain you can count (Ticket 4 Q3)
        </h4>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          Over a finite domain <b className="font-mono">∀x φ(x)</b> is just the conjunction
          φ(d₁) ∧ … ∧ φ(d_k) and <b className="font-mono">∃x φ(x)</b> is the disjunction — so a
          universal claim is disproved by naming one element and an existential one is proved by
          naming one element. Writing{' '}
          <b className="font-mono">∀x ∃y</b> where the course means <b className="font-mono">∃y ∀x</b>,
          and forgetting to flip a quantifier when ¬ moves past it, are the two slips this question is
          marked on.
        </p>
        <p className="mt-2 rounded-lg bg-white/70 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-950/60 dark:text-slate-400">
          <b className="text-slate-800 dark:text-slate-200">What to do:</b> pick a domain, then tap a
          statement (or type your own) → decide <b>true or false on this domain</b> and tap your
          answer → read which element the expansion names as the witness or the counterexample →
          scroll to the bottom for the same statement with <b>¬ pushed inward line by line</b>.
        </p>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Domain of discourse</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {DOMAINS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => useDomain(id)}
              aria-pressed={structId === id}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                structId === id
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {QUANT_STRUCTURES[id].short}
            </button>
          ))}
        </div>
        <p className="mt-1 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">{dom.why}</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {Object.entries(dom.relations).map(([name, rel]) => (
            <div
              key={name}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-2xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <b className="font-mono text-slate-900 dark:text-slate-100">{name}</b> = “{rel.reading}” ·{' '}
              {rel.arity === 1
                ? `true at ${rel.tuples.map((t) => t[0]).join(', ')}`
                : `${rel.tuples.length} true pairs: ${rel.tuples.map((t) => `(${t.join(',')})`).join(' ')}`}
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Statements available on {QUANT_STRUCTURES[structId].short}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => usePreset(p.source)}
              aria-pressed={source === p.source}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-2xs transition ${
                source === p.source
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {p.source}
            </button>
          ))}
        </div>
        <label
          htmlFor="quant-source"
          className="mt-3 block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Or type your own statement
        </label>
        <input
          id="quant-source"
          type="text"
          value={source}
          onChange={(ev) => {
            setSource(ev.target.value);
            setAnswer(null);
            setRevealed(false);
          }}
          placeholder="∀x (P(x) → ∃y (Q(y) ∧ x ≠ y))"
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
        <p className="mt-1 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
          Symbols: <b className="font-mono">∀ ∃ ¬ ∧ ∨ → ↔ ≠ =</b> (also{' '}
          <b className="font-mono">forall exists ! ~ &amp; | -&gt; &lt;-&gt;</b>). A quantifier covers
          only what follows it, so bracket the scope: <b className="font-mono">∀x (P(x) → Q(x))</b> is
          not <b className="font-mono">∀x P(x) → Q(x)</b>.
        </p>
      </div>

      {problem ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300"
        >
          {problem} The domain and the relation list above stay on screen.
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Is <b className="font-mono text-slate-900 dark:text-slate-100">{quantText(ast!)}</b> true
              on this domain?
            </span>
            <button
              type="button"
              onClick={() => setAnswer(true)}
              aria-pressed={answer === true}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                answer === true
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              True
            </button>
            <button
              type="button"
              onClick={() => setAnswer(false)}
              aria-pressed={answer === false}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                answer === false
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              False
            </button>
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Reveal it
            </button>
          </div>

          {!decided ? (
            <p className="flex items-start gap-1.5 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
              <Lightbulb size={13} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                Nothing is revealed yet — say true or false first. The expansion below stays hidden
                until you commit, because reading it first is how the answer stops being yours.
              </span>
            </p>
          ) : (
            <>
              <div
                className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                  correct === null
                    ? 'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                    : correct
                      ? 'border-teal-200 bg-teal-50/70 text-teal-900 dark:border-teal-900/70 dark:bg-teal-950/35 dark:text-teal-200'
                      : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300'
                }`}
              >
                {correct !== null && (correct ? <Check size={13} className="mr-1 inline-block" /> : <X size={13} className="mr-1 inline-block" />)}
                {correct === null
                  ? `It is ${explain!.value ? 'TRUE' : 'FALSE'} here.`
                  : correct
                    ? `Correct — ${explain!.value ? 'TRUE' : 'FALSE'} here.`
                    : `Not this time: it is ${explain!.value ? 'TRUE' : 'FALSE'} on D.`}{' '}
                {explain!.steps[0]?.verdict ? `First quantifier: ${explain!.steps[0].verdict}.` : ''}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Quantifiers unrolled over D = {'{'}
                  {dom.elements.join(', ')}{'}'}
                </p>
                {explain!.steps.map((step, i) => (
                  <div
                    key={`${step.binder}${step.variable}-${i}`}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                    style={{ marginLeft: Math.min(step.depth, 3) * 14 }}
                  >
                    <p className="font-mono text-xs text-slate-900 dark:text-slate-100">
                      <b className="text-indigo-700 dark:text-indigo-300">
                        {step.binder}
                        {step.variable}
                      </b>{' '}
                      becomes {step.cases.length} {step.join === '∧' ? 'conjugated' : 'disjoined'}{' '}
                      case{step.cases.length === 1 ? '' : 's'}
                    </p>
                    <p className="mt-1 break-all font-mono text-2xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {step.expansion}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {step.cases.map((c) => (
                        <span
                          key={c.value}
                          className={`rounded border px-1.5 py-0.5 font-mono text-2xs ${
                            c.holds
                              ? 'border-teal-300 bg-teal-50 text-teal-900 dark:border-teal-900/70 dark:bg-teal-950/40 dark:text-teal-200'
                              : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200'
                          }`}
                        >
                          {step.variable} = {c.value} {c.holds ? '✓' : '✗'}
                        </span>
                      ))}
                    </div>
                    <p className="mt-1 text-2xs font-semibold text-slate-600 dark:text-slate-400">
                      {step.verdict}
                    </p>
                  </div>
                ))}
                {explain!.truncated && (
                  <p className="text-2xs text-slate-600 dark:text-slate-400">
                    Only the first {explain!.steps.length} cases are printed — the domain is small on
                    purpose so that the whole expansion fits on an exam page.
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  The same statement negated, ¬ moved inward one rule at a time
                </p>
                <ol className="mt-1.5 space-y-1.5">
                  <li className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-2xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {neg!.steps[0]?.from ?? `¬(${quantText(ast!)})`}
                    <span className="ml-2 font-sans text-slate-500 dark:text-slate-400">start</span>
                  </li>
                  {neg!.steps.map((s, i) => (
                    <li
                      key={`${s.rule}-${i}`}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-2xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      {s.to}
                      <span className="ml-2 font-sans text-indigo-700 dark:text-indigo-300">{s.rule}</span>
                    </li>
                  ))}
                </ol>
                <p
                  className={`mt-2 rounded-lg border px-3 py-2 text-2xs leading-relaxed ${
                    neg!.isNnf && neg!.agrees
                      ? 'border-teal-200 bg-teal-50/70 text-teal-900 dark:border-teal-900/70 dark:bg-teal-950/35 dark:text-teal-200'
                      : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300'
                  }`}
                >
                  {neg!.steps.length} rewrites, and every ¬ now sits directly on an atom — that is the
                  normal form to write down. Checked on D: ¬φ and the last line both come out{' '}
                  <b>{neg!.originalHolds ? 'false' : 'true'}</b>
                  {neg!.agrees ? ', so no quantifier was missed while the negation travelled.' : ' — which disagrees, so the rewrite is broken.'}
                </p>
              </div>
            </>
          )}
        </>
      )}

      <p className="text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
        Compare <b className="font-mono">∀x ∃y</b> with <b className="font-mono">∃y ∀x</b> by tapping
        the matching pair of chips: on <i>Numbers 2–6</i> the first is true and the second false, while
        on <i>Divisibility</i> both are true because 12 works for every x. The order is not style — it
        says whether y is allowed to depend on x, and the answer changes with the domain.
      </p>
    </div>
  );
}
