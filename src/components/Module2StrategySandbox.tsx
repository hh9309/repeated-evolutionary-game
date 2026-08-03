import React, { useState, useEffect } from 'react';
import {
  Action,
  CustomStrategyRule,
  PayoffMatrix,
  SimulationResult,
  StrategyId,
} from '../types';
import {
  runRepeatedGameSimulation,
  STRATEGIES,
} from '../utils/gameTheory';
import { SandboxTimelineScrubber } from './SandboxTimelineScrubber';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Play,
  RotateCcw,
  AlertCircle,
  ShieldAlert,
  GitCompare,
  Columns,
  Zap,
  Filter,
  CheckCircle2,
  TrendingUp,
  Scale,
  Sparkles,
  ArrowRight,
  Split,
  Layers,
} from 'lucide-react';

interface Module2Props {
  matrix: PayoffMatrix;
  discountFactor: number;
}

export const Module2StrategySandbox: React.FC<Module2Props> = ({
  matrix,
  discountFactor,
}) => {
  // Mode Selection: Standard Single Duel vs Compare Split-Screen View
  const [viewMode, setViewMode] = useState<'single' | 'compare'>('single');

  // Single Mode State
  const [p1Strategy, setP1Strategy] = useState<StrategyId>('TFT');
  const [p2Strategy, setP2Strategy] = useState<StrategyId>('Grim');

  // Compare Mode State
  const [compareStratA, setCompareStratA] = useState<StrategyId>('TFT');
  const [compareStratB, setCompareStratB] = useState<StrategyId>('ALLD');
  const [compareOpponent, setCompareOpponent] = useState<StrategyId>('Grim');
  const [onlyDivergentRounds, setOnlyDivergentRounds] = useState<boolean>(false);

  // Common Environmental Parameters
  const [rounds, setRounds] = useState<number>(20);
  const [noiseRate, setNoiseRate] = useState<number>(0);

  // Custom Strategy parameters
  const [customP1, setCustomP1] = useState<CustomStrategyRule>({
    firstMove: 'C',
    memoryLength: 2,
    thresholdDefect: 1,
  });

  // Simulation Outputs
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [simResultA, setSimResultA] = useState<SimulationResult | null>(null);
  const [simResultB, setSimResultB] = useState<SimulationResult | null>(null);
  const [highlightedRound, setHighlightedRound] = useState<number>(1);

  const handleRunSimulation = () => {
    if (viewMode === 'single') {
      const res = runRepeatedGameSimulation(
        p1Strategy,
        p2Strategy,
        rounds,
        matrix,
        discountFactor,
        noiseRate,
        p1Strategy === 'Custom' ? customP1 : undefined
      );
      setSimResult(res);
    } else {
      const resA = runRepeatedGameSimulation(
        compareStratA,
        compareOpponent,
        rounds,
        matrix,
        discountFactor,
        noiseRate
      );
      const resB = runRepeatedGameSimulation(
        compareStratB,
        compareOpponent,
        rounds,
        matrix,
        discountFactor,
        noiseRate
      );
      setSimResultA(resA);
      setSimResultB(resB);
    }
  };

  useEffect(() => {
    handleRunSimulation();
  }, [
    viewMode,
    p1Strategy,
    p2Strategy,
    compareStratA,
    compareStratB,
    compareOpponent,
    rounds,
    noiseRate,
    matrix,
    discountFactor,
  ]);

  const p1Info = STRATEGIES.find((s) => s.id === p1Strategy);
  const p2Info = STRATEGIES.find((s) => s.id === p2Strategy);

  const stratAInfo = STRATEGIES.find((s) => s.id === compareStratA);
  const stratBInfo = STRATEGIES.find((s) => s.id === compareStratB);
  const opponentInfo = STRATEGIES.find((s) => s.id === compareOpponent);

  // Divergent nodes computation in Compare Mode
  const divergentRoundsIndices: number[] = [];
  if (simResultA && simResultB) {
    simResultA.rounds.forEach((rA, idx) => {
      const rB = simResultB.rounds[idx];
      if (rB) {
        if (rA.p1Action !== rB.p1Action || rA.p2Action !== rB.p2Action) {
          divergentRoundsIndices.push(rA.round);
        }
      }
    });
  }

  const firstDivergentRound =
    divergentRoundsIndices.length > 0 ? divergentRoundsIndices[0] : null;

  const combinedChartData =
    simResultA && simResultB
      ? simResultA.rounds.map((rA, idx) => {
          const rB = simResultB.rounds[idx];
          return {
            round: rA.round,
            aPayoff: rA.p1Cumulative,
            bPayoff: rB ? rB.p1Cumulative : 0,
            oppAPayoff: rA.p2Cumulative,
            oppBPayoff: rB ? rB.p2Cumulative : 0,
            isDivergent: rB
              ? rA.p1Action !== rB.p1Action || rA.p2Action !== rB.p2Action
              : false,
          };
        })
      : [];

  return (
    <div className="space-y-6">
      {/* Title Header & Mode Switcher Bar */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center space-x-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <span>2. 重复博弈与策略沙盒对决 (Strategy Sandbox)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            配置不同博弈策略在无限/有限重复博弈中实时对抗，支持双策略分屏对比视图与差异行为节点高亮。
          </p>
        </div>

        {/* Mode Switcher Buttons */}
        <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setViewMode('single')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              viewMode === 'single'
                ? 'bg-white text-indigo-900 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Play className="w-3.5 h-3.5 text-indigo-600" />
            <span>单场标准对决</span>
          </button>

          <button
            onClick={() => setViewMode('compare')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              viewMode === 'compare'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>对比视图模式 (Split-Screen)</span>
            <span className="px-1.5 py-0.5 text-[9px] bg-amber-400 text-amber-950 font-black rounded-full uppercase">
              NEW
            </span>
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* MODE 1: SINGLE MATCH MODE (单场自由对决)                             */}
      {/* ==================================================================== */}
      {viewMode === 'single' && (
        <>
          {/* Control Panel Slices */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Player 1 Selection */}
            <div className="md:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold text-blue-700 flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span>
                  <span>玩家 1 (Player 1) 策略</span>
                </h3>
                <span className="text-[11px] px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 font-mono font-bold border border-blue-100">
                  {p1Strategy}
                </span>
              </div>

              <select
                id="p1-strategy-select"
                value={p1Strategy}
                onChange={(e) => setP1Strategy(e.target.value as StrategyId)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer"
              >
                {STRATEGIES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                {p1Info?.description}
              </p>
            </div>

            {/* Global Match Config */}
            <div className="md:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-xs font-extrabold text-slate-900">
                  对局环境设定 (Match Settings)
                </h3>
                <button
                  onClick={handleRunSimulation}
                  className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg text-[11px] transition cursor-pointer flex items-center space-x-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>刷新模拟</span>
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-slate-600 mb-1 font-medium">
                    <span>对局轮数 ($N$)</span>
                    <span className="font-bold text-indigo-600 font-mono">{rounds} 轮</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    step="5"
                    value={rounds}
                    onChange={(e) => setRounds(parseInt(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-600 mb-1 font-medium">
                    <span>通信失误噪声 (Noise Rate)</span>
                    <span className="font-bold text-rose-600 font-mono">
                      {(noiseRate * 100).toFixed(0)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="0.2"
                    step="0.01"
                    value={noiseRate}
                    onChange={(e) => setNoiseRate(parseFloat(e.target.value))}
                    className="w-full accent-rose-600 cursor-pointer"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    噪声会导致原本意图合作的操作有一定概率误转为背叛。
                  </p>
                </div>
              </div>
            </div>

            {/* Player 2 Selection */}
            <div className="md:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold text-rose-700 flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block"></span>
                  <span>玩家 2 (Player 2) 策略</span>
                </h3>
                <span className="text-[11px] px-2 py-0.5 rounded-lg bg-rose-50 text-rose-700 font-mono font-bold border border-rose-100">
                  {p2Strategy}
                </span>
              </div>

              <select
                id="p2-strategy-select"
                value={p2Strategy}
                onChange={(e) => setP2Strategy(e.target.value as StrategyId)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none cursor-pointer"
              >
                {STRATEGIES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                {p2Info?.description}
              </p>
            </div>
          </div>

          {/* Match Outcome Summary Cards */}
          {simResult && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-xs text-slate-500 font-medium">P1 累计总得分</div>
                <div className="text-2xl font-bold text-blue-600 font-mono mt-1">
                  {simResult.p1TotalPayoff}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  折现总收益: {simResult.p1TotalDiscounted}
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-xs text-slate-500 font-medium">P2 累计总得分</div>
                <div className="text-2xl font-bold text-rose-600 font-mono mt-1">
                  {simResult.p2TotalPayoff}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  折现总收益: {simResult.p2TotalDiscounted}
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-xs text-slate-500 font-medium">P1 合作率 (Coop Rate)</div>
                <div className="text-2xl font-bold text-emerald-600 font-mono mt-1">
                  {simResult.p1CoopRate}%
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
                  <div
                    className="bg-emerald-500 h-1.5 rounded-full"
                    style={{ width: `${simResult.p1CoopRate}%` }}
                  ></div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-xs text-slate-500 font-medium">P2 合作率 (Coop Rate)</div>
                <div className="text-2xl font-bold text-emerald-600 font-mono mt-1">
                  {simResult.p2CoopRate}%
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
                  <div
                    className="bg-emerald-500 h-1.5 rounded-full"
                    style={{ width: `${simResult.p2CoopRate}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          {/* Interactive Timeline Scrubber & Payoff Inspector */}
          {simResult && (
            <SandboxTimelineScrubber
              simResult={simResult}
              p1Strategy={p1Strategy}
              p2Strategy={p2Strategy}
              matrix={matrix}
              discountFactor={discountFactor}
              onRoundChange={setHighlightedRound}
            />
          )}

          {/* Trajectory Recharts Visualization */}
          {simResult && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <h3 className="text-base font-semibold text-slate-800 mb-4">
                累计收益与折现收益演化轨迹 (Payoff Trajectory Chart)
              </h3>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={simResult.rounds}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="round"
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      label={{
                        value: '对局轮数 (Round)',
                        position: 'insideBottom',
                        offset: -5,
                        style: { fontSize: '11px', fill: '#475569' },
                      }}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      label={{
                        value: '累计收益 (Score)',
                        angle: -90,
                        position: 'insideLeft',
                        style: { fontSize: '11px', fill: '#475569' },
                      }}
                    />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '10px' }} iconSize={10} />
                    <Line
                      type="monotone"
                      dataKey="p1Cumulative"
                      name={`P1 (${p1Info?.shortName}) 累计得分`}
                      stroke="#2563eb"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="p2Cumulative"
                      name={`P2 (${p2Info?.shortName}) 累计得分`}
                      stroke="#dc2626"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="p1Discounted"
                      name={`P1 折现总收益 (δ=${discountFactor})`}
                      stroke="#93c5fd"
                      strokeDasharray="4 4"
                    />
                    <Line
                      type="monotone"
                      dataKey="p2Discounted"
                      name={`P2 折现总收益 (δ=${discountFactor})`}
                      stroke="#fca5a5"
                      strokeDasharray="4 4"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Action Table Log */}
          {simResult && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <h3 className="text-base font-semibold text-slate-800 mb-4 flex items-center justify-between">
                <span>逐轮博弈决策切片表 (Round-by-Round Action Log)</span>
                <span className="text-xs text-slate-400">显示前 {simResult.rounds.length} 轮</span>
              </h3>

              <div className="overflow-x-auto max-h-80 overflow-y-auto">
                <table className="w-full text-xs border-collapse">
                  <thead className="sticky top-0 bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-2 text-center">轮次</th>
                      <th className="p-2 text-center">P1 动作</th>
                      <th className="p-2 text-center">P2 动作</th>
                      <th className="p-2 text-center">P1 本轮得分</th>
                      <th className="p-2 text-center">P2 本轮得分</th>
                      <th className="p-2 text-center">P1 累计得分</th>
                      <th className="p-2 text-center">P2 累计得分</th>
                      <th className="p-2 text-center">通信噪声标记</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-center font-mono">
                    {simResult.rounds.map((r) => {
                      const isFocused = r.round === highlightedRound;
                      return (
                        <tr
                          key={r.round}
                          className={`transition ${
                            isFocused
                              ? 'bg-indigo-50/90 font-black border-l-4 border-l-indigo-600'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="p-2 font-bold text-slate-600">
                            {r.round} {isFocused && '👉'}
                          </td>
                        <td className="p-2">
                          <span
                            className={`inline-block px-2 py-0.5 rounded font-bold ${
                              r.p1Action === 'C'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-rose-100 text-rose-800 border border-rose-300'
                            }`}
                          >
                            {r.p1Action === 'C' ? '合作 (C)' : '背叛 (D)'}
                          </span>
                        </td>
                        <td className="p-2">
                          <span
                            className={`inline-block px-2 py-0.5 rounded font-bold ${
                              r.p2Action === 'C'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-rose-100 text-rose-800 border border-rose-300'
                            }`}
                          >
                            {r.p2Action === 'C' ? '合作 (C)' : '背叛 (D)'}
                          </span>
                        </td>
                        <td className="p-2 font-bold text-blue-600">+{r.p1Payoff}</td>
                        <td className="p-2 font-bold text-rose-600">+{r.p2Payoff}</td>
                        <td className="p-2 text-slate-700">{r.p1Cumulative}</td>
                        <td className="p-2 text-slate-700">{r.p2Cumulative}</td>
                        <td className="p-2 text-[11px]">
                          {r.p1Noisy || r.p2Noisy ? (
                            <span className="text-amber-600 font-semibold inline-flex items-center">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              误会操作!
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* ==================================================================== */}
      {/* MODE 2: COMPARE VIEW MODE (双策略分屏对比与差异节点高亮)          */}
      {/* ==================================================================== */}
      {viewMode === 'compare' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Comparative Configuration Top Bar */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center space-x-2">
                <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <GitCompare className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    双策略对照实验室 (Strategy Comparison Lab)
                  </h3>
                  <p className="text-xs text-slate-500">
                    选择两种策略对比对抗同一基准对手，系统将自动对齐轮次并高亮差异化行为分支节点。
                  </p>
                </div>
              </div>

              {/* Presets */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-400">快速推荐对比:</span>
                <button
                  onClick={() => {
                    setCompareStratA('TFT');
                    setCompareStratB('ALLD');
                    setCompareOpponent('Grim');
                  }}
                  className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold rounded-lg border border-indigo-200 transition cursor-pointer"
                >
                  经典: TFT vs ALLD (对阵 Grim)
                </button>
                <button
                  onClick={() => {
                    setCompareStratA('Pavlov');
                    setCompareStratB('TFT2');
                    setCompareOpponent('Random');
                  }}
                  className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold rounded-lg border border-slate-200 transition cursor-pointer"
                >
                  抗噪: 巴甫洛夫 vs 宽容TFT
                </button>
                <button
                  onClick={() => {
                    setCompareStratA('ALLC');
                    setCompareStratB('TFT');
                    setCompareOpponent('ALLD');
                  }}
                  className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold rounded-lg border border-slate-200 transition cursor-pointer"
                >
                  防御: 总是合作 vs TFT (对阵 ALLD)
                </button>
              </div>
            </div>

            {/* Selectors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Strategy A */}
              <div className="md:col-span-4 bg-blue-50/60 p-4 rounded-xl border border-blue-200 space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-blue-900">
                  <span>策略 A (Strategy A)</span>
                  <span className="font-mono text-[10px] bg-blue-200/80 px-2 py-0.5 rounded text-blue-900">
                    A: {compareStratA}
                  </span>
                </div>
                <select
                  value={compareStratA}
                  onChange={(e) => setCompareStratA(e.target.value as StrategyId)}
                  className="w-full px-3 py-2 text-xs bg-white border border-blue-300 rounded-lg font-bold text-slate-900 focus:outline-none"
                >
                  {STRATEGIES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-blue-800/80 truncate">
                  {stratAInfo?.description}
                </p>
              </div>

              {/* VS Divider & Opponent Selection */}
              <div className="md:col-span-4 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-center">
                <div className="text-xs font-bold text-slate-700 flex items-center justify-center space-x-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>对抗基准对手 (Benchmark Opponent)</span>
                </div>
                <select
                  value={compareOpponent}
                  onChange={(e) => setCompareOpponent(e.target.value as StrategyId)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg font-bold text-slate-900 focus:outline-none"
                >
                  {STRATEGIES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <div className="text-[10px] text-slate-500">
                  共同对抗策略: <strong className="text-slate-800">{opponentInfo?.name}</strong>
                </div>
              </div>

              {/* Strategy B */}
              <div className="md:col-span-4 bg-purple-50/60 p-4 rounded-xl border border-purple-200 space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-purple-900">
                  <span>策略 B (Strategy B)</span>
                  <span className="font-mono text-[10px] bg-purple-200/80 px-2 py-0.5 rounded text-purple-900">
                    B: {compareStratB}
                  </span>
                </div>
                <select
                  value={compareStratB}
                  onChange={(e) => setCompareStratB(e.target.value as StrategyId)}
                  className="w-full px-3 py-2 text-xs bg-white border border-purple-300 rounded-lg font-bold text-slate-900 focus:outline-none"
                >
                  {STRATEGIES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-purple-800/80 truncate">
                  {stratBInfo?.description}
                </p>
              </div>
            </div>

            {/* Environmental sliders for compare mode */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
              <div className="flex items-center space-x-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-600 shrink-0">对局轮数 ($N$):</span>
                <input
                  type="range"
                  min="5"
                  max="100"
                  step="5"
                  value={rounds}
                  onChange={(e) => setRounds(parseInt(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <span className="font-mono font-bold text-indigo-600 shrink-0">{rounds} 轮</span>
              </div>

              <div className="flex items-center space-x-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-600 shrink-0">通信噪声 (Noise):</span>
                <input
                  type="range"
                  min="0"
                  max="0.2"
                  step="0.01"
                  value={noiseRate}
                  onChange={(e) => setNoiseRate(parseFloat(e.target.value))}
                  className="w-full accent-rose-600 cursor-pointer"
                />
                <span className="font-mono font-bold text-rose-600 shrink-0">
                  {(noiseRate * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          </div>

          {/* Comparative Key Metrics Banner */}
          {simResultA && simResultB && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Score Comparison */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <div className="text-xs text-slate-500 font-bold flex items-center justify-between">
                  <span>累计总得分对比</span>
                  <Scale className="w-4 h-4 text-slate-400" />
                </div>
                <div className="flex items-baseline space-x-3 font-mono">
                  <div className="text-xl font-black text-blue-600">
                    A: {simResultA.p1TotalPayoff}
                  </div>
                  <div className="text-xs text-slate-400">vs</div>
                  <div className="text-xl font-black text-purple-600">
                    B: {simResultB.p1TotalPayoff}
                  </div>
                </div>
                <div className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-1 rounded-lg border border-indigo-100">
                  差值 ΔScore = {simResultA.p1TotalPayoff - simResultB.p1TotalPayoff} 分 (
                  {simResultA.p1TotalPayoff >= simResultB.p1TotalPayoff
                    ? `策略 A 领先`
                    : `策略 B 领先`}
                  )
                </div>
              </div>

              {/* Cooperation Rate Comparison */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <div className="text-xs text-slate-500 font-bold flex items-center justify-between">
                  <span>主动合作率对比</span>
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="flex items-baseline space-x-3 font-mono">
                  <div className="text-xl font-black text-blue-600">
                    {simResultA.p1CoopRate}%
                  </div>
                  <div className="text-xs text-slate-400">vs</div>
                  <div className="text-xl font-black text-purple-600">
                    {simResultB.p1CoopRate}%
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  基准对手在其对局中合作率: A中 {simResultA.p2CoopRate}% / B中 {simResultB.p2CoopRate}%
                </div>
              </div>

              {/* First Divergence Round */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <div className="text-xs text-slate-500 font-bold flex items-center justify-between">
                  <span>首个行为发散点</span>
                  <Zap className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-xl font-black text-amber-600 font-mono">
                  {firstDivergentRound ? `第 ${firstDivergentRound} 轮` : '无差异 (完全一致)'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {firstDivergentRound
                    ? `在此轮两策略决策发生首次分歧`
                    : '两策略在此对局中做出了相同决策'}
                </div>
              </div>

              {/* Divergent Rounds Count */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <div className="text-xs text-slate-500 font-bold flex items-center justify-between">
                  <span>行为差异节点占比</span>
                  <AlertCircle className="w-4 h-4 text-indigo-500" />
                </div>
                <div className="text-xl font-black text-slate-900 font-mono">
                  {divergentRoundsIndices.length} / {rounds} 轮
                </div>
                <div className="text-[11px] text-slate-500">
                  占总对局比例: {((divergentRoundsIndices.length / rounds) * 100).toFixed(0)}%
                </div>
              </div>
            </div>
          )}

          {/* Comparative Payoff Trajectory Chart */}
          {simResultA && simResultB && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    策略 A vs 策略 B 收益演化折线叠加图 (Trajectory Overlay Chart)
                  </h3>
                  <p className="text-xs text-slate-500">
                    实线代表策略得分，虚线代表基准对手 [{opponentInfo?.shortName}] 的对应得分
                  </p>
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={combinedChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="round"
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      label={{
                        value: '对局轮数 (Round)',
                        position: 'insideBottom',
                        offset: -5,
                        style: { fontSize: '11px', fill: '#475569' },
                      }}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      label={{
                        value: '累计收益 (Cumulative Payoff)',
                        angle: -90,
                        position: 'insideLeft',
                        style: { fontSize: '11px', fill: '#475569' },
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#1e293b',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} iconSize={10} />

                    <Line
                      type="monotone"
                      dataKey="aPayoff"
                      name={`策略 A (${stratAInfo?.shortName}) 得分`}
                      stroke="#2563eb"
                      strokeWidth={3}
                      dot={{ r: 3 }}
                    />

                    <Line
                      type="monotone"
                      dataKey="bPayoff"
                      name={`策略 B (${stratBInfo?.shortName}) 得分`}
                      stroke="#9333ea"
                      strokeWidth={3}
                      dot={{ r: 3 }}
                    />

                    <Line
                      type="monotone"
                      dataKey="oppAPayoff"
                      name={`对手 (在对局 A 中) 得分`}
                      stroke="#93c5fd"
                      strokeDasharray="4 4"
                    />

                    <Line
                      type="monotone"
                      dataKey="oppBPayoff"
                      name={`对手 (在对局 B 中) 得分`}
                      stroke="#d8b4fe"
                      strokeDasharray="4 4"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Split-Screen Side-by-Side Duel Display & Highlighted Divergence Nodes */}
          {simResultA && simResultB && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <Split className="w-5 h-5 text-indigo-600" />
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      分屏对战展示与行为发散节点高亮 (Split-Screen Duel & Divergence Highlights)
                    </h3>
                    <p className="text-xs text-slate-500">
                      逐轮对比策略 A 与策略 B 的动作演变。黄色高亮表示在该轮发生决策或反应分歧。
                    </p>
                  </div>
                </div>

                {/* Filter Toggle */}
                <button
                  onClick={() => setOnlyDivergentRounds(!onlyDivergentRounds)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition cursor-pointer flex items-center space-x-1.5 ${
                    onlyDivergentRounds
                      ? 'bg-amber-500 text-amber-950 border-amber-600 shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-300'
                  }`}
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>
                    {onlyDivergentRounds
                      ? `仅看差异节点 (${divergentRoundsIndices.length}轮)`
                      : '看全量对局 (全部20轮)'}
                  </span>
                </button>
              </div>

              {/* Split Screen Dual Panels */}
              <div className="overflow-x-auto max-h-[500px] overflow-y-auto scrollbar-thin">
                <table className="w-full text-xs border-collapse">
                  <thead className="sticky top-0 bg-slate-900 text-slate-100 font-bold z-10">
                    <tr>
                      <th className="p-2.5 text-center w-16 border-r border-slate-800">轮次</th>
                      <th className="p-2.5 text-center bg-blue-950/80 border-r border-slate-800 text-blue-300">
                        对局 A: [{stratAInfo?.shortName}] vs [{opponentInfo?.shortName}]
                      </th>
                      <th className="p-2.5 text-center w-28 border-r border-slate-800 bg-slate-900 text-amber-400">
                        节点判定
                      </th>
                      <th className="p-2.5 text-center bg-purple-950/80 text-purple-300">
                        对局 B: [{stratBInfo?.shortName}] vs [{opponentInfo?.shortName}]
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200">
                    {simResultA.rounds
                      .filter((rA) => {
                        if (!onlyDivergentRounds) return true;
                        return divergentRoundsIndices.includes(rA.round);
                      })
                      .map((rA) => {
                        const idx = rA.round - 1;
                        const rB = simResultB.rounds[idx];
                        const isDivergent =
                          rB && (rA.p1Action !== rB.p1Action || rA.p2Action !== rB.p2Action);

                        return (
                          <tr
                            key={rA.round}
                            className={`transition ${
                              isDivergent
                                ? 'bg-amber-50/90 hover:bg-amber-100/90 border-l-4 border-l-amber-500'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            {/* Round Index */}
                            <td className="p-2 text-center font-bold font-mono text-slate-700 border-r border-slate-200">
                              #{rA.round}
                            </td>

                            {/* Match A Slice */}
                            <td className="p-3 border-r border-slate-200">
                              <div className="flex items-center justify-between font-mono">
                                <div className="flex items-center space-x-1.5">
                                  <span
                                    className={`px-2 py-0.5 rounded font-extrabold ${
                                      rA.p1Action === 'C'
                                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                                    }`}
                                  >
                                    A: {rA.p1Action === 'C' ? '合作' : '背叛'}
                                  </span>
                                  <span className="text-slate-400">vs</span>
                                  <span
                                    className={`px-2 py-0.5 rounded font-extrabold ${
                                      rA.p2Action === 'C'
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                                    }`}
                                  >
                                    对: {rA.p2Action === 'C' ? '合作' : '背叛'}
                                  </span>
                                </div>

                                <div className="text-right text-[11px]">
                                  <span className="font-bold text-blue-700">+{rA.p1Payoff}</span>
                                  <span className="text-slate-400 mx-1">/</span>
                                  <span className="text-slate-500 font-medium">
                                    胜分: {rA.p1Cumulative}
                                  </span>
                                </div>
                              </div>
                            </td>

                            {/* Divergence Status Node Badge */}
                            <td className="p-2 text-center border-r border-slate-200 font-bold">
                              {isDivergent ? (
                                <span className="px-2 py-1 bg-amber-500 text-amber-950 font-black rounded-lg text-[10px] inline-flex items-center space-x-1 shadow-2xs animate-pulse">
                                  <Zap className="w-3 h-3 fill-amber-950" />
                                  <span>行为分歧</span>
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-400 font-normal">
                                  相同轨迹
                                </span>
                              )}
                            </td>

                            {/* Match B Slice */}
                            <td className="p-3">
                              {rB ? (
                                <div className="flex items-center justify-between font-mono">
                                  <div className="flex items-center space-x-1.5">
                                    <span
                                      className={`px-2 py-0.5 rounded font-extrabold ${
                                        rB.p1Action === 'C'
                                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                          : 'bg-rose-100 text-rose-800 border border-rose-300'
                                      }`}
                                    >
                                      B: {rB.p1Action === 'C' ? '合作' : '背叛'}
                                    </span>
                                    <span className="text-slate-400">vs</span>
                                    <span
                                      className={`px-2 py-0.5 rounded font-extrabold ${
                                        rB.p2Action === 'C'
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                                      }`}
                                    >
                                      对: {rB.p2Action === 'C' ? '合作' : '背叛'}
                                    </span>
                                  </div>

                                  <div className="text-right text-[11px]">
                                    <span className="font-bold text-purple-700">
                                      +{rB.p1Payoff}
                                    </span>
                                    <span className="text-slate-400 mx-1">/</span>
                                    <span className="text-slate-500 font-medium">
                                      胜分: {rB.p1Cumulative}
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <span className="text-slate-400">-</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

