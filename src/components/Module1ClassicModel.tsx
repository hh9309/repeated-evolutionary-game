import React from 'react';
import { PayoffMatrix } from '../types';
import {
  analyzeMatrixSensitivity,
  analyzeMatrixStability,
  calculateFolkTheoremThreshold,
  classifyGameMatrix,
  validatePDMatrix,
} from '../utils/gameTheory';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Sliders,
  Scale,
  Zap,
  Layers,
  ShieldCheck,
  Lightbulb,
  Activity,
  Gauge,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  RotateCcw,
  XCircle,
  Tag,
} from 'lucide-react';
import { MathConceptTooltip } from './MathConceptTooltip';
import { MathTex, MathText } from './MathTex';
import { PhaseAnalysisPanel } from './PhaseAnalysisPanel';

interface Module1Props {
  matrix: PayoffMatrix;
  setMatrix: React.Dispatch<React.SetStateAction<PayoffMatrix>>;
  discountFactor: number;
  setDiscountFactor: (d: number) => void;
}

export const PRESET_MATRICES: { name: string; desc: string; matrix: PayoffMatrix }[] = [
  {
    name: '标准囚徒困境 (PD)',
    desc: 'T=5, R=3, P=1, S=0 (满足 T>R>P>S & 2R>T+S)',
    matrix: { T: 5, R: 3, P: 1, S: 0 },
  },
  {
    name: '高背叛诱惑 (High Temptation)',
    desc: 'T=8, R=3, P=1, S=0 (背叛诱惑极大，合作极度脆弱)',
    matrix: { T: 8, R: 3, P: 1, S: 0 },
  },
  {
    name: '猎鹿博弈 (Stag Hunt)',
    desc: 'R=4, T=3, P=1, S=0 (合作利益更高，存在多重纳什均衡)',
    matrix: { T: 3, R: 4, P: 1, S: 0 },
  },
  {
    name: '雪堆博弈 (Snowdrift)',
    desc: 'T=5, R=3, S=1, P=0 (双重背叛极惨烈，妥协成为次优选)',
    matrix: { T: 5, R: 3, P: 0, S: 1 },
  },
  {
    name: '和谐博弈 (Harmony)',
    desc: 'R=4, T=3, S=2, P=1 (合作纯占优，个体与群体利益高度一致)',
    matrix: { T: 3, R: 4, P: 1, S: 2 },
  },
  {
    name: '僵局博弈 (Deadlock)',
    desc: 'T=5, P=3, R=2, S=1 (背叛完全占优，且背叛双赢于合作)',
    matrix: { T: 5, R: 2, P: 3, S: 1 },
  },
];

export const Module1ClassicModel: React.FC<Module1Props> = ({
  matrix,
  setMatrix,
  discountFactor,
  setDiscountFactor,
}) => {
  const validation = validatePDMatrix(matrix);
  const thresholds = calculateFolkTheoremThreshold(matrix);
  const stability = analyzeMatrixStability(matrix);
  const sensitivity = analyzeMatrixSensitivity(matrix);
  const classification = classifyGameMatrix(matrix);

  const isCoopSustainableGrim = discountFactor >= thresholds.deltaGrim;
  const isCoopSustainableTFT = discountFactor >= thresholds.deltaTFT;

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
              <span>1. 经典囚徒困境与收益矩阵解析</span>
            </h2>
            <div className="text-sm text-slate-500 mt-1">
              探索单次囚徒困境的
              <MathConceptTooltip conceptKey="nash">纳什均衡</MathConceptTooltip>
              ，以及
              <MathConceptTooltip conceptKey="discount">折扣因子 δ</MathConceptTooltip>
              如何在重复博弈中支撑“自我实施的合作”。 (鼠标悬停关键词查看 KaTeX 数学公理)
            </div>
          </div>
          {/* Preset Buttons */}
          <div className="flex flex-wrap gap-2">
            {PRESET_MATRICES.map((preset, idx) => (
              <button
                key={idx}
                id={`preset-btn-${idx}`}
                onClick={() => setMatrix(preset.matrix)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition border border-slate-300/80 cursor-pointer"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Card Slices: Payoff Matrix Input & Visual Matrix */}
        <div className="lg:col-span-6 space-y-6">
          {/* Matrix Controls */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-base font-semibold text-slate-800 mb-4 flex items-center justify-between">
              <span className="flex items-center space-x-1.5">
                <span>收益矩阵参数设定</span>
                <MathTex tex="(T, R, P, S)" className="text-indigo-600 font-bold" />
              </span>
              <Sliders className="w-4 h-4 text-slate-400" />
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-xs font-medium text-amber-700 mb-1 flex items-center space-x-1">
                  <MathTex tex="T" className="font-bold text-amber-700" />
                  <span>(背叛 Temptation)</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={matrix.T}
                  onChange={(e) =>
                    setMatrix({ ...matrix, T: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-emerald-700 mb-1 flex items-center space-x-1">
                  <MathTex tex="R" className="font-bold text-emerald-700" />
                  <span>(合作 Reward)</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={matrix.R}
                  onChange={(e) =>
                    setMatrix({ ...matrix, R: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-rose-700 mb-1 flex items-center space-x-1">
                  <MathTex tex="P" className="font-bold text-rose-700" />
                  <span>(惩罚 Punishment)</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={matrix.P}
                  onChange={(e) =>
                    setMatrix({ ...matrix, P: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center space-x-1">
                  <MathTex tex="S" className="font-bold text-slate-600" />
                  <span>(笨蛋 Sucker)</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={matrix.S}
                  onChange={(e) =>
                    setMatrix({ ...matrix, S: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono font-semibold"
                />
              </div>
            </div>

            {/* Dynamic Game Classification & PD Axiom Validation Card */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-3">
              {/* Header with Colorful Badge Tag */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-2.5">
                <span className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                  <Tag className="w-4 h-4 text-indigo-600" />
                  <span>博弈模型分类与判定公理</span>
                </span>

                {/* Dynamic Classification Badge */}
                <span
                  className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-extrabold border shadow-xs transition-all ${classification.badgeBg} ${classification.badgeText} ${classification.badgeBorder}`}
                >
                  <span>{classification.badgeIcon}</span>
                  <span>{classification.gameTypeName}</span>
                </span>
              </div>

              {/* 2 Prisoner's Dilemma Axiom Conditions Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {/* Condition 1: T > R > P > S */}
                <div
                  className={`p-2.5 rounded-lg border flex flex-col justify-between space-y-1 transition-colors ${
                    classification.satisfiesCondition1
                      ? 'bg-emerald-50/80 border-emerald-200/80 text-emerald-900'
                      : 'bg-rose-50/80 border-rose-200/80 text-rose-900'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center space-x-1">
                      {classification.satisfiesCondition1 ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      )}
                      <span>条件 1: T &gt; R &gt; P &gt; S</span>
                    </span>
                    <span className="font-mono text-[11px] font-extrabold">
                      {matrix.T} &gt; {matrix.R} &gt; {matrix.P} &gt; {matrix.S}
                    </span>
                  </div>
                  <div className="text-[11px] opacity-80 leading-tight">
                    {classification.satisfiesCondition1
                      ? '✓ 背叛诱惑依次递减，保证背叛占优性'
                      : '✗ 收益序列未满足背叛动机基础'}
                  </div>
                </div>

                {/* Condition 2: 2R > T + S */}
                <div
                  className={`p-2.5 rounded-lg border flex flex-col justify-between space-y-1 transition-colors ${
                    classification.satisfiesCondition2
                      ? 'bg-emerald-50/80 border-emerald-200/80 text-emerald-900'
                      : 'bg-amber-50/80 border-amber-200/80 text-amber-900'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center space-x-1">
                      {classification.satisfiesCondition2 ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      )}
                      <span>条件 2: 2R &gt; T + S</span>
                    </span>
                    <span className="font-mono text-[11px] font-extrabold">
                      {2 * matrix.R} &gt; {matrix.T + matrix.S}
                    </span>
                  </div>
                  <div className="text-[11px] opacity-80 leading-tight">
                    {classification.satisfiesCondition2
                      ? '✓ 持续双赢总和高于交替轮流背叛收益'
                      : '✗ 轮流背叛/受骗收益超越长期合作收益'}
                  </div>
                </div>
              </div>

              {/* Strategic Explanation Summary */}
              <div className="text-[11px] text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200/70 leading-relaxed">
                <span className="font-bold text-slate-800 mr-1">
                  [{classification.summaryText}]
                </span>
                <span>{classification.detailExplanation}</span>
              </div>
            </div>
          </div>

          {/* Matrix Visualization Table */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-base font-semibold text-slate-800 mb-3">
              收益矩阵切片视窗 (Payoff Matrix Window)
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              括号内收益格式为 <span className="font-semibold text-indigo-600">(玩家1收益, 玩家2收益)</span>
            </p>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-center">
                <thead>
                  <tr>
                    <th className="p-3 bg-slate-100 text-slate-600 text-xs font-bold border border-slate-200">
                      P1 \ P2
                    </th>
                    <th className="p-3 bg-slate-100 text-emerald-700 text-xs font-bold border border-slate-200">
                      合作 (Cooperate - C)
                    </th>
                    <th className="p-3 bg-slate-100 text-rose-700 text-xs font-bold border border-slate-200">
                      背叛 (Defect - D)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {/* Row 1: P1 Cooperates */}
                  <tr>
                    <td className="p-3 bg-slate-100 text-emerald-700 text-xs font-bold border border-slate-200">
                      合作 (C)
                    </td>
                    {/* C / C */}
                    <td className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-none relative">
                      <span className="absolute top-1 left-2 text-[10px] font-bold text-emerald-700 bg-emerald-200/60 px-1.5 rounded">
                        ★ <MathConceptTooltip conceptKey="pareto">帕累托最优 Pareto</MathConceptTooltip>
                      </span>
                      <div className="text-lg font-bold text-emerald-900 font-mono mt-2">
                        ({matrix.R}, {matrix.R})
                      </div>
                      <div className="text-[11px] text-emerald-700 mt-1 flex items-center justify-center space-x-1">
                        <span>双赢合作奖励</span>
                        <MathTex tex="(R)" className="font-bold" />
                      </div>
                    </td>
                    {/* C / D */}
                    <td className="p-4 bg-slate-50 border border-slate-200">
                      <div className="text-lg font-bold text-slate-800 font-mono">
                        ({matrix.S}, {matrix.T})
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        P1笨蛋 (S) / P2诱惑 (T)
                      </div>
                    </td>
                  </tr>

                  {/* Row 2: P1 Defects */}
                  <tr>
                    <td className="p-3 bg-slate-100 text-rose-700 text-xs font-bold border border-slate-200">
                      背叛 (D)
                    </td>
                    {/* D / C */}
                    <td className="p-4 bg-slate-50 border border-slate-200">
                      <div className="text-lg font-bold text-slate-800 font-mono">
                        ({matrix.T}, {matrix.S})
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        P1诱惑 (T) / P2笨蛋 (S)
                      </div>
                    </td>
                    {/* D / D */}
                    <td className="p-4 bg-rose-50/80 border border-rose-300 relative">
                      <span className="absolute top-1 left-2 text-[10px] font-bold text-rose-700 bg-rose-200/80 px-1.5 rounded">
                        ★ <MathConceptTooltip conceptKey="nash">纳什均衡 Nash</MathConceptTooltip>
                      </span>
                      <div className="text-lg font-bold text-rose-900 font-mono mt-2">
                        ({matrix.P}, {matrix.P})
                      </div>
                      <div className="text-[11px] text-rose-700 mt-1 flex items-center justify-center space-x-1">
                        <span>双方背叛惩罚</span>
                        <MathTex tex="(P)" className="font-bold" />
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-start space-x-2">
              <HelpCircle className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <div>
                <strong>单次博弈悖论</strong>：单次博弈中，无论对方选择 C 还是 D，
                <MathConceptTooltip conceptKey="dominant">严格占优策略</MathConceptTooltip>
                均为背叛 D，因此唯一的
                <MathConceptTooltip conceptKey="nash">纳什均衡</MathConceptTooltip>
                为 <strong>(D, D)</strong>，各得 {matrix.P} 分；但这劣于双方合作 <strong>(C, C)</strong> 各得 {matrix.R} 分的
                <MathConceptTooltip conceptKey="pareto">帕累托最优</MathConceptTooltip>
                状态。
              </div>
            </div>
          </div>

          {/* Matrix Stability Calculator Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center space-x-2">
                  <Scale className="w-5 h-5 text-indigo-600" />
                  <span>矩阵稳定性计算器 (Matrix Stability Calculator)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  基于收益矩阵 <span className="font-mono font-semibold text-slate-700">(T={matrix.T}, R={matrix.R}, P={matrix.P}, S={matrix.S})</span> 动态推算均衡解与策略占优性
                </p>
              </div>

              <span className="self-start sm:self-auto px-2.5 py-1 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200/80 shrink-0">
                {stability.gameTypeName}
              </span>
            </div>

            {/* 3 Diagnostic Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Card 1: Dominant Strategy */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/90 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center space-x-1">
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    <span>优势策略分析</span>
                  </span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      stability.hasDominantStrategy
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {stability.hasDominantStrategy ? '存在占优策略' : '无绝对占优'}
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900 font-mono">
                  {stability.dominantStrategyText}
                </div>
                <div className="text-[11px] text-slate-600 leading-snug">
                  {stability.explanation.dominantExplanation}
                </div>
              </div>

              {/* Card 2: Nash Equilibria */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/90 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center space-x-1">
                    <Layers className="w-3.5 h-3.5 text-indigo-500" />
                    <span>纳什均衡解结构</span>
                  </span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      stability.hasMultipleNash
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {stability.hasMultipleNash ? '多重纳什均衡' : '单纳什均衡'}
                  </span>
                </div>
                <div className="text-sm font-bold text-indigo-900 font-mono">
                  {stability.pureNashText.length > 0
                    ? stability.pureNashText.join(', ')
                    : '无纯策略均衡'}
                  {stability.mixedNash && (
                    <span className="block text-xs text-purple-700 font-sans font-medium mt-0.5">
                      + 混合均衡: {stability.mixedNash.pText}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-600 leading-snug">
                  {stability.explanation.nashExplanation}
                </div>
              </div>

              {/* Card 3: Pareto vs Nash */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/90 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>帕累托效率对齐</span>
                  </span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      stability.isParetoNashConflict
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {stability.isParetoNashConflict ? '帕累托冲突悖论' : '均衡即最优'}
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900 font-mono">
                  帕累托最优: {stability.paretoOptimalStates.map((s) => `(${s[0]}, ${s[1]})`).join(' ')}
                </div>
                <div className="text-[11px] text-slate-600 leading-snug">
                  {stability.isParetoNashConflict
                    ? '个体追求私利做出纳什/占优选择时，未能达成集体收益最大的帕累托最优解。'
                    : '个体纳什均衡决策与集体社会整体收益最优化对齐，不存在帕累托冲突。'}
                </div>
              </div>
            </div>

            {/* Plain-language Explanation */}
            <div className="p-4 bg-gradient-to-r from-amber-50/90 via-indigo-50/50 to-blue-50/90 rounded-xl border border-amber-200/80 text-xs text-slate-800 space-y-2">
              <div className="flex items-center space-x-2 text-amber-900 font-bold text-xs border-b border-amber-200/60 pb-1.5">
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                <span>通俗博弈解读与直觉拆解 (Intuitive Plain-Language Explanation)</span>
              </div>
              <p className="font-semibold text-slate-900 leading-relaxed">
                {stability.explanation.summary}
              </p>
              <p className="text-slate-600 leading-relaxed bg-white/80 p-2.5 rounded-lg border border-slate-200/60 font-sans">
                {stability.explanation.intuition}
              </p>
            </div>
          </div>
        </div>

        {/* Right Card Slices: Folk Theorem & Discount Factor Simulator */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            <h3 className="text-base font-semibold text-slate-800 flex items-center justify-between">
              <span className="flex items-center space-x-1">
                <MathConceptTooltip conceptKey="discount">折现因子 δ</MathConceptTooltip>
                <span>与长期合作 (</span>
                <MathConceptTooltip conceptKey="folk">Folk Theorem</MathConceptTooltip>
                <span>)</span>
              </span>
              <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full border border-indigo-200 font-mono flex items-center space-x-1">
                <span>当前</span>
                <MathTex tex={`\\delta = ${discountFactor}`} className="font-bold" />
              </span>
            </h3>

            <div className="text-xs text-slate-600">
              在无限重复博弈中，
              <MathConceptTooltip conceptKey="discount">折现因子 δ ∈ (0, 1)</MathConceptTooltip>
              代表玩家对未来收益的重视程度（或博弈在下一轮继续进行的客观概率）。
            </div>

            {/* Delta Slider */}
            <div>
              <div className="flex justify-between text-xs text-slate-600 font-medium mb-1">
                <span className="flex items-center space-x-1">
                  <span>现世眼光</span>
                  <MathTex tex="(\delta \to 0)" />
                </span>
                <span className="font-bold text-indigo-600 flex items-center space-x-1">
                  <span>当前折现率</span>
                  <MathTex tex={`\\delta = ${discountFactor}`} />
                </span>
                <span className="flex items-center space-x-1">
                  <span>长远眼光</span>
                  <MathTex tex="(\delta \to 1)" />
                </span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.99"
                step="0.01"
                value={discountFactor}
                onChange={(e) => setDiscountFactor(parseFloat(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Folk Theorem Formulas */}
            <div className="space-y-3">
              {/* Formula Card 1: Grim Trigger */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-800 flex items-center space-x-1">
                    <MathConceptTooltip conceptKey="grim">冷酷触发 (Grim Trigger)</MathConceptTooltip>
                    <span>临界值:</span>
                  </span>
                  <div className="text-xs font-mono font-bold text-indigo-700">
                    <MathTex tex={`\\delta_{\\text{Grim}}^* = \\frac{T - R}{T - P} = ${thresholds.deltaGrim.toFixed(3)}`} />
                  </div>
                </div>
                <div className="text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200 mb-2 flex justify-center">
                  <MathTex tex="\frac{R}{1 - \delta} \ge T + \frac{\delta \cdot P}{1 - \delta}" inline={true} />
                </div>
                <div className="flex items-center space-x-2 text-xs">
                  {isCoopSustainableGrim ? (
                    <span className="inline-flex items-center text-emerald-700 font-medium bg-emerald-100 px-2 py-0.5 rounded">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1 shrink-0" />
                      <MathTex tex={`\\delta = ${discountFactor} \\ge ${thresholds.deltaGrim.toFixed(3)}`} />
                      <span className="ml-1">: 合作可持续！</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-rose-700 font-medium bg-rose-100 px-2 py-0.5 rounded">
                      <AlertTriangle className="w-3.5 h-3.5 mr-1 shrink-0" />
                      <MathTex tex={`\\delta = ${discountFactor} < ${thresholds.deltaGrim.toFixed(3)}`} />
                      <span className="ml-1">: 短视引发背叛！</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Formula Card 2: TFT */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-800 flex items-center space-x-1">
                    <MathConceptTooltip conceptKey="tft">针锋相对 (TFT)</MathConceptTooltip>
                    <span>临界值:</span>
                  </span>
                  <div className="text-xs font-mono font-bold text-indigo-700">
                    <MathTex tex={`\\delta_{\\text{TFT}}^* = ${thresholds.deltaTFT.toFixed(3)}`} />
                  </div>
                </div>
                <div className="flex items-center space-x-2 text-xs">
                  {isCoopSustainableTFT ? (
                    <span className="inline-flex items-center text-emerald-700 font-medium bg-emerald-100 px-2 py-0.5 rounded">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1 shrink-0" />
                      <MathTex tex={`\\delta = ${discountFactor} \\ge ${thresholds.deltaTFT.toFixed(3)}`} />
                      <span className="ml-1">: TFT 互相合作构成 SPE</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-amber-700 font-medium bg-amber-100 px-2 py-0.5 rounded">
                      <AlertTriangle className="w-3.5 h-3.5 mr-1 shrink-0" />
                      <MathTex tex={`\\delta = ${discountFactor} < ${thresholds.deltaTFT.toFixed(3)}`} />
                      <span className="ml-1">: 试探背叛可能获利</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Analytical Insights */}
            <div className="p-4 bg-indigo-50/60 rounded-xl border border-indigo-100 text-xs text-indigo-950 space-y-2">
              <div className="font-semibold text-indigo-900">
                💡 博弈论核心定理 (
                <MathConceptTooltip conceptKey="folk">Folk Theorem 无名氏定理</MathConceptTooltip>
                ):
              </div>
              <div className="leading-relaxed">
                只要
                <MathConceptTooltip conceptKey="discount">折扣因子 δ</MathConceptTooltip>
                足够大（玩家对未来足够重视），在重复囚徒困境中，任何个体理性且可执行的期望收益分配（包括长期双赢合作 (R, R)）都可以作为无限重复博弈的
                <MathConceptTooltip conceptKey="spe">子博弈完美均衡 (SPE)</MathConceptTooltip>
                出现。
              </div>
            </div>
          </div>

          {/* Payoff Matrix Sensitivity Analysis Module */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center space-x-2">
                  <Activity className="w-5 h-5 text-indigo-600" />
                  <span>收益矩阵灵敏度与微扰弹性 (Payoff Sensitivity Analysis)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  量化计算收益参数 <span className="font-mono font-semibold text-slate-700">(T, R, P, S)</span> 变化对合作临界门槛 <span className="font-mono font-semibold text-indigo-700">δ*</span> 的敏感度弹性
                </p>
              </div>

              {/* Robustness Gauge Badge */}
              <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shrink-0">
                <Gauge className="w-4 h-4 text-indigo-600" />
                <div className="text-xs">
                  <span className="text-slate-500">合作韧性指数: </span>
                  <span className="font-mono font-extrabold text-indigo-700">
                    {sensitivity.robustnessScore}/100
                  </span>
                  <span className="ml-1 font-bold text-[11px] text-slate-700">
                    ({sensitivity.robustnessLabel})
                  </span>
                </div>
              </div>
            </div>

            {/* Elasticity Metric Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* T Sensitivity */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800 flex items-center space-x-1">
                    <ArrowUpRight className="w-3.5 h-3.5 text-rose-500" />
                    <span>背叛诱惑 T (Temptation)</span>
                  </span>
                  <span className="font-mono font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 text-[11px]">
                    +{(sensitivity.sensitivityT.deltaChange * 100).toFixed(1)}% / 单位
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  {sensitivity.sensitivityT.impactText}
                </p>
              </div>

              {/* R Sensitivity */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800 flex items-center space-x-1">
                    <ArrowDownRight className="w-3.5 h-3.5 text-emerald-600" />
                    <span>合作奖励 R (Reward)</span>
                  </span>
                  <span className="font-mono font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 text-[11px]">
                    {(sensitivity.sensitivityR.deltaChange * 100).toFixed(1)}% / 单位
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  {sensitivity.sensitivityR.impactText}
                </p>
              </div>

              {/* P Sensitivity */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800 flex items-center space-x-1">
                    <ArrowUpRight className="w-3.5 h-3.5 text-amber-500" />
                    <span>背叛惩罚 P (Punishment)</span>
                  </span>
                  <span className="font-mono font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 text-[11px]">
                    +{(sensitivity.sensitivityP.deltaChange * 100).toFixed(1)}% / 单位
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  {sensitivity.sensitivityP.impactText}
                </p>
              </div>

              {/* S Sensitivity */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800 flex items-center space-x-1">
                    <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />
                    <span>笨蛋损失 S (Sucker)</span>
                  </span>
                  <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200 text-[11px]">
                    {(sensitivity.sensitivityS.deltaChange * 100).toFixed(1)}% / 单位
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  {sensitivity.sensitivityS.impactText}
                </p>
              </div>
            </div>

            {/* Temptation vs Punishment Ratio */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between items-center font-bold text-slate-800">
                <span>背叛诱惑杠杆与惩罚比 (T-R / R-P):</span>
                <span className="font-mono text-indigo-700 font-extrabold text-sm">
                  {sensitivity.temptationToPunishmentRatio}
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    sensitivity.temptationToPunishmentRatio > 1.5
                      ? 'bg-rose-500'
                      : sensitivity.temptationToPunishmentRatio > 0.8
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(10, sensitivity.temptationToPunishmentRatio * 50))}%`,
                  }}
                />
              </div>
              <div className="text-[11px] text-slate-600 flex justify-between items-center font-medium">
                <span>结论: {sensitivity.temptationToPunishmentRatioText}</span>
                <span className="text-slate-400 font-mono text-[10px]">T-R={sensitivity.temptationGap}, R-P={sensitivity.punishmentGap}</span>
              </div>
            </div>

            {/* Micro-perturbation Quick Testers */}
            <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500 font-semibold text-[11px]">参数敏锐度微调测试:</span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setMatrix((prev) => ({ ...prev, T: prev.T + 1 }))}
                  className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded text-[11px] font-bold border border-rose-200 transition cursor-pointer"
                  title="增加背叛诱惑 T，观察 δ* 变苛刻"
                >
                  T +1
                </button>
                <button
                  onClick={() => setMatrix((prev) => ({ ...prev, R: prev.R + 1 }))}
                  className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded text-[11px] font-bold border border-emerald-200 transition cursor-pointer"
                  title="提升合作奖励 R，观察 δ* 降低"
                >
                  R +1
                </button>
                <button
                  onClick={() => setMatrix((prev) => ({ ...prev, P: prev.P + 1 }))}
                  className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded text-[11px] font-bold border border-amber-200 transition cursor-pointer"
                  title="软化背叛惩罚 P，观察合作变困难"
                >
                  P +1
                </button>
                <button
                  onClick={() => setMatrix({ T: 5, R: 3, P: 1, S: 0 })}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-bold border border-slate-200 transition cursor-pointer flex items-center space-x-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>重置矩阵</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Phase Analysis & Equilibrium Design Panel */}
      <PhaseAnalysisPanel
        matrix={matrix}
        discountFactor={discountFactor}
        setDiscountFactor={setDiscountFactor}
      />
    </div>
  );
};



