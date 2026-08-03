import React, { useState, useEffect, useRef } from 'react';
import { Action, PayoffMatrix, QTable, StrategyId } from '../types';
import { getNextAction } from '../utils/gameTheory';
import { MathText } from './MathTex';
import {
  Brain,
  Dices,
  Play,
  Pause,
  RotateCcw,
  Zap,
  Swords,
  Sparkles,
  ShieldAlert,
  Flame,
  Award,
  Sliders,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

interface MARLLiveBattlePanelProps {
  matrix: PayoffMatrix;
  qTableP1: QTable;
  qTableP2: QTable;
  opponentType: 'SelfPlay' | StrategyId;
  initialEpsilon: number;
  episodes: number;
}

export interface RoundStepInfo {
  round: number;
  p1Action: Action;
  p2Action: Action;
  p1Source: 'explore' | 'exploit';
  p2Source: 'explore' | 'exploit';
  p1Payoff: number;
  p2Payoff: number;
  p1Cumulative: number;
  p2Cumulative: number;
  outcome: 'CC' | 'DC' | 'CD' | 'DD';
  stateP1: string;
  stateP2: string;
}

export const MARLLiveBattlePanel: React.FC<MARLLiveBattlePanelProps> = ({
  matrix,
  qTableP1,
  qTableP2,
  opponentType,
  initialEpsilon,
  episodes,
}) => {
  // Annealing Episode Scrubbing State
  const [currentEpisode, setCurrentEpisode] = useState<number>(episodes);

  // Live Game State
  const [roundIndex, setRoundIndex] = useState<number>(0);
  const [p1CumScore, setP1CumScore] = useState<number>(0);
  const [p2CumScore, setP2CumScore] = useState<number>(0);
  const [stateP1, setStateP1] = useState<string>('START');
  const [stateP2, setStateP2] = useState<string>('START');

  const [p1Hist, setP1Hist] = useState<Action[]>([]);
  const [p2Hist, setP2Hist] = useState<Action[]>([]);

  const [history, setHistory] = useState<RoundStepInfo[]>([]);

  // Animation Trigger States
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [lastStep, setLastStep] = useState<RoundStepInfo | null>(null);
  const [animKey, setAnimKey] = useState<number>(0);

  const autoPlayTimerRef = useRef<number | null>(null);

  // Compute Annealed Epsilon based on scrubbed episode
  const currentEpsilon = Math.max(
    0.01,
    Number((initialEpsilon * Math.exp(-3 * (currentEpisode / episodes))).toFixed(3))
  );

  const explorationRatio = Number((currentEpsilon * 100).toFixed(1));
  const exploitationRatio = Number((100 - explorationRatio).toFixed(1));

  // Step function
  const stepRound = () => {
    const r = roundIndex + 1;

    // P1 Decision Logic
    let p1Source: 'explore' | 'exploit' = 'exploit';
    let a1: Action;

    if (Math.random() < currentEpsilon) {
      p1Source = 'explore';
      a1 = Math.random() < 0.5 ? 'C' : 'D';
    } else {
      p1Source = 'exploit';
      const qC = qTableP1[stateP1]?.C ?? 0;
      const qD = qTableP1[stateP1]?.D ?? 0;
      if (qC > qD) a1 = 'C';
      else if (qD > qC) a1 = 'D';
      else a1 = Math.random() < 0.5 ? 'C' : 'D';
    }

    // P2 Decision Logic
    let p2Source: 'explore' | 'exploit' = 'exploit';
    let a2: Action;

    if (opponentType === 'SelfPlay') {
      if (Math.random() < currentEpsilon) {
        p2Source = 'explore';
        a2 = Math.random() < 0.5 ? 'C' : 'D';
      } else {
        p2Source = 'exploit';
        const qC = qTableP2[stateP2]?.C ?? 0;
        const qD = qTableP2[stateP2]?.D ?? 0;
        if (qC > qD) a2 = 'C';
        else if (qD > qC) a2 = 'D';
        else a2 = Math.random() < 0.5 ? 'C' : 'D';
      }
    } else {
      a2 = getNextAction(opponentType, p2Hist, p1Hist);
      p2Source = 'exploit';
    }

    // Payoff resolution
    let p1Payoff = 0;
    let p2Payoff = 0;
    let outcome: 'CC' | 'DC' | 'CD' | 'DD' = 'CC';

    if (a1 === 'C' && a2 === 'C') {
      p1Payoff = matrix.R;
      p2Payoff = matrix.R;
      outcome = 'CC';
    } else if (a1 === 'D' && a2 === 'C') {
      p1Payoff = matrix.T;
      p2Payoff = matrix.S;
      outcome = 'DC';
    } else if (a1 === 'C' && a2 === 'D') {
      p1Payoff = matrix.S;
      p2Payoff = matrix.T;
      outcome = 'CD';
    } else {
      p1Payoff = matrix.P;
      p2Payoff = matrix.P;
      outcome = 'DD';
    }

    const nextP1Cum = p1CumScore + p1Payoff;
    const nextP2Cum = p2CumScore + p2Payoff;

    const nextStateP1 = `${a1}${a2}`;
    const nextStateP2 = `${a2}${a1}`;

    const newStepInfo: RoundStepInfo = {
      round: r,
      p1Action: a1,
      p2Action: a2,
      p1Source,
      p2Source,
      p1Payoff,
      p2Payoff,
      p1Cumulative: nextP1Cum,
      p2Cumulative: nextP2Cum,
      outcome,
      stateP1: nextStateP1,
      stateP2: nextStateP2,
    };

    setRoundIndex(r);
    setP1CumScore(nextP1Cum);
    setP2CumScore(nextP2Cum);
    setStateP1(nextStateP1);
    setStateP2(nextStateP2);
    setP1Hist((prev) => [...prev, a1]);
    setP2Hist((prev) => [...prev, a2]);

    setHistory((prev) => [newStepInfo, ...prev]);
    setLastStep(newStepInfo);
    setAnimKey(Date.now());
  };

  const handleReset = () => {
    setIsAutoPlaying(false);
    if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    setRoundIndex(0);
    setP1CumScore(0);
    setP2CumScore(0);
    setStateP1('START');
    setStateP2('START');
    setP1Hist([]);
    setP2Hist([]);
    setHistory([]);
    setLastStep(null);
  };

  // Auto play interval
  useEffect(() => {
    if (isAutoPlaying) {
      autoPlayTimerRef.current = window.setInterval(() => {
        stepRound();
      }, 900);
    } else {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    }

    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [
    isAutoPlaying,
    roundIndex,
    p1CumScore,
    p2CumScore,
    stateP1,
    stateP2,
    currentEpsilon,
    qTableP1,
    qTableP2,
    opponentType,
  ]);

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 text-white space-y-6 shadow-xl relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header & Scrubbing Controller */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <Swords className="w-5 h-5" />
            </span>
            <h3 className="text-lg font-extrabold tracking-tight">
              双 Q-Agent 实时对弈与动作交互演练场 (Live Agent Arena)
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            <MathText text="动态观测智能体决策源（$\epsilon$-Greedy 探索 🎲 vs Q-Table 利用 🧠）、动作碰撞交互与得分实时飘字。" />
          </p>
        </div>

        {/* Live Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={stepRound}
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-xs cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            <span>单步推演</span>
          </button>

          <button
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              isAutoPlaying
                ? 'bg-amber-500 hover:bg-amber-400 text-amber-950 shadow-xs'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs'
            }`}
          >
            {isAutoPlaying ? (
              <>
                <Pause className="w-4 h-4 fill-current" />
                <span>暂停对弈</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>连续对弈</span>
              </>
            )}
          </button>

          <button
            onClick={handleReset}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition cursor-pointer"
            title="重置局数"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* FEATURE 1: EXPLORATION VS EXPLOITATION ANNEALING GAUGE                */}
      {/* ==================================================================== */}
      <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
          <div className="flex items-center space-x-2 font-bold text-slate-200">
            <Sliders className="w-4 h-4 text-purple-400" />
            <MathText text="Episode 退火衰减与 $\epsilon$-Greedy 探索权衡 (Exploration-Exploitation Gauge)" />
          </div>

          <div className="flex items-center space-x-2 bg-slate-900 px-3 py-1 rounded-lg border border-slate-800">
            <span className="text-[11px] text-slate-400">Episode 拖拽选择:</span>
            <input
              type="range"
              min="1"
              max={episodes}
              value={currentEpisode}
              onChange={(e) => setCurrentEpisode(parseInt(e.target.value))}
              className="w-32 accent-purple-500 cursor-pointer"
            />
            <span className="font-mono font-bold text-purple-300 text-xs">
              Ep {currentEpisode}/{episodes}
            </span>
          </div>
        </div>

        {/* Dual Gauge Bar with Particles */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] font-bold">
            <span className="text-purple-400 flex items-center space-x-1">
              <Dices className="w-3.5 h-3.5 animate-spin-slow" />
              <span>🎲 随机探索 (Exploration): {explorationRatio}%</span>
            </span>
            <span className="text-cyan-400 flex items-center space-x-1">
              <Brain className="w-3.5 h-3.5 animate-pulse" />
              <span>🧠 最大 Q 值利用 (Exploitation): {exploitationRatio}%</span>
            </span>
          </div>

          <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden flex relative">
            {/* Exploration Fill */}
            <div
              className="bg-gradient-to-r from-purple-600 to-indigo-500 h-full transition-all duration-300 relative flex items-center justify-center"
              style={{ width: `${explorationRatio}%` }}
            >
              {explorationRatio > 10 && (
                <span className="absolute text-[9px] font-black text-purple-100 uppercase tracking-tighter animate-pulse">
                  Dice Roll
                </span>
              )}
            </div>

            {/* Exploitation Fill */}
            <div
              className="bg-gradient-to-r from-cyan-500 to-blue-600 h-full transition-all duration-300 relative flex items-center justify-center"
              style={{ width: `${exploitationRatio}%` }}
            >
              {exploitationRatio > 15 && (
                <span className="absolute text-[9px] font-black text-cyan-100 uppercase tracking-tighter">
                  Max Q Policy
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* FEATURE 2: DUAL Q-AGENT BATTLE CARDS & ACTION INTERACTION STAGE       */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* AGENT 1 CARD (Q-Bot Alpha) */}
        <div className="lg:col-span-4 bg-slate-950 p-5 rounded-2xl border border-indigo-500/40 shadow-lg relative space-y-3">
          {/* Floating Payoff Score Animation P1 */}
          {lastStep && (
            <div
              key={`p1-score-${animKey}`}
              className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none z-20 animate-float-up-left"
            >
              <div
                className={`px-3 py-1 rounded-full text-sm font-black font-mono shadow-lg border ${
                  lastStep.p1Payoff >= 3
                    ? 'bg-emerald-500 text-emerald-950 border-emerald-300'
                    : lastStep.p1Payoff > 0
                    ? 'bg-amber-500 text-amber-950 border-amber-300'
                    : 'bg-rose-500 text-white border-rose-300'
                }`}
              >
                +{lastStep.p1Payoff} pts!
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-400 flex items-center justify-center text-indigo-300 font-black font-mono">
                α
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-white flex items-center space-x-1">
                  <span>Q-Bot 1 (Alpha)</span>
                </h4>
                <div className="text-[10px] text-indigo-300/80 font-mono">
                  State: {stateP1}
                </div>
              </div>
            </div>

            {/* Decision Source Particle Badge */}
            {lastStep && (
              <span
                key={`p1-src-${animKey}`}
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold flex items-center space-x-1 border animate-particle-pulse ${
                  lastStep.p1Source === 'explore'
                    ? 'bg-purple-950 text-purple-300 border-purple-600'
                    : 'bg-cyan-950 text-cyan-300 border-cyan-600'
                }`}
              >
                {lastStep.p1Source === 'explore' ? (
                  <>
                    <Dices className="w-3 h-3 text-purple-400" />
                    <span>🎲 随机探索</span>
                  </>
                ) : (
                  <>
                    <Brain className="w-3 h-3 text-cyan-400" />
                    <span>🧠 Q-利用</span>
                  </>
                )}
              </span>
            )}
          </div>

          {/* Action Display Badge */}
          <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">当前轮执行动作:</span>
            {lastStep ? (
              <span
                className={`px-3 py-1 rounded-lg text-xs font-black font-mono border ${
                  lastStep.p1Action === 'C'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                }`}
              >
                {lastStep.p1Action === 'C' ? '🤝 合作 (C)' : '🗡️ 背叛 (D)'}
              </span>
            ) : (
              <span className="text-xs text-slate-600 font-mono">等待开启...</span>
            )}
          </div>

          {/* Score Counter */}
          <div className="flex justify-between items-center text-xs pt-1">
            <span className="text-slate-400 font-medium">累计得分:</span>
            <span className="text-xl font-black text-indigo-400 font-mono">
              {p1CumScore} 分
            </span>
          </div>
        </div>

        {/* CENTRAL COLLISION & STAGE INTERACTION */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center p-4 bg-slate-950/60 rounded-2xl border border-slate-800 min-h-[160px] text-center relative">
          {lastStep ? (
            <div
              key={`clash-${animKey}`}
              className="space-y-2 animate-shake-clash w-full"
            >
              <div className="text-3xl">
                {lastStep.outcome === 'CC' && '🤝✨'}
                {lastStep.outcome === 'DC' && '🗡️💥'}
                {lastStep.outcome === 'CD' && '⚡🗡️'}
                {lastStep.outcome === 'DD' && '💥🔥'}
              </div>

              <div className="font-extrabold text-xs">
                {lastStep.outcome === 'CC' && (
                  <span className="text-emerald-400">
                    双赢合作 (CC) — 双方平稳获利 +{matrix.R}
                  </span>
                )}
                {lastStep.outcome === 'DC' && (
                  <span className="text-amber-400">
                    P1 偷袭成功 (DC) — P1 拿高分 +{matrix.T} / P2 受损 +{matrix.S}
                  </span>
                )}
                {lastStep.outcome === 'CD' && (
                  <span className="text-amber-400">
                    P2 偷袭成功 (CD) — P2 拿高分 +{matrix.T} / P1 受损 +{matrix.S}
                  </span>
                )}
                {lastStep.outcome === 'DD' && (
                  <span className="text-rose-400">
                    双惨背叛 (DD) — 陷于纳什低效惩罚 +{matrix.P}
                  </span>
                )}
              </div>

              <div className="text-[10px] text-slate-400 font-mono">
                Round #{lastStep.round} | P1: {lastStep.p1Action} vs P2: {lastStep.p2Action}
              </div>
            </div>
          ) : (
            <div className="text-slate-500 text-xs space-y-1">
              <Swords className="w-6 h-6 mx-auto text-slate-600" />
              <div>点击“单步推演”或“连续对弈”</div>
              <div className="text-[10px] text-slate-600">观察 Q-Learning 互动与动作浮现</div>
            </div>
          )}
        </div>

        {/* AGENT 2 CARD (Q-Bot Beta) */}
        <div className="lg:col-span-4 bg-slate-950 p-5 rounded-2xl border border-rose-500/40 shadow-lg relative space-y-3">
          {/* Floating Payoff Score Animation P2 */}
          {lastStep && (
            <div
              key={`p2-score-${animKey}`}
              className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none z-20 animate-float-up-right"
            >
              <div
                className={`px-3 py-1 rounded-full text-sm font-black font-mono shadow-lg border ${
                  lastStep.p2Payoff >= 3
                    ? 'bg-emerald-500 text-emerald-950 border-emerald-300'
                    : lastStep.p2Payoff > 0
                    ? 'bg-amber-500 text-amber-950 border-amber-300'
                    : 'bg-rose-500 text-white border-rose-300'
                }`}
              >
                +{lastStep.p2Payoff} pts!
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 rounded-xl bg-rose-600/30 border border-rose-400 flex items-center justify-center text-rose-300 font-black font-mono">
                β
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-white flex items-center space-x-1">
                  <span>Q-Bot 2 ({opponentType === 'SelfPlay' ? 'Beta' : opponentType})</span>
                </h4>
                <div className="text-[10px] text-rose-300/80 font-mono">
                  State: {stateP2}
                </div>
              </div>
            </div>

            {/* Decision Source Particle Badge */}
            {lastStep && (
              <span
                key={`p2-src-${animKey}`}
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold flex items-center space-x-1 border animate-particle-pulse ${
                  lastStep.p2Source === 'explore'
                    ? 'bg-purple-950 text-purple-300 border-purple-600'
                    : 'bg-cyan-950 text-cyan-300 border-cyan-600'
                }`}
              >
                {lastStep.p2Source === 'explore' ? (
                  <>
                    <Dices className="w-3 h-3 text-purple-400" />
                    <span>🎲 随机探索</span>
                  </>
                ) : (
                  <>
                    <Brain className="w-3 h-3 text-cyan-400" />
                    <span>🧠 Q-利用</span>
                  </>
                )}
              </span>
            )}
          </div>

          {/* Action Display Badge */}
          <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">当前轮执行动作:</span>
            {lastStep ? (
              <span
                className={`px-3 py-1 rounded-lg text-xs font-black font-mono border ${
                  lastStep.p2Action === 'C'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                }`}
              >
                {lastStep.p2Action === 'C' ? '🤝 合作 (C)' : '🗡️ 背叛 (D)'}
              </span>
            ) : (
              <span className="text-xs text-slate-600 font-mono">等待开启...</span>
            )}
          </div>

          {/* Score Counter */}
          <div className="flex justify-between items-center text-xs pt-1">
            <span className="text-slate-400 font-medium">累计得分:</span>
            <span className="text-xl font-black text-rose-400 font-mono">
              {p2CumScore} 分
            </span>
          </div>
        </div>
      </div>

      {/* Action Table Log Slice */}
      {history.length > 0 && (
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-300 font-bold">
            <span>逐轮 MARL 决策轨迹切片 (Recent Decision Logs)</span>
            <span className="text-slate-500 text-[10px]">最近 {Math.min(10, history.length)} 轮</span>
          </div>

          <div className="overflow-x-auto max-h-48 overflow-y-auto">
            <table className="w-full text-xs text-center border-collapse">
              <thead className="sticky top-0 bg-slate-900 text-slate-400 font-bold border-b border-slate-800">
                <tr>
                  <th className="p-1.5">轮次</th>
                  <th className="p-1.5">P1 决策源</th>
                  <th className="p-1.5">P1 动作</th>
                  <th className="p-1.5">P2 决策源</th>
                  <th className="p-1.5">P2 动作</th>
                  <th className="p-1.5">P1 得分</th>
                  <th className="p-1.5">P2 得分</th>
                  <th className="p-1.5">结果</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {history.slice(0, 10).map((h) => (
                  <tr key={h.round} className="hover:bg-slate-900/80">
                    <td className="p-1.5 text-slate-400 font-bold">#{h.round}</td>
                    <td className="p-1.5">
                      <span className={h.p1Source === 'explore' ? 'text-purple-400 font-bold' : 'text-cyan-400 font-bold'}>
                        {h.p1Source === 'explore' ? '🎲 探索' : '🧠 利用'}
                      </span>
                    </td>
                    <td className="p-1.5 font-bold">
                      <span className={h.p1Action === 'C' ? 'text-emerald-400' : 'text-rose-400'}>
                        {h.p1Action}
                      </span>
                    </td>
                    <td className="p-1.5">
                      <span className={h.p2Source === 'explore' ? 'text-purple-400 font-bold' : 'text-cyan-400 font-bold'}>
                        {h.p2Source === 'explore' ? '🎲 探索' : '🧠 利用'}
                      </span>
                    </td>
                    <td className="p-1.5 font-bold">
                      <span className={h.p2Action === 'C' ? 'text-emerald-400' : 'text-rose-400'}>
                        {h.p2Action}
                      </span>
                    </td>
                    <td className="p-1.5 text-indigo-300 font-bold">+{h.p1Payoff}</td>
                    <td className="p-1.5 text-rose-300 font-bold">+{h.p2Payoff}</td>
                    <td className="p-1.5">
                      <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                        {h.outcome}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
