import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Compass,
  ArrowRight,
  Calculator,
  Grid,
  Swords,
  BrainCircuit,
  Users,
  Briefcase,
  Code,
  Sparkles,
  FileText,
  Lightbulb,
  CheckCircle2,
  Layers,
  Search,
  ExternalLink,
  Tag,
  Filter,
  Zap,
} from 'lucide-react';
import { MathTex, MathText } from './MathTex';
import { MathConceptInspector } from './MathConceptTooltip';

interface Module9Props {
  onSelectTab: (tabId: number) => void;
}

// ----------------------------------------------------------------------
// 1. Core Game Theory Concept Categorized Grid Data
// ----------------------------------------------------------------------
export interface GameTheoryConcept {
  id: string;
  name: string;
  category: '均衡与效率' | '重复与惩罚' | '策略与马尔可夫' | 'AI与演化' | '实战与归因';
  tabId: number;
  moduleName: string;
  formula: string;
  description: string;
  keyInsight: string;
  color: string;
}

export const CATEGORIZED_CONCEPTS: GameTheoryConcept[] = [
  {
    id: 'nash',
    name: '纳什均衡 (Nash Equilibrium)',
    category: '均衡与效率',
    tabId: 1,
    moduleName: '模块 1: 经典模型',
    formula: 'u_i(s_i^*, s_{-i}^*) \\ge u_i(s_i, s_{-i}^*), \\quad \\forall s_i \\in S_i',
    description:
      '无单方偏离动机的策略组合。在单次囚徒困境中，唯一纳什均衡为 $(D, D)$，得到惩罚收益 $(P, P)$，构成了典型的个体理性困境。',
    keyInsight: '单方面偏离无法增加个人收益，但往往导致集体次优。',
    color: 'emerald',
  },
  {
    id: 'pareto',
    name: '帕累托最优 (Pareto Efficiency)',
    category: '均衡与效率',
    tabId: 1,
    moduleName: '模块 1: 经典模型',
    formula: '2R > T + S \\implies (C, C) \\succ_{\\text{Pareto}} (D, D)',
    description:
      '集体效率最大化状态。在不损害任何玩家利益的前提下，无法使另一方收益增加。双方合作 $(C, C)$ 为帕累托最优。',
    keyInsight: '合作 $(C,C)$ 的集体总收益 $2R$ 严格大于单次均衡 $(D,D)$ 的 $2P$。',
    color: 'emerald',
  },
  {
    id: 'discount',
    name: '折扣因子 (Discount Factor $\\delta$)',
    category: '重复与惩罚',
    tabId: 1,
    moduleName: '模块 1: 折扣因子',
    formula: 'U_i = \\sum_{t=0}^{\\infty} \\delta^t u_i(t), \\quad \\delta = \\frac{1}{1 + r} \\cdot p',
    description:
      '量化“未来的阴影”或博弈延续概率 $p$。当 $\\delta$ 足够高时，未来长期合作收益的折现值将超过短期违约背叛的诱惑。',
    keyInsight: '$\\delta$ 越大，玩家对未来越重视，越容易通过威慑支撑合作。',
    color: 'indigo',
  },
  {
    id: 'grim',
    name: '冷酷触发策略 (Grim Trigger)',
    category: '重复与惩罚',
    tabId: 1,
    moduleName: '模块 1: 折扣因子',
    formula: '\\delta \\ge \\delta_{\\text{Grim}}^* = \\frac{T - R}{T - P}',
    description:
      '初始选择合作 $C$；一旦对方曾经发生过一次违约 $D$，终生转为背叛 $D$ 实施后向惩罚，构成子博弈精炼均衡 (SPE)。',
    keyInsight: '最强烈的后向惩罚机制，建立了极低的合作支撑阈值 $\\delta^*$。',
    color: 'indigo',
  },
  {
    id: 'tft',
    name: '针锋相对 (Tit-for-Tat / TFT)',
    category: '重复与惩罚',
    tabId: 2,
    moduleName: '模块 2: 策略对决',
    formula: 'a_i^t = a_{-i}^{t-1}, \\quad a_i^0 = C',
    description:
      '阿克塞尔罗德竞赛冠军策略。第一轮选择合作 $C$，后续直接复制对手上一轮行为。具备善良性、报复性与宽容性。',
    keyInsight: '简单而高效，不主动背叛，但遇到背叛立即反击，且不记仇。',
    color: 'indigo',
  },
  {
    id: 'pavlov',
    name: '胜留败变 (WSLS / Pavlov)',
    category: '策略与马尔可夫',
    tabId: 2,
    moduleName: '模块 2: 策略对决',
    formula: '\\mathbf{p}_{\\text{Pavlov}} = (1, 0, 0, 1) \\in [0, 1]^4',
    description:
      '记忆-1 条件概率向量。若上一轮获得较高收益 $(R, T)$ 则保持原策略；若上一轮获得较低收益 $(P, S)$ 则改变行为。',
    keyInsight: '具备出色的自我纠错与修复能力，能够化解因随机噪声失误导致的连续报复。',
    color: 'purple',
  },
  {
    id: 'markov',
    name: '马尔可夫平稳分布 (Stationary Dist.)',
    category: '策略与马尔可夫',
    tabId: 2,
    moduleName: '模块 2: 策略对决',
    formula: '\\mathbf{\\pi} \\mathbf{P} = \\mathbf{\\pi}, \\quad \\sum_{i=1}^4 \\pi_i = 1',
    description:
      '两记忆-1策略对决产生的 4 状态（$CC, CD, DC, DD$）转移矩阵 $\\mathbf{P}$ 在长期运行后收敛到的稳态概率分布 $\\mathbf{\\pi}$。',
    keyInsight: '决定了两策略在包含环境错误率 $\\epsilon$ 下的长远期望平均收益。',
    color: 'purple',
  },
  {
    id: 'marl',
    name: '自博弈 Q-学习 (Self-Play MARL)',
    category: 'AI与演化',
    tabId: 3,
    moduleName: '模块 3: MARL 沙盒',
    formula: 'Q(s, a) \\leftarrow Q(s, a) + \\alpha \\left[ r + \\gamma \\max_{a\'} Q(s\', a\') - Q(s, a) \\right]',
    description:
      '多智能体在环境非平稳性 (Non-stationarity) 下无先验规则自博弈，通过奖励信号更新 Q-Table 或策略梯度，涌现协同行为。',
    keyInsight: 'AI 在探索 ($\\epsilon$) 与利用间迭代，从初始随机背叛自发演化出防范型合作。',
    color: 'cyan',
  },
  {
    id: 'egt',
    name: '复制者动态方程 (Replicator Dynamics)',
    category: 'AI与演化',
    tabId: 4,
    moduleName: '模块 4: 演化模拟',
    formula: '\\dot{x}_i = x_i \\left[ f_i(\\mathbf{x}) - \\bar{f}(\\mathbf{x}) \\right]',
    description:
      '演化博弈论 (EGT) 核心连续时间微分方程。适应度 $f_i$ 高于群体平均适应度 $\\bar{f}$ 的策略占比 $x_i$ 将在种群中快速扩张。',
    keyInsight: '抛弃完全理性假设，将自然选择与策略繁衍机制数学化。',
    color: 'amber',
  },
  {
    id: 'ess',
    name: '演化稳定策略 (ESS)',
    category: 'AI与演化',
    tabId: 4,
    moduleName: '模块 4: 演化模拟',
    formula: 'f(S^*, S^*) > f(S, S^*) \\quad \\lor \\quad [f(S^*, S^*) = f(S, S^*) \\land f(S^*, S) > f(S, S)]',
    description:
      '当整个群体采用策略 $S^*$ 时，任何稀有突变策略 $S$ 均无法获得更高适应度侵入群体，形成的种群生物学稳态。',
    keyInsight: '抵御突变与入侵的稳固策略模式，是自然选择的最终均衡状态。',
    color: 'amber',
  },
  {
    id: 'bertrand',
    name: '伯特兰价格困境 (Bertrand Dilemma)',
    category: '实战与归因',
    tabId: 5,
    moduleName: '模块 5: 真实案例',
    formula: 'P_1 = P_2 = \\text{MC} \\implies \\text{Profit } \\Pi_1 = \\Pi_2 = 0',
    description:
      '寡头垄断企业同质产品价格战模型。在单次静态价格设定中，降价抢占市场的诱惑促使价格一路下跌至边际成本，导致零利润困境。',
    keyInsight: '商业价格战本质上是连续型囚徒困境，可通过长期默契或品牌声誉解决。',
    color: 'blue',
  },
  {
    id: 'exploit',
    name: '脆弱性被剥削率 (Exploitation Rate)',
    category: '实战与归因',
    tabId: 7,
    moduleName: '模块 7: AI 诊断',
    formula: '\\mu_{\\text{exploit}} = \\frac{u_{\\text{opp}}(D, C) - u_{\\text{self}}(C, D)}{R - P}',
    description:
      '评估策略在面对具有试探性背叛或欺骗性规则的对手时，被敌方剥削收益的敏感程度与反击时效性。',
    keyInsight: '帮助算法工程师对自研策略进行漏洞扫描，防止过度老实盲目被“羊毛党”利用。',
    color: 'pink',
  },
];

// ----------------------------------------------------------------------
// 2. Full Knowledge Slices (Original 9 Slices Dataset)
// ----------------------------------------------------------------------
export const ALL_KNOWLEDGE_SLICES = [
  {
    id: 1,
    tabId: 1,
    title: '切片 01: 经典困境与纳什均衡',
    moduleName: '模块 1: 经典模型',
    icon: Grid,
    color: 'emerald',
    tag: '博弈论公理',
    coreFormula: 'T > R > P > S \\quad \\text{且} \\quad 2R > T + S',
    summary:
      '在单次博弈中，无论对方选择合作 $C$ 或背叛 $D$，个人理性选择“背叛 $D$”均构成为严格占优策略。唯一纳什均衡 $(D, D)$ 得分为 $(P, P)$，陷入个体理性与集体理性背离的囚徒困境；对比双方合作 $(C, C)$ 的帕累托最优收益 $(R, R)$。',
    keyPoints: [
      '收益公理约束: 诱惑 $T$ > 奖励 $R$ > 惩罚 $P$ > 笨蛋 $S$',
      '严格占优策略: $u_i(D, s_{-i}) > u_i(C, s_{-i})$',
      '纳什均衡: $(D, D)$ 收益为 $(P, P)$，效率为帕累托次优',
      '帕累托改善空间: $(C, C)$ 的集体收益 $2R > T + S$',
    ],
  },
  {
    id: 2,
    tabId: 1,
    title: '切片 02: 重复博弈与 Folk 定理',
    moduleName: '模块 1: 折扣因子',
    icon: Swords,
    color: 'indigo',
    tag: 'Folk 无名氏定理',
    coreFormula: '\\delta \\ge \\delta_{\\text{Grim}}^* = \\frac{T - R}{T - P}, \\quad U_i = \\sum_{t=0}^{\\infty} \\delta^t u_i(t)',
    summary:
      '无限重复博弈中，未来收益按折现因子 $\\delta \\in (0, 1)$ 进行折现。当“未来的阴影”足够大（$\\delta \\ge \\delta^*$）时，冷酷触发策略 (Grim Trigger) 或针锋相对 (TFT) 可构成子博弈完美纳什均衡 (SPE)，支撑自我实施的长期合作。',
    keyPoints: [
      '折现因子 $\\delta$: 包含货币折现率与博弈延续概率 $p$',
      '冷酷触发机制: 一旦背叛，终生惩罚以消除违约激励',
      'TFT 策略三大特征: 善良性 (Nice)、报复性 (Retaliatory)、宽容性 (Forgiving)',
      'Folk 定理含义: 只要折现率足够高，任何可行且个人理性的收益均可作为 SPE 维持',
    ],
  },
  {
    id: 3,
    tabId: 2,
    title: '切片 03: 记忆-1策略与马尔可夫链',
    moduleName: '模块 2: 策略对决',
    icon: Swords,
    color: 'purple',
    tag: '策略马尔可夫链',
    coreFormula: 'p = (p_{CC}, p_{CD}, p_{DC}, p_{DD}), \\quad \\mathbf{\\pi} \\mathbf{P} = \\mathbf{\\pi}',
    summary:
      '记忆-1策略由 4 维条件合作概率向量 $p$ 唯一决定。两策略对决构成 4 状态马尔可夫转移矩阵 $\\mathbf{P}$。当环境存在随机噪声（错误率 $\\epsilon$）时，系统收敛至平稳分布 $\\mathbf{\\pi}$，揭示如 WSLS (胜留败变/Pavlov) 在噪声环境中的抗噪优势。',
    keyPoints: [
      '记忆-1编码: 仅依赖上一轮双方行为 $(a_1^{t-1}, a_2^{t-1})$',
      '经典策略向量: Always Defect $(0,0,0,0)$, TFT $(1,0,1,0)$, Pavlov $(1,0,0,1)$',
      '马尔可夫平稳分布: $\\mathbf{\\pi} \\mathbf{P} = \\mathbf{\\pi}$ 决定长远期望收益',
      '噪声修复力: WSLS 面对偶发失误能够快速自我修复并回归双赢合作',
    ],
  },
  {
    id: 4,
    tabId: 3,
    title: '切片 04: 多智能体强化学习 (MARL)',
    moduleName: '模块 3: MARL 沙盒',
    icon: BrainCircuit,
    color: 'cyan',
    tag: 'AI 自博弈 Self-Play',
    coreFormula: 'Q(s, a) \\leftarrow Q(s, a) + \\alpha \\left[ r + \\gamma \\max_{a\'} Q(s\', a\') - Q(s, a) \\right]',
    summary:
      '智能体通过 Q-Learning 或 Policy Gradient 算法在无先验知识下与环境交互。在多智能体交互中，环境具有非平稳性 (Non-stationarity)，智能体须在探索 ($\\epsilon$-Greedy) 与利用之间取得平衡，逐步自发涌现合作或对抗行为。',
    keyPoints: [
      '环境非平稳性: 转移概率 $\\mathbb{P}(s\'|s, a_1, a_2)$ 随多方共同学习而演变',
      '探索衰减率: $\\epsilon_t = \\epsilon_0 \\cdot (1 - \\lambda)^t$',
      '自博弈演化 (Self-Play): 无先验规则下涌现出类似 TFT 的防守型合作',
      'Q-值表收敛轨迹: 决定了 AI 最终收敛至相互信任或陷入毁灭性背叛',
    ],
  },
  {
    id: 5,
    tabId: 4,
    title: '切片 05: 复制者群落演化与 ESS',
    moduleName: '模块 4: 演化模拟',
    icon: Users,
    color: 'amber',
    tag: '演化博弈论 EGT',
    coreFormula: '\\dot{x}_i = x_i \\left[ f_i(\\mathbf{x}) - \\bar{f}(\\mathbf{x}) \\right], \\quad \\bar{f}(\mathbf{x}) = \\sum_j x_j f_j(\\mathbf{x})',
    summary:
      '演化博弈论弃用完全理性假设，改用自然选择机制。策略适应度 $f_i$ 高于群体平均适应度 $\\bar{f}$ 的个体占比 $x_i$ 将增长。演化稳定策略 (ESS) 是指无法被任意稀有突变策略入侵的群体稳态。',
    keyPoints: [
      '复制者方程: 描述策略种群占比随时间 $t$ 演化的微分方程',
      '演化稳定策略 (ESS): $f(x, x) > f(y, x)$ 或 $(f(x,x)=f(y,x) \\land f(x,y)>f(y,y))$',
      '空间网格博弈 (Spatial Lattice): 局部集群与“合作堡垒”抵御背叛侵蚀',
      '动态相图: 初始策略密度 $x_0$ 决定最终相变走向',
    ],
  },
  {
    id: 6,
    tabId: 5,
    title: '切片 06: 现实商业与地缘政治案例',
    moduleName: '模块 5: 真实案例',
    icon: Briefcase,
    color: 'blue',
    tag: '商业地缘落地',
    coreFormula: '\\text{Price War: } u(D, D) < u(C, C), \\quad \\text{MAD: } P \\to -\\infty',
    summary:
      '将博弈论模型应用至可口可乐与百事可乐价格战（伯特兰价格困境）、OPEC 石油配额违约、巴黎气候协定搭便车困境，以及冷战核威慑“相互保证毁灭 (MAD)”机制。',
    keyPoints: [
      '伯特兰价格战: 边际成本定价导致商业利润归零 $P=MC$',
      '巴黎气候协定: 公地悲剧与国际监督惩罚机制',
      '核威慑与 MAD: 极高惩罚 $P \\to -\\infty$ 创造极低违约诱惑，维持极不稳定的和平',
      '商业同盟履约: 依靠品牌声誉与长远市场合作折现率 $\\delta$',
    ],
  },
  {
    id: 7,
    tabId: 6,
    title: '切片 07: 有限状态机与策略代码',
    moduleName: '模块 6: 代码引擎',
    icon: Code,
    color: 'emerald',
    tag: '策略算法引擎',
    coreFormula: 'M = (Q, \\Sigma, \\delta, q_0, F), \\quad q_t = \\tau(q_{t-1}, a_2^{t-1})',
    summary:
      '将博弈策略抽象为有限状态图自动机 (FSA) 与 Python / TypeScript 代码。定义记忆-k 逻辑、概率转移与状态转换，提供可编程沙盒验证与策略二次开发。',
    keyPoints: [
      '图状态机 (FSA): 节点代表当前意图，边代表对方行为反馈',
      '算法复杂度: 状态空间大小随着记忆步长 $k$ 呈指数级增长 $2^{2k}$',
      '代码引擎架构: 支持在沙盒中实时加载执行自定义策略算法',
      '确定性 vs 随机性策略: 允许设定失误概率或混合概率输出',
    ],
  },
  {
    id: 8,
    tabId: 7,
    title: '切片 08: AI 策略归因与脆弱性诊断',
    moduleName: '模块 7: AI 诊断',
    icon: Sparkles,
    color: 'pink',
    tag: '归因弱点诊断',
    coreFormula: '\\mu_{\\text{exploit}} = \\frac{u_{\\text{opponent}}(D, C) - u_i(C, D)}{R - P}, \\quad \\frac{\\partial U_i}{\\partial \\delta}',
    summary:
      '利用智能算法对当前策略实施脆弱性扫描与归因诊断。评估被剥削指数 $\\mu_{\\text{exploit}}$、对折现率 $\\delta$ 的敏感度、以及抗试探性背叛的恢复能力。',
    keyPoints: [
      '被剥削率诊断: 评估策略面对恶意试探时的防范与反击能力',
      '敏感度分析: $\\delta$ 波动时策略稳定性坍塌阈值',
      '归因策略优化: 针对诊断出的弱点自动推荐修正方案（如增加报复力度）',
      '鲁棒性评分: 综合评估策略在多变对手环境下的生存率',
    ],
  },
  {
    id: 9,
    tabId: 8,
    title: '切片 09: 实验数据凝练与 LaTeX 导出',
    moduleName: '模块 8: 实验报告',
    icon: FileText,
    color: 'violet',
    tag: '学术报告导出',
    coreFormula: '\\bar{C} = \\frac{1}{N \\cdot T}\\sum_{i=1}^N \\sum_{t=1}^T c_{i,t}, \\quad \\text{LaTeX Telemetry}',
    summary:
      '汇总全实验室各模块的仿真数据、参数设定与理论推导，一键生成 LaTeX 源码与高品质学术实验报告，便于存档、分享与复现。',
    keyPoints: [
      '完整实验指标: 合作率 $\\bar{C}$、平均收益 $\\bar{u}$、收敛轮次 $t_{\\text{conv}}$',
      '数学规范渲染: KaTeX / LaTeX 完美兼容与代码一键复制',
      '学术结论汇总: 理论分析与仿真实测对比验证',
      '导出支持: 提供 Markdown、LaTeX 与结构化文本导出',
    ],
  },
];

export const Module9KnowledgeGuide: React.FC<Module9Props> = ({ onSelectTab }) => {
  const [activeTabMode, setActiveTabMode] = useState<'concepts' | 'inspector' | 'slices'>('concepts');
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSliceId, setActiveSliceId] = useState<number>(1);

  const categoriesList = ['全部', '均衡与效率', '重复与惩罚', '策略与马尔可夫', 'AI与演化', '实战与归因'];

  // Filter concepts based on search and selected category
  const filteredConcepts = CATEGORIZED_CONCEPTS.filter((item) => {
    const matchesCategory = selectedCategory === '全部' || item.category === selectedCategory;
    if (!searchQuery.trim()) return matchesCategory;
    const q = searchQuery.toLowerCase();
    return (
      matchesCategory &&
      (item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.formula.toLowerCase().includes(q) ||
        item.moduleName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q))
    );
  });

  // Filter slices
  const filteredSlices = ALL_KNOWLEDGE_SLICES.filter((slice) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      slice.title.toLowerCase().includes(q) ||
      slice.tag.toLowerCase().includes(q) ||
      slice.summary.toLowerCase().includes(q) ||
      slice.moduleName.toLowerCase().includes(q)
    );
  });

  const activeSlice =
    ALL_KNOWLEDGE_SLICES.find((s) => s.id === activeSliceId) || ALL_KNOWLEDGE_SLICES[0];

  return (
    <div className="space-y-6">
      {/* Header Banner Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md text-white space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30">
              <Compass className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-extrabold text-white tracking-wide">
                  知识导引全景图谱
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                分类词条网格、核心 KaTeX 公式推导与 8 大实验模块快速直达模拟
              </p>
            </div>
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="搜索词条 (如纳什均衡、折扣因子、帕累托)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 text-xs text-slate-200 pl-9 pr-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 transition"
            />
          </div>
        </div>

        {/* View Mode Switcher & Stats */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          {/* Main Navigation Toggle Tabs */}
          <div className="flex flex-wrap items-center bg-slate-950 p-1 rounded-xl border border-slate-800 self-start gap-1">
            <button
              onClick={() => setActiveTabMode('concepts')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                activeTabMode === 'concepts'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>博弈论核心词条网格 ({CATEGORIZED_CONCEPTS.length})</span>
            </button>
            <button
              onClick={() => setActiveTabMode('inspector')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                activeTabMode === 'inspector'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>交互式 KaTeX 数学解析卡</span>
            </button>
            <button
              onClick={() => setActiveTabMode('slices')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                activeTabMode === 'slices'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>模块知识切片全景 ({ALL_KNOWLEDGE_SLICES.length})</span>
            </button>
          </div>

          {/* Metric Stats */}
          <div className="flex items-center space-x-4 text-slate-400">
            <div className="flex items-center space-x-1.5">
              <Calculator className="w-3.5 h-3.5 text-emerald-400" />
              <span>KaTeX 数学渲染</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>1Click 模块直达</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mode 1: Categorized Game Theory Concept Grid View */}
      {activeTabMode === 'concepts' && (
        <div className="space-y-5">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-500 px-2 mr-1">
              <Filter className="w-3.5 h-3.5 text-indigo-600" />
              <span>词条分类:</span>
            </div>
            {categoriesList.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Concepts Grid Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredConcepts.map((concept) => (
              <motion.div
                key={concept.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md hover:border-indigo-400 transition-all flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  {/* Category Badge & Module Mapping */}
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="px-2 py-0.5 font-mono font-bold bg-indigo-50 text-indigo-700 rounded-lg border border-indigo-200/60">
                      {concept.category}
                    </span>
                    <span className="text-slate-500 font-medium">
                      {concept.moduleName}
                    </span>
                  </div>

                  {/* Concept Name */}
                  <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-indigo-600 transition flex items-center space-x-1.5">
                    <BookOpen className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span>{concept.name}</span>
                  </h3>

                  {/* KaTeX Formula Box */}
                  <div className="p-3 bg-slate-950 text-emerald-300 rounded-xl border border-slate-800 flex flex-col items-center justify-center text-center shadow-inner my-2">
                    <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400 mb-1 flex items-center space-x-1">
                      <Calculator className="w-3 h-3 text-emerald-400" />
                      <span>核心公式</span>
                    </div>
                    <div className="text-xs font-bold py-0.5 overflow-x-auto max-w-full">
                      <MathTex tex={concept.formula} inline={false} />
                    </div>
                  </div>

                  {/* Concept Description */}
                  <div className="text-xs text-slate-600 leading-relaxed">
                    <MathText text={concept.description} />
                  </div>

                  {/* Key Insight */}
                  <div className="p-2.5 bg-amber-50/80 rounded-xl border border-amber-200/60 text-[11px] text-amber-900 flex items-start space-x-2">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="leading-tight font-medium">
                      <span>核心洞察: </span>
                      <MathText text={concept.keyInsight} />
                    </div>
                  </div>
                </div>

                {/* Jump to Simulation Button */}
                <button
                  onClick={() => onSelectTab(concept.tabId)}
                  className="w-full mt-2 py-2 px-3 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold rounded-xl transition shadow-xs flex items-center justify-center space-x-2 cursor-pointer group-hover:bg-indigo-600"
                >
                  <span>跳转至 {concept.moduleName} 模拟</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </button>
              </motion.div>
            ))}
          </div>

          {filteredConcepts.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 space-y-3">
              <Search className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-bold">未找到匹配的博弈论词条</p>
              <p className="text-xs text-slate-400">请尝试更换关键字或切换分类标签</p>
            </div>
          )}

          {/* Integrated Interactive Math Concept Inspector */}
          <div className="pt-2">
            <MathConceptInspector />
          </div>
        </div>
      )}

      {/* Mode 2: Interactive Math Concept Inspector */}
      {activeTabMode === 'inspector' && (
        <div className="space-y-4">
          <MathConceptInspector />
        </div>
      )}

      {/* Mode 2: Full Knowledge Slices Roadmap View */}
      {activeTabMode === 'slices' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Slices Selection List */}
          <div className="lg:col-span-4 space-y-3">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between px-1">
              <span>博弈论知识切片目录</span>
              <span className="text-[10px] text-indigo-600 font-mono">
                {filteredSlices.length} / {ALL_KNOWLEDGE_SLICES.length}
              </span>
            </div>

            <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1 scrollbar-thin">
              {filteredSlices.map((slice) => {
                const Icon = slice.icon;
                const isSelected = activeSliceId === slice.id;

                return (
                  <button
                    key={slice.id}
                    onClick={() => setActiveSliceId(slice.id)}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-all duration-150 flex items-start justify-between space-x-3 cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-950/70 border-indigo-500/80 shadow-md ring-1 ring-indigo-500/30'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="flex items-start space-x-3 min-w-0">
                      <div
                        className={`p-2 rounded-xl border shrink-0 mt-0.5 ${
                          isSelected
                            ? 'bg-indigo-600/30 text-indigo-300 border-indigo-400/40'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2 mb-0.5">
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.2 rounded border ${
                              isSelected
                                ? 'bg-indigo-900 text-indigo-200 border-indigo-700'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            {slice.tag}
                          </span>
                          <span className="text-[10px] text-slate-400 truncate">
                            {slice.moduleName}
                          </span>
                        </div>
                        <h4
                          className={`text-xs font-bold truncate ${
                            isSelected ? 'text-white' : 'text-slate-800'
                          }`}
                        >
                          {slice.title}
                        </h4>
                      </div>
                    </div>

                    <ArrowRight
                      className={`w-4 h-4 shrink-0 mt-1 transition-transform ${
                        isSelected ? 'text-indigo-400 translate-x-0.5' : 'text-slate-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed View of Selected Slice */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
              {/* Header of Slice */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="px-2 py-0.5 text-xs font-mono font-semibold bg-indigo-50 text-indigo-700 rounded border border-indigo-200">
                      {activeSlice.tag}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      映射: {activeSlice.moduleName}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{activeSlice.title}</h3>
                </div>

                <button
                  onClick={() => onSelectTab(activeSlice.tabId)}
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer self-start sm:self-auto"
                >
                  <span>跳转至 {activeSlice.moduleName}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* KaTeX Math Box */}
              <div className="p-5 bg-slate-950 text-emerald-300 rounded-2xl border border-slate-800 flex flex-col items-center justify-center text-center space-y-2 shadow-inner">
                <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400 flex items-center space-x-1.5">
                  <Calculator className="w-3.5 h-3.5 text-emerald-400" />
                  <span>核心 KaTeX 定理推导公式</span>
                </div>
                <div className="text-lg sm:text-xl font-bold py-1">
                  <MathTex tex={activeSlice.coreFormula} inline={false} />
                </div>
              </div>

              {/* Description & Key Points Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Summary Card */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="font-bold text-indigo-900 flex items-center space-x-1.5 border-b border-slate-200 pb-2">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    <span>精炼概念与逻辑解释</span>
                  </div>
                  <div className="text-slate-700 leading-relaxed pt-1">
                    <MathText text={activeSlice.summary} />
                  </div>
                </div>

                {/* Key Derivation Points */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="font-bold text-amber-900 flex items-center space-x-1.5 border-b border-slate-200 pb-2">
                    <Lightbulb className="w-4 h-4 text-amber-600" />
                    <span>核心要素与推导结论</span>
                  </div>
                  <ul className="space-y-2 text-slate-700 pt-1">
                    {activeSlice.keyPoints.map((pt, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <MathText text={pt} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* KaTeX Roadmap Matrix Quick Grid */}
            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 text-white space-y-3">
              <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-amber-400" />
                  <span className="font-bold text-slate-200">
                    全实验室 KaTeX 公式图谱一览表
                  </span>
                </div>
                <span className="text-[10px] text-slate-400">点击公式卡片直达实验室对应模块</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {ALL_KNOWLEDGE_SLICES.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelectTab(item.tabId)}
                    className="p-3 bg-slate-950 hover:bg-slate-800/80 rounded-xl border border-slate-800 cursor-pointer transition space-y-1.5 group"
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold text-indigo-400 group-hover:text-indigo-300">
                      <span>{item.title.split(':')[0]}</span>
                      <span className="text-[9px] font-mono text-slate-500 bg-slate-900 px-1 py-0.5 rounded">
                        {item.moduleName.split(':')[0]}
                      </span>
                    </div>
                    <div className="py-1 text-emerald-300 font-mono text-[11px] truncate">
                      <MathTex tex={item.coreFormula.split(',')[0]} inline={true} />
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{item.tag}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
