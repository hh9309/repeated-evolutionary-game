import React, { useState, useEffect, useRef } from 'react';
import { GameRound, PayoffMatrix, SimulationResult, StrategyId } from '../types';
import { STRATEGIES } from '../utils/gameTheory';
import { MathText } from './MathTex';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Zap,
  Info,
  ShieldAlert,
  AlertCircle,
  TrendingUp,
  Award,
  Sliders,
  Scale,
  Sparkles,
} from 'lucide-react';

interface SandboxTimelineScrubberProps {
  simResult: SimulationResult;
  p1Strategy: StrategyId;
  p2Strategy: StrategyId;
  matrix: PayoffMatrix;
  discountFactor: number;
  onRoundChange?: (selectedRound: number) => void;
}

export const SandboxTimelineScrubber: React.FC<SandboxTimelineScrubberProps> = ({
  simResult,
  p1Strategy,
  p2Strategy,
  matrix,
  discountFactor,
  onRoundChange,
}) => {
  const rounds = simResult.rounds;
  const totalRounds = rounds.length;

  // Selected Round Index (1-indexed)
  const [selectedRound, setSelectedRound] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1000); // ms per step
  const timerRef = useRef<number | null>(null);

  const p1Info = STRATEGIES.find((s) => s.id === p1Strategy);
  const p2Info = STRATEGIES.find((s) => s.id === p2Strategy);

  // Sync selected round reset when simResult changes
  useEffect(() => {
    setSelectedRound(1);
    setIsPlaying(false);
  }, [simResult]);

  // Notify parent of round changes in a useEffect safely after render
  useEffect(() => {
    onRoundChange?.(selectedRound);
  }, [selectedRound, onRoundChange]);

  // Stop playback if reached totalRounds
  useEffect(() => {
    if (isPlaying && selectedRound >= totalRounds) {
      setIsPlaying(false);
    }
  }, [isPlaying, selectedRound, totalRounds]);

  // Handle Round Selection Change
  const handleSelectRound = (r: number) => {
    const clamped = Math.max(1, Math.min(totalRounds, r));
    setSelectedRound(clamped);
  };

  // Auto-play timer loop
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setSelectedRound((prev) => (prev < totalRounds ? prev + 1 : prev));
    }, playbackSpeed);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, totalRounds, playbackSpeed]);

  if (!rounds || rounds.length === 0) return null;

  // Active round data
  const currentData: GameRound =
    rounds.find((r) => r.round === selectedRound) || rounds[0];

  const {
    round,
    p1Action,
    p2Action,
    p1Payoff,
    p2Payoff,
    p1Cumulative,
    p2Cumulative,
    p1Discounted,
    p2Discounted,
    p1Noisy,
    p2Noisy,
  } = currentData;

  // Calculate discount weight for this specific round: \delta^{round - 1}
  const discountWeight = Math.pow(discountFactor, round - 1);
  const p1DiscountStep = p1Payoff * discountWeight;
  const p2DiscountStep = p2Payoff * discountWeight;

  // Determine Matrix Outcome Label
  let outcomeLabel = '';
  let outcomeDesc = '';
  let cellHighlight = ''; // 'CC' | 'CD' | 'DC' | 'DD'

  if (p1Action === 'C' && p2Action === 'C') {
    cellHighlight = 'CC';
    outcomeLabel = '双方互惠合作 (Mutual Cooperation)';
    outcomeDesc = `触发合作奖励 (R=${matrix.R})，群体达成帕累托最优状态。`;
  } else if (p1Action === 'C' && p2Action === 'D') {
    cellHighlight = 'CD';
    outcomeLabel = 'P1 遭到背叛剥削 (P1 Betrayed)';
    outcomeDesc = `P1 获得笨蛋收益 (S=${matrix.S})，P2 获得诱惑收益 (T=${matrix.T})。`;
  } else if (p1Action === 'D' && p2Action === 'C') {
    cellHighlight = 'DC';
    outcomeLabel = 'P1 背叛成功剥削 P2 (P1 Exploited P2)';
    outcomeDesc = `P1 获得诱惑收益 (T=${matrix.T})，P2 获得笨蛋收益 (S=${matrix.S})。`;
  } else {
    cellHighlight = 'DD';
    outcomeLabel = '双方陷入相互背叛 (Mutual Defection)';
    outcomeDesc = `触发惩罚收益 (P=${matrix.P})，陷入纳什均衡困境。`;
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
      {/* Title & Timeline Control Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-100">
              <Clock className="w-5 h-5" />
            </span>
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
              博弈历史时间线控制台与收益实时拆解 (Timeline Scrubber & Payoff Inspector)
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-600 text-white shadow-xs">
              Interactive
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            拖动滑动条自由穿梭历史回合，精准定位特定单步决策，拆解矩阵基础收益与折现衰减系数权重。
          </p>
        </div>

        {/* Timeline Navigation Bar */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200">
          <button
            onClick={() => handleSelectRound(1)}
            disabled={selectedRound === 1}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition"
            title="第一轮 (First Round)"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleSelectRound(selectedRound - 1)}
            disabled={selectedRound === 1}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition"
            title="上一轮 (Previous)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              isPlaying
                ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-xs'
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>暂停播放</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>逐轮播放</span>
              </>
            )}
          </button>

          <button
            onClick={() => handleSelectRound(selectedRound + 1)}
            disabled={selectedRound === totalRounds}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition"
            title="下一轮 (Next)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleSelectRound(totalRounds)}
            disabled={selectedRound === totalRounds}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition"
            title="最后一轮 (Last Round)"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>

          {/* Speed Selector */}
          <div className="flex items-center space-x-1 border-l border-slate-200 pl-2">
            <span className="text-[10px] font-bold text-slate-400">速度:</span>
            {[
              { label: '0.5x', speed: 1600 },
              { label: '1x', speed: 1000 },
              { label: '2x', speed: 500 },
            ].map((s) => (
              <button
                key={s.label}
                onClick={() => setPlaybackSpeed(s.speed)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition cursor-pointer ${
                  playbackSpeed === s.speed
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Slider & Quick Round Select Pill Bar */}
      <div className="space-y-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200">
        <div className="flex items-center justify-between text-xs">
          <span className="font-extrabold text-slate-800 flex items-center space-x-1.5">
            <Sliders className="w-4 h-4 text-indigo-600" />
            <span>时间轴拖动定位器 (Timeline Scrubber)</span>
          </span>
          <div className="flex items-center space-x-2">
            <span className="text-slate-500 font-medium">当前聚焦:</span>
            <span className="font-mono font-black text-indigo-700 bg-indigo-100/80 px-2.5 py-0.5 rounded-lg border border-indigo-200 text-xs">
              Round #{round} / {totalRounds}
            </span>
          </div>
        </div>

        {/* Range Slider Control */}
        <input
          type="range"
          min="1"
          max={totalRounds}
          value={selectedRound}
          onChange={(e) => handleSelectRound(parseInt(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
        />

        {/* Round Pills Bar (Clickable Micro-strip) */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 pt-1 scrollbar-thin">
          {rounds.map((r) => {
            const isSelected = r.round === selectedRound;
            let pillBg = 'bg-slate-200 text-slate-600 hover:bg-slate-300';

            if (r.p1Action === 'C' && r.p2Action === 'C') {
              pillBg = isSelected
                ? 'bg-emerald-600 text-white ring-2 ring-emerald-400 font-black scale-105'
                : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200';
            } else if (r.p1Action === 'D' && r.p2Action === 'D') {
              pillBg = isSelected
                ? 'bg-rose-600 text-white ring-2 ring-rose-400 font-black scale-105'
                : 'bg-rose-100 text-rose-800 hover:bg-rose-200';
            } else {
              pillBg = isSelected
                ? 'bg-amber-500 text-white ring-2 ring-amber-300 font-black scale-105'
                : 'bg-amber-100 text-amber-900 hover:bg-amber-200';
            }

            return (
              <button
                key={r.round}
                onClick={() => handleSelectRound(r.round)}
                className={`min-w-6 h-6 px-1.5 rounded-md text-[10px] font-mono transition cursor-pointer shrink-0 flex items-center justify-center ${pillBg}`}
                title={`Round ${r.round}: P1(${r.p1Action}) vs P2(${r.p2Action})`}
              >
                {r.round}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Round Detail & Payoff Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Round Decision & Matrix Activation Card (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-lg space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                第 {round} 轮决策与矩阵定位
              </span>
              {(p1Noisy || p2Noisy) && (
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold flex items-center space-x-1">
                  <AlertCircle className="w-3 h-3" />
                  <span>触发失误噪声!</span>
                </span>
              )}
            </div>

            {/* Duel Actions Badges */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/80">
                <div className="text-[10px] text-slate-400 font-bold mb-1">
                  P1: {p1Info?.shortName}
                </div>
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                      p1Action === 'C'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                    }`}
                  >
                    {p1Action === 'C' ? '合作 (C)' : '背叛 (D)'}
                  </span>
                  <span className="font-mono text-base font-black text-blue-400">
                    +{p1Payoff}
                  </span>
                </div>
              </div>

              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/80">
                <div className="text-[10px] text-slate-400 font-bold mb-1">
                  P2: {p2Info?.shortName}
                </div>
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                      p2Action === 'C'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                    }`}
                  >
                    {p2Action === 'C' ? '合作 (C)' : '背叛 (D)'}
                  </span>
                  <span className="font-mono text-base font-black text-rose-400">
                    +{p2Payoff}
                  </span>
                </div>
              </div>
            </div>

            {/* Outcome Description Box */}
            <div className="bg-indigo-950/50 p-3 rounded-xl border border-indigo-800/60 text-xs space-y-1">
              <div className="font-extrabold text-indigo-300 flex items-center space-x-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>{outcomeLabel}</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">{outcomeDesc}</p>
            </div>
          </div>

          {/* $2 \times 2$ Payoff Matrix Cell Activator */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="text-[10px] font-bold text-slate-400 flex items-center justify-between">
              <span>支付矩阵单元格激活 (Active Matrix State)</span>
              <span className="font-mono text-[9px] text-indigo-400">
                ({p1Action}, {p2Action})
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs">
              {/* CC */}
              <div
                className={`p-2 rounded-xl border transition ${
                  cellHighlight === 'CC'
                    ? 'bg-emerald-600 text-white border-emerald-300 ring-2 ring-emerald-400 font-bold scale-102 shadow-md'
                    : 'bg-slate-800/60 text-slate-400 border-slate-700/60'
                }`}
              >
                <div className="text-[9px] opacity-80">R: (C, C)</div>
                <div className="text-sm font-black">
                  ({matrix.R}, {matrix.R})
                </div>
              </div>

              {/* CD */}
              <div
                className={`p-2 rounded-xl border transition ${
                  cellHighlight === 'CD'
                    ? 'bg-amber-500 text-white border-amber-300 ring-2 ring-amber-400 font-bold scale-102 shadow-md'
                    : 'bg-slate-800/60 text-slate-400 border-slate-700/60'
                }`}
              >
                <div className="text-[9px] opacity-80">S/T: (C, D)</div>
                <div className="text-sm font-black">
                  ({matrix.S}, {matrix.T})
                </div>
              </div>

              {/* DC */}
              <div
                className={`p-2 rounded-xl border transition ${
                  cellHighlight === 'DC'
                    ? 'bg-amber-500 text-white border-amber-300 ring-2 ring-amber-400 font-bold scale-102 shadow-md'
                    : 'bg-slate-800/60 text-slate-400 border-slate-700/60'
                }`}
              >
                <div className="text-[9px] opacity-80">T/S: (D, C)</div>
                <div className="text-sm font-black">
                  ({matrix.T}, {matrix.S})
                </div>
              </div>

              {/* DD */}
              <div
                className={`p-2 rounded-xl border transition ${
                  cellHighlight === 'DD'
                    ? 'bg-rose-600 text-white border-rose-300 ring-2 ring-rose-400 font-bold scale-102 shadow-md'
                    : 'bg-slate-800/60 text-slate-400 border-slate-700/60'
                }`}
              >
                <div className="text-[9px] opacity-80">P: (D, D)</div>
                <div className="text-sm font-black">
                  ({matrix.P}, {matrix.P})
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Mathematical Payoff Breakdown Cards (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
            <span className="flex items-center space-x-1.5">
              <Scale className="w-4 h-4 text-indigo-600" />
              <span>收益实时拆解与折现计算 (Payoff Breakdown & Discount Calculation)</span>
            </span>
            <span className="font-mono text-indigo-600">
              <MathText text={`折现因子 $\\delta = ${discountFactor}`} />
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Player 1 Breakdown Card */}
            <div className="bg-blue-50/60 p-4 rounded-2xl border border-blue-200 space-y-3">
              <div className="flex items-center justify-between border-b border-blue-200/80 pb-2">
                <span className="text-xs font-extrabold text-blue-900 flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span>
                  <span>P1 ({p1Info?.shortName}) 单步拆解</span>
                </span>
                <span className="text-[10px] font-mono font-bold bg-blue-200/80 text-blue-900 px-2 py-0.5 rounded">
                  Round #{round}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center text-slate-700">
                  <span>当轮基础收益 (r₁⁽ᵗ⁾):</span>
                  <span className="font-mono font-black text-blue-700 text-sm">
                    +{p1Payoff} 分
                  </span>
                </div>

                <div className="flex justify-between items-center text-slate-700">
                  <span>折现衰减权重 (δᵗ⁻¹):</span>
                  <span className="font-mono font-bold text-slate-800">
                    {discountFactor}^{round - 1} = {discountWeight.toFixed(4)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-blue-900 bg-white/80 p-2 rounded-xl border border-blue-200/80 font-bold">
                  <span>当轮折现贡献 (δᵗ⁻¹ · r₁):</span>
                  <span className="font-mono font-black text-blue-700">
                    +{p1DiscountStep.toFixed(3)}
                  </span>
                </div>

                <div className="pt-2 border-t border-blue-200/80 space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>截止第 {round} 轮名义累计:</span>
                    <span className="font-mono font-bold text-slate-900">
                      {p1Cumulative} 分
                    </span>
                  </div>

                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>截止第 {round} 轮折现累计:</span>
                    <span className="font-mono font-bold text-indigo-700">
                      {p1Discounted.toFixed(2)} 分
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Player 2 Breakdown Card */}
            <div className="bg-rose-50/60 p-4 rounded-2xl border border-rose-200 space-y-3">
              <div className="flex items-center justify-between border-b border-rose-200/80 pb-2">
                <span className="text-xs font-extrabold text-rose-900 flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block"></span>
                  <span>P2 ({p2Info?.shortName}) 单步拆解</span>
                </span>
                <span className="text-[10px] font-mono font-bold bg-rose-200/80 text-rose-900 px-2 py-0.5 rounded">
                  Round #{round}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center text-slate-700">
                  <span>当轮基础收益 (r₂⁽ᵗ⁾):</span>
                  <span className="font-mono font-black text-rose-700 text-sm">
                    +{p2Payoff} 分
                  </span>
                </div>

                <div className="flex justify-between items-center text-slate-700">
                  <span>折现衰减权重 (δᵗ⁻¹):</span>
                  <span className="font-mono font-bold text-slate-800">
                    {discountFactor}^{round - 1} = {discountWeight.toFixed(4)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-rose-900 bg-white/80 p-2 rounded-xl border border-rose-200/80 font-bold">
                  <span>当轮折现贡献 (δᵗ⁻¹ · r₂):</span>
                  <span className="font-mono font-black text-rose-700">
                    +{p2DiscountStep.toFixed(3)}
                  </span>
                </div>
                
                <div className="pt-2 border-t border-rose-200/80 space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>截止第 {round} 轮名义累计:</span>
                    <span className="font-mono font-bold text-slate-900">
                      {p2Cumulative} 分
                    </span>
                  </div>

                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>截止第 {round} 轮折现累计:</span>
                    <span className="font-mono font-bold text-indigo-700">
                      {p2Discounted.toFixed(2)} 分
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mathematical Formula Footnote */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-[11px] text-slate-600 flex items-start space-x-2">
            <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="font-bold text-slate-800">无限/有限重复博弈折现收益计算公式:</div>
              <div className="font-mono text-slate-700 bg-white p-2 rounded border border-slate-200 overflow-x-auto">
                Uᵢ = ∑ δᵗ⁻¹ · rᵢ⁽ᵗ⁾ = rᵢ⁽¹⁾ + δ rᵢ⁽²⁾ + δ² rᵢ⁽³⁾ + ... + δᴺ⁻¹ rᵢ⁽ᴺ⁾
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
