import React, { useMemo, useState } from 'react';
import { CheckCircle2, Cpu, GitCompareArrows, Layers, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type { Bit } from '../utils/labAlgorithms';
import {
  analyzeCustomCircuit,
  BINARY_GATES,
  BUILDER_TEMPLATES,
  checkCircuitEquivalence,
  CIRCUIT_PRESET_ORDER,
  EQUIVALENCE_TARGETS,
  evalGate,
  evalNandSynthesis,
  evalNorSynthesis,
  evaluateCustomCircuitAt,
  evaluateSchematicCircuit,
  GATE_ORDER,
  getSchematicTruthTable,
  getSingleGateTruthTable,
  SCHEMATIC_CIRCUIT_SPECS,
  SINGLE_GATE_SPECS,
  sourceLabel,
  type BinaryGateType,
  type CustomCircuitConfig,
  type GateType,
  type Layer1Source,
  type Layer2Source,
  type SchematicCircuitId,
} from '../utils/logicGateEngine';

interface LogicGateLabProps {
  isDark?: boolean;
}

type LogicLabMode = 'simulator' | 'explorer' | 'builder';

const LAYER1_OPTIONS: Array<{ value: Layer1Source; label: string }> = [
  { value: 'p', label: 'p' },
  { value: 'notP', label: '¬p' },
  { value: 'q', label: 'q' },
  { value: 'notQ', label: '¬q' },
  { value: 'r', label: 'r' },
  { value: 'notR', label: '¬r' },
  { value: '0', label: '0 (Low)' },
  { value: '1', label: '1 (High)' },
];

const LAYER2_OPTIONS: Array<{ value: Layer2Source; label: string }> = [
  { value: 'G1', label: 'G₁ (Gate 1)' },
  { value: 'G2', label: 'G₂ (Gate 2)' },
  ...LAYER1_OPTIONS,
];

interface Palette {
  canvasBg: string;
  canvasGrid: string;
  wireOff: string;
  wireOn: string;
  gateFill: string;
  gateFillOn: string;
  gateStroke: string;
  gateStrokeOn: string;
  ink: string;
  muted: string;
  badgeOffBg: string;
  badgeOffStroke: string;
  badgeOffInk: string;
  badgeOnBg: string;
  badgeOnStroke: string;
  badgeOnInk: string;
  pinOffBg: string;
  pinOnBg: string;
}

function getSvgPalette(isDark: boolean): Palette {
  if (isDark) {
    return {
      canvasBg: '#0b1220',
      canvasGrid: '#1e293b',
      wireOff: '#475569',
      wireOn: '#10b981',
      gateFill: '#1e293b',
      gateFillOn: '#064e3b',
      gateStroke: '#64748b',
      gateStrokeOn: '#34d399',
      ink: '#f1f5f9',
      muted: '#94a3b8',
      badgeOffBg: '#0f172a',
      badgeOffStroke: '#475569',
      badgeOffInk: '#cbd5e1',
      badgeOnBg: '#065f46',
      badgeOnStroke: '#34d399',
      badgeOnInk: '#ecfdf5',
      pinOffBg: '#1e293b',
      pinOnBg: '#2563eb',
    };
  }
  return {
    canvasBg: '#f8fafc',
    canvasGrid: '#e2e8f0',
    wireOff: '#94a3b8',
    wireOn: '#059669',
    gateFill: '#ffffff',
    gateFillOn: '#ecfdf5',
    gateStroke: '#334155',
    gateStrokeOn: '#059669',
    ink: '#0f172a',
    muted: '#475569',
    badgeOffBg: '#ffffff',
    badgeOffStroke: '#cbd5e1',
    badgeOffInk: '#475569',
    badgeOnBg: '#059669',
    badgeOnStroke: '#047857',
    badgeOnInk: '#ffffff',
    pinOffBg: '#ffffff',
    pinOnBg: '#1d4ed8',
  };
}

/**
 * Reusable IEEE/ANSI Logic Gate SVG Shape centered around (x, y)
 * Body width ~54px (x-27 to x+27), height ~40px (y-20 to y+20).
 * For NOT gate, triangle spans x-18 to x+14 with bubble at x+19.
 */
function GateShape({
  type,
  x,
  y,
  active,
  pal,
  label,
  scale = 1,
}: {
  type: GateType;
  x: number;
  y: number;
  active: Bit;
  pal: Palette;
  label?: string;
  scale?: number;
}) {
  const fill = active === 1 ? pal.gateFillOn : pal.gateFill;
  const stroke = active === 1 ? pal.gateStrokeOn : pal.gateStroke;
  const sw = active === 1 ? 2.4 : 2;
  const textColor = active === 1 ? (pal.ink === '#f1f5f9' ? '#ecfdf5' : '#065f46') : pal.ink;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {type === 'NOT' && (
        <>
          <polygon points="-18,-14 14,0 -18,14" fill={fill} stroke={stroke} strokeWidth={sw} />
          <circle cx="19" cy="0" r="4.5" fill={fill} stroke={stroke} strokeWidth={sw} />
          <text
            x="-6"
            y="3.5"
            textAnchor="middle"
            fontFamily="ui-monospace, monospace"
            fontSize="10"
            fontWeight="700"
            fill={textColor}
          >
            {label ?? 'NOT'}
          </text>
        </>
      )}

      {(type === 'AND' || type === 'NAND') && (
        <>
          <path
            d="M -26 -20 L 2 -20 A 20 20 0 0 1 2 20 L -26 20 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {type === 'NAND' && (
            <circle cx="27" cy="0" r="4.5" fill={fill} stroke={stroke} strokeWidth={sw} />
          )}
          <text
            x="-3"
            y="4"
            textAnchor="middle"
            fontFamily="ui-monospace, monospace"
            fontSize="12"
            fontWeight="700"
            fill={textColor}
          >
            {label ?? type}
          </text>
        </>
      )}

      {(type === 'OR' || type === 'NOR' || type === 'XOR' || type === 'XNOR') && (
        <>
          {(type === 'XOR' || type === 'XNOR') && (
            <path
              d="M -31 -20 Q -21 0 -31 20"
              fill="none"
              stroke={stroke}
              strokeWidth={sw}
              strokeLinecap="round"
            />
          )}
          <path
            d="M -25 -20 Q -14 0 -25 20 L -4 20 Q 16 20 27 0 Q 16 -20 -4 -20 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {(type === 'NOR' || type === 'XNOR') && (
            <circle cx="32" cy="0" r="4.5" fill={fill} stroke={stroke} strokeWidth={sw} />
          )}
          <text
            x="-2"
            y="4"
            textAnchor="middle"
            fontFamily="ui-monospace, monospace"
            fontSize="11"
            fontWeight="700"
            fill={textColor}
          >
            {label ?? type}
          </text>
        </>
      )}
    </g>
  );
}

function WirePath({
  d,
  val,
  pal,
  dashed = false,
}: {
  d: string;
  val: Bit;
  pal: Palette;
  dashed?: boolean;
}) {
  return (
    <path
      d={d}
      fill="none"
      stroke={val === 1 ? pal.wireOn : pal.wireOff}
      strokeWidth={val === 1 ? 3 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dashed ? '5,4' : undefined}
    />
  );
}

function SignalPill({
  x,
  y,
  val,
  pal,
  prefix,
}: {
  x: number;
  y: number;
  val: Bit;
  pal: Palette;
  prefix?: string;
}) {
  const txt = prefix ? `${prefix}=${val}` : String(val);
  const w = Math.max(20, txt.length * 6.8 + 10);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={-w / 2}
        y={-9}
        width={w}
        height={18}
        rx={4}
        fill={val === 1 ? pal.badgeOnBg : pal.badgeOffBg}
        stroke={val === 1 ? pal.badgeOnStroke : pal.badgeOffStroke}
        strokeWidth={1.3}
      />
      <text
        x={0}
        y={4}
        textAnchor="middle"
        fontFamily="ui-monospace, monospace"
        fontSize="12"
        fontWeight="700"
        fill={val === 1 ? pal.badgeOnInk : pal.badgeOffInk}
      >
        {txt}
      </text>
    </g>
  );
}

function InputTerminal({
  x,
  y,
  name,
  val,
  onToggle,
  pal,
}: {
  x: number;
  y: number;
  name: string;
  val: Bit;
  onToggle: () => void;
  pal: Palette;
}) {
  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={onToggle}
      role="button"
      tabIndex={0}
      aria-label={`Toggle input ${name}, currently ${val}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle();
        }
      }}
      className="cursor-pointer focus:outline-none"
    >
      <rect
        x={-30}
        y={-15}
        width={60}
        height={30}
        rx={7}
        fill={val === 1 ? pal.pinOnBg : pal.pinOffBg}
        stroke={val === 1 ? '#1d4ed8' : pal.gateStroke}
        strokeWidth={2}
      />
      <text
        x={0}
        y={4.5}
        textAnchor="middle"
        fontFamily="ui-monospace, monospace"
        fontSize="14"
        fontWeight="700"
        fill={val === 1 ? '#ffffff' : pal.ink}
      >
        {name} = {val}
      </text>
    </g>
  );
}

function OutputLamp({
  x,
  y,
  name,
  val,
  pal,
}: {
  x: number;
  y: number;
  name: string;
  val: Bit;
  pal: Palette;
}) {
  const txt = `${name} = ${val}`;
  const w = Math.max(66, txt.length * 8 + 16);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={-w / 2}
        y={-16}
        width={w}
        height={32}
        rx={8}
        fill={val === 1 ? pal.badgeOnBg : pal.badgeOffBg}
        stroke={val === 1 ? pal.badgeOnStroke : pal.badgeOffStroke}
        strokeWidth={2.2}
      />
      <text
        x={0}
        y={4.5}
        textAnchor="middle"
        fontFamily="ui-monospace, monospace"
        fontSize="14"
        fontWeight="700"
        fill={val === 1 ? pal.badgeOnInk : pal.badgeOffInk}
      >
        {txt}
      </text>
    </g>
  );
}

/**
 * Interactive SVG Schematic Renderer for all 8 Course & Hardware Presets
 */
function PresetSchematicSvg({
  presetId,
  wires,
  onToggleInput,
  pal,
}: {
  presetId: SchematicCircuitId;
  wires: Record<string, Bit>;
  onToggleInput: (idx: 0 | 1 | 2) => void;
  pal: Palette;
}) {
  const bgRect = (w: number, h: number) => (
    <>
      <rect width={w} height={h} rx={10} fill={pal.canvasBg} />
      <pattern id={`grid-${presetId}`} width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M 24 0 L 0 0 0 24" fill="none" stroke={pal.canvasGrid} strokeWidth="0.75" opacity="0.55" />
      </pattern>
      <rect width={w} height={h} rx={10} fill={`url(#grid-${presetId})`} />
    </>
  );

  if (presetId === 'ticket8Fig') {
    const A = wires.A;
    const B = wires.B;
    const C = wires.C;
    const notB = wires.notB;
    const aAndNotB = wires.aAndNotB;
    const bXorC = wires.bXorC;
    const aNandC = wires.aNandC;
    const orOut = wires.orOut;
    const Y = wires.Y;

    return (
      <svg viewBox="0 0 760 270" className="h-auto w-full" role="img" aria-label="Live interactive schematic for Ticket 8 Figure 8.2">
        {bgRect(760, 270)}
        {/* Wires */}
        <WirePath d="M 80 48 L 260 48" val={A} pal={pal} />
        <WirePath d="M 110 48 L 110 212 L 260 212" val={A} pal={pal} />
        <circle cx="110" cy="48" r="3.5" fill={A ? pal.wireOn : pal.wireOff} />

        <WirePath d="M 80 116 L 160 116" val={B} pal={pal} />
        <WirePath d="M 134 116 L 134 146 L 260 146" val={B} pal={pal} />
        <circle cx="134" cy="116" r="3.5" fill={B ? pal.wireOn : pal.wireOff} />

        <WirePath d="M 203 116 L 226 116 L 226 70 L 260 70" val={notB} pal={pal} />

        <WirePath d="M 80 172 L 260 172" val={C} pal={pal} />
        <WirePath d="M 96 172 L 96 234 L 260 234" val={C} pal={pal} />
        <circle cx="96" cy="172" r="3.5" fill={C ? pal.wireOn : pal.wireOff} />

        <WirePath d="M 308 59 L 385 59 L 385 96 L 424 96" val={aAndNotB} pal={pal} />
        <WirePath d="M 312 159 L 385 159 L 385 120 L 424 120" val={bXorC} pal={pal} />
        <WirePath d="M 476 108 L 522 108 L 522 146 L 560 146" val={orOut} pal={pal} />
        <WirePath d="M 317 223 L 522 223 L 522 170 L 560 170" val={aNandC} pal={pal} />
        <WirePath d="M 608 158 L 664 158" val={Y} pal={pal} />

        {/* Gates */}
        <GateShape type="NOT" x={180} y={116} active={notB} pal={pal} />
        <GateShape type="AND" x={286} y={59} active={aAndNotB} pal={pal} label="AND₁" />
        <GateShape type="XOR" x={286} y={159} active={bXorC} pal={pal} />
        <GateShape type="NAND" x={286} y={223} active={aNandC} pal={pal} />
        <GateShape type="OR" x={450} y={108} active={orOut} pal={pal} />
        <GateShape type="AND" x={586} y={158} active={Y} pal={pal} label="AND₂" />

        {/* Live Signal Badges */}
        <SignalPill x={226} y={93} val={notB} pal={pal} prefix="¬B" />
        <SignalPill x={352} y={48} val={aAndNotB} pal={pal} />
        <SignalPill x={352} y={159} val={bXorC} pal={pal} />
        <SignalPill x={422} y={223} val={aNandC} pal={pal} prefix="NAND" />
        <SignalPill x={508} y={96} val={orOut} pal={pal} />

        {/* Terminals */}
        <InputTerminal x={50} y={48} name="A" val={A} onToggle={() => onToggleInput(0)} pal={pal} />
        <InputTerminal x={50} y={116} name="B" val={B} onToggle={() => onToggleInput(1)} pal={pal} />
        <InputTerminal x={50} y={172} name="C" val={C} onToggle={() => onToggleInput(2)} pal={pal} />
        <OutputLamp x={702} y={158} name="Y" val={Y} pal={pal} />
      </svg>
    );
  }

  if (presetId === 'ticket8Exam') {
    const { p, q, r, notQ, notR, pAndNotQ, G } = wires;
    return (
      <svg viewBox="0 0 720 230" className="h-auto w-full" role="img" aria-label="Live interactive schematic for Ticket 8 Exam circuit">
        {bgRect(720, 230)}
        <WirePath d="M 85 58 L 315 58" val={p} pal={pal} />
        <WirePath d="M 85 118 L 190 118" val={q} pal={pal} />
        <WirePath d="M 233 118 L 275 118 L 275 82 L 315 82" val={notQ} pal={pal} />
        <WirePath d="M 85 180 L 190 180" val={r} pal={pal} />
        <WirePath d="M 233 180 L 455 180 L 455 142 L 494 142" val={notR} pal={pal} />
        <WirePath d="M 364 70 L 455 70 L 455 118 L 494 118" val={pAndNotQ} pal={pal} />
        <WirePath d="M 546 130 L 620 130" val={G} pal={pal} />

        <GateShape type="NOT" x={210} y={118} active={notQ} pal={pal} />
        <GateShape type="NOT" x={210} y={180} active={notR} pal={pal} />
        <GateShape type="AND" x={342} y={70} active={pAndNotQ} pal={pal} />
        <GateShape type="OR" x={520} y={130} active={G} pal={pal} />

        <SignalPill x={275} y={102} val={notQ} pal={pal} prefix="¬q" />
        <SignalPill x={345} y={180} val={notR} pal={pal} prefix="¬r" />
        <SignalPill x={426} y={70} val={pAndNotQ} pal={pal} prefix="p∧¬q" />

        <InputTerminal x={55} y={58} name="p" val={p} onToggle={() => onToggleInput(0)} pal={pal} />
        <InputTerminal x={55} y={118} name="q" val={q} onToggle={() => onToggleInput(1)} pal={pal} />
        <InputTerminal x={55} y={180} name="r" val={r} onToggle={() => onToggleInput(2)} pal={pal} />
        <OutputLamp x={660} y={130} name="G" val={G} pal={pal} />
      </svg>
    );
  }

  if (presetId === 'test3') {
    const { p, q, r, notP, notR, pOrNotR, qOrNotR, bottomOr, F } = wires;
    return (
      <svg viewBox="0 0 760 265" className="h-auto w-full" role="img" aria-label="Live interactive schematic for Official Test Problem 3">
        {bgRect(760, 265)}
        {/* p line + branch to NOT p */}
        <WirePath d="M 82 48 L 272 48" val={p} pal={pal} />
        <WirePath d="M 114 48 L 114 134 L 160 134" val={p} pal={pal} />
        <circle cx="114" cy="48" r="3.5" fill={p ? pal.wireOn : pal.wireOff} />
        <WirePath d="M 203 134 L 414 134" val={notP} pal={pal} />

        {/* q line */}
        <WirePath d="M 82 184 L 272 184" val={q} pal={pal} />

        {/* r line -> NOT r -> fanout to top OR and lower OR */}
        <WirePath d="M 82 224 L 160 224" val={r} pal={pal} />
        <WirePath d="M 203 224 L 236 224 L 236 208 L 272 208" val={notR} pal={pal} />
        <WirePath d="M 236 208 L 236 72 L 272 72" val={notR} pal={pal} />
        <circle cx="236" cy="208" r="3.5" fill={notR ? pal.wireOn : pal.wireOff} />

        {/* Stage outputs */}
        <WirePath d="M 324 60 L 526 60 L 526 112 L 560 112" val={pOrNotR} pal={pal} />
        <WirePath d="M 324 196 L 376 196 L 376 158 L 414 158" val={qOrNotR} pal={pal} />
        <WirePath d="M 466 146 L 526 146 L 526 136 L 560 136" val={bottomOr} pal={pal} />
        <WirePath d="M 608 124 L 664 124" val={F} pal={pal} />

        {/* Gates */}
        <GateShape type="NOT" x={180} y={134} active={notP} pal={pal} />
        <GateShape type="NOT" x={180} y={224} active={notR} pal={pal} />
        <GateShape type="OR" x={298} y={60} active={pOrNotR} pal={pal} label="OR₁" />
        <GateShape type="OR" x={298} y={196} active={qOrNotR} pal={pal} label="OR₂" />
        <GateShape type="OR" x={440} y={146} active={bottomOr} pal={pal} label="OR₃" />
        <GateShape type="AND" x={586} y={124} active={F} pal={pal} />

        {/* Live Signal Badges */}
        <SignalPill x={320} y={134} val={notP} pal={pal} prefix="¬p" />
        <SignalPill x={236} y={108} val={notR} pal={pal} prefix="¬r" />
        <SignalPill x={426} y={60} val={pOrNotR} pal={pal} prefix="p∨¬r" />
        <SignalPill x={372} y={196} val={qOrNotR} pal={pal} prefix="q∨¬r" />
        <SignalPill x={516} y={162} val={bottomOr} pal={pal} />

        <InputTerminal x={52} y={48} name="p" val={p} onToggle={() => onToggleInput(0)} pal={pal} />
        <InputTerminal x={52} y={184} name="q" val={q} onToggle={() => onToggleInput(1)} pal={pal} />
        <InputTerminal x={52} y={224} name="r" val={r} onToggle={() => onToggleInput(2)} pal={pal} />
        <OutputLamp x={702} y={124} name="F" val={F} pal={pal} />
      </svg>
    );
  }

  if (presetId === 'test4a') {
    const { p, q, notP, notQ, Out } = wires;
    return (
      <svg viewBox="0 0 680 190" className="h-auto w-full" role="img" aria-label="Live interactive schematic for Official Test Problem 4a">
        {bgRect(680, 190)}
        <WirePath d="M 92 60 L 210 60" val={p} pal={pal} />
        <WirePath d="M 253 60 L 340 60 L 340 84 L 386 84" val={notP} pal={pal} />
        <WirePath d="M 92 132 L 210 132" val={q} pal={pal} />
        <WirePath d="M 253 132 L 340 132 L 340 108 L 386 108" val={notQ} pal={pal} />
        <WirePath d="M 438 96 L 552 96" val={Out} pal={pal} />

        <GateShape type="NOT" x={230} y={60} active={notP} pal={pal} />
        <GateShape type="NOT" x={230} y={132} active={notQ} pal={pal} />
        <GateShape type="OR" x={412} y={96} active={Out} pal={pal} />

        <SignalPill x={308} y={60} val={notP} pal={pal} prefix="¬p" />
        <SignalPill x={308} y={132} val={notQ} pal={pal} prefix="¬q" />
        <SignalPill x={496} y={96} val={Out} pal={pal} prefix="p↑q" />

        <InputTerminal x={60} y={60} name="p" val={p} onToggle={() => onToggleInput(0)} pal={pal} />
        <InputTerminal x={60} y={132} name="q" val={q} onToggle={() => onToggleInput(1)} pal={pal} />
        <OutputLamp x={606} y={96} name="Out" val={Out} pal={pal} />
      </svg>
    );
  }

  if (presetId === 'test4b') {
    const { p, q, notP, notPAndQ, orOut, Out } = wires;
    return (
      <svg viewBox="0 0 740 205" className="h-auto w-full" role="img" aria-label="Live interactive schematic for Official Test Problem 4b">
        {bgRect(740, 205)}
        <WirePath d="M 85 52 L 390 52 L 390 92 L 424 92" val={p} pal={pal} />
        <WirePath d="M 118 52 L 118 118 L 166 118" val={p} pal={pal} />
        <circle cx="118" cy="52" r="3.5" fill={p ? pal.wireOn : pal.wireOff} />

        <WirePath d="M 209 118 L 270 118" val={notP} pal={pal} />
        <WirePath d="M 85 152 L 270 152" val={q} pal={pal} />
        <WirePath d="M 320 135 L 390 135 L 390 116 L 424 116" val={notPAndQ} pal={pal} />
        <WirePath d="M 476 104 L 538 104" val={orOut} pal={pal} />
        <WirePath d="M 581 104 L 636 104" val={Out} pal={pal} />

        <GateShape type="NOT" x={186} y={118} active={notP} pal={pal} />
        <GateShape type="AND" x={296} y={135} active={notPAndQ} pal={pal} />
        <GateShape type="OR" x={450} y={104} active={orOut} pal={pal} />
        <GateShape type="NOT" x={558} y={104} active={Out} pal={pal} />

        <SignalPill x={242} y={118} val={notP} pal={pal} prefix="¬p" />
        <SignalPill x={364} y={135} val={notPAndQ} pal={pal} prefix="¬p∧q" />
        <SignalPill x={508} y={84} val={orOut} pal={pal} prefix="p∨q" />

        <InputTerminal x={55} y={52} name="p" val={p} onToggle={() => onToggleInput(0)} pal={pal} />
        <InputTerminal x={55} y={152} name="q" val={q} onToggle={() => onToggleInput(1)} pal={pal} />
        <OutputLamp x={682} y={104} name="Out" val={Out} pal={pal} />
      </svg>
    );
  }

  if (presetId === 'fullAdder') {
    const { x, y, c_in, xXorY, xAndY, cAndXor, S, C_out } = wires;
    return (
      <svg viewBox="0 0 760 265" className="h-auto w-full" role="img" aria-label="Live interactive 1-Bit Full-Adder schematic">
        {bgRect(760, 265)}
        {/* x & y into Half-Adder 1 */}
        <WirePath d="M 85 52 L 204 52" val={x} pal={pal} />
        <WirePath d="M 118 52 L 118 202 L 204 202" val={x} pal={pal} />
        <circle cx="118" cy="52" r="3.5" fill={x ? pal.wireOn : pal.wireOff} />

        <WirePath d="M 85 102 L 146 102 L 146 76 L 204 76" val={y} pal={pal} />
        <WirePath d="M 146 102 L 146 226 L 204 226" val={y} pal={pal} />
        <circle cx="146" cy="102" r="3.5" fill={y ? pal.wireOn : pal.wireOff} />

        {/* c_in into Half-Adder 2 */}
        <WirePath d="M 85 154 L 352 154 L 352 88 L 392 88" val={c_in} pal={pal} />
        <WirePath d="M 352 154 L 352 178 L 392 178" val={c_in} pal={pal} />
        <circle cx="352" cy="154" r="3.5" fill={c_in ? pal.wireOn : pal.wireOff} />

        {/* xXorY fanout */}
        <WirePath d="M 258 64 L 392 64" val={xXorY} pal={pal} />
        <WirePath d="M 308 64 L 308 154 L 392 154" val={xXorY} pal={pal} />
        <circle cx="308" cy="64" r="3.5" fill={xXorY ? pal.wireOn : pal.wireOff} />

        {/* Carry OR */}
        <WirePath d="M 442 166 L 516 166 L 516 184 L 552 184" val={cAndXor} pal={pal} />
        <WirePath d="M 256 214 L 516 214 L 516 208 L 552 208" val={xAndY} pal={pal} />

        {/* Final Outputs */}
        <WirePath d="M 446 76 L 656 76" val={S} pal={pal} />
        <WirePath d="M 604 196 L 656 196" val={C_out} pal={pal} />

        {/* Gates */}
        <GateShape type="XOR" x={232} y={64} active={xXorY} pal={pal} label="XOR₁" />
        <GateShape type="AND" x={232} y={214} active={xAndY} pal={pal} label="AND₁" />
        <GateShape type="XOR" x={418} y={76} active={S} pal={pal} label="XOR₂" />
        <GateShape type="AND" x={418} y={166} active={cAndXor} pal={pal} label="AND₂" />
        <GateShape type="OR" x={578} y={196} active={C_out} pal={pal} />

        <SignalPill x={320} y={44} val={xXorY} pal={pal} prefix="x⊕y" />
        <SignalPill x={368} y={214} val={xAndY} pal={pal} prefix="x∧y" />
        <SignalPill x={494} y={150} val={cAndXor} pal={pal} />

        <InputTerminal x={55} y={52} name="x" val={x} onToggle={() => onToggleInput(0)} pal={pal} />
        <InputTerminal x={55} y={102} name="y" val={y} onToggle={() => onToggleInput(1)} pal={pal} />
        <InputTerminal x={55} y={154} name="c_in" val={c_in} onToggle={() => onToggleInput(2)} pal={pal} />
        <OutputLamp x={702} y={76} name="S" val={S} pal={pal} />
        <OutputLamp x={702} y={196} name="C_out" val={C_out} pal={pal} />
      </svg>
    );
  }

  if (presetId === 'mux2to1') {
    const { d0, d1, s, notS, d0Path, d1Path, Y } = wires;
    return (
      <svg viewBox="0 0 720 230" className="h-auto w-full" role="img" aria-label="Live interactive 2-to-1 Multiplexer schematic">
        {bgRect(720, 230)}
        <WirePath d="M 85 54 L 315 54" val={d0} pal={pal} />
        <WirePath d="M 85 118 L 280 118 L 280 156 L 315 156" val={d1} pal={pal} />
        <WirePath d="M 85 182 L 315 182" val={s} pal={pal} />
        <WirePath d="M 136 182 L 136 80 L 188 80" val={s} pal={pal} />
        <circle cx="136" cy="182" r="3.5" fill={s ? pal.wireOn : pal.wireOff} />
        <WirePath d="M 231 80 L 315 80" val={notS} pal={pal} />

        <WirePath d="M 366 67 L 456 67 L 456 106 L 494 106" val={d0Path} pal={pal} />
        <WirePath d="M 366 169 L 456 169 L 456 130 L 494 130" val={d1Path} pal={pal} />
        <WirePath d="M 546 118 L 620 118" val={Y} pal={pal} />

        <GateShape type="NOT" x={208} y={80} active={notS} pal={pal} />
        <GateShape type="AND" x={342} y={67} active={d0Path} pal={pal} label="AND₀" />
        <GateShape type="AND" x={342} y={169} active={d1Path} pal={pal} label="AND₁" />
        <GateShape type="OR" x={520} y={118} active={Y} pal={pal} />

        <SignalPill x={272} y={80} val={notS} pal={pal} prefix="¬s" />
        <SignalPill x={422} y={67} val={d0Path} pal={pal} prefix="d₀∧¬s" />
        <SignalPill x={422} y={169} val={d1Path} pal={pal} prefix="d₁∧s" />

        <InputTerminal x={55} y={54} name="d₀" val={d0} onToggle={() => onToggleInput(0)} pal={pal} />
        <InputTerminal x={55} y={118} name="d₁" val={d1} onToggle={() => onToggleInput(1)} pal={pal} />
        <InputTerminal x={55} y={182} name="s" val={s} onToggle={() => onToggleInput(2)} pal={pal} />
        <OutputLamp x={660} y={118} name="Y" val={Y} pal={pal} />
      </svg>
    );
  }

  // majority3
  const { x, y, z, xy, yz, xz, or1, Maj } = wires;
  return (
    <svg viewBox="0 0 760 265" className="h-auto w-full" role="img" aria-label="Live interactive 3-Input Majority Voter schematic">
      {bgRect(760, 265)}
      {/* x fanout -> AND1 (y=46) and AND3 (y=200) */}
      <WirePath d="M 85 46 L 234 46" val={x} pal={pal} />
      <WirePath d="M 118 46 L 118 200 L 234 200" val={x} pal={pal} />
      <circle cx="118" cy="46" r="3.5" fill={x ? pal.wireOn : pal.wireOff} />

      {/* y fanout -> AND1 (y=70) and AND2 (y=122) */}
      <WirePath d="M 85 122 L 234 122" val={y} pal={pal} />
      <WirePath d="M 148 122 L 148 70 L 234 70" val={y} pal={pal} />
      <circle cx="148" cy="122" r="3.5" fill={y ? pal.wireOn : pal.wireOff} />

      {/* z fanout -> AND2 (y=146) and AND3 (y=224) */}
      <WirePath d="M 85 224 L 234 224" val={z} pal={pal} />
      <WirePath d="M 178 224 L 178 146 L 234 146" val={z} pal={pal} />
      <circle cx="178" cy="224" r="3.5" fill={z ? pal.wireOn : pal.wireOff} />

      {/* Stage 2 -> OR1 -> OR2 */}
      <WirePath d="M 284 58 L 368 58 L 368 84 L 406 84" val={xy} pal={pal} />
      <WirePath d="M 284 134 L 368 134 L 368 108 L 406 108" val={yz} pal={pal} />
      <WirePath d="M 458 96 L 516 96 L 516 142 L 552 142" val={or1} pal={pal} />
      <WirePath d="M 284 212 L 516 212 L 516 166 L 552 166" val={xz} pal={pal} />
      <WirePath d="M 604 154 L 656 154" val={Maj} pal={pal} />

      <GateShape type="AND" x={260} y={58} active={xy} pal={pal} label="x∧y" />
      <GateShape type="AND" x={260} y={134} active={yz} pal={pal} label="y∧z" />
      <GateShape type="AND" x={260} y={212} active={xz} pal={pal} label="x∧z" />
      <GateShape type="OR" x={432} y={96} active={or1} pal={pal} label="OR₁" />
      <GateShape type="OR" x={578} y={154} active={Maj} pal={pal} label="OR₂" />

      <SignalPill x={338} y={58} val={xy} pal={pal} />
      <SignalPill x={338} y={134} val={yz} pal={pal} />
      <SignalPill x={410} y={212} val={xz} pal={pal} />
      <SignalPill x={496} y={96} val={or1} pal={pal} />

      <InputTerminal x={55} y={46} name="x" val={x} onToggle={() => onToggleInput(0)} pal={pal} />
      <InputTerminal x={55} y={122} name="y" val={y} onToggle={() => onToggleInput(1)} pal={pal} />
      <InputTerminal x={55} y={224} name="z" val={z} onToggle={() => onToggleInput(2)} pal={pal} />
      <OutputLamp x={702} y={154} name="Maj" val={Maj} pal={pal} />
    </svg>
  );
}

/**
 * Interactive SVG Schematic for the Custom 3-Stage Circuit Builder Sandbox
 */
function BuilderSchematicSvg({
  config,
  p,
  q,
  r,
  evalPt,
  onToggleP,
  onToggleQ,
  onToggleR,
  pal,
}: {
  config: CustomCircuitConfig;
  p: Bit;
  q: Bit;
  r: Bit;
  evalPt: { g1: Bit; g2: Bit; g3Raw: Bit; out: Bit };
  onToggleP: () => void;
  onToggleQ: () => void;
  onToggleR: () => void;
  pal: Palette;
}) {
  const resolveVal = (src: Layer2Source): Bit => {
    switch (src) {
      case 'p':
        return p;
      case 'notP':
        return p ? 0 : 1;
      case 'q':
        return q;
      case 'notQ':
        return q ? 0 : 1;
      case 'r':
        return r;
      case 'notR':
        return r ? 0 : 1;
      case '0':
        return 0;
      case '1':
        return 1;
      case 'G1':
        return evalPt.g1;
      case 'G2':
        return evalPt.g2;
    }
  };

  const usesG1 = config.g3InA === 'G1' || config.g3InB === 'G1';
  const usesG2 = config.g3InA === 'G2' || config.g3InB === 'G2';

  const g1A = resolveVal(config.g1InA);
  const g1B = resolveVal(config.g1InB);
  const g2A = resolveVal(config.g2InA);
  const g2B = resolveVal(config.g2InB);
  const g3A = resolveVal(config.g3InA);
  const g3B = resolveVal(config.g3InB);

  const busX: Record<string, number> = { p: 112, q: 134, r: 156 };
  const sourceY = (src: Layer1Source): number => {
    if (src === 'p' || src === 'notP') return 56;
    if (src === 'q' || src === 'notQ') return 128;
    if (src === 'r' || src === 'notR') return 200;
    return 128;
  };
  const sourceBus = (src: Layer1Source): number => {
    if (src === 'p' || src === 'notP') return busX.p;
    if (src === 'q' || src === 'notQ') return busX.q;
    if (src === 'r' || src === 'notR') return busX.r;
    return 184;
  };

  const drawL1Wire = (src: Layer1Source, targetY: number, val: Bit, dimmed: boolean) => {
    if (src === '0' || src === '1') {
      return (
        <g opacity={dimmed ? 0.35 : 1}>
          <WirePath d={`M 188 ${targetY} L 268 ${targetY}`} val={val} pal={pal} />
          <SignalPill x={188} y={targetY} val={val} pal={pal} prefix={src} />
        </g>
      );
    }
    const bx = sourceBus(src);
    const sy = sourceY(src);
    const isInv = src === 'notP' || src === 'notQ' || src === 'notR';
    return (
      <g opacity={dimmed ? 0.35 : 1}>
        <WirePath d={`M ${bx} ${sy} L ${bx} ${targetY} L 268 ${targetY}`} val={val} pal={pal} />
        <circle cx={bx} cy={sy} r={3} fill={val ? pal.wireOn : pal.wireOff} />
        <SignalPill x={222} y={targetY} val={val} pal={pal} prefix={isInv ? sourceLabel(src) : undefined} />
      </g>
    );
  };

  const drawL2Wire = (src: Layer2Source, targetY: number, val: Bit) => {
    if (src === 'G1') {
      return (
        <g>
          <WirePath d={`M 326 74 L 408 74 L 408 ${targetY} L 456 ${targetY}`} val={val} pal={pal} />
          <SignalPill x={372} y={74} val={val} pal={pal} prefix="G₁" />
        </g>
      );
    }
    if (src === 'G2') {
      return (
        <g>
          <WirePath d={`M 326 184 L 408 184 L 408 ${targetY} L 456 ${targetY}`} val={val} pal={pal} />
          <SignalPill x={372} y={184} val={val} pal={pal} prefix="G₂" />
        </g>
      );
    }
    // Direct wire from primary bus or constant into G3
    return (
      <g>
        <WirePath d={`M 382 ${targetY} L 456 ${targetY}`} val={val} pal={pal} dashed />
        <SignalPill x={392} y={targetY} val={val} pal={pal} prefix={sourceLabel(src)} />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 760 256" className="h-auto w-full" role="img" aria-label="Live custom combinational circuit schematic">
      <rect width="760" height="256" rx={10} fill={pal.canvasBg} />
      <pattern id="grid-builder" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M 24 0 L 0 0 0 24" fill="none" stroke={pal.canvasGrid} strokeWidth="0.75" opacity="0.55" />
      </pattern>
      <rect width="760" height="256" rx={10} fill="url(#grid-builder)" />

      {/* Input trunks */}
      <WirePath d={`M 86 56 L ${busX.p} 56`} val={p} pal={pal} />
      <WirePath d={`M 86 128 L ${busX.q} 128`} val={q} pal={pal} />
      <WirePath d={`M 86 200 L ${busX.r} 200`} val={r} pal={pal} />

      {/* Layer 1 Wires */}
      {drawL1Wire(config.g1InA, 62, g1A, !usesG1)}
      {drawL1Wire(config.g1InB, 86, g1B, !usesG1)}
      {drawL1Wire(config.g2InA, 172, g2A, !usesG2)}
      {drawL1Wire(config.g2InB, 196, g2B, !usesG2)}

      {/* Layer 2 Wires */}
      {drawL2Wire(config.g3InA, 116, g3A)}
      {drawL2Wire(config.g3InB, 140, g3B)}

      {/* Output Wire + Optional Inverter */}
      {config.invertOut ? (
        <>
          <WirePath d="M 514 128 L 570 128" val={evalPt.g3Raw} pal={pal} />
          <GateShape type="NOT" x={590} y={128} active={evalPt.out} pal={pal} />
          <WirePath d="M 614 128 L 664 128" val={evalPt.out} pal={pal} />
        </>
      ) : (
        <WirePath d="M 514 128 L 664 128" val={evalPt.out} pal={pal} />
      )}

      {/* Layer 1 Gates */}
      <g opacity={usesG1 ? 1 : 0.38}>
        <GateShape type={config.g1Type} x={294} y={74} active={evalPt.g1} pal={pal} />
        <text
          x={294}
          y={44}
          textAnchor="middle"
          fontFamily="ui-monospace, monospace"
          fontSize="12"
          fontWeight="700"
          fill={pal.muted}
        >
          G₁ {usesG1 ? '' : '(unused)'}
        </text>
      </g>
      <g opacity={usesG2 ? 1 : 0.38}>
        <GateShape type={config.g2Type} x={294} y={184} active={evalPt.g2} pal={pal} />
        <text
          x={294}
          y={222}
          textAnchor="middle"
          fontFamily="ui-monospace, monospace"
          fontSize="12"
          fontWeight="700"
          fill={pal.muted}
        >
          G₂ {usesG2 ? '' : '(unused)'}
        </text>
      </g>

      {/* Layer 2 Output Gate G3 */}
      <GateShape type={config.g3Type} x={484} y={128} active={evalPt.g3Raw} pal={pal} />
      <text
        x={484}
        y={96}
        textAnchor="middle"
        fontFamily="ui-monospace, monospace"
        fontSize="12"
        fontWeight="700"
        fill={pal.muted}
      >
        G₃ (Output)
      </text>

      {/* Primary Input Terminals & Output Lamp */}
      <InputTerminal x={55} y={56} name="p" val={p} onToggle={onToggleP} pal={pal} />
      <InputTerminal x={55} y={128} name="q" val={q} onToggle={onToggleQ} pal={pal} />
      <InputTerminal x={55} y={200} name="r" val={r} onToggle={onToggleR} pal={pal} />
      <OutputLamp x={704} y={128} name="F" val={evalPt.out} pal={pal} />
    </svg>
  );
}

export function LogicGateLab({ isDark = false }: LogicGateLabProps) {
  const [mode, setMode] = useState<LogicLabMode>('simulator');

  // --- Mode 1: Single-Gate Explorer ---
  const [selectedGate, setSelectedGate] = useState<GateType>('NAND');
  const [gateP, setGateP] = useState<Bit>(1);
  const [gateQ, setGateQ] = useState<Bit>(0);

  // --- Mode 2: 8-Preset Circuit Simulator ---
  const [presetId, setPresetId] = useState<SchematicCircuitId>('ticket8Fig');
  const [in0, setIn0] = useState<Bit>(1);
  const [in1, setIn1] = useState<Bit>(0);
  const [in2, setIn2] = useState<Bit>(1);

  // --- Mode 3: Interactive Circuit Builder Sandbox ---
  const [builderConfig, setBuilderConfig] = useState<CustomCircuitConfig>(BUILDER_TEMPLATES[0].config);
  const [bP, setBP] = useState<Bit>(1);
  const [bQ, setBQ] = useState<Bit>(0);
  const [bR, setBR] = useState<Bit>(1);
  const [targetId, setTargetId] = useState<string>('mux');

  const pal = useMemo(() => getSvgPalette(isDark), [isDark]);

  // Explorer derived data
  const gateSpec = SINGLE_GATE_SPECS[selectedGate];
  const gateOut = evalGate(selectedGate, gateP, gateQ);
  const gateNandOut = evalNandSynthesis(selectedGate, gateP, gateQ);
  const gateNorOut = evalNorSynthesis(selectedGate, gateP, gateQ);
  const gateTable = useMemo(() => getSingleGateTruthTable(selectedGate), [selectedGate]);

  // Simulator derived data
  const presetSpec = SCHEMATIC_CIRCUIT_SPECS[presetId];
  const presetEval = useMemo(
    () => evaluateSchematicCircuit(presetId, in0, in1, in2),
    [presetId, in0, in1, in2]
  );
  const presetTable = useMemo(() => getSchematicTruthTable(presetId), [presetId]);

  const handleTogglePresetInput = (idx: 0 | 1 | 2) => {
    if (idx === 0) setIn0((v) => (v === 1 ? 0 : 1));
    else if (idx === 1) setIn1((v) => (v === 1 ? 0 : 1));
    else setIn2((v) => (v === 1 ? 0 : 1));
  };

  // Builder derived data
  const builderEval = useMemo(
    () => evaluateCustomCircuitAt(builderConfig, bP, bQ, bR),
    [builderConfig, bP, bQ, bR]
  );
  const builderAnalysis = useMemo(() => analyzeCustomCircuit(builderConfig), [builderConfig]);
  const activeTarget = useMemo(
    () => EQUIVALENCE_TARGETS.find((t) => t.id === targetId) ?? EQUIVALENCE_TARGETS[0],
    [targetId]
  );
  const eqReport = useMemo(
    () => checkCircuitEquivalence(builderAnalysis.vector, activeTarget.vector),
    [builderAnalysis.vector, activeTarget.vector]
  );

  return (
    <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      {/* Mode Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div
          role="tablist"
          aria-label="Logic gate lab modes"
          className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-950"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'simulator'}
            onClick={() => setMode('simulator')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'simulator'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Circuit Simulator (8 Presets)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'explorer'}
            onClick={() => setMode('explorer')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'explorer'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            Gate Explorer (7 Gates)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'builder'}
            onClick={() => setMode('builder')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'builder'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <GitCompareArrows className="h-3.5 w-3.5" />
            Circuit Builder Sandbox
          </button>
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          Click input pins directly on the schematic or toggle switches to trace live 0 / 1 signals
        </span>
      </div>

      <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
        <b className="text-slate-900 dark:text-slate-100">What to do:</b> the three tabs are three
        different jobs. <b>Circuit Simulator</b> — pick one of the eight preset chips, then flip the
        inputs with the <span className="font-mono">p = 0/1</span> buttons or the input pins drawn on the
        schematic, or click any truth-table row to jump to that combination; the stage cards show every
        intermediate wire and the output card shows HIGH / LOW, which is the line you copy into your
        notes. <b>Gate Explorer</b> — choose a gate, toggle p and q, then read it in this order: the
        plain rule under the schematic, the highlighted truth-table row, and the{' '}
        <b>NAND-only</b> / <b>NOR-only</b> cards whose gate counts are exactly what Ticket 8 asks you to
        reproduce, with the Post-class profile below them. <b>Circuit Builder</b> — load a template or set
        the three gate cards yourself (G₁ and G₂ are fed from p, q, r, their negations or 0/1; G₃ only
        from G₁ and G₂), then watch F(p, q, r), the ANF, the PDNF, the Post classes and the equivalence
        verdict recompute on every change. Pick a different target function when you want to test another
        claim; when the verdict reads <b>NOT EQUIVALENT</b>, press <b>Test Counterexample</b> and the
        switches land on the row that fails. <b>Reset</b> returns the wiring to the 2-to-1 multiplexer.
      </p>

      {/* ==================================================================== */}
      {/* MODE 1: 8-PRESET INTERACTIVE CIRCUIT SCHEMATIC SIMULATOR             */}
      {/* ==================================================================== */}

      {mode === 'simulator' && (
        <div className="space-y-5">
          {/* 8 Preset Selector Strip */}
          <div className="flex flex-wrap gap-1.5">
            {CIRCUIT_PRESET_ORDER.map((id) => {
              const spec = SCHEMATIC_CIRCUIT_SPECS[id];
              const active = presetId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPresetId(id)}
                  className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {spec.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Header Info + Quick Input Switches */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                {presetSpec.kicker} · {presetSpec.gateCount} Gates · Depth {presetSpec.depth}
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                {presetSpec.formula}
              </div>
              <div className="font-mono text-xs text-teal-800 dark:text-teal-300">
                Simplified / Key Property: {presetSpec.simplifiedFormula}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {presetSpec.inputNames.map((name, idx) => {
                const val = idx === 0 ? in0 : idx === 1 ? in1 : in2;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => handleTogglePresetInput(idx as 0 | 1 | 2)}
                    className={`whitespace-nowrap rounded-lg border px-3.5 py-2 font-mono text-xs font-bold transition ${
                      val === 1
                        ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                        : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {name} = {val}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Live Schematic SVG */}
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
            <PresetSchematicSvg
              presetId={presetId}
              wires={presetEval.wires}
              onToggleInput={handleTogglePresetInput}
              pal={pal}
            />
          </div>

          {/* Live Stage Readout Strip */}
          <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {presetEval.stages.map((st) => (
              <div
                key={st.label}
                className={`rounded-lg border p-2.5 text-center font-mono transition ${
                  st.value === 1
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300'
                }`}
              >
                <div className="text-xs opacity-80">{st.label}</div>
                <div className="mt-0.5 text-lg font-bold tabular-nums">{st.value}</div>
              </div>
            ))}
            {presetEval.outputs.map((out) => (
              <div
                key={out.label}
                className={`rounded-lg border p-2.5 text-center font-mono ${
                  out.value === 1
                    ? 'border-teal-500 bg-teal-50 text-teal-900 dark:border-teal-600 dark:bg-teal-950/70 dark:text-teal-200'
                    : 'border-slate-300 bg-slate-50 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <div className="text-xs font-semibold">Output {out.label}</div>
                <div className="mt-0.5 text-lg font-bold tabular-nums">
                  {out.value} ({out.value === 1 ? 'HIGH' : 'LOW'})
                </div>
              </div>
            ))}
          </div>

          <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-slate-100">Circuit Insight:</strong>{' '}
            {presetSpec.insight}
          </p>

          {/* Synchronized Clickable Truth Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-center font-mono text-xs tabular-nums sm:text-sm">
              <thead className="bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                <tr>
                  {presetSpec.inputNames.map((n) => (
                    <th key={n} className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">
                      {n}
                    </th>
                  ))}
                  {presetEval.stages.map((st) => (
                    <th key={st.label} className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">
                      {st.label}
                    </th>
                  ))}
                  {presetEval.outputs.map((out) => (
                    <th key={out.label} className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">
                      Out ({out.label})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                {presetTable.map((row, idx) => {
                  const isCurrent =
                    row.inputs[0] === in0 &&
                    row.inputs[1] === in1 &&
                    (row.inputs.length === 2 || row.inputs[2] === in2);
                  return (
                    <tr
                      key={idx}
                      onClick={() => {
                        setIn0(row.inputs[0]);
                        setIn1(row.inputs[1]);
                        if (row.inputs.length > 2) setIn2(row.inputs[2]);
                      }}
                      className={`cursor-pointer transition ${
                        isCurrent
                          ? 'bg-blue-50 font-bold text-blue-900 dark:bg-blue-950/70 dark:text-blue-200'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      {row.inputs.map((v, i) => (
                        <td key={i} className="px-2.5 py-2">
                          {v}
                        </td>
                      ))}
                      {row.stages.map((st) => (
                        <td key={st.label} className="px-2.5 py-2">
                          {st.value}
                        </td>
                      ))}
                      {row.outputs.map((out) => (
                        <td
                          key={out.label}
                          className={`px-2.5 py-2 font-bold ${
                            out.value === 1
                              ? 'text-teal-700 dark:text-teal-300'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {out.value}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODE 2: 7-GATE EXPLORER & UNIVERSAL NAND / NOR BASIS SYNTHESIS       */}
      {/* ==================================================================== */}
      {mode === 'explorer' && (
        <div className="space-y-5">
          {/* 7 Gate Selector Strip */}
          <div className="flex flex-wrap gap-1.5">
            {GATE_ORDER.map((g) => {
              const active = selectedGate === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setSelectedGate(g)}
                  className={`whitespace-nowrap rounded-lg border px-3.5 py-1.5 font-mono text-xs font-bold transition ${
                    active
                      ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {g} ({SINGLE_GATE_SPECS[g].symbol})
                </button>
              );
            })}
          </div>

          <div className="grid items-stretch gap-5 lg:grid-cols-[1.25fr_1fr]">
            {/* Left Stage: Interactive Gate Schematic */}
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-slate-50">
                    {gateSpec.name}
                  </h3>
                  <div className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                    {gateSpec.formula}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGateP((v) => (v === 1 ? 0 : 1))}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition ${
                      gateP === 1
                        ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                        : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    p = {gateP}
                  </button>
                  {gateSpec.arity === 2 && (
                    <button
                      type="button"
                      onClick={() => setGateQ((v) => (v === 1 ? 0 : 1))}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition ${
                        gateQ === 1
                          ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                          : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      q = {gateQ}
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                <svg viewBox="0 0 460 190" className="h-auto w-full" role="img" aria-label={`Interactive ${gateSpec.name} schematic`}>
                  <rect width="460" height="190" rx="8" fill={pal.canvasBg} />
                  <pattern id="grid-explorer" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke={pal.canvasGrid} strokeWidth="0.7" opacity="0.55" />
                  </pattern>
                  <rect width="460" height="190" rx="8" fill="url(#grid-explorer)" />

                  {gateSpec.arity === 1 ? (
                    <>
                      <WirePath d="M 102 95 L 200 95" val={gateP} pal={pal} />
                      <WirePath d="M 262 95 L 352 95" val={gateOut} pal={pal} />
                      <GateShape type="NOT" x={230} y={95} active={gateOut} pal={pal} scale={1.35} />
                      <InputTerminal
                        x={66}
                        y={95}
                        name="p"
                        val={gateP}
                        onToggle={() => setGateP((v) => (v === 1 ? 0 : 1))}
                        pal={pal}
                      />
                    </>
                  ) : (
                    <>
                      <WirePath d="M 102 68 L 194 68" val={gateP} pal={pal} />
                      <WirePath d="M 102 122 L 194 122" val={gateQ} pal={pal} />
                      <WirePath d="M 268 95 L 352 95" val={gateOut} pal={pal} />
                      <GateShape type={selectedGate} x={230} y={95} active={gateOut} pal={pal} scale={1.35} />
                      <InputTerminal
                        x={66}
                        y={68}
                        name="p"
                        val={gateP}
                        onToggle={() => setGateP((v) => (v === 1 ? 0 : 1))}
                        pal={pal}
                      />
                      <InputTerminal
                        x={66}
                        y={122}
                        name="q"
                        val={gateQ}
                        onToggle={() => setGateQ((v) => (v === 1 ? 0 : 1))}
                        pal={pal}
                      />
                    </>
                  )}
                  <OutputLamp x={396} y={95} name="Y" val={gateOut} pal={pal} />
                </svg>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-slate-100">Rule:</strong> {gateSpec.plainRule}{' '}
                {gateSpec.hardwareNote}
              </p>
            </div>

            {/* Right Panel: Live Truth Table + Universal Basis Synthesis */}
            <div className="flex flex-col justify-between gap-4">
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full border-collapse text-center font-mono text-xs tabular-nums">
                  <thead className="bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                    <tr>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">p</th>
                      {gateSpec.arity === 2 && (
                        <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">q</th>
                      )}
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                        {gateSpec.symbol}
                      </th>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {gateTable.map((row, idx) => {
                      const active =
                        row.p === gateP && (gateSpec.arity === 1 || row.q === gateQ);
                      return (
                        <tr
                          key={idx}
                          onClick={() => {
                            setGateP(row.p);
                            if (row.q !== undefined) setGateQ(row.q);
                          }}
                          className={`cursor-pointer transition ${
                            active
                              ? 'bg-blue-50 font-bold text-blue-900 dark:bg-blue-950/70 dark:text-blue-200'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <td className="px-3 py-2">{row.p}</td>
                          {gateSpec.arity === 2 && <td className="px-3 py-2">{row.q}</td>}
                          <td className="px-3 py-2 font-bold text-teal-700 dark:text-teal-300">
                            {row.out}
                          </td>
                          <td className="px-3 py-2 text-xs">
                            {row.out === 1 ? 'HIGH (1)' : 'LOW (0)'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Universal Gate Realizations (NAND-Only & NOR-Only) */}
              <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  Universal Gate Synthesis (Ticket 8 &amp; Post’s Theorem)
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
                    <span>NAND-Only ({gateSpec.nandCount} {gateSpec.nandCount === 1 ? 'gate' : 'gates'})</span>
                    <span className="font-mono text-teal-700 dark:text-teal-300">
                      Eval = {gateNandOut} {gateNandOut === gateOut ? '✓' : '✗'}
                    </span>
                  </div>
                  <div className="mt-1 break-words font-mono text-xs text-slate-800 dark:text-slate-200">
                    {gateSpec.nandFormula}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-violet-700 dark:text-violet-400">
                    <span>NOR-Only ({gateSpec.norCount} {gateSpec.norCount === 1 ? 'gate' : 'gates'})</span>
                    <span className="font-mono text-teal-700 dark:text-teal-300">
                      Eval = {gateNorOut} {gateNorOut === gateOut ? '✓' : '✗'}
                    </span>
                  </div>
                  <div className="mt-1 break-words font-mono text-xs text-slate-800 dark:text-slate-200">
                    {gateSpec.norFormula}
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <strong className="text-slate-800 dark:text-slate-200">Post Class Profile:</strong>{' '}
                  {gateSpec.postNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODE 3: INTERACTIVE CUSTOM CIRCUIT BUILDER & EQUIVALENCE CHECKER     */}
      {/* ==================================================================== */}
      {mode === 'builder' && (
        <div className="space-y-5">
          {/* Starter Templates Row */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-0.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                Templates:
              </span>
              {BUILDER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setBuilderConfig(tpl.config);
                    if (tpl.id === 'mux') setTargetId('mux');
                    else if (tpl.id === 'parity3') setTargetId('parityOdd');
                    else if (tpl.id === 'allEqual') setTargetId('allEqual');
                    else if (tpl.id === 'ticket8Nand') setTargetId('ticket8Exam');
                    else if (tpl.id === 'xorFromNand') setTargetId('xor2');
                    else if (tpl.id === 'test3Min') setTargetId('test3');
                  }}
                  className="whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:bg-blue-950/50 dark:hover:text-blue-300"
                >
                  {tpl.name}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setBuilderConfig(BUILDER_TEMPLATES[0].config)}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            A template loads a ready-made wiring — it rewrites all six gate columns below and points the
            equivalence checker at the function that template is meant to build. “Reset” returns to the
            2-to-1 multiplexer.
          </p>

          {/* Live Formula Bar + Test Switches */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
            <div>
              <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                Your Custom Circuit · {builderAnalysis.formulaInfo.activeGateCount} Active Gates · Vector α(F) = (
                {builderAnalysis.vector.join('')})
              </div>
              <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                F(p, q, r) = {builderAnalysis.formulaInfo.fullFormula}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {(
                [
                  { label: 'p', val: bP, toggle: () => setBP((v) => (v === 1 ? 0 : 1)) },
                  { label: 'q', val: bQ, toggle: () => setBQ((v) => (v === 1 ? 0 : 1)) },
                  { label: 'r', val: bR, toggle: () => setBR((v) => (v === 1 ? 0 : 1)) },
                ] as const
              ).map((sw) => (
                <button
                  key={sw.label}
                  type="button"
                  onClick={sw.toggle}
                  className={`whitespace-nowrap rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition ${
                    sw.val === 1
                      ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                      : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {sw.label} = {sw.val}
                </button>
              ))}
            </div>
          </div>

          {/* Live Builder Schematic SVG */}
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
            <BuilderSchematicSvg
              config={builderConfig}
              p={bP}
              q={bQ}
              r={bR}
              evalPt={builderEval}
              onToggleP={() => setBP((v) => (v === 1 ? 0 : 1))}
              onToggleQ={() => setBQ((v) => (v === 1 ? 0 : 1))}
              onToggleR={() => setBR((v) => (v === 1 ? 0 : 1))}
              pal={pal}
            />
          </div>

          {/* 3-Column Gate Wiring Deck */}
          <p className="text-xs text-slate-600 dark:text-slate-400">
            The three selects in each card are the wiring: choose the gate, then what feeds its two
            inputs. G₁ and G₂ take p, q, r, their negations or the constants 0/1; G₃ can only be fed by
            G₁ and G₂. The live schematic and F(p, q, r) update as you change them.
          </p>
          <div className="grid gap-3 md:grid-cols-3">
            {/* Gate G1 Controls */}
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
                <span>Layer 1 · Gate G₁</span>
                <span className="font-mono text-teal-700 dark:text-teal-300">
                  out = {builderEval.g1}
                </span>
              </div>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Gate
                  <select
                    aria-label="Gate G1 type"
                    value={builderConfig.g1Type}
                    onChange={(e) =>
                      setBuilderConfig((c) => ({ ...c, g1Type: e.target.value as BinaryGateType }))
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {BINARY_GATES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Input 1
                  <select
                    aria-label="Gate G1 input A"
                    value={builderConfig.g1InA}
                    onChange={(e) =>
                      setBuilderConfig((c) => ({ ...c, g1InA: e.target.value as Layer1Source }))
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {LAYER1_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Input 2
                  <select
                    aria-label="Gate G1 input B"
                    value={builderConfig.g1InB}
                    onChange={(e) =>
                      setBuilderConfig((c) => ({ ...c, g1InB: e.target.value as Layer1Source }))
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {LAYER1_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* Gate G2 Controls */}
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
                <span>Layer 1 · Gate G₂</span>
                <span className="font-mono text-teal-700 dark:text-teal-300">
                  out = {builderEval.g2}
                </span>
              </div>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Gate
                  <select
                    aria-label="Gate G2 type"
                    value={builderConfig.g2Type}
                    onChange={(e) =>
                      setBuilderConfig((c) => ({ ...c, g2Type: e.target.value as BinaryGateType }))
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {BINARY_GATES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Input 1
                  <select
                    aria-label="Gate G2 input A"
                    value={builderConfig.g2InA}
                    onChange={(e) =>
                      setBuilderConfig((c) => ({ ...c, g2InA: e.target.value as Layer1Source }))
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {LAYER1_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Input 2
                  <select
                    aria-label="Gate G2 input B"
                    value={builderConfig.g2InB}
                    onChange={(e) =>
                      setBuilderConfig((c) => ({ ...c, g2InB: e.target.value as Layer1Source }))
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {LAYER1_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* Gate G3 Output Controls */}
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
                <span>Layer 2 · Output Gate G₃</span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                  <input
                    type="checkbox"
                    checked={builderConfig.invertOut}
                    onChange={(e) =>
                      setBuilderConfig((c) => ({ ...c, invertOut: e.target.checked }))
                    }
                    className="rounded accent-blue-700"
                  />
                  Invert ¬F
                </label>
              </div>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Gate
                  <select
                    aria-label="Output Gate G3 type"
                    value={builderConfig.g3Type}
                    onChange={(e) =>
                      setBuilderConfig((c) => ({ ...c, g3Type: e.target.value as BinaryGateType }))
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {BINARY_GATES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Input 1
                  <select
                    aria-label="Output Gate G3 input A"
                    value={builderConfig.g3InA}
                    onChange={(e) =>
                      setBuilderConfig((c) => ({ ...c, g3InA: e.target.value as Layer2Source }))
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {LAYER2_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Input 2
                  <select
                    aria-label="Output Gate G3 input B"
                    value={builderConfig.g3InB}
                    onChange={(e) =>
                      setBuilderConfig((c) => ({ ...c, g3InB: e.target.value as Layer2Source }))
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {LAYER2_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </div>

          {/* Live Equivalence Verifier + Canonical Forms */}
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Equivalence Checker */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="builder-target"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100"
                >
                  <Sparkles className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                  Verify Circuit Equivalence Against Target
                </label>
              </div>
              <select
                id="builder-target"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {EQUIVALENCE_TARGETS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Your wiring is compared with this target function on all 8 input rows. Change the target
                here, or load a template at the top to set the wiring and the target together.
              </p>

              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-xs ${
                  eqReport.equivalent
                    ? 'border-teal-300 bg-teal-50 text-teal-900 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200'
                    : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  {eqReport.equivalent ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                  )}
                  <span>
                    {eqReport.equivalent
                      ? `EQUIVALENT — Matches ${activeTarget.formula} on all 8/8 rows!`
                      : `NOT EQUIVALENT — ${eqReport.matchedRows}/8 rows match (differs at p=${eqReport.firstCounterexample?.p}, q=${eqReport.firstCounterexample?.q}, r=${eqReport.firstCounterexample?.r})`}
                  </span>
                </div>
                {eqReport.firstCounterexample && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!eqReport.firstCounterexample) return;
                      setBP(eqReport.firstCounterexample.p);
                      setBQ(eqReport.firstCounterexample.q);
                      setBR(eqReport.firstCounterexample.r);
                    }}
                    className="whitespace-nowrap rounded-md border border-amber-400 bg-white px-2.5 py-1 font-mono text-xs font-bold text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-slate-800"
                  >
                    Test Counterexample
                  </button>
                )}
              </div>
            </div>

            {/* Auto-Derived Algebraic Forms */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-950/60">
              <div className="font-bold text-slate-900 dark:text-slate-100">
                Auto-Derived Canonical Forms &amp; Post Classes (in variables x=p, y=q, z=r)
              </div>
              <div className="font-mono text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-slate-100">Zhegalkin ANF:</strong>{' '}
                {builderAnalysis.booleanAnalysis.anf} (deg = {builderAnalysis.booleanAnalysis.anfDegree})
              </div>
              <div className="break-words font-mono text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-slate-100">PDNF:</strong>{' '}
                {builderAnalysis.booleanAnalysis.pdnf}
              </div>
              <div className="font-mono text-slate-600 dark:text-slate-400">
                <strong className="text-slate-900 dark:text-slate-100">Post Classes:</strong>{' '}
                {[
                  builderAnalysis.booleanAnalysis.postClasses.T0 && 'T₀',
                  builderAnalysis.booleanAnalysis.postClasses.T1 && 'T₁',
                  builderAnalysis.booleanAnalysis.postClasses.S && 'S',
                  builderAnalysis.booleanAnalysis.postClasses.M && 'M',
                  builderAnalysis.booleanAnalysis.postClasses.L && 'L',
                ]
                  .filter(Boolean)
                  .join(', ') || 'None (Functionally Complete alone!)'}
              </div>
            </div>
          </div>

          {/* Clickable 8-Row Truth Table comparing Custom Circuit vs Target */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-center font-mono text-xs tabular-nums">
              <thead className="bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                <tr>
                  <th className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">p</th>
                  <th className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">q</th>
                  <th className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">r</th>
                  <th className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">G₁</th>
                  <th className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">G₂</th>
                  <th className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">Your F</th>
                  <th className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">Target</th>
                  <th className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">Match</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                {builderAnalysis.rows.map((row, idx) => {
                  const isCurrent = row.p === bP && row.q === bQ && row.r === bR;
                  const targetBit = activeTarget.vector[idx];
                  const matches = row.out === targetBit;
                  return (
                    <tr
                      key={idx}
                      onClick={() => {
                        setBP(row.p);
                        setBQ(row.q);
                        setBR(row.r);
                      }}
                      className={`cursor-pointer transition ${
                        isCurrent
                          ? 'bg-blue-50 font-bold text-blue-900 dark:bg-blue-950/70 dark:text-blue-200'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <td className="px-2.5 py-1.5">{row.p}</td>
                      <td className="px-2.5 py-1.5">{row.q}</td>
                      <td className="px-2.5 py-1.5">{row.r}</td>
                      <td className="px-2.5 py-1.5">{row.g1}</td>
                      <td className="px-2.5 py-1.5">{row.g2}</td>
                      <td className="px-2.5 py-1.5 font-bold text-teal-700 dark:text-teal-300">
                        {row.out}
                      </td>
                      <td className="px-2.5 py-1.5">{targetBit}</td>
                      <td
                        className={`px-2.5 py-1.5 font-bold ${
                          matches
                            ? 'text-teal-700 dark:text-teal-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {matches ? '✓' : '✗'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
