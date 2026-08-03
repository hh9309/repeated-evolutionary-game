import React, { useState, useEffect, useRef } from 'react';
import { PayoffMatrix } from '../types';
import { calculatePhaseAnalysisData } from '../utils/gameTheory';
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Activity,
  Layers,
  Zap,
  Compass,
  TrendingUp,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { MathTex } from './MathTex';
import { MathConceptTooltip } from './MathConceptTooltip';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  AreaChart,
  Area,
} from 'recharts';

interface PhaseAnalysisPanelProps {
  matrix: PayoffMatrix;
  discountFactor: number;
  setDiscountFactor: (d: number) => void;
}

export const PhaseAnalysisPanel: React.FC<PhaseAnalysisPanelProps> = ({
  matrix,
  discountFactor,
  setDiscountFactor,
}) => {
  const [activeTab, setActiveTab] = useState<'polygon' | 'transition' | 'replicator'>('polygon');

  // Animation sweep state
  const [isPlayingSweep, setIsPlayingSweep] = useState<boolean>(false);
  const [sweepSpeed, setSweepSpeed] = useState<number>(1);
  const animFrameRef = useRef<number | null>(null);

  // 1D Replicator simulation initial ratio
  const [initialCoopRatio, setInitialCoopRatio] = useState<number>(0.5);

  const phaseData = calculatePhaseAnalysisData(matrix, discountFactor);

  // Auto-sweep delta animation loop
  useEffect(() => {
    if (!isPlayingSweep) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    let lastTime = performance.now();
    const animateSweep = (time: number) => {
      const deltaT = (time - lastTime) / 1000;
      lastTime = time;

      setDiscountFactor((prev) => {
        let next = prev + deltaT * 0.15 * sweepSpeed;
        if (next > 0.99) {
          next = 0.05; // Reset loop
        }
        return Number(next.toFixed(3));
      });

      animFrameRef.current = requestAnimationFrame(animateSweep);
    };

    animFrameRef.current = requestAnimationFrame(animateSweep);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlayingSweep, sweepSpeed, setDiscountFactor]);

  // SVG Coordinates Transformation Helper for 2D Payoff Polygon (x: v1, y: v2)
  // Map domain [minVal, maxVal] to SVG pixels [padding, svgSize - padding]
  const svgSize = 340;
  const padding = 45;
  const minV = phaseData.minVal;
  const maxV = phaseData.maxVal;

  const toSvgX = (v1: number) => {
    return padding + ((v1 - minV) / (maxV - minV)) * (svgSize - 2 * padding);
  };

  const toSvgY = (v2: number) => {
    // Invert Y for SVG canvas
    return svgSize - (padding + ((v2 - minV) / (maxV - minV)) * (svgSize - 2 * padding));
  };

  // Polygon points
  const pRR = { x: toSvgX(matrix.R), y: toSvgY(matrix.R) };
  const pTS = { x: toSvgX(matrix.T), y: toSvgY(matrix.S) };
  const pPP = { x: toSvgX(matrix.P), y: toSvgY(matrix.P) };
  const pST = { x: toSvgX(matrix.S), y: toSvgY(matrix.T) };

  const polygonPath = `${pRR.x},${pRR.y} ${pTS.x},${pTS.y} ${pPP.x},${pPP.y} ${pST.x},${pST.y}`;

  // Individual rationality sub-polygon (Points strictly >= (P,P))
  const irPolygonPath = `${pRR.x},${pRR.y} ${pTS.x},${pTS.y} ${pPP.x},${pPP.y}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-indigo-500/20 text-indigo-300 rounded-lg border border-indigo-500/30">
              <Compass className="w-5 h-5" />
            </span>
            <h3 className="text-lg font-extrabold tracking-tight">
              演化相位分析与可行解结构 (Phase & Equilibrium Analysis)
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-500 text-white shadow-xs">
              Phase Dynamics
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
            基于无名氏定理 (Folk Theorem) 剖析二维收益空间相界、折现率临界演化变迁，以及复制者动力学矢量流场。
          </p>
        </div>

        {/* Dynamic Phase Status Pill */}
        <div className="flex items-center space-x-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/15">
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">
              当前相位状态 (Current Phase)
            </div>
            <div className="text-sm font-black text-amber-300 font-mono">
              {phaseData.phaseTitle}
            </div>
          </div>
          <span className="relative flex h-3 w-3">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              phaseData.currentPhase === 'robust' ? 'bg-emerald-400' : phaseData.currentPhase === 'conditional' ? 'bg-amber-400' : 'bg-rose-400'
            }`}></span>
            <span className={`relative inline-flex rounded-full h-3 w-3 ${
              phaseData.currentPhase === 'robust' ? 'bg-emerald-500' : phaseData.currentPhase === 'conditional' ? 'bg-amber-500' : 'bg-rose-500'
            }`}></span>
          </span>
        </div>
      </div>

      {/* Navigation Sub-Tabs & Controls */}
      <div className="bg-slate-50 p-4 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Tab Buttons */}
        <div className="flex items-center space-x-1 bg-white p-1 rounded-xl border border-slate-200 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('polygon')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'polygon'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>2D 收益空间相位凸包</span>
          </button>

          <button
            onClick={() => setActiveTab('transition')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'transition'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>δ 折现相变扫频</span>
          </button>

          <button
            onClick={() => setActiveTab('replicator')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'replicator'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>1D 复制者动力学流场</span>
          </button>
        </div>

        {/* Live Delta Sweep Animation Bar */}
        <div className="flex items-center space-x-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 text-xs w-full sm:w-auto justify-between sm:justify-start">
          <button
            onClick={() => setIsPlayingSweep(!isPlayingSweep)}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center space-x-1 transition cursor-pointer ${
              isPlayingSweep
                ? 'bg-amber-500 text-white hover:bg-amber-600'
                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
            }`}
          >
            {isPlayingSweep ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>暂停演化</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>自动扫描演化</span>
              </>
            )}
          </button>

          <div className="flex items-center space-x-1 text-slate-500 font-mono text-[11px]">
            <span>速度:</span>
            {[1, 2, 4].map((spd) => (
              <button
                key={spd}
                onClick={() => setSweepSpeed(spd)}
                className={`px-1.5 py-0.5 rounded font-bold transition cursor-pointer ${
                  sweepSpeed === spd
                    ? 'bg-slate-800 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Tab Panels Content */}
      <div className="p-6">
        {/* ==================================================================== */}
        {/* TAB 1: 2D PAYOFF CONVEX HULL & FOLK THEOREM REGION                   */}
        {/* ==================================================================== */}
        {activeTab === 'polygon' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* SVG Interactive Canvas */}
            <div className="lg:col-span-6 flex flex-col items-center justify-center bg-slate-900 p-4 rounded-2xl border border-slate-800 relative">
              <div className="absolute top-3 left-3 text-[11px] font-mono text-slate-400 flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>2D Phase Space: (v₁, v₂) Payoff Region</span>
              </div>

              <svg
                width={svgSize}
                height={svgSize}
                className="overflow-visible my-4"
              >
                <defs>
                  {/* Gradient for Feasible Payoff Polygon */}
                  <linearGradient id="polyGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.15" />
                  </linearGradient>

                  {/* Gradient for Sustainable Folk Theorem Region */}
                  <linearGradient id="irGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#059669" stopOpacity="0.35" />
                  </linearGradient>

                  {/* Glow filter */}
                  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {/* Grid Lines */}
                {Array.from({ length: 5 }).map((_, i) => {
                  const val = minV + ((maxV - minV) / 4) * i;
                  const x = toSvgX(val);
                  const y = toSvgY(val);
                  return (
                    <g key={i}>
                      <line
                        x1={x}
                        y1={padding}
                        x2={x}
                        y2={svgSize - padding}
                        stroke="#334155"
                        strokeDasharray="2 2"
                        strokeWidth="1"
                      />
                      <line
                        x1={padding}
                        y1={y}
                        x2={svgSize - padding}
                        y2={y}
                        stroke="#334155"
                        strokeDasharray="2 2"
                        strokeWidth="1"
                      />
                      {/* X Axis Label */}
                      <text
                        x={x}
                        y={svgSize - padding + 16}
                        fill="#94a3b8"
                        fontSize="10"
                        fontFamily="monospace"
                        textAnchor="middle"
                      >
                        {val.toFixed(1)}
                      </text>
                      {/* Y Axis Label */}
                      <text
                        x={padding - 10}
                        y={y + 3}
                        fill="#94a3b8"
                        fontSize="10"
                        fontFamily="monospace"
                        textAnchor="end"
                      >
                        {val.toFixed(1)}
                      </text>
                    </g>
                  );
                })}

                {/* Axes Lines */}
                <line
                  x1={padding}
                  y1={svgSize - padding}
                  x2={svgSize - padding + 10}
                  y2={svgSize - padding}
                  stroke="#64748b"
                  strokeWidth="2"
                />
                <line
                  x1={padding}
                  y1={padding - 10}
                  x2={padding}
                  y2={svgSize - padding}
                  stroke="#64748b"
                  strokeWidth="2"
                />
                <text
                  x={svgSize - padding + 10}
                  y={svgSize - padding + 14}
                  fill="#cbd5e1"
                  fontSize="11"
                  fontWeight="bold"
                >
                  v₁
                </text>
                <text
                  x={padding - 5}
                  y={padding - 14}
                  fill="#cbd5e1"
                  fontSize="11"
                  fontWeight="bold"
                >
                  v₂
                </text>

                {/* Nash Threat Level Lines (v1 = P, v2 = P) */}
                <line
                  x1={pPP.x}
                  y1={padding}
                  x2={pPP.x}
                  y2={svgSize - padding}
                  stroke="#f43f5e"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <line
                  x1={padding}
                  y1={pPP.y}
                  x2={svgSize - padding}
                  y2={pPP.y}
                  stroke="#f43f5e"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />

                {/* Outer Convex Hull Polygon */}
                <polygon
                  points={polygonPath}
                  fill="url(#polyGradient)"
                  stroke="#6366f1"
                  strokeWidth="2.5"
                />

                {/* Sustainable Folk Region (P1 >= P and P2 >= P) */}
                {phaseData.currentPhase !== 'collapse' && (
                  <polygon
                    points={irPolygonPath}
                    fill="url(#irGradient)"
                    stroke="#10b981"
                    strokeWidth="2"
                    filter="url(#glow)"
                    className="transition-all duration-300"
                  />
                )}

                {/* Polygon Vertices Points */}
                {/* (R, R) */}
                <circle cx={pRR.x} cy={pRR.y} r="6" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                <text x={pRR.x + 8} y={pRR.y - 8} fill="#34d399" fontSize="11" fontWeight="bold">
                  (R,R)={matrix.R}
                </text>

                {/* (T, S) */}
                <circle cx={pTS.x} cy={pTS.y} r="5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                <text x={pTS.x + 8} y={pTS.y + 4} fill="#fbbf24" fontSize="10" fontFamily="monospace">
                  (T,S)=({matrix.T},{matrix.S})
                </text>

                {/* (P, P) */}
                <circle cx={pPP.x} cy={pPP.y} r="6" fill="#f43f5e" stroke="#ffffff" strokeWidth="2" />
                <text x={pPP.x - 45} y={pPP.y + 16} fill="#fb7185" fontSize="11" fontWeight="bold">
                  Nash (P,P)={matrix.P}
                </text>

                {/* (S, T) */}
                <circle cx={pST.x} cy={pST.y} r="5" fill="#a855f7" stroke="#ffffff" strokeWidth="1.5" />
                <text x={pST.x - 65} y={pST.y - 8} fill="#c084fc" fontSize="10" fontFamily="monospace">
                  (S,T)=({matrix.S},{matrix.T})
                </text>
              </svg>

              {/* Legend overlay */}
              <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-300 font-medium">
                <span className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded bg-indigo-500/40 border border-indigo-400 inline-block"></span>
                  <span>可行收益凸包 (Feasible Hull)</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded bg-emerald-500/70 border border-emerald-400 inline-block"></span>
                  <span>无名氏定理可维持均衡相区 (Folk Area)</span>
                </span>
              </div>
            </div>

            {/* Explanation & Math Cards */}
            <div className="lg:col-span-6 space-y-4">
              <div className={`p-4 rounded-xl border text-xs leading-relaxed ${phaseData.phaseColor}`}>
                <div className="font-extrabold text-sm mb-1 flex items-center justify-between">
                  <span className="flex items-center space-x-1.5">
                    {phaseData.currentPhase === 'robust' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : phaseData.currentPhase === 'conditional' ? (
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                    ) : (
                      <Info className="w-4 h-4 text-rose-600" />
                    )}
                    <span>{phaseData.phaseTitle}</span>
                  </span>
                  <span className="font-mono text-xs font-bold">
                    δ = {discountFactor}
                  </span>
                </div>
                <div>{phaseData.phaseDesc}</div>
              </div>

              {/* Dynamic Metrics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <div className="text-[11px] text-slate-500 font-bold">冷酷触发阈值 δ*Grim</div>
                  <div className="text-lg font-black text-indigo-700 font-mono mt-0.5">
                    {phaseData.thresholds.deltaGrim.toFixed(3)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    公式: (T - R) / (T - P)
                  </div>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <div className="text-[11px] text-slate-500 font-bold">针锋相对阈值 δ*TFT</div>
                  <div className="text-lg font-black text-indigo-700 font-mono mt-0.5">
                    {phaseData.thresholds.deltaTFT.toFixed(3)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    公式: max((T-R)/(R-P), (T-R)/(T-P))
                  </div>
                </div>
              </div>

              {/* Deep Game-Theoretic Insight */}
              <div className="p-4 bg-indigo-50/70 rounded-xl border border-indigo-100 text-xs text-indigo-950 space-y-2">
                <div className="font-bold text-indigo-900 flex items-center space-x-1">
                  <Zap className="w-4 h-4 text-indigo-600" />
                  <span>相位图几何原理 (Geometric Principle of Folk Theorem)</span>
                </div>
                <div className="text-[11px] leading-relaxed text-indigo-900/90">
                  单次博弈的纳什均衡点 (P, P) 是博弈方的<strong>威胁点 (Minimax Point)</strong>。重复博弈中，只要
                  <MathTex tex="\delta \ge \delta^*" inline={true} />，任何收益高于 (P, P) 的凸包内部点均可作为某个策略组合（如长期合作）的
                  <MathConceptTooltip conceptKey="spe">子博弈完美均衡 (SPE)</MathConceptTooltip>。
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 2: DELTA PHASE TRANSITION CHART & SWEEP ANIMATION                */}
        {/* ==================================================================== */}
        {activeTab === 'transition' && (
          <div className="space-y-6">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-indigo-600" />
                  <span>折扣因子 δ 相变扫频曲线 (Discount Factor Phase Diagram)</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  横轴为折扣因子 δ (0.05 ~ 0.99)，纵轴为可维持合作区面积与策略稳定性。
                </p>
              </div>

              {/* Slider inside Chart Tab */}
              <div className="flex items-center space-x-3 bg-white px-3 py-2 rounded-xl border border-slate-200">
                <span className="text-xs font-bold text-slate-600 shrink-0">当前 δ:</span>
                <input
                  type="range"
                  min="0.05"
                  max="0.99"
                  step="0.01"
                  value={discountFactor}
                  onChange={(e) => setDiscountFactor(parseFloat(e.target.value))}
                  className="w-32 accent-indigo-600 cursor-pointer"
                />
                <span className="font-mono font-black text-indigo-600 text-sm">
                  {discountFactor}
                </span>
              </div>
            </div>

            {/* Recharts Area & Line Chart */}
            <div className="h-72 w-full bg-white p-2 rounded-xl border border-slate-100 shadow-2xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={phaseData.deltaCurveData}>
                  <defs>
                    <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="delta"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    label={{
                      value: '折扣因子 δ (Discount Factor)',
                      position: 'insideBottom',
                      offset: -5,
                      style: { fontSize: '11px', fill: '#475569' },
                    }}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    domain={[0, 105]}
                    label={{
                      value: '可维持合作相区占比 (%)',
                      angle: -90,
                      position: 'insideLeft',
                      style: { fontSize: '11px', fill: '#475569' },
                    }}
                  />
                  <Tooltip
                    formatter={(value: any, name: any) => [
                      `${value}%`,
                      name === 'areaRatio'
                        ? '合作相区面积比'
                        : name === 'grimStable'
                        ? 'Grim 稳健度'
                        : 'TFT 稳健度',
                    ]}
                  />

                  {/* Reference Vertical Line for current delta */}
                  <ReferenceLine
                    x={discountFactor}
                    stroke="#dc2626"
                    strokeWidth={2}
                    label={{
                      value: `当前 δ=${discountFactor}`,
                      fill: '#dc2626',
                      fontSize: 10,
                      fontWeight: 'bold',
                      position: 'top',
                    }}
                  />

                  {/* Reference Lines for Thresholds */}
                  <ReferenceLine
                    x={Number(phaseData.thresholds.deltaGrim.toFixed(2))}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    label={{
                      value: `δ*Grim=${phaseData.thresholds.deltaGrim.toFixed(2)}`,
                      fill: '#d97706',
                      fontSize: 10,
                    }}
                  />

                  <ReferenceLine
                    x={Number(phaseData.thresholds.deltaTFT.toFixed(2))}
                    stroke="#10b981"
                    strokeDasharray="4 4"
                    label={{
                      value: `δ*TFT=${phaseData.thresholds.deltaTFT.toFixed(2)}`,
                      fill: '#059669',
                      fontSize: 10,
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="areaRatio"
                    name="areaRatio"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    fill="url(#areaGradient)"
                  />
                  <Line
                    type="stepAfter"
                    dataKey="grimStable"
                    name="grimStable"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="stepAfter"
                    dataKey="tftStable"
                    name="tftStable"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 3: 1D REPLICATOR PHASE DYNAMICS                                  */}
        {/* ==================================================================== */}
        {activeTab === 'replicator' && (
          <div className="space-y-6">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h4 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span>一维复制者动态矢量图 (1D Replicator Phase Portrait)</span>
              </h4>
              <div className="text-xs text-slate-500 mt-1">
                描述群体中合作者比例 <MathTex tex="x \in [0, 1]" inline={true} /> 的演化微分方程 <MathTex tex="\dot{x} = x(1-x)[f_C(x) - f_D(x)]" inline={true} />。
              </div>

              {/* Slider for Initial Ratio */}
              <div className="mt-4 flex flex-col sm:flex-row items-center justify-between bg-white p-3 rounded-xl border border-slate-200 gap-3">
                <div className="flex items-center space-x-2 text-xs font-bold text-slate-700">
                  <Sliders className="w-4 h-4 text-indigo-600" />
                  <span>设定初始合作者比例 (Initial Cooperator Ratio x₀):</span>
                </div>
                <div className="flex items-center space-x-3 w-full sm:w-auto">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={initialCoopRatio}
                    onChange={(e) => setInitialCoopRatio(parseFloat(e.target.value))}
                    className="w-48 accent-emerald-600 cursor-pointer"
                  />
                  <span className="font-mono font-bold text-emerald-700 text-sm">
                    {(initialCoopRatio * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Replicator Visual Phase Arrow Axis */}
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
              <div className="text-xs text-slate-300 font-bold flex items-center justify-between">
                <span>演化矢量方向 (Evolution Vector Field)</span>
                <span className="font-mono text-rose-400 font-semibold">
                  单次囚徒困境: 箭号始终指向背叛槽位 (x=0)
                </span>
              </div>

              {/* Visual 1D Axis Container */}
              <div className="relative py-8 px-4">
                {/* Main Axis Line */}
                <div className="w-full h-2 bg-slate-700 rounded-full relative">
                  {/* Dynamic Progress Indicator */}
                  <div
                    className="absolute top-0 left-0 h-2 bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${initialCoopRatio * 100}%` }}
                  ></div>

                  {/* Marker for Current x0 */}
                  <div
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white border-2 border-emerald-500 shadow-md flex items-center justify-center font-mono text-[10px] font-black text-slate-900 cursor-pointer"
                    style={{ left: `${initialCoopRatio * 100}%` }}
                  >
                    x₀
                  </div>
                </div>

                {/* Left Fixed Point: x = 0 (Stable Sink) */}
                <div className="absolute left-2 top-1 flex flex-col items-center">
                  <div className="w-4 h-4 rounded-full bg-rose-500 border-2 border-white shadow-xs"></div>
                  <span className="text-[10px] text-rose-400 font-bold font-mono mt-1">
                    x* = 0 (沉没稳定吸附点 Sink)
                  </span>
                </div>

                {/* Right Fixed Point: x = 1 (Unstable Source in Single-shot) */}
                <div className="absolute right-2 top-1 flex flex-col items-center">
                  <div className="w-4 h-4 rounded-full bg-slate-500 border-2 border-white shadow-xs"></div>
                  <span className="text-[10px] text-slate-400 font-bold font-mono mt-1">
                    x* = 1 (非稳定点 Unstable)
                  </span>
                </div>

                {/* Vector Flow Arrows (Pointing Left towards 0) */}
                <div className="flex justify-around items-center mt-6 text-rose-400 animate-pulse font-bold text-sm">
                  <span>← 背叛选择占优 (fD &gt; fC)</span>
                  <span>← ← ← 演化向 x=0 收敛</span>
                </div>
              </div>
            </div>

            {/* Replicator Curve Recharts */}
            <div className="h-60 w-full bg-white p-2 rounded-xl border border-slate-100 shadow-2xs">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={phaseData.replicatorPoints}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="x"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    label={{
                      value: '合作者比例 x',
                      position: 'insideBottom',
                      offset: -5,
                      style: { fontSize: '11px', fill: '#475569' },
                    }}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    label={{
                      value: '期望适应度 Payoff',
                      angle: -90,
                      position: 'insideLeft',
                      style: { fontSize: '11px', fill: '#475569' },
                    }}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="fC"
                    name="合作者期望收益 fC(x)"
                    stroke="#10b981"
                    strokeWidth={2.5}
                  />
                  <Line
                    type="monotone"
                    dataKey="fD"
                    name="背叛者期望收益 fD(x)"
                    stroke="#f43f5e"
                    strokeWidth={2.5}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
