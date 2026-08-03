import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, BookOpen, Calculator, Sparkles } from 'lucide-react';
import { MathTex, MathText } from './MathTex';

export interface ConceptDetail {
  id: string;
  name: string;
  enName: string;
  symbol?: string;
  formulaTex: string;
  logicExplanation: string;
  pdContext: string;
  keyCondition?: string;
}

export const CONCEPT_DICTIONARY: Record<string, ConceptDetail> = {
  nash: {
    id: 'nash',
    name: '纳什均衡',
    enName: 'Nash Equilibrium',
    symbol: '(s_1^*, s_2^*)',
    formulaTex: 'u_i(s_i^*, s_{-i}^*) \\ge u_i(s_i, s_{-i}^*), \\quad \\forall s_i \\in S_i',
    logicExplanation:
      '在给定其他博弈方策略不变的前提下，没有任何单名参与者可以通过单方面改变自己的策略来获得更高收益（无单方面偏离动机）。',
    pdContext:
      '在单次囚徒困境中，由于选择“背叛 (D)”在任何情况下均比“合作 (C)”获得更高的个人收益（$T > R$ 且 $P > S$），因此双方背叛 $(D, D)$ 是唯一的纯策略纳什均衡。',
    keyCondition: '单次理性无偏离动机',
  },
  discount: {
    id: 'discount',
    name: '折扣因子',
    enName: 'Discount Factor',
    symbol: '\\delta \\in (0, 1)',
    formulaTex: 'PV = \\sum_{t=0}^{\\infty} \\delta^t \\cdot u_t \\quad (\\delta = e^{-r \\cdot \\Delta t} \\text{ 或 延续概率 } p)',
    logicExplanation:
      '代表博弈参与者对未来收益的折现重视程度，或博弈在下一轮继续进行的客观概率。$\\delta$ 越接近 1，参与者越具长远眼光；$\\delta$ 越接近 0，参与者越短视。',
    pdContext:
      '只有当折扣因子 $\\delta$ 足够大（未来足够重要）时，背叛带来的当期短期诱惑收益 $T - R$ 才会被未来长期失去合作导致的持续惩罚损失 $\\frac{\\delta(R - P)}{1 - \\delta}$ 所抵消，从而支撑长期合作。',
    keyCondition: '未来阴影的约束强度',
  },
  folk: {
    id: 'folk',
    name: '无名氏定理',
    enName: 'Folk Theorem',
    symbol: 'SPE \\text{ Theorem}',
    formulaTex: '\\delta \\ge \\delta^* = \\frac{T - R}{T - P} \\implies v \\in v^* \\text{ 可作为 SPE 实现}',
    logicExplanation:
      '在无限重复博弈中，只要参与者足够重视未来（折扣因子 $\\delta$ 超过特定临界阈值 $\\delta^*$），任何个体理性且可行的收益组合（包括全局最优的双赢合作 $(R, R)$）均可作为子博弈完美均衡 (SPE) 出现。',
    pdContext:
      '证明了社会合作与道德契约并不必然依赖外部强权强制，只要博弈重复次数无限且双方拥有长期眼光，自我实施的合作（Self-enforcing Cooperation）就能自然涌现。',
    keyCondition: '无限重复与自我实施合作',
  },
  dominant: {
    id: 'dominant',
    name: '严格占优策略',
    enName: 'Strictly Dominant Strategy',
    symbol: 's_i^d',
    formulaTex: 'u_i(s_i^d, s_{-i}) > u_i(s_i\', s_{-i}), \\quad \\forall s_{-i} \\in S_{-i}, \\; \\forall s_i\' \\neq s_i^d',
    logicExplanation:
      '无论对手采取何种策略，选择该策略所获得的个人收益严格大于选择其他任何策略的收益。',
    pdContext:
      '在单次囚徒困境中，“背叛 (D)”是严格占优策略：若对手选 C，背叛得 $T > R$；若对手选 D，背叛得 $P > S$。因此博弈方具有无条件的背叛倾向。',
    keyCondition: '无条件个人最优决策',
  },
  pareto: {
    id: 'pareto',
    name: '帕累托最优',
    enName: 'Pareto Efficiency',
    symbol: 'Pareto \\text{ Optimal}',
    formulaTex: '\\nexists s\' \\text{ s.t. } u_i(s\') \\ge u_i(s) \\; \\forall i \\text{ 且 } \\exists j, u_j(s\') > u_j(s)',
    logicExplanation:
      '资源配置已达到这样一种状态：在不使任何其他参与者利益受损的前提下，不可能再通过改变策略使任何一名参与者的利益得到提升。',
    pdContext:
      '双方合作 $(C, C)$ 带来收益 $(R, R)$，是帕累托最优状态。然而，囚徒困境的纳什均衡 $(D, D)$ 收益 $(P, P)$ 属于“帕累托劣势”，揭示了个人理性与集体理性的深刻冲突。',
    keyCondition: '集体福利极大化状态',
  },
  grim: {
    id: 'grim',
    name: '冷酷触发策略',
    enName: 'Grim Trigger Strategy',
    symbol: '\\delta_{\\text{Grim}}^*',
    formulaTex: '\\delta_{\\text{Grim}}^* = \\frac{T - R}{T - P}',
    logicExplanation:
      '一种最严厉的报复策略：初始选择合作 C；只要对手一直合作，就持续合作；一旦对手有一次背叛 D，将引发无休止的终身背叛 D 报复。',
    pdContext:
      '推导条件：不背叛累积收益 $\\frac{R}{1-\\delta} \\ge T + \\frac{\\delta P}{1-\\delta}$。解得临界值 $\\delta \\ge \\frac{T-R}{T-P}$。它构成了支撑长期合作的最强威慑力。',
    keyCondition: '零宽容的极刑惩罚威慑',
  },
  tft: {
    id: 'tft',
    name: '针锋相对策略',
    enName: 'Tit-for-Tat (TFT)',
    symbol: '\\delta_{\\text{TFT}}^*',
    formulaTex: '\\delta_{\\text{TFT}}^* = \\max \\left( \\frac{T - R}{R - P}, \\frac{T - R}{T - P} \\right)',
    logicExplanation:
      '阿克塞尔罗德竞赛冠军策略：第 1 轮选择合作；此后每一轮完全复制对手上一轮的行动。具备三大成功要素：善良 (Nice)、报复 (Retaliatory) 与宽容 (Forgiving)。',
    pdContext:
      '能够有效阻止对手试探性背叛，同时在对手重新合作后立即恢复合作，避免像冷酷触发策略那样陷入永久毁灭。',
    keyCondition: '基于以牙还牙的条件合作',
  },
  spe: {
    id: 'spe',
    name: '子博弈完美均衡',
    enName: 'Subgame Perfect Equilibrium (SPE)',
    symbol: 'SPE',
    formulaTex: '\\forall h^t, \\quad s|h^t \\text{ 是从历史 } h^t \\text{ 开始的子博弈的纳什均衡}',
    logicExplanation:
      '要求策略组合不仅在整个博弈开始时构成纳什均衡，而且在博弈的每一个子博弈（不论该子博弈是否会在实际对局中到达）中均构成纳什均衡，从而排除了不可信的虚张声势威胁（Incredible Threats）。',
    pdContext:
      '冷酷触发与 TFT 在 $\\delta \\ge \\delta^*$ 时均构成 SPE。这是因为在偏离后的惩罚子博弈中，互相背叛 $(D, D)$ 本身就是阶段博弈的纳什均衡，因而报复威胁是可信的。',
    keyCondition: '可信威胁与子博弈完备性',
  },
};

interface MathConceptTooltipProps {
  conceptKey: keyof typeof CONCEPT_DICTIONARY;
  children?: React.ReactNode;
  className?: string;
  showIcon?: boolean;
}

export const MathConceptTooltip: React.FC<MathConceptTooltipProps> = ({
  conceptKey,
  children,
  className = '',
  showIcon = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const detail = CONCEPT_DICTIONARY[conceptKey] || CONCEPT_DICTIONARY.nash;
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 200);
  };

  return (
    <span
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => setIsOpen(!isOpen)}
    >
      <span
        className={`cursor-pointer inline-flex items-center space-x-0.5 border-b border-dashed border-indigo-500/80 hover:border-indigo-600 text-indigo-700 hover:text-indigo-900 font-semibold px-1 py-0.5 rounded hover:bg-indigo-50/80 transition ${className}`}
      >
        <span>{children || detail.name}</span>
        {showIcon && <HelpCircle className="w-3.5 h-3.5 text-indigo-500 shrink-0 inline-block ml-0.5" />}
      </span>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-80 sm:w-96 bg-slate-900 text-slate-100 rounded-xl p-4 shadow-2xl border border-slate-700/80 z-50 pointer-events-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-2 mb-2.5">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-sm text-white">{detail.name}</span>
                  <span className="text-[11px] text-indigo-300 font-mono bg-indigo-950/80 px-1.5 py-0.5 rounded border border-indigo-800/60">
                    {detail.enName}
                  </span>
                </div>
                {detail.symbol && (
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5 flex items-center space-x-1">
                    <span>数学符号:</span>
                    <MathTex tex={detail.symbol} className="text-emerald-400 font-bold" />
                  </div>
                )}
              </div>
              {detail.keyCondition && (
                <span className="text-[10px] font-bold text-amber-300 bg-amber-950/60 border border-amber-800/60 px-2 py-0.5 rounded-full shrink-0">
                  {detail.keyCondition}
                </span>
              )}
            </div>

            {/* Formula Block (KaTeX) */}
            <div className="bg-slate-950/90 p-2.5 rounded-lg border border-slate-800 mb-2.5 text-xs font-mono text-emerald-300 overflow-x-auto">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-sans flex items-center space-x-1">
                <Calculator className="w-3 h-3 text-emerald-400" />
                <span>KaTeX 数学公理渲染:</span>
              </div>
              <div className="text-sm font-semibold text-emerald-300 py-1">
                <MathTex tex={detail.formulaTex} inline={false} />
              </div>
            </div>

            {/* Logic Explanation */}
            <div className="space-y-2 text-xs">
              <div>
                <span className="text-indigo-300 font-semibold flex items-center space-x-1 mb-0.5">
                  <BookOpen className="w-3 h-3 text-indigo-400" />
                  <span>博弈论逻辑内涵:</span>
                </span>
                <div className="text-slate-300 leading-relaxed text-[11px] bg-slate-800/40 p-2 rounded border border-slate-800">
                  <MathText text={detail.logicExplanation} />
                </div>
              </div>

              {/* PD Context */}
              <div>
                <span className="text-amber-300 font-semibold flex items-center space-x-1 mb-0.5">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>在囚徒困境中的表现:</span>
                </span>
                <div className="text-slate-300 leading-relaxed text-[11px] bg-slate-800/40 p-2 rounded border border-slate-800">
                  <MathText text={detail.pdContext} />
                </div>
              </div>
            </div>

            {/* Pointer Arrow */}
            <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-slate-900"></div>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
};

export const MathConceptInspector: React.FC = () => {
  const [activeKey, setActiveKey] = useState<string>('nash');
  const activeDetail = CONCEPT_DICTIONARY[activeKey] || CONCEPT_DICTIONARY.nash;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">
              交互式数学逻辑解析卡 (KaTeX Math Inspector)
            </h3>
            <p className="text-xs text-slate-500">
              点击下方博弈论关键词，即时呈现其 KaTeX 排版的公理化表达与推导逻辑
            </p>
          </div>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md border border-slate-200">
          Selected: {activeDetail.enName}
        </span>
      </div>

      {/* Keyword selector pills */}
      <div className="flex flex-wrap gap-2">
        {Object.keys(CONCEPT_DICTIONARY).map((key) => {
          const item = CONCEPT_DICTIONARY[key];
          const isSelected = activeKey === key;
          return (
            <button
              key={key}
              onClick={() => setActiveKey(key)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition border flex items-center space-x-1.5 ${
                isSelected
                  ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              <span>{item.name}</span>
              <span
                className={`text-[10px] font-mono px-1 rounded ${
                  isSelected ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {item.id.toUpperCase()}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Math Logic Inspector Card */}
      <div className="p-5 bg-slate-900 text-slate-100 rounded-xl border border-slate-800 space-y-4 font-sans">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold text-white">{activeDetail.name}</span>
              <span className="text-xs font-mono text-indigo-300 bg-indigo-950/80 border border-indigo-800 px-2 py-0.5 rounded">
                {activeDetail.enName}
              </span>
            </div>
            {activeDetail.symbol && (
              <div className="text-xs text-slate-400 font-mono mt-1 flex items-center space-x-1">
                <span>数学形式定义:</span>
                <MathTex tex={activeDetail.symbol} className="text-emerald-400 font-semibold" />
              </div>
            )}
          </div>

          {activeDetail.keyCondition && (
            <div className="text-xs font-bold text-amber-300 bg-amber-950/80 border border-amber-800/80 px-3 py-1 rounded-lg self-start sm:self-auto">
              {activeDetail.keyCondition}
            </div>
          )}
        </div>

        {/* Formula Display with KaTeX */}
        <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 font-mono text-emerald-300 overflow-x-auto">
          <div className="text-[10px] text-slate-500 uppercase tracking-widest font-sans mb-2 flex items-center space-x-1">
            <Calculator className="w-3.5 h-3.5 text-emerald-400" />
            <span>KaTeX 规范公式表达式:</span>
          </div>
          <div className="text-base py-1 text-center">
            <MathTex tex={activeDetail.formulaTex} inline={false} />
          </div>
        </div>

        {/* Logic Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 bg-slate-800/50 rounded-lg border border-slate-800 space-y-1.5">
            <div className="font-bold text-indigo-300 flex items-center space-x-1.5">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <span>逻辑公理阐述</span>
            </div>
            <div className="text-slate-300 leading-relaxed text-xs">
              <MathText text={activeDetail.logicExplanation} />
            </div>
          </div>

          <div className="p-3.5 bg-slate-800/50 rounded-lg border border-slate-800 space-y-1.5">
            <div className="font-bold text-amber-300 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>囚徒困境与重复博弈视角</span>
            </div>
            <div className="text-slate-300 leading-relaxed text-xs">
              <MathText text={activeDetail.pdContext} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

