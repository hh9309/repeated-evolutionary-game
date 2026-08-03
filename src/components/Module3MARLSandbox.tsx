import React, { useState, useEffect } from 'react';
import { MARLHistoryPoint, PayoffMatrix, QTable, StrategyId } from '../types';
import { trainMARLAgents, STRATEGIES } from '../utils/gameTheory';
import { MARLLiveBattlePanel } from './MARLLiveBattlePanel';
import { MathText } from './MathTex';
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
import { BrainCircuit, Play, Zap, Cpu, Award } from 'lucide-react';


interface Module3Props {
  matrix: PayoffMatrix;
}

export const Module3MARLSandbox: React.FC<Module3Props> = ({ matrix }) => {
  const [episodes, setEpisodes] = useState<number>(1000);
  const [roundsPerEp, setRoundsPerEp] = useState<number>(20);
  const [alpha, setAlpha] = useState<number>(0.1);
  const [gamma, setGamma] = useState<number>(0.9);
  const [initialEpsilon, setInitialEpsilon] = useState<number>(0.3);
  const [opponentType, setOpponentType] = useState<'SelfPlay' | StrategyId>(
    'SelfPlay'
  );

  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [marlResult, setMarlResult] = useState<{
    history: MARLHistoryPoint[];
    qTableP1: QTable;
    qTableP2: QTable;
  } | null>(null);

  const handleTrainMARL = () => {
    setIsTraining(true);
    setTimeout(() => {
      const res = trainMARLAgents(
        episodes,
        roundsPerEp,
        matrix,
        alpha,
        gamma,
        initialEpsilon,
        opponentType
      );
      setMarlResult(res);
      setIsTraining(false);
    }, 100);
  };

  useEffect(() => {
    handleTrainMARL();
  }, [matrix]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
            <BrainCircuit className="w-5 h-5 text-indigo-600" />
            <span>3. 多智能体强化学习 (MARL) 策略涌现实验室</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            无规则预设下，通过自我对弈 (Self-Play) 与环境试错反馈，Q-Learning 智能体如何自主学习演化出“合作-报复-宽容”机制。
          </p>
        </div>

        <button
          id="train-marl-btn"
          onClick={handleTrainMARL}
          disabled={isTraining}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg text-sm font-semibold flex items-center space-x-2 shadow-sm transition"
        >
          {isTraining ? (
            <Zap className="w-4 h-4 animate-spin text-white" />
          ) : (
            <Play className="w-4 h-4 fill-white" />
          )}
          <span>{isTraining ? '正在训练 MARL 智能体...' : '启动强化学习训练'}</span>
        </button>
      </div>

      {/* Hyperparameters Slices */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-8 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-800 flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-indigo-600" />
            <span>MARL 智能体超参数设定 (Hyperparameters)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                训练 Episode 总轮数 ({episodes})
              </label>
              <input
                type="range"
                min="200"
                max="5000"
                step="200"
                value={episodes}
                onChange={(e) => setEpisodes(parseInt(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                <MathText text={`学习率 $\\alpha$ (${alpha})`} />
              </label>
              <input
                type="range"
                min="0.01"
                max="0.5"
                step="0.01"
                value={alpha}
                onChange={(e) => setAlpha(parseFloat(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                <MathText text={`折扣因子 $\\gamma$ (${gamma})`} />
              </label>
              <input
                type="range"
                min="0.5"
                max="0.99"
                step="0.01"
                value={gamma}
                onChange={(e) => setGamma(parseFloat(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                <MathText text={`初始探索率 $\\epsilon_0$ (${initialEpsilon})`} />
              </label>
              <input
                type="range"
                min="0.05"
                max="0.5"
                step="0.05"
                value={initialEpsilon}
                onChange={(e) => setInitialEpsilon(parseFloat(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                每 Episode 对局轮数 ({roundsPerEp})
              </label>
              <input
                type="range"
                min="5"
                max="50"
                step="5"
                value={roundsPerEp}
                onChange={(e) => setRoundsPerEp(parseInt(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                对弈对手模式
              </label>
              <select
                value={opponentType}
                onChange={(e) =>
                  setOpponentType(e.target.value as 'SelfPlay' | StrategyId)
                }
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="SelfPlay">自我对弈 (Self-Play: Q-Agent vs Q-Agent)</option>
                {STRATEGIES.map((s) => (
                  <option key={s.id} value={s.id}>
                    对决固定策略: {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Emergence Commentary */}
        <div className="md:col-span-4 bg-indigo-950 text-indigo-100 p-6 rounded-xl border border-indigo-900 shadow-sm space-y-3">
          <div className="flex items-center space-x-2 text-indigo-300 font-bold text-sm">
            <Award className="w-4 h-4" />
            <span>自主策略涌现机制 (Emergence Insights)</span>
          </div>
          <p className="text-xs text-indigo-200/90 leading-relaxed">
            <MathText text="在无规则先验下，两名智能体起初因探索率 $\epsilon$ 随机尝试。若 $\gamma$ 足够大，智能体将逐步学习到：背叛短暂获利后会导致对方在后续轮次施行惩罚，从而在 Q 表中收敛出在历史状态 CC 时选择 C，而在 CD/DC 时适度报复的隐性 TFT 机制。" />
          </p>
        </div>
      </div>

      {/* Live Battle Arena & Exploration Particle Gauge */}
      {marlResult && (
        <MARLLiveBattlePanel
          matrix={matrix}
          qTableP1={marlResult.qTableP1}
          qTableP2={marlResult.qTableP2}
          opponentType={opponentType}
          initialEpsilon={initialEpsilon}
          episodes={episodes}
        />
      )}

      {/* Convergence Chart Slices */}
      {marlResult && (

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chart Card */}
          <div className="lg:col-span-8 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-base font-semibold text-slate-800 mb-4">
              MARL 智能体合作率与得分收敛曲线 (Training Convergence Curves)
            </h3>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={marlResult.history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="episode"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    label={{ value: '训练 Episode 阶段', position: 'insideBottom', offset: -5, style: { fontSize: '11px', fill: '#475569' } }}
                  />
                  <YAxis
                    yAxisId="coop"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    label={{ value: '合作率 (%)', angle: -90, position: 'insideLeft', style: { fontSize: '11px', fill: '#475569' } }}
                    domain={[0, 100]}
                  />
                  <YAxis
                    yAxisId="payoff"
                    orientation="right"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    label={{ value: '平均每轮得分', angle: 90, position: 'insideRight', style: { fontSize: '11px', fill: '#475569' } }}
                  />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '10px' }} iconSize={10} />
                  <Line
                    yAxisId="coop"
                    type="monotone"
                    dataKey="coopRateP1"
                    name="Q-Agent 1 合作率 (%)"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    yAxisId="coop"
                    type="monotone"
                    dataKey="coopRateP2"
                    name="Q-Agent 2 合作率 (%)"
                    stroke="#dc2626"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    yAxisId="payoff"
                    type="monotone"
                    dataKey="avgPayoffP1"
                    name="Q-Agent 1 平均单轮得分"
                    stroke="#059669"
                    strokeDasharray="3 3"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Q-Table Heatmap Inspector */}
          <div className="lg:col-span-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-semibold text-slate-800">
              Q-Table 价值矩阵检查器 (Q-Values)
            </h3>
            <p className="text-xs text-slate-500">
              <MathText text="智能体基于上一轮博弈状态 ($S$) 决策合作 ($C$) 或背叛 ($D$) 的期望 Q 价值。" />
            </p>

            <div className="space-y-4">
              {/* Agent 1 Q Table */}
              <div>
                <div className="text-xs font-bold text-blue-700 mb-2">
                  Q-Agent 1 学习价值表
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-center border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700">
                        <th className="p-1.5 border border-slate-200">状态 State</th>
                        <th className="p-1.5 border border-slate-200 text-emerald-700">Q(C)</th>
                        <th className="p-1.5 border border-slate-200 text-rose-700">Q(D)</th>
                        <th className="p-1.5 border border-slate-200">最佳动作</th>
                      </tr>
                    </thead>
                    <tbody className="font-mono">
                      {Object.keys(marlResult.qTableP1).map((st) => {
                        const qC = marlResult.qTableP1[st].C;
                        const qD = marlResult.qTableP1[st].D;
                        const best = qC >= qD ? 'C (合作)' : 'D (背叛)';
                        return (
                          <tr key={st} className="hover:bg-slate-50">
                            <td className="p-1.5 border border-slate-200 font-bold">{st}</td>
                            <td className="p-1.5 border border-slate-200 text-emerald-700">{qC.toFixed(2)}</td>
                            <td className="p-1.5 border border-slate-200 text-rose-700">{qD.toFixed(2)}</td>
                            <td className="p-1.5 border border-slate-200 font-bold text-indigo-700">{best}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Final Metric summary */}
              <div className="p-3 bg-slate-50 rounded-lg text-xs space-y-1">
                <div className="text-slate-500">末 Episode 合作率</div>
                <div className="text-lg font-bold text-slate-800 font-mono">
                  P1: {marlResult.history[marlResult.history.length - 1]?.coopRateP1}% | P2: {marlResult.history[marlResult.history.length - 1]?.coopRateP2}%
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
