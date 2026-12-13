import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import {
  analyzeBoolean3,
  BOOLEAN_PRESETS,
  checkPostCompleteness,
  STANDARD_POST_FUNCTIONS,
  type Bit,
  type PostBasisFunction,
} from '../utils/labAlgorithms';

const MONOMIAL_LABELS = ['1', 'z', 'y', 'yz', 'x', 'xz', 'xy', 'xyz'] as const;

export function BooleanPostLab() {
  const [presetId, setPresetId] = useState<string>(BOOLEAN_PRESETS[0].id);
  const [vector, setVector] = useState<Bit[]>([...BOOLEAN_PRESETS[0].vector]);
  const [selectedBasisIds, setSelectedBasisIds] = useState<string[]>(['imp', 'c0']);
  const [includeCustomInBasis, setIncludeCustomInBasis] = useState<boolean>(false);

  const analysis = useMemo(() => analyzeBoolean3(vector), [vector]);

  const activeBasisFunctions = useMemo<PostBasisFunction[]>(() => {
    const list = STANDARD_POST_FUNCTIONS.filter((fn) => selectedBasisIds.includes(fn.id));
    if (includeCustomInBasis) {
      list.push({
        id: 'custom-f',
        label: 'Custom f(x,y,z)',
        classes: analysis.postClasses,
      });
    }
    return list;
  }, [selectedBasisIds, includeCustomInBasis, analysis.postClasses]);

  const postVerdict = useMemo(
    () => checkPostCompleteness(activeBasisFunctions),
    [activeBasisFunctions]
  );

  const toggleBit = (idx: number) => {
    setPresetId('custom');
    setVector((prev) => prev.map((b, i) => (i === idx ? (b === 1 ? 0 : 1) : b)));
  };

  const toggleBasisFn = (id: string) => {
    setSelectedBasisIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const loadPreset = (id: string) => {
    const found = BOOLEAN_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setPresetId(found.id);
    setVector([...found.vector]);
  };

  return (
    <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold tracking-wide text-blue-700 uppercase">
            Tickets 5, 7, 9 &amp; 11 · Boolean Algebra Studio
          </div>
          <h2 className="mt-1 font-serif text-xl font-bold text-slate-900">
            Truth Vector α(f), Zhegalkin Polynomial (ANF) &amp; Post Completeness
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Click any bit in the 8-row truth table or load an exam preset to compute PDNF, PCNF,
            Pascal XOR Triangle, Dual f*, essential variables, and Post classes T₀, T₁, S, M, L.
          </p>
        </div>

        <div className="w-full sm:w-80">
          <label htmlFor="bool-preset" className="block text-xs font-semibold text-slate-700">
            Course Function Preset
          </label>
          <select
            id="bool-preset"
            value={presetId}
            onChange={(e) => loadPreset(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            {BOOLEAN_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
            {presetId === 'custom' && <option value="custom">Custom Truth Vector α(f)</option>}
          </select>
        </div>
      </div>

      {/* Interactive Truth Vector Bar */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-slate-700">
            Click bits to toggle f(x, y, z) — Truth Vector{' '}
            <span className="font-mono text-blue-700">α(f) = ({vector.join('')})</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPresetId('custom');
                setVector((prev) => prev.map((b) => (b === 1 ? 0 : 1)));
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Invert ¬f
            </button>
            <button
              type="button"
              onClick={() => {
                setPresetId('custom');
                setVector([...analysis.dualVector]);
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Load Dual f*
            </button>
            <button
              type="button"
              onClick={() => loadPreset(BOOLEAN_PRESETS[0].id)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">
          {analysis.truthTable.map((row) => (
            <button
              key={row.index}
              type="button"
              onClick={() => toggleBit(row.index)}
              aria-pressed={row.value === 1}
              className={`rounded-lg border px-2 py-2.5 text-center font-mono transition ${
                row.value === 1
                  ? 'border-blue-700 bg-blue-700 text-white shadow-xs'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
              }`}
            >
              <div className={`text-[10px] ${row.value === 1 ? 'text-blue-100' : 'text-slate-500'}`}>
                {row.x}
                {row.y}
                {row.z}
              </div>
              <div className="mt-0.5 text-base font-bold">{row.value}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Canonical Forms & Properties Grid */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-bold tracking-wide text-slate-600 uppercase">
            Canonical Representations
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">
              Zhegalkin Polynomial (ANF · Degree {analysis.anfDegree})
            </div>
            <div className="mt-1 font-mono text-sm font-bold text-blue-800">{analysis.anf}</div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">
              PDNF (Sum of 1-Minterms)
            </div>
            <div className="mt-1 break-words font-mono text-xs text-slate-900">{analysis.pdnf}</div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">
              PCNF (Product of 0-Maxterms)
            </div>
            <div className="mt-1 break-words font-mono text-xs text-slate-900">{analysis.pcnf}</div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="font-semibold text-slate-600">Dual Vector α(f*)</div>
              <div className="mt-1 font-mono font-bold text-slate-900">
                ({analysis.dualVector.join('')})
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="font-semibold text-slate-600">Essential Variables</div>
              <div className="mt-1 font-mono font-bold text-slate-900">
                {(['x', 'y', 'z'] as const)
                  .map((v) => `${v}: ${analysis.essentialVars[v] ? 'Essential' : 'Dummy'}`)
                  .join(' · ')}
              </div>
            </div>
          </div>
        </div>

        {/* Pascal XOR Triangle */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold tracking-wide text-slate-600 uppercase">
              Pascal XOR Triangle (Left Column = ANF Coefficients)
            </div>
            <span className="font-mono text-[11px] text-blue-700">
              [{analysis.anfCoefficients.join(',')}]
            </span>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse font-mono text-xs tabular-nums">
              <thead>
                <tr className="text-left text-[11px] text-slate-500">
                  <th className="pb-1.5 pr-3">Term</th>
                  <th className="pb-1.5 pr-3">Coeff</th>
                  <th className="pb-1.5">XOR Row</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analysis.pascalTriangle.map((row, rIdx) => {
                  const active = row[0] === 1;
                  return (
                    <tr key={rIdx}>
                      <td
                        className={`py-1.5 pr-3 font-semibold ${
                          active ? 'text-blue-800' : 'text-slate-400'
                        }`}
                      >
                        {MONOMIAL_LABELS[rIdx]}
                      </td>
                      <td className="py-1.5 pr-3">
                        <span
                          className={`inline-block w-6 rounded text-center font-bold ${
                            active
                              ? 'bg-blue-700 text-white'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {row[0]}
                        </span>
                      </td>
                      <td className="py-1.5 tracking-widest text-slate-700">
                        {row.join('  ')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Single-function Post classes */}
          <div className="mt-4 border-t border-slate-200 pt-3">
            <div className="text-xs font-semibold text-slate-700">
              Post Class Membership of Current f(x, y, z):
            </div>
            <div className="mt-2 grid grid-cols-5 gap-2 text-center font-mono text-xs">
              {(
                [
                  { code: 'T₀', member: analysis.postClasses.T0, hint: 'f(0)=0' },
                  { code: 'T₁', member: analysis.postClasses.T1, hint: 'f(1)=1' },
                  { code: 'S', member: analysis.postClasses.S, hint: 'f*=f' },
                  { code: 'M', member: analysis.postClasses.M, hint: 'Mono' },
                  { code: 'L', member: analysis.postClasses.L, hint: 'deg≤1' },
                ] as const
              ).map((cls) => (
                <div
                  key={cls.code}
                  className={`rounded-lg border px-2 py-2 ${
                    cls.member
                      ? 'border-blue-300 bg-blue-50 text-blue-900'
                      : 'border-slate-200 bg-slate-50 text-slate-500'
                  }`}
                >
                  <div className="font-bold">
                    {cls.code}: {cls.member ? '+' : '−'}
                  </div>
                  <div className="text-[10px]">{cls.hint}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Post Functional Completeness Basis Checker */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-base font-bold text-slate-900">
              Post Completeness Basis Checker (Ticket 9 Q3)
            </h3>
            <p className="text-xs text-slate-600">
              Toggle functions below to verify whether a system escapes all five maximal classes
              (T₀, T₁, S, M, L).
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedBasisIds(['imp', 'c0']);
                setIncludeCustomInBasis(false);
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              &#123;→, 0&#125;
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedBasisIds(['xor', 'and', 'c1']);
                setIncludeCustomInBasis(false);
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              &#123;⊕, ∧, 1&#125;
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedBasisIds(['xor', 'c1', 'not']);
                setIncludeCustomInBasis(false);
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              &#123;⊕, 1, ¬&#125;
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedBasisIds(['nand']);
                setIncludeCustomInBasis(false);
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              &#123;↑&#125;
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {STANDARD_POST_FUNCTIONS.map((fn) => {
            const selected = selectedBasisIds.includes(fn.id);
            return (
              <button
                key={fn.id}
                type="button"
                onClick={() => toggleBasisFn(fn.id)}
                aria-pressed={selected}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition ${
                  selected
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {fn.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setIncludeCustomInBasis((v) => !v)}
            aria-pressed={includeCustomInBasis}
            className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition ${
              includeCustomInBasis
                ? 'border-teal-700 bg-teal-700 text-white'
                : 'border-teal-300 bg-white text-teal-800 hover:bg-teal-50'
            }`}
          >
            + Current f(x,y,z)
          </button>
        </div>

        <div
          className={`flex items-start gap-2.5 rounded-lg border p-3.5 text-sm font-semibold ${
            postVerdict.complete
              ? 'border-teal-300 bg-teal-50 text-teal-900'
              : 'border-amber-300 bg-amber-50 text-amber-900'
          }`}
        >
          {postVerdict.complete ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
          ) : (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          )}
          <span>{postVerdict.summary}</span>
        </div>

        {activeBasisFunctions.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full border-collapse text-center font-mono text-xs tabular-nums">
              <thead className="bg-slate-100 text-slate-800">
                <tr>
                  <th className="border-b border-slate-200 px-3 py-2 text-left">Function</th>
                  <th className="border-b border-slate-200 px-3 py-2">T₀</th>
                  <th className="border-b border-slate-200 px-3 py-2">T₁</th>
                  <th className="border-b border-slate-200 px-3 py-2">S</th>
                  <th className="border-b border-slate-200 px-3 py-2">M</th>
                  <th className="border-b border-slate-200 px-3 py-2">L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {activeBasisFunctions.map((fn) => (
                  <tr key={fn.id}>
                    <td className="px-3 py-1.5 text-left font-semibold text-slate-900">{fn.label}</td>
                    {(['T0', 'T1', 'S', 'M', 'L'] as const).map((k) => (
                      <td
                        key={k}
                        className={`px-3 py-1.5 font-bold ${
                          fn.classes[k] ? 'text-slate-700' : 'text-teal-700'
                        }`}
                      >
                        {fn.classes[k] ? '+' : '−'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
