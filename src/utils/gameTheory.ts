import {
  Action,
  CustomStrategyRule,
  GameRound,
  GenerationPoint,
  MARLHistoryPoint,
  PayoffMatrix,
  QTable,
  SimulationResult,
  StrategyId,
  StrategyInfo,
} from '../types';

export const STRATEGIES: StrategyInfo[] = [
  {
    id: 'TFT',
    name: '针锋相对 (Tit for Tat)',
    shortName: 'TFT',
    description: '首轮选择合作，之后完全复制对手上一轮的操作。善意、报复性强且高度宽容。',
    color: '#2563eb', // Blue
  },
  {
    id: 'Grim',
    name: '冷酷触发 (Grim Trigger)',
    shortName: 'Grim',
    description: '首轮选择合作，一旦对手出现一次背叛，则永久背叛，绝不宽容。',
    color: '#dc2626', // Red
  },
  {
    id: 'Pavlov',
    name: '巴甫洛夫 (Win-Stay Lose-Shift)',
    shortName: 'Pavlov',
    description: '若上一轮收益高 (CC或DC) 则维持上一轮选择；若收益低 (CD或DD) 则改变选择。',
    color: '#059669', // Emerald
  },
  {
    id: 'TFT2',
    name: '宽容TFT (Tit for Two Tats)',
    shortName: 'TFT2',
    description: '首轮合作，只有当对手连续两次背叛时，才背叛一次进行报复。',
    color: '#0284c7', // Sky
  },
  {
    id: 'ALLC',
    name: '总是合作 (Always Cooperate)',
    shortName: 'ALLC',
    description: '无论对手如何选择，每一轮都坚守合作。',
    color: '#16a34a', // Green
  },
  {
    id: 'ALLD',
    name: '总是背叛 (Always Defect)',
    shortName: 'ALLD',
    description: '无论对手如何选择，每一轮都选择背叛，试图最大化单轮利益。',
    color: '#9333ea', // Purple
  },
  {
    id: 'STFT',
    name: '怀疑TFT (Suspicious TFT)',
    shortName: 'STFT',
    description: '首轮率先背叛试探对手，之后复制对手上一轮的选择。',
    color: '#d97706', // Amber
  },
  {
    id: 'Random',
    name: '随机策略 (Random)',
    shortName: 'Rand',
    description: '以 50% 的概率随机选择合作或背叛。',
    color: '#6b7280', // Gray
  },
];

/**
 * Validates if the payoff matrix satisfies Prisoner's Dilemma condition:
 * T > R > P > S  and  2R > T + S
 */
/**
 * Validates if the payoff matrix satisfies Prisoner's Dilemma condition:
 * T > R > P > S  and  2R > T + S
 */
export interface MatrixStabilityAnalysis {
  dominantStrategyP1: 'C_STRICT' | 'C_WEAK' | 'D_STRICT' | 'D_WEAK' | 'NONE';
  dominantStrategyText: string;
  hasDominantStrategy: boolean;
  pureNashEquilibria: ('CC' | 'CD' | 'DC' | 'DD')[];
  pureNashText: string[];
  hasMultipleNash: boolean;
  mixedNash: { p: number; pText: string } | null;
  gameType: 'PRISONERS_DILEMMA' | 'STAG_HUNT' | 'CHICKEN' | 'HARMONY' | 'DEADLOCK' | 'CUSTOM';
  gameTypeName: string;
  paretoOptimalStates: ('CC' | 'CD' | 'DC' | 'DD')[];
  isParetoNashConflict: boolean;
  explanation: {
    summary: string;
    dominantExplanation: string;
    nashExplanation: string;
    intuition: string;
  };
}

/**
 * Analyzes matrix stability, dominant strategies, pure & mixed Nash equilibria,
 * and game structure classification.
 */
export function analyzeMatrixStability(matrix: PayoffMatrix): MatrixStabilityAnalysis {
  const { T, R, P, S } = matrix;

  // 1. Dominant strategy check for P1
  let dominantStrategyP1: 'C_STRICT' | 'C_WEAK' | 'D_STRICT' | 'D_WEAK' | 'NONE' = 'NONE';
  let dominantStrategyText = '无优势策略 (决策取决于对手选择)';

  if (R > T && S > P) {
    dominantStrategyP1 = 'C_STRICT';
    dominantStrategyText = '合作 (C) 为严格占优策略';
  } else if (R >= T && S >= P && (R > T || S > P)) {
    dominantStrategyP1 = 'C_WEAK';
    dominantStrategyText = '合作 (C) 为弱占优策略';
  } else if (T > R && P > S) {
    dominantStrategyP1 = 'D_STRICT';
    dominantStrategyText = '背叛 (D) 为严格占优策略';
  } else if (T >= R && P >= S && (T > R || P > S)) {
    dominantStrategyP1 = 'D_WEAK';
    dominantStrategyText = '背叛 (D) 为弱占优策略';
  }

  const hasDominantStrategy = dominantStrategyP1 !== 'NONE';

  // 2. Pure Nash Equilibria
  const pureNashEquilibria: ('CC' | 'CD' | 'DC' | 'DD')[] = [];
  const pureNashText: string[] = [];

  if (R >= T) {
    pureNashEquilibria.push('CC');
    pureNashText.push('(C, C)');
  }

  if (P >= S) {
    pureNashEquilibria.push('DD');
    pureNashText.push('(D, D)');
  }

  if (S >= P && T >= R) {
    pureNashEquilibria.push('CD');
    pureNashText.push('(C, D)');
  }

  if (T >= R && S >= P) {
    pureNashEquilibria.push('DC');
    pureNashText.push('(D, C)');
  }

  // 3. Mixed Nash Equilibrium
  let mixedNash: { p: number; pText: string } | null = null;
  const denom = (R - T) + (P - S);
  if (denom !== 0) {
    const p = (P - S) / denom;
    if (p > 0 && p < 1 && !hasDominantStrategy) {
      mixedNash = {
        p: Number((p * 100).toFixed(1)),
        pText: `双方以 ${Number((p * 100).toFixed(1))}% 概率选择合作 (C)`,
      };
    }
  }

  const totalNashCount = pureNashEquilibria.length + (mixedNash ? 1 : 0);
  const hasMultipleNash = totalNashCount > 1;

  // 4. Pareto Optimal States
  const cells: { id: 'CC' | 'CD' | 'DC' | 'DD'; p1: number; p2: number }[] = [
    { id: 'CC', p1: R, p2: R },
    { id: 'CD', p1: S, p2: T },
    { id: 'DC', p1: T, p2: S },
    { id: 'DD', p1: P, p2: P },
  ];

  const paretoOptimalStates: ('CC' | 'CD' | 'DC' | 'DD')[] = [];
  cells.forEach((c1) => {
    const isDominated = cells.some(
      (c2) =>
        c2.p1 >= c1.p1 && c2.p2 >= c1.p2 && (c2.p1 > c1.p1 || c2.p2 > c1.p2)
    );
    if (!isDominated) {
      paretoOptimalStates.push(c1.id);
    }
  });

  const isParetoNashConflict =
    pureNashEquilibria.length > 0 &&
    !pureNashEquilibria.some((n) => paretoOptimalStates.includes(n));

  // 5. Game Type Classification
  let gameType: 'PRISONERS_DILEMMA' | 'STAG_HUNT' | 'CHICKEN' | 'HARMONY' | 'DEADLOCK' | 'CUSTOM' = 'CUSTOM';
  let gameTypeName = '自定义矩阵博弈';

  if (T > R && R > P && P > S) {
    gameType = 'PRISONERS_DILEMMA';
    gameTypeName = '标准囚徒困境 (Prisoner\'s Dilemma)';
  } else if (R > T && P > S && R > P) {
    gameType = 'STAG_HUNT';
    gameTypeName = '猎鹿博弈 / 协调博弈 (Stag Hunt)';
  } else if (T > R && S > P) {
    gameType = 'CHICKEN';
    gameTypeName = '胆小鬼博弈 / 鹰鸽博弈 (Chicken / Hawk-Dove)';
  } else if (R > T && S > P) {
    gameType = 'HARMONY';
    gameTypeName = '和谐博弈 (Harmony Game)';
  } else if (P > R && T > R && P > S) {
    gameType = 'DEADLOCK';
    gameTypeName = '僵局博弈 (Deadlock)';
  }

  // 6. Explanations
  let summary = '';
  let dominantExplanation = '';
  let nashExplanation = '';
  let intuition = '';

  if (gameType === 'PRISONERS_DILEMMA') {
    summary = '【典型博弈：囚徒困境】存在唯一严格占优策略背叛 (D)，必定收敛至劣质单纳什均衡 (D, D)。';
    dominantExplanation = `背叛 (D) 是绝对占优策略。当对方合作时，背叛获得 T=${T} > 合作 R=${R}；当对方背叛时，背叛获得 P=${P} > 合作 S=${S}。`;
    nashExplanation = `不存在多重纯策略纳什均衡，唯一的纳什均衡为 (D, D)，期望收益均为 P=${P}。`;
    intuition = `通俗解释：每个人出于理性自私寻求最大化个人收益，结果导致整体陷入双输的 (D,D) 困境。单次博弈无法自我实施合作，只有在无限重复博弈与高折现率下，合作才能稳定。`;
  } else if (gameType === 'STAG_HUNT') {
    summary = '【典型博弈：猎鹿博弈】不存在优势策略，存在多重纳什均衡 (C, C) 与 (D, D)。';
    dominantExplanation = `没有绝对优势策略。若对方选择合作，你选择合作收益最高 (R=${R} > T=${T})；若对方选择背叛，你选择背叛最安全 (P=${P} > S=${S})。`;
    nashExplanation = `存在多重纳什均衡！纯策略均衡为 (C, C) 与 (D, D)${mixedNash ? `，以及 1 个混合策略均衡 (${mixedNash.pText})` : ''}。(C, C) 是帕累托最优均衡（集体收益最高），(D, D) 是风险上算均衡。`;
    intuition = `通俗解释：博弈的关键在于“社会信任与协调”。若双方互相信任，博弈将自然收敛到最佳的 (C, C) 猎鹿双赢；若缺乏信任，博弈将倒退陷落入 (D, D) 捉兔保底。`;
  } else if (gameType === 'CHICKEN') {
    summary = '【典型博弈：胆小鬼博弈】不存在优势策略，存在多重非对称纳什均衡 (C, D) 与 (D, C)。';
    dominantExplanation = `没有优势策略。双方行动具有强烈的反向互补性：对方强硬背叛(D)时，你选择妥协(C)损失较小 (S=${S} > P=${P})；对方妥协(C)时，你背叛(D)获益更大 (T=${T} > R=${R})。`;
    nashExplanation = `存在多重非对称纳什均衡！纯策略均衡为 (C, D) 与 (D, C)${mixedNash ? `，以及 1 个混合策略均衡 (${mixedNash.pText})` : ''}。`;
    intuition = `通俗解释：类似两车相向迎面疾驰的博弈。谁先让路谁就是“胆小鬼”，若双方都不让路，则陷入最惨烈的毁灭性碰撞 (P, P)。`;
  } else if (gameType === 'HARMONY') {
    summary = '【典型博弈：和谐博弈】存在唯一占优策略合作 (C)，自发收敛至帕累托最优均衡 (C, C)。';
    dominantExplanation = `合作 (C) 是绝对占优策略。无论对方如何选择，合作都能获得更高的收益 (R=${R} > T=${T} 且 S=${S} > P=${P})。`;
    nashExplanation = `不存在多重纳什均衡，唯一均衡为 (C, C)。`;
    intuition = `通俗解释：个体利益与社会整体利益高度统一，无需任何外部机制，自发实现双赢。`;
  } else {
    summary = `【${gameTypeName}】优势策略：${dominantStrategyText}；纳什均衡状态：${hasMultipleNash ? '存在多重纳什均衡' : '存在单纳什均衡'}。`;
    dominantExplanation = hasDominantStrategy
      ? `${dominantStrategyText}。选择该策略能确保在任何情况下获得不低于其他选项的收益。`
      : `不存在优势策略。最佳决策完全依赖于对对手选择的估计。`;
    nashExplanation = pureNashEquilibria.length > 0
      ? `纯策略纳什均衡位置：${pureNashText.join('、')}。${hasMultipleNash ? '由于存在多重纳什均衡，博弈呈现多稳态结构，可能存在协调问题。' : ''}`
      : `不存在纯策略纳什均衡。`;
    if (mixedNash) {
      nashExplanation += ` 存在混合策略纳什均衡：${mixedNash.pText}。`;
    }
    intuition = isParetoNashConflict
      ? `通俗解释：当前博弈存在“纳什均衡与帕累托最优不一致”的矛盾。即便个体做出了理性选择，也可能错失整体最佳收益。`
      : `通俗解释：当前博弈结构下，纳什均衡与社会最优化收益匹配良好。`;
  }

  return {
    dominantStrategyP1,
    dominantStrategyText,
    hasDominantStrategy,
    pureNashEquilibria,
    pureNashText,
    hasMultipleNash,
    mixedNash,
    gameType,
    gameTypeName,
    paretoOptimalStates,
    isParetoNashConflict,
    explanation: {
      summary,
      dominantExplanation,
      nashExplanation,
      intuition,
    },
  };
}

export interface MatrixSensitivityAnalysis {
  temptationGap: number;
  punishmentGap: number;
  suckerGap: number;
  synergyGap: number;
  temptationToPunishmentRatio: number;
  temptationToPunishmentRatioText: string;
  baseDeltaGrim: number;
  sensitivityT: {
    deltaChange: number;
    direction: 'INCREASE' | 'DECREASE' | 'NEUTRAL';
    impactText: string;
    level: 'HIGH' | 'MEDIUM' | 'LOW';
  };
  sensitivityR: {
    deltaChange: number;
    direction: 'INCREASE' | 'DECREASE' | 'NEUTRAL';
    impactText: string;
    level: 'HIGH' | 'MEDIUM' | 'LOW';
  };
  sensitivityP: {
    deltaChange: number;
    direction: 'INCREASE' | 'DECREASE' | 'NEUTRAL';
    impactText: string;
    level: 'HIGH' | 'MEDIUM' | 'LOW';
  };
  sensitivityS: {
    deltaChange: number;
    direction: 'INCREASE' | 'DECREASE' | 'NEUTRAL';
    impactText: string;
    level: 'HIGH' | 'MEDIUM' | 'LOW';
  };
  robustnessScore: number;
  robustnessLabel: string;
  summaryText: string;
}

/**
 * Calculates parameter sensitivity elasticity of the payoff matrix with respect to
 * discount thresholds and cooperation stability.
 */
export function analyzeMatrixSensitivity(matrix: PayoffMatrix): MatrixSensitivityAnalysis {
  const { T, R, P, S } = matrix;

  const temptationGap = T - R;
  const punishmentGap = R - P;
  const suckerGap = P - S;
  const synergyGap = 2 * R - (T + S);

  const ratio = punishmentGap !== 0 ? temptationGap / punishmentGap : 999;
  let temptationToPunishmentRatioText = '';
  if (ratio > 1.5) {
    temptationToPunishmentRatioText = '极高背叛诱惑 (系统极易受短期私利破坏)';
  } else if (ratio > 0.8) {
    temptationToPunishmentRatioText = '适度诱惑 (依赖长远机制维持)';
  } else {
    temptationToPunishmentRatioText = '低诱惑强合作 (系统自带天然合作韧性)';
  }

  const calcGrim = (t: number, r: number, p: number) => {
    const denom = t - p;
    if (denom <= 0) return 1;
    const val = (t - r) / denom;
    return Math.max(0, Math.min(1, val));
  };

  const calcTFT = (t: number, r: number, p: number, s: number) => {
    const denom1 = r - s;
    const denom2 = t - p;
    const d1 = denom1 > 0 ? (t - r) / denom1 : 1;
    const d2 = denom2 > 0 ? (t - r) / denom2 : 1;
    return Math.max(0, Math.min(1, Math.max(d1, d2)));
  };

  const baseDeltaGrim = calcGrim(T, R, P);
  const baseDeltaTFT = calcTFT(T, R, P, S);

  const dGrim_T = calcGrim(T + 1, R, P);
  const changeT = dGrim_T - baseDeltaGrim;

  const dGrim_R = calcGrim(T, R + 1, P);
  const changeR = dGrim_R - baseDeltaGrim;

  const dGrim_P = calcGrim(T, R, P + 1);
  const changeP = dGrim_P - baseDeltaGrim;

  const dTFT_S = calcTFT(T, R, P, S + 1);
  const changeS = dTFT_S - baseDeltaTFT;

  const getLevel = (absVal: number): 'HIGH' | 'MEDIUM' | 'LOW' => {
    if (absVal >= 0.08) return 'HIGH';
    if (absVal >= 0.03) return 'MEDIUM';
    return 'LOW';
  };

  const rawScore = 100 - (temptationGap * 12 + baseDeltaGrim * 35);
  const robustnessScore = Math.max(10, Math.min(98, Math.round(rawScore)));

  let robustnessLabel = '高韧性 (不易蜕变)';
  if (robustnessScore < 40) {
    robustnessLabel = '高脆弱 (环境微调易招致全面背叛)';
  } else if (robustnessScore < 70) {
    robustnessLabel = '中等弹性 (需适度管控诱惑)';
  }

  return {
    temptationGap,
    punishmentGap,
    suckerGap,
    synergyGap,
    temptationToPunishmentRatio: Number(ratio.toFixed(2)),
    temptationToPunishmentRatioText,
    baseDeltaGrim,
    sensitivityT: {
      deltaChange: Number(changeT.toFixed(3)),
      direction: changeT > 0.001 ? 'INCREASE' : changeT < -0.001 ? 'DECREASE' : 'NEUTRAL',
      impactText: `T 增加 1 单位，临界折现率 δ* 提升 +${(changeT * 100).toFixed(1)}% (合作门槛变苛刻)`,
      level: getLevel(Math.abs(changeT)),
    },
    sensitivityR: {
      deltaChange: Number(changeR.toFixed(3)),
      direction: changeR > 0.001 ? 'INCREASE' : changeR < -0.001 ? 'DECREASE' : 'NEUTRAL',
      impactText: `R 增加 1 单位，临界折现率 δ* 降低 ${Math.abs(changeR * 100).toFixed(1)}% (极大促进长期合作)`,
      level: getLevel(Math.abs(changeR)),
    },
    sensitivityP: {
      deltaChange: Number(changeP.toFixed(3)),
      direction: changeP > 0.001 ? 'INCREASE' : changeP < -0.001 ? 'DECREASE' : 'NEUTRAL',
      impactText: `P 增加 1 单位 (惩罚变轻)，临界折现率 δ* 提升 +${(changeP * 100).toFixed(1)}% (恶化合作环境)`,
      level: getLevel(Math.abs(changeP)),
    },
    sensitivityS: {
      deltaChange: Number(changeS.toFixed(3)),
      direction: changeS > 0.001 ? 'INCREASE' : changeS < -0.001 ? 'DECREASE' : 'NEUTRAL',
      impactText: `S 增加 1 单位 (笨蛋损失减轻)，TFT 合作临界点变化 ${(changeS * 100).toFixed(1)}%`,
      level: getLevel(Math.abs(changeS)),
    },
    robustnessScore,
    robustnessLabel,
    summaryText: `当前矩阵灵敏度弹性指数为 ${robustnessScore} 分 (${robustnessLabel})。背叛诱惑杠杆 T-R=${temptationGap}，长期合作溢价 R-P=${punishmentGap}。`,
  };
}

export interface GameClassificationResult {
  isStrictPD: boolean;
  satisfiesCondition1: boolean; // T > R > P > S
  satisfiesCondition2: boolean; // 2R > T + S
  condition1Message: string;
  condition2Message: string;
  gameTypeKey: 'STANDARD_PD' | 'ATYPICAL_PD' | 'STAG_HUNT' | 'SNOWDRIFT' | 'HARMONY' | 'DEADLOCK' | 'CUSTOM';
  gameTypeName: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  badgeIcon: string;
  summaryText: string;
  detailExplanation: string;
}

/**
 * Automatically classifies the payoff matrix (T, R, P, S) and checks
 * Prisoner's Dilemma conditions (T > R > P > S and 2R > T + S).
 */
export function classifyGameMatrix(matrix: PayoffMatrix): GameClassificationResult {
  const { T, R, P, S } = matrix;

  const satisfiesCondition1 = T > R && R > P && P > S;
  const satisfiesCondition2 = 2 * R > T + S;
  const isStrictPD = satisfiesCondition1 && satisfiesCondition2;

  const condition1Message = satisfiesCondition1
    ? `条件1 满足: T (${T}) > R (${R}) > P (${P}) > S (${S})`
    : `条件1 未满足: 未严格呈现 T (${T}) > R (${R}) > P (${P}) > S (${S})`;

  const condition2Message = satisfiesCondition2
    ? `条件2 满足: 2R (${2 * R}) > T + S (${T + S})`
    : `条件2 未满足: 2R (${2 * R}) ≤ T + S (${T + S}) (交替背叛效益与双赢产生竞争)`;

  if (isStrictPD) {
    return {
      isStrictPD: true,
      satisfiesCondition1,
      satisfiesCondition2,
      condition1Message,
      condition2Message,
      gameTypeKey: 'STANDARD_PD',
      gameTypeName: '标准囚徒困境 (Standard Prisoner\'s Dilemma)',
      badgeBg: 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
      badgeText: 'text-rose-700 dark:text-rose-300',
      badgeBorder: 'border-rose-300 dark:border-rose-700/80',
      badgeIcon: '🔴',
      summaryText: '同时满足囚徒困境两大核心条件！',
      detailExplanation: '单次博弈中背叛 (D) 是绝对严格占优策略，必定收敛至单点纳什均衡 (D, D)，陷入低社会效率困境。',
    };
  }

  if (satisfiesCondition1 && !satisfiesCondition2) {
    return {
      isStrictPD: false,
      satisfiesCondition1,
      satisfiesCondition2,
      condition1Message,
      condition2Message,
      gameTypeKey: 'ATYPICAL_PD',
      gameTypeName: '非典型囚徒困境 (未满足2R>T+S)',
      badgeBg: 'bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300',
      badgeText: 'text-amber-800 dark:text-amber-300',
      badgeBorder: 'border-amber-300 dark:border-amber-700/80',
      badgeIcon: '🟠',
      summaryText: '满足条件1 (T>R>P>S)，但违背条件2 (2R>T+S)。',
      detailExplanation: '单次博弈依然具备背叛动机，但在重复博弈中交替背叛与被骗的总和收益大于或等于持续双赢。',
    };
  }

  if (R > T && P > S && R > P) {
    return {
      isStrictPD: false,
      satisfiesCondition1,
      satisfiesCondition2,
      condition1Message,
      condition2Message,
      gameTypeKey: 'STAG_HUNT',
      gameTypeName: '猎鹿博弈 / 协调博弈 (Stag Hunt)',
      badgeBg: 'bg-purple-50 text-purple-900 dark:bg-purple-950/60 dark:text-purple-300',
      badgeText: 'text-purple-800 dark:text-purple-300',
      badgeBorder: 'border-purple-300 dark:border-purple-700/80',
      badgeIcon: '🟣',
      summaryText: '满足猎鹿博弈条件 (R > T 且 P > S)。',
      detailExplanation: '不存在优势策略。存在多重纯策略纳什均衡 (C,C) 与 (D,D)。(C,C) 为高效帕累托最优，(D,D) 为风险上算点。',
    };
  }

  if (T > R && S > P) {
    return {
      isStrictPD: false,
      satisfiesCondition1,
      satisfiesCondition2,
      condition1Message,
      condition2Message,
      gameTypeKey: 'SNOWDRIFT',
      gameTypeName: '雪堆博弈 / 胆小鬼博弈 (Snowdrift / Chicken)',
      badgeBg: 'bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300',
      badgeText: 'text-amber-800 dark:text-amber-300',
      badgeBorder: 'border-amber-300 dark:border-amber-700/80',
      badgeIcon: '🟡',
      summaryText: '满足雪堆/胆小鬼博弈条件 (T > R > S > P)。',
      detailExplanation: '单方背叛获极高收益，但双重背叛后果最惨烈 (S > P)。存在两个非对称纯策略纳什均衡 (C,D) 与 (D,C)。',
    };
  }

  if (R > T && S > P) {
    return {
      isStrictPD: false,
      satisfiesCondition1,
      satisfiesCondition2,
      condition1Message,
      condition2Message,
      gameTypeKey: 'HARMONY',
      gameTypeName: '和谐博弈 (Harmony Game)',
      badgeBg: 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300',
      badgeText: 'text-emerald-800 dark:text-emerald-300',
      badgeBorder: 'border-emerald-300 dark:border-emerald-700/80',
      badgeIcon: '🟢',
      summaryText: '满足和谐博弈条件 (R > T 且 S > P)。',
      detailExplanation: '“合作 (C)”为绝对占优策略。个人利益与社会理性高度一致，自然收敛到最佳合作点 (C,C)。',
    };
  }

  if (P > R && T > R && P > S) {
    return {
      isStrictPD: false,
      satisfiesCondition1,
      satisfiesCondition2,
      condition1Message,
      condition2Message,
      gameTypeKey: 'DEADLOCK',
      gameTypeName: '僵局博弈 (Deadlock)',
      badgeBg: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
      badgeText: 'text-slate-800 dark:text-slate-300',
      badgeBorder: 'border-slate-300 dark:border-slate-700',
      badgeIcon: '⚪',
      summaryText: '满足僵局博弈条件 (P > R 且 T > R)。',
      detailExplanation: '双方均无动力合作，背叛 (D) 成为不可逆转的主导选择，合作缺乏动机基础。',
    };
  }

  return {
    isStrictPD: false,
    satisfiesCondition1,
    satisfiesCondition2,
    condition1Message,
    condition2Message,
    gameTypeKey: 'CUSTOM',
    gameTypeName: '自定义收益博弈矩阵 (Custom Game)',
    badgeBg: 'bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300',
    badgeText: 'text-indigo-800 dark:text-indigo-300',
    badgeBorder: 'border-indigo-300 dark:border-indigo-700/80',
    badgeIcon: '🔵',
    summaryText: '特殊收益关系矩阵，需结合占优策略与纳什均衡综合判定。',
    detailExplanation: '参数配置未完全对齐传统五大标准对称博弈，请参照稳定性计算器获取详细解结构。',
  };
}

export function validatePDMatrix(matrix: PayoffMatrix): {
  isValidPD: boolean;
  message: string;
} {
  const { T, R, P, S } = matrix;

  if (!(T > R && R > P && P > S)) {
    return {
      isValidPD: false,
      message: `必须满足不等式 T (${T}) > R (${R}) > P (${P}) > S (${S})`,
    };
  }

  if (!(2 * R > T + S)) {
    return {
      isValidPD: false,
      message: `必须满足 2*R (${2 * R}) > T + S (${T + S})（避免轮流背叛总和超越双赢）`,
    };
  }

  return { isValidPD: true, message: '收益矩阵符合标准囚徒困境条件！' };
}

/**
 * Calculates theoretical minimum discount factor threshold delta* for cooperation stability
 */
export function calculateFolkTheoremThreshold(matrix: PayoffMatrix): {
  deltaGrim: number;
  deltaTFT: number;
} {
  const { T, R, P, S } = matrix;
  // For Grim Trigger: delta >= (T - R) / (T - P)
  const deltaGrim = (T - R) / (T - P);

  // For TFT vs TFT: delta >= max((T - R)/(R - P), (T - R)/(T - P))
  const deltaTFT = Math.max((T - R) / (R - P), (T - R) / (T - P));

  return {
    deltaGrim: Math.min(1, Math.max(0, deltaGrim)),
    deltaTFT: Math.min(1, Math.max(0, deltaTFT)),
  };
}

/**
 * Decision maker for predefined strategies
 */
export function getNextAction(
  strategyId: StrategyId,
  myHistory: Action[],
  oppHistory: Action[],
  customRule?: CustomStrategyRule
): Action {
  const currentRound = myHistory.length + 1;

  if (strategyId === 'ALLC') return 'C';
  if (strategyId === 'ALLD') return 'D';

  if (strategyId === 'Random') {
    return Math.random() < 0.5 ? 'C' : 'D';
  }

  // First round decisions
  if (currentRound === 1) {
    if (strategyId === 'STFT') return 'D';
    if (customRule) return customRule.firstMove;
    return 'C'; // Default first move is C for TFT, Grim, Pavlov, TFT2, etc.
  }

  const lastOppAction = oppHistory[oppHistory.length - 1];
  const lastMyAction = myHistory[myHistory.length - 1];

  if (strategyId === 'TFT' || strategyId === 'STFT') {
    return lastOppAction;
  }

  if (strategyId === 'Grim') {
    const hasOppDefected = oppHistory.includes('D');
    return hasOppDefected ? 'D' : 'C';
  }

  if (strategyId === 'TFT2') {
    if (oppHistory.length < 2) return 'C';
    const lastTwoOpp = oppHistory.slice(-2);
    if (lastTwoOpp[0] === 'D' && lastTwoOpp[1] === 'D') {
      return 'D';
    }
    return 'C';
  }

  if (strategyId === 'Pavlov') {
    // Win-Stay Lose-Shift
    // Win states: (C,C) or (D,C) -> keep last move
    // Lose states: (C,D) or (D,D) -> switch move
    if (lastOppAction === 'C') {
      return lastMyAction; // Stay
    } else {
      return lastMyAction === 'C' ? 'D' : 'C'; // Shift
    }
  }

  if (customRule) {
    const memory = oppHistory.slice(-customRule.memoryLength);
    const defectCount = memory.filter((a) => a === 'D').length;
    return defectCount >= customRule.thresholdDefect ? 'D' : 'C';
  }

  return 'C';
}

/**
 * Simulates repeated game match between two strategies
 */
export function runRepeatedGameSimulation(
  p1Strategy: StrategyId,
  p2Strategy: StrategyId,
  totalRounds: number,
  matrix: PayoffMatrix,
  discountFactor: number = 0.95,
  noiseRate: number = 0, // 0 to 0.2
  customRuleP1?: CustomStrategyRule,
  customRuleP2?: CustomStrategyRule
): SimulationResult {
  const p1History: Action[] = [];
  const p2History: Action[] = [];
  const rounds: GameRound[] = [];

  let p1Cum = 0;
  let p2Cum = 0;
  let p1DiscountedCum = 0;
  let p2DiscountedCum = 0;

  for (let r = 1; r <= totalRounds; r++) {
    let a1 = getNextAction(p1Strategy, p1History, p2History, customRuleP1);
    let a2 = getNextAction(p2Strategy, p2History, p1History, customRuleP2);

    let p1Noisy = false;
    let p2Noisy = false;

    // Apply Noise (mistake flip)
    if (noiseRate > 0) {
      if (Math.random() < noiseRate) {
        a1 = a1 === 'C' ? 'D' : 'C';
        p1Noisy = true;
      }
      if (Math.random() < noiseRate) {
        a2 = a2 === 'C' ? 'D' : 'C';
        p2Noisy = true;
      }
    }

    // Payoff calculation
    let p1Payoff = 0;
    let p2Payoff = 0;

    if (a1 === 'C' && a2 === 'C') {
      p1Payoff = matrix.R;
      p2Payoff = matrix.R;
    } else if (a1 === 'C' && a2 === 'D') {
      p1Payoff = matrix.S;
      p2Payoff = matrix.T;
    } else if (a1 === 'D' && a2 === 'C') {
      p1Payoff = matrix.T;
      p2Payoff = matrix.S;
    } else {
      // D, D
      p1Payoff = matrix.P;
      p2Payoff = matrix.P;
    }

    const currentDiscount = Math.pow(discountFactor, r - 1);

    p1Cum += p1Payoff;
    p2Cum += p2Payoff;
    p1DiscountedCum += p1Payoff * currentDiscount;
    p2DiscountedCum += p2Payoff * currentDiscount;

    p1History.push(a1);
    p2History.push(a2);

    rounds.push({
      round: r,
      p1Action: a1,
      p2Action: a2,
      p1Payoff,
      p2Payoff,
      p1Cumulative: p1Cum,
      p2Cumulative: p2Cum,
      p1Discounted: Number(p1DiscountedCum.toFixed(2)),
      p2Discounted: Number(p2DiscountedCum.toFixed(2)),
      p1Noisy,
      p2Noisy,
    });
  }

  const p1CoopCount = p1History.filter((a) => a === 'C').length;
  const p2CoopCount = p2History.filter((a) => a === 'C').length;

  return {
    rounds,
    p1TotalPayoff: p1Cum,
    p2TotalPayoff: p2Cum,
    p1TotalDiscounted: Number(p1DiscountedCum.toFixed(2)),
    p2TotalDiscounted: Number(p2DiscountedCum.toFixed(2)),
    p1CoopRate: Number(((p1CoopCount / totalRounds) * 100).toFixed(1)),
    p2CoopRate: Number(((p2CoopCount / totalRounds) * 100).toFixed(1)),
  };
}

/**
 * Multi-Agent Q-Learning MARL Trainer
 */
export function trainMARLAgents(
  episodes: number,
  roundsPerEpisode: number,
  matrix: PayoffMatrix,
  alpha: number = 0.1,
  gamma: number = 0.9,
  initialEpsilon: number = 0.3,
  opponentType: 'SelfPlay' | StrategyId = 'SelfPlay'
): {
  history: MARLHistoryPoint[];
  qTableP1: QTable;
  qTableP2: QTable;
} {
  const STATES = ['START', 'CC', 'CD', 'DC', 'DD'];

  const initQ = (): QTable => {
    const table: QTable = {};
    STATES.forEach((s) => {
      table[s] = { C: 0, D: 0 };
    });
    return table;
  };

  const qTableP1 = initQ();
  const qTableP2 = initQ();

  const history: MARLHistoryPoint[] = [];

  let epsilon = initialEpsilon;

  for (let ep = 1; ep <= episodes; ep++) {
    let stateP1 = 'START';
    let stateP2 = 'START';

    let p1Coop = 0;
    let p2Coop = 0;
    let p1PayoffSum = 0;
    let p2PayoffSum = 0;

    let p1Hist: Action[] = [];
    let p2Hist: Action[] = [];

    for (let r = 0; r < roundsPerEpisode; r++) {
      // Choose Action
      const chooseAction = (qTab: QTable, state: string): Action => {
        if (Math.random() < epsilon) {
          return Math.random() < 0.5 ? 'C' : 'D';
        }
        const qC = qTab[state]?.C ?? 0;
        const qD = qTab[state]?.D ?? 0;
        if (qC > qD) return 'C';
        if (qD > qC) return 'D';
        return Math.random() < 0.5 ? 'C' : 'D';
      };

      const a1 = chooseAction(qTableP1, stateP1);
      let a2: Action;

      if (opponentType === 'SelfPlay') {
        a2 = chooseAction(qTableP2, stateP2);
      } else {
        a2 = getNextAction(opponentType, p2Hist, p1Hist);
      }

      p1Hist.push(a1);
      p2Hist.push(a2);

      if (a1 === 'C') p1Coop++;
      if (a2 === 'C') p2Coop++;

      // Rewards
      let r1 = 0;
      let r2 = 0;
      if (a1 === 'C' && a2 === 'C') {
        r1 = matrix.R;
        r2 = matrix.R;
      } else if (a1 === 'C' && a2 === 'D') {
        r1 = matrix.S;
        r2 = matrix.T;
      } else if (a1 === 'D' && a2 === 'C') {
        r1 = matrix.T;
        r2 = matrix.S;
      } else {
        r1 = matrix.P;
        r2 = matrix.P;
      }

      p1PayoffSum += r1;
      p2PayoffSum += r2;

      // Next State (from P1's perspective: a1 a2; from P2's perspective: a2 a1)
      const nextStateP1 = `${a1}${a2}`;
      const nextStateP2 = `${a2}${a1}`;

      // Update Q Table P1
      const maxNextQ1 = Math.max(
        qTableP1[nextStateP1].C,
        qTableP1[nextStateP1].D
      );
      qTableP1[stateP1][a1] =
        qTableP1[stateP1][a1] +
        alpha * (r1 + gamma * maxNextQ1 - qTableP1[stateP1][a1]);

      // Update Q Table P2 if SelfPlay
      if (opponentType === 'SelfPlay') {
        const maxNextQ2 = Math.max(
          qTableP2[nextStateP2].C,
          qTableP2[nextStateP2].D
        );
        qTableP2[stateP2][a2] =
          qTableP2[stateP2][a2] +
          alpha * (r2 + gamma * maxNextQ2 - qTableP2[stateP2][a2]);
      }

      stateP1 = nextStateP1;
      stateP2 = nextStateP2;
    }

    // Record statistics every step or sampling interval
    if (ep % Math.max(1, Math.floor(episodes / 50)) === 0 || ep === episodes) {
      history.push({
        episode: ep,
        coopRateP1: Number(((p1Coop / roundsPerEpisode) * 100).toFixed(1)),
        coopRateP2: Number(((p2Coop / roundsPerEpisode) * 100).toFixed(1)),
        avgPayoffP1: Number((p1PayoffSum / roundsPerEpisode).toFixed(2)),
        avgPayoffP2: Number((p2PayoffSum / roundsPerEpisode).toFixed(2)),
        epsilon: Number(epsilon.toFixed(3)),
      });
    }

    // Decay Epsilon
    epsilon = Math.max(0.01, epsilon * 0.995);
  }

  return { history, qTableP1, qTableP2 };
}

/**
 * Replicator Dynamics Population Evolution Simulator
 */
export function simulateReplicatorDynamics(
  initialProportions: { [stratId in StrategyId]?: number },
  generations: number,
  roundsPerMatch: number,
  matrix: PayoffMatrix,
  mutationRate: number = 0.005,
  noiseRate: number = 0.02
): GenerationPoint[] {
  const activeStrats = Object.keys(initialProportions) as StrategyId[];
  if (activeStrats.length === 0) return [];

  // Normalize initial distribution so sum = 1
  let totalInit = 0;
  activeStrats.forEach((s) => (totalInit += initialProportions[s] || 0));

  let currentDist: { [key: string]: number } = {};
  activeStrats.forEach((s) => {
    currentDist[s] = (initialProportions[s] || 0) / (totalInit || 1);
  });

  // Pre-calculate payoff matrix between all strategy pairs
  const payoffTable: { [s1: string]: { [s2: string]: number } } = {};
  activeStrats.forEach((s1) => {
    payoffTable[s1] = {};
    activeStrats.forEach((s2) => {
      const sim = runRepeatedGameSimulation(
        s1,
        s2,
        roundsPerMatch,
        matrix,
        0.95,
        noiseRate
      );
      payoffTable[s1][s2] = sim.p1TotalPayoff / roundsPerMatch; // Average per round payoff
    });
  });

  const history: GenerationPoint[] = [];

  // Record gen 0
  const gen0: GenerationPoint = { generation: 0 };
  activeStrats.forEach((s) => {
    gen0[s] = Number((currentDist[s] * 100).toFixed(1));
  });
  history.push(gen0);

  for (let g = 1; g <= generations; g++) {
    // Calculate fitness f_i for each strategy s_i = sum_j x_j * payoff(s_i, s_j)
    const fitness: { [s: string]: number } = {};
    let avgFitness = 0;

    activeStrats.forEach((s1) => {
      let f = 0;
      activeStrats.forEach((s2) => {
        f += currentDist[s2] * payoffTable[s1][s2];
      });
      fitness[s1] = f;
      avgFitness += currentDist[s1] * f;
    });

    if (avgFitness <= 0) avgFitness = 0.0001;

    // Replicator equation: x_i(t+1) = x_i(t) * (f_i / avg_f) + mutation
    const nextDist: { [s: string]: number } = {};
    let sumNext = 0;

    activeStrats.forEach((s) => {
      const growth = currentDist[s] * (fitness[s] / avgFitness);
      // Add small mutation noise
      const mut = mutationRate * (1 / activeStrats.length);
      const val = Math.max(0.0001, growth + mut);
      nextDist[s] = val;
      sumNext += val;
    });

    // Normalize
    activeStrats.forEach((s) => {
      nextDist[s] = nextDist[s] / sumNext;
    });

    currentDist = nextDist;

    const genPoint: GenerationPoint = { generation: g };
    activeStrats.forEach((s) => {
      genPoint[s] = Number((currentDist[s] * 100).toFixed(1));
    });
    history.push(genPoint);
  }

  return history;
}

/**
 * Calculates Diagnostic Behavior Metrics
 */
export function calculateDiagnosticMetrics(
  rounds: GameRound[]
): {
  cooperationRate: number;
  retaliationIndex: number;
  forgivenessIndex: number;
  provocationRate: number;
  avgPayoff: number;
} {
  if (rounds.length === 0) {
    return {
      cooperationRate: 50,
      retaliationIndex: 50,
      forgivenessIndex: 50,
      provocationRate: 10,
      avgPayoff: 2.5,
    };
  }

  const n = rounds.length;
  let p1CoopCount = 0;
  let oppDefectEvents = 0;
  let p1Retaliations = 0;
  let oppReturnToCoopEvents = 0;
  let p1Forgivenesses = 0;
  let p1Provocations = 0;
  let totalPayoffP1 = 0;

  for (let i = 0; i < n; i++) {
    const r = rounds[i];
    if (r.p1Action === 'C') p1CoopCount++;
    totalPayoffP1 += r.p1Payoff;

    if (i > 0) {
      const prev = rounds[i - 1];

      // Retaliation check: opponent defected in prev round, did p1 defect in current?
      if (prev.p2Action === 'D') {
        oppDefectEvents++;
        if (r.p1Action === 'D') {
          p1Retaliations++;
        }
      }

      // Forgiveness check: opponent was D, then switched back to C, did p1 switch back to C within 2 rounds?
      if (prev.p2Action === 'D' && r.p2Action === 'C') {
        oppReturnToCoopEvents++;
        if (r.p1Action === 'C') {
          p1Forgivenesses++;
        }
      }

      // Provocation check: both were C in prev round, did p1 unprovokedly defect in current?
      if (prev.p1Action === 'C' && prev.p2Action === 'C' && r.p1Action === 'D') {
        p1Provocations++;
      }
    }
  }

  const cooperationRate = Number(((p1CoopCount / n) * 100).toFixed(1));
  const retaliationIndex =
    oppDefectEvents > 0
      ? Number(((p1Retaliations / oppDefectEvents) * 100).toFixed(1))
      : 50;
  const forgivenessIndex =
    oppReturnToCoopEvents > 0
      ? Number(((p1Forgivenesses / oppReturnToCoopEvents) * 100).toFixed(1))
      : 50;
  const provocationRate = Number(
    ((p1Provocations / Math.max(1, n - 1)) * 100).toFixed(1)
  );
  const avgPayoff = Number((totalPayoffP1 / n).toFixed(2));

  return {
    cooperationRate,
    retaliationIndex,
    forgivenessIndex,
    provocationRate,
    avgPayoff,
  };
}

/**
 * Helper types & functions for Phase Analysis (演化相位分析)
 */
export interface PhasePolygonPoint {
  x: number;
  y: number;
  label: string;
  name: string;
  color: string;
}

export interface PhaseCurvePoint {
  delta: number;
  grimStable: number; // 1 or 0
  tftStable: number; // 1 or 0
  areaRatio: number; // 0 to 100% of sustainable payoff area
  phaseName: string;
}

export interface ReplicatorPhasePoint {
  x: number; // Cooperator fraction x (0 to 1)
  dotX: number; // dx/dt
  fC: number;
  fD: number;
}

export function calculatePhaseAnalysisData(
  matrix: PayoffMatrix,
  discountFactor: number
) {
  const { T, R, P, S } = matrix;
  const thresholds = calculateFolkTheoremThreshold(matrix);

  // Polygon vertices in 2D Payoff Space (P1 Payoff vs P2 Payoff)
  const vertices: PhasePolygonPoint[] = [
    { x: R, y: R, label: '(R, R)', name: '帕累托双赢 (CC)', color: '#059669' },
    { x: T, y: S, label: '(T, S)', name: 'P1背叛 P2笨蛋 (DC)', color: '#d97706' },
    { x: P, y: P, label: '(P, P)', name: '纳什惩罚 (DD)', color: '#dc2626' },
    { x: S, y: T, label: '(S, T)', name: 'P1笨蛋 P2背叛 (CD)', color: '#9333ea' },
  ];

  // Minimum & Maximum coordinates for SVG bounding box with padding
  const minVal = Math.min(S, P, R, T) - 1;
  const maxVal = Math.max(S, P, R, T) + 1;

  // Phase classification based on current discount factor delta
  let currentPhase: 'collapse' | 'conditional' | 'robust' = 'collapse';
  let phaseTitle = '背叛坍缩相 (Defection Collapse)';
  let phaseDesc =
    '折扣因子低于冷酷触发临界值 (δ < δ*Grim)，未来的威慑力不足以约束眼前的背叛诱惑，唯一的纳什均衡为 (D,D)。';
  let phaseColor = 'text-rose-600 bg-rose-50 border-rose-200';

  if (discountFactor >= thresholds.deltaTFT) {
    currentPhase = 'robust';
    phaseTitle = '稳健互惠相 (Robust Reciprocity)';
    phaseDesc =
      '折扣因子达到高水准 (δ ≥ δ*TFT)，具有宽容与报复机制的策略 (如 TFT, Pavlov) 能够稳定惩罚单方背叛并自动修复误会，形成互惠子博弈完美均衡 (SPE)。';
    phaseColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';
  } else if (discountFactor >= thresholds.deltaGrim) {
    currentPhase = 'conditional';
    phaseTitle = '条件合作相 (Conditional Cooperation)';
    phaseDesc =
      '折扣因子处于中等水平 (δ*Grim ≤ δ < δ*TFT)，极具威慑力的冷酷触发策略 (Grim Trigger) 可维持合作，但策略极其脆弱，缺乏宽容机制。';
    phaseColor = 'text-amber-700 bg-amber-50 border-amber-200';
  }

  // Generate delta phase curve data from delta = 0.05 to 0.99
  const deltaCurveData: PhaseCurvePoint[] = [];
  for (let d = 0.05; d <= 0.99; d += 0.02) {
    const roundD = Number(d.toFixed(2));
    const grimOk = roundD >= thresholds.deltaGrim ? 100 : 0;
    const tftOk = roundD >= thresholds.deltaTFT ? 100 : 0;

    // Approximate feasible area ratio above (P,P) as delta increases
    let areaRatio = 0;
    if (roundD >= thresholds.deltaGrim) {
      const progress = (roundD - thresholds.deltaGrim) / (1 - thresholds.deltaGrim);
      areaRatio = Number((Math.min(1, Math.max(0, progress)) * 100).toFixed(1));
    }

    let pName = '坍缩区';
    if (roundD >= thresholds.deltaTFT) pName = '稳健合作区';
    else if (roundD >= thresholds.deltaGrim) pName = '条件合作区';

    deltaCurveData.push({
      delta: roundD,
      grimStable: grimOk,
      tftStable: tftOk,
      areaRatio,
      phaseName: pName,
    });
  }

  // 1D Replicator Phase points (for x from 0 to 1)
  const replicatorPoints: ReplicatorPhasePoint[] = [];
  for (let x = 0; x <= 1.001; x += 0.05) {
    const roundX = Number(x.toFixed(2));
    const fC = roundX * R + (1 - roundX) * S;
    const fD = roundX * T + (1 - roundX) * P;
    const dotX = Number((roundX * (1 - roundX) * (fC - fD)).toFixed(3));
    replicatorPoints.push({
      x: roundX,
      dotX,
      fC: Number(fC.toFixed(2)),
      fD: Number(fD.toFixed(2)),
    });
  }

  return {
    vertices,
    minVal,
    maxVal,
    thresholds,
    currentPhase,
    phaseTitle,
    phaseDesc,
    phaseColor,
    deltaCurveData,
    replicatorPoints,
  };
}

