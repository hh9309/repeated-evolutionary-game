import React, { useState } from 'react';
import { CaseStudy, GameRound } from '../types';
import { runRepeatedGameSimulation } from '../utils/gameTheory';
import { Briefcase, ShieldAlert, ShoppingBag, ArrowRight, Play, RotateCcw } from 'lucide-react';

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'case_price_war',
    title: '寡头价格战：百事 vs 可口可乐长期价格默契',
    category: '商业价格战',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    summary: '两家饮料巨头在长期市场中维持高价默契（合作）；若一方降价促销抢占份额（背叛），将引发长期价格战与利润毁灭。',
    storyContext: `在可乐市场上，百事 (Pepsi) 与可口可乐 (Coca-Cola) 占据绝对市场份额。
- 若双方均维持正常高售价 (C)，各自获得高额垄断利润 $R = 300$ 万；
- 若百事单方面大打折降价 (D)，可夺取绝大部分客户，获得 $T = 500$ 万，而可口可乐亏损 $S = 0$ 万；
- 若双方均降价打价格战 (D, D)，陷入恶性竞争，各自仅得 $P = 100$ 万。`,
    p1Name: '百事可乐 (Pepsi)',
    p2Name: '可口可乐 (Coca-Cola)',
    matrix: { T: 5, R: 3, P: 1, S: 0 },
    actionLabels: {
      C: '维持高价 (Maintain High Price)',
      D: '降价促销 (Cut Price)',
    },
    keyTakeaways: [
      '由于产品生命周期长且多次重复交锋，价格默契（Tacit Collusion）能够自然维持。',
      '一旦一方打破默契大打折，对方会立即跟进降价惩罚（报复），迫使双方重新回到高价平衡。',
    ],
  },
  {
    id: 'case_nuclear',
    title: '核威慑与国际安全：相互保证毁灭 (MAD)',
    category: '地缘与核威慑',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    summary: '冷战两大阵营基于“冷酷触发策略 (Grim Trigger)”的核均势。一旦任意一方率先发动核打击，将招致毁灭性反击。',
    storyContext: `冷战期间，美苏两大阵营拥有足以毁灭地球数次的核武库：
- 双方保持和平不核突袭 (C, C)，维持稳定和平 $R = 100$；
- 若一方率先突袭 (D)，试图彻底消灭对方，成功概率极低且后果不可控 ($T = 150, S = -1000$)；
- 一旦发生核大战 (D, D)，双方均遭毁灭，收益为 $P = -1000$。`,
    p1Name: '阵营 A (Country A)',
    p2Name: '阵营 B (Country B)',
    matrix: { T: 1.5, R: 1, P: -10, S: -10 },
    actionLabels: {
      C: '恪守不率先使用 (No First Use)',
      D: '率先核突袭 (Nuclear First Strike)',
    },
    keyTakeaways: [
      '在极端负效益 $P, S \ll 0$ 条件下，冷酷触发策略（Grim Trigger）提供了极强的核威慑力。',
      '即便无外部国际政府强制约束，核均势凭借“相互保证毁灭”实现了长期的冷战和平。',
    ],
  },
  {
    id: 'case_algorithmic_collusion',
    title: '算法共谋：电商平台高频定价算法隐性垄断',
    category: '算法共谋',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    summary: '电商平台上的强化学习定价 Bot 在无人类显式串通指令下，自主学会了维持高价并在竞争对手降价时秒级报复。',
    storyContext: `现代电商平台上，各大第三方卖家使用自动定价 AI (Pricing Bots) 每秒更新商品售价：
- 算法若均保持高售价 (C, C)，双方保持高毛利；
- 若某一算法微幅降价夺走订单 (D)，对方算法在数毫秒内监测到并跟着降价；
- 强化学习算法在重复博弈中自主演化出类似“TFT 针锋相对”的秒级惩罚逻辑，从而实现隐性串通 (Implicit Collusion)。`,
    p1Name: '定价算法 Bot A',
    p2Name: '定价算法 Bot B',
    matrix: { T: 4.5, R: 3.5, P: 1, S: 0 },
    actionLabels: {
      C: '维持算法高定价 (High Price Bot)',
      D: '算法降价截流 (Undercut Price Bot)',
    },
    keyTakeaways: [
      '算法高频迭代（极高折现因子 $\delta \to 1$）使合作条件极易满足。',
      '反垄断监管面临新挑战：算法无需人类明文协议，就能通过自我对弈涌现出高度协同的垄断价格。',
    ],
  },
];

export const Module5CaseStudies: React.FC = () => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>('case_price_war');
  const [testMode, setTestMode] = useState<'Coop' | 'P1DefectsAtRound3'>('Coop');

  const currentCase = CASE_STUDIES.find((c) => c.id === selectedCaseId) || CASE_STUDIES[0];

  // Run case interactive simulation
  const sim = runRepeatedGameSimulation(
    testMode === 'Coop' ? 'TFT' : 'STFT',
    'TFT',
    10,
    currentCase.matrix,
    0.95
  );

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
          <Briefcase className="w-5 h-5 text-indigo-600" />
          <span>5. 经典商业与博弈案例库 (Case Studies)</span>
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          解析现实商业价格战、国际核威慑与现代算法共谋背后的重复博弈与折现均衡机制。
        </p>
      </div>

      {/* Case Tabs Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CASE_STUDIES.map((c) => {
          const isSel = c.id === selectedCaseId;
          return (
            <button
              key={c.id}
              onClick={() => setSelectedCaseId(c.id)}
              className={`p-5 rounded-xl text-left transition border shadow-sm ${
                isSel
                  ? 'bg-indigo-50/80 border-indigo-400 ring-2 ring-indigo-300/50'
                  : 'bg-white hover:bg-slate-50 border-slate-200'
              }`}
            >
              <span
                className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-md border ${c.badgeColor} mb-2`}
              >
                {c.category}
              </span>
              <h3 className="font-bold text-slate-800 text-sm">{c.title}</h3>
              <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                {c.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Detailed Case View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Context Card */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-lg font-bold text-slate-800">{currentCase.title}</h3>
            <span
              className={`px-2.5 py-1 text-xs font-bold rounded-md border ${currentCase.badgeColor}`}
            >
              {currentCase.category}
            </span>
          </div>

          <div className="text-xs text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
            {currentCase.storyContext}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-800">
              💡 理论启示 (Theoretical Takeaways):
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600 list-disc list-inside">
              {currentCase.keyTakeaways.map((t, idx) => (
                <li key={idx}>{t}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Interactive Scenario Simulator */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-800 flex items-center justify-between">
            <span>情境演练模拟器 (Interactive Simulator)</span>
          </h3>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-600">
              模拟情境测试:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setTestMode('Coop')}
                className={`px-3 py-2 text-xs font-bold rounded-lg border transition ${
                  testMode === 'Coop'
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-slate-100 text-slate-700 border-slate-300'
                }`}
              >
                维持正常默契 (Tacit Collusion)
              </button>

              <button
                onClick={() => setTestMode('P1DefectsAtRound3')}
                className={`px-3 py-2 text-xs font-bold rounded-lg border transition ${
                  testMode === 'P1DefectsAtRound3'
                    ? 'bg-rose-600 text-white border-rose-700'
                    : 'bg-slate-100 text-slate-700 border-slate-300'
                }`}
              >
                突发背叛引发反击 (Price Cut / Strike)
              </button>
            </div>
          </div>

          {/* Outcome Timeline */}
          <div className="space-y-2 pt-2">
            <div className="text-xs font-bold text-slate-700">对局轨迹切片 (10 轮):</div>
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              {sim.rounds.map((r) => (
                <div
                  key={r.round}
                  className="p-2 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between text-xs font-mono"
                >
                  <span className="font-bold text-slate-500">R{r.round}:</span>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        r.p1Action === 'C'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {currentCase.p1Name.split(' ')[0]}:{' '}
                      {r.p1Action === 'C' ? currentCase.actionLabels.C : currentCase.actionLabels.D}
                    </span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        r.p2Action === 'C'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {currentCase.p2Name.split(' ')[0]}:{' '}
                      {r.p2Action === 'C' ? currentCase.actionLabels.C : currentCase.actionLabels.D}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
