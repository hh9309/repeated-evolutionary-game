/**
 * Game Theory & Repeated Games Types
 */

export interface PayoffMatrix {
  T: number; // Temptation (背叛收益)
  R: number; // Reward (合作收益)
  P: number; // Punishment (惩罚收益)
  S: number; // Sucker's Payoff (笨蛋收益)
}

export type Action = 'C' | 'D'; // C = Cooperate, D = Defect

export type StrategyId =
  | 'TFT'
  | 'Grim'
  | 'ALLC'
  | 'ALLD'
  | 'Pavlov'
  | 'TFT2'
  | 'STFT'
  | 'Random'
  | 'Gradual'
  | 'Custom';

export interface StrategyInfo {
  id: StrategyId;
  name: string;
  shortName: string;
  description: string;
  color: string;
  icon?: string;
}

export interface GameRound {
  round: number;
  p1Action: Action;
  p2Action: Action;
  p1Payoff: number;
  p2Payoff: number;
  p1Cumulative: number;
  p2Cumulative: number;
  p1Discounted: number;
  p2Discounted: number;
  p1Noisy?: boolean; // if noise flipped action
  p2Noisy?: boolean;
}

export interface SimulationResult {
  rounds: GameRound[];
  p1TotalPayoff: number;
  p2TotalPayoff: number;
  p1TotalDiscounted: number;
  p2TotalDiscounted: number;
  p1CoopRate: number;
  p2CoopRate: number;
}

export interface CustomStrategyRule {
  firstMove: Action;
  memoryLength: number; // how many rounds to look back
  thresholdDefect: number; // if opponent defects >= threshold in memory, defect
}

// MARL Types
export interface QTable {
  [state: string]: {
    C: number;
    D: number;
  };
}

export interface MARLHistoryPoint {
  episode: number;
  coopRateP1: number;
  coopRateP2: number;
  avgPayoffP1: number;
  avgPayoffP2: number;
  epsilon: number;
}

// Evolutionary Game Types
export interface PopulationDistribution {
  [strategyId: string]: number; // proportion 0 to 1 or count
}

export interface GenerationPoint {
  generation: number;
  [strategyId: string]: number;
}

// Case Study Types
export interface CaseStudy {
  id: string;
  title: string;
  category: '商业价格战' | '地缘与核威慑' | '算法共谋' | '平台竞争';
  badgeColor: string;
  summary: string;
  storyContext: string;
  p1Name: string;
  p2Name: string;
  matrix: PayoffMatrix;
  actionLabels: {
    C: string;
    D: string;
  };
  keyTakeaways: string[];
}

// Diagnostic Metrics
export interface DiagnosticMetrics {
  cooperationRate: number;
  retaliationIndex: number;
  forgivenessIndex: number;
  provocationRate: number;
  avgPayoff: number;
}
