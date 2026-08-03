import React, { useState, useEffect, useMemo } from 'react';
import {
  GenerationPoint,
  PayoffMatrix,
  PopulationDistribution,
  StrategyId,
} from '../types';
import {
  simulateReplicatorDynamics,
  STRATEGIES,
} from '../utils/gameTheory';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceDot,
  Label,
} from 'recharts';
import {
  Users,
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  FastForward,
  ShieldCheck,
  X,
  Award,
  Sparkles,
  Zap,
  Gauge,
  TrendingUp,
  Activity,
  CheckCircle2,
} from 'lucide-react';

interface Module4Props {
  matrix: PayoffMatrix;
  discountFactor?: number;
  setDiscountFactor?: (d: number) => void;
}

export const Module4EvolutionarySim: React.FC<Module4Props> = ({
  matrix,
  discountFactor = 0.95,
  setDiscountFactor = () => {},
}) => {
  const [generations, setGenerations] = useState<number>(50);
  const [roundsPerMatch, setRoundsPerMatch] = useState<number>(15);
  const [mutationRate, setMutationRate] = useState<number>(0.005);
  const [noiseRate, setNoiseRate] = useState<number>(0.02);

  const [initialDist, setInitialDist] = useState<PopulationDistribution>({
    TFT: 20,
    Grim: 20,
    Pavlov: 15,
    TFT2: 10,
    ALLC: 15,
    ALLD: 15,
    STFT: 0,
    Random: 5,
  });

  const [fullEvoHistory, setFullEvoHistory] = useState<GenerationPoint[]>([]);
  const [currentGenStep, setCurrentGenStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(100); // ms interval per step
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(false);

  const totalDistWeight = useMemo(() => {
    return (Object.values(initialDist) as (number | undefined)[]).reduce((sum: number, val) => sum + (val || 0), 0) || 1;
  }, [initialDist]);

  const handleRunEvolution = () => {
    const history = simulateReplicatorDynamics(
      initialDist,
      generations,
      roundsPerMatch,
      matrix,
      mutationRate,
      noiseRate
    );
    setFullEvoHistory(history);
    setIsPlaying(false);
    setBannerDismissed(false);
  };

  useEffect(() => {
    handleRunEvolution();
  }, [initialDist, generations, roundsPerMatch, mutationRate, noiseRate, matrix]);

  useEffect(() => {
    if (fullEvoHistory.length > 0 && currentGenStep >= fullEvoHistory.length) {
      setCurrentGenStep(fullEvoHistory.length - 1);
    }
  }, [fullEvoHistory.length]);

  // Automatically stop playback when reaching final generation step
  useEffect(() => {
    const maxStep = fullEvoHistory.length - 1;
    if (isPlaying && currentGenStep >= maxStep && maxStep > 0) {
      setIsPlaying(false);
    }
  }, [isPlaying, currentGenStep, fullEvoHistory.length]);

  // Automated playback loop
  useEffect(() => {
    if (!isPlaying) return;

    const maxStep = fullEvoHistory.length - 1;
    if (maxStep <= 0) return;

    const interval = setInterval(() => {
      setCurrentGenStep((prev) => (prev < maxStep ? prev + 1 : prev));
    }, playbackSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, fullEvoHistory.length, playbackSpeed]);

  const updateStrategyProp = (id: StrategyId, val: number) => {
    setInitialDist((prev) => ({
      ...prev,
      [id]: val,
    }));
  };

  const applyPresetDistribution = (preset: 'axelrod' | 'coop' | 'defect' | 'equal') => {
    setIsPlaying(false);
    if (preset === 'axelrod') {
      setInitialDist({
        TFT: 25,
        Grim: 20,
        Pavlov: 15,
        TFT2: 10,
        ALLC: 15,
        ALLD: 10,
        STFT: 0,
        Random: 5,
      });
    } else if (preset === 'coop') {
      setInitialDist({
        TFT: 35,
        ALLC: 25,
        Pavlov: 20,
        TFT2: 10,
        Grim: 10,
        ALLD: 0,
        STFT: 0,
        Random: 0,
      });
    } else if (preset === 'defect') {
      setInitialDist({
        ALLD: 45,
        STFT: 20,
        Grim: 15,
        Random: 15,
        TFT: 5,
        Pavlov: 0,
        ALLC: 0,
        TFT2: 0,
      });
    } else if (preset === 'equal') {
      setInitialDist({
        TFT: 12.5,
        Grim: 12.5,
        Pavlov: 12.5,
        TFT2: 12.5,
        ALLC: 12.5,
        ALLD: 12.5,
        STFT: 12.5,
        Random: 12.5,
      });
    }
  };

  // Start auto-evolution from generation 0
  const handleStartAutoEvolution = () => {
    if (currentGenStep >= fullEvoHistory.length - 1) {
      setCurrentGenStep(0);
    }
    setIsPlaying(true);
  };

  const handleTogglePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentGenStep >= fullEvoHistory.length - 1) {
        setCurrentGenStep(0);
      }
      setIsPlaying(true);
    }
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setCurrentGenStep((prev) => Math.min(prev + 1, fullEvoHistory.length - 1));
  };

  const handleStepBackward = () => {
    setIsPlaying(false);
    setCurrentGenStep((prev) => Math.max(0, prev - 1));
  };

  const handleResetToZero = () => {
    setIsPlaying(false);
    setCurrentGenStep(0);
  };

  const handleJumpToEnd = () => {
    setIsPlaying(false);
    setCurrentGenStep(fullEvoHistory.length - 1);
  };

  // Evaluate Nash Equilibrium / Evolutionary Stability (ESS)
  const equilibriumData = useMemo(() => {
    if (!fullEvoHistory || fullEvoHistory.length < 5) {
      return { isEquilibrium: false, maxDelta: 0, dominantStrat: '', dominantPct: 0, convergedGen: 0 };
    }

    const len = fullEvoHistory.length;
    const sampleSize = Math.min(10, Math.floor(len / 2));
    const recentHistory = fullEvoHistory.slice(len - sampleSize);

    const keys = Object.keys(fullEvoHistory[0]).filter((k) => k !== 'generation');

    let maxDelta = 0;
    keys.forEach((key) => {
      const values = recentHistory.map((pt) => (pt[key] as number) || 0);
      const minVal = Math.min(...values);
      const maxVal = Math.max(...values);
      const delta = maxVal - minVal;
      if (delta > maxDelta) maxDelta = delta;
    });

    const isEquilibrium = maxDelta < 1.5;

    const lastPoint = fullEvoHistory[len - 1];
    let domKey = keys[0];
    let domVal = 0;
    keys.forEach((key) => {
      const val = (lastPoint[key] as number) || 0;
      if (val > domVal) {
        domVal = val;
        domKey = key;
      }
    });

    return {
      isEquilibrium,
      maxDelta,
      dominantStrat: domKey,
      dominantPct: domVal,
      convergedGen: len - 1,
    };
  }, [fullEvoHistory]);

  const eqDominantInfo = STRATEGIES.find((s) => s.id === equilibriumData.dominantStrat);

  // Current generation snapshot data
  const currentPoint = fullEvoHistory[currentGenStep] || fullEvoHistory[0] || {};
  let currentDominantStrat = 'N/A';
  let currentDominantPct = 0;
  if (currentPoint) {
    Object.keys(currentPoint).forEach((k) => {
      if (k !== 'generation') {
        const val = (currentPoint[k] as number) || 0;
        if (val > currentDominantPct) {
          currentDominantPct = val;
          currentDominantStrat = k;
        }
      }
    });
  }
  const currentDominantInfo = STRATEGIES.find((s) => s.id === currentDominantStrat);

  // Calculate cooperation score at current generation
  const coopRatio = useMemo(() => {
    if (!currentPoint) return 0;
    const coopKeys: StrategyId[] = ['TFT', 'TFT2', 'ALLC', 'Pavlov', 'Grim'];
    let sumCoop = 0;
    coopKeys.forEach((k) => {
      sumCoop += (currentPoint[k] as number) || 0;
    });
    return sumCoop;
  }, [currentPoint]);

  // History subset up to currentGenStep for dynamic plotting
  const visibleHistory = useMemo(() => {
    if (!fullEvoHistory || fullEvoHistory.length === 0) return [];
    return fullEvoHistory.slice(0, currentGenStep + 1);
  }, [fullEvoHistory, currentGenStep]);

  const maxGenStep = Math.max(0, fullEvoHistory.length - 1);

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <span>4. 阿克塞尔罗德与复制者动态 (Replicator Dynamics) 群落演化</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            模拟多种博弈策略群体在自然选择与复制者动态规则下的代际演化、适者生存与群体生态平衡。
          </p>
        </div>
      </div>

      {/* Population Config & Distribution Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Initial Population Sliders */}
        <div className="lg:col-span-8 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-800 flex items-center space-x-2">
                <Users className="w-4 h-4 text-indigo-600" />
                <span>初始群体策略比例配置 (Initial Population Distribution %)</span>
              </h3>
              <p className="text-xs text-indigo-900/80 mt-0.5">
                直接作为下方动态堆叠图 <strong className="text-indigo-700">第 0 代 (Gen #0) 初始状态条件</strong>，调整滑块即时推演。
              </p>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <span className="text-[11px] font-semibold text-slate-500">预设模板:</span>
              <button
                onClick={() => applyPresetDistribution('axelrod')}
                className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-[11px] font-bold transition cursor-pointer"
              >
                经典阿克塞尔罗德
              </button>
              <button
                onClick={() => applyPresetDistribution('coop')}
                className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded text-[11px] font-bold transition cursor-pointer"
              >
                合作阵营为主
              </button>
              <button
                onClick={() => applyPresetDistribution('defect')}
                className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded text-[11px] font-bold transition cursor-pointer"
              >
                背叛阵营为主
              </button>
              <button
                onClick={() => applyPresetDistribution('equal')}
                className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-bold transition cursor-pointer"
              >
                完全均分
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {STRATEGIES.map((s) => {
              const rawVal = initialDist[s.id] || 0;
              const normPct = ((rawVal / totalDistWeight) * 100).toFixed(1);
              return (
                <div key={s.id} className="p-3 bg-slate-50/90 rounded-xl border border-slate-200/80 space-y-1.5 hover:border-slate-300 transition">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold flex items-center space-x-1.5" style={{ color: s.color }}>
                      <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: s.color }} />
                      <span>{s.name}</span>
                    </span>
                    <span className="font-mono text-slate-700 font-bold">
                      Gen #0: <span style={{ color: s.color }}>{normPct}%</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    step="1"
                    value={rawVal}
                    onChange={(e) =>
                      updateStrategyProp(s.id, parseFloat(e.target.value))
                    }
                    className="w-full cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
                    style={{ accentColor: s.color }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Evolution Environmental Controls */}
        <div className="lg:col-span-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-800">
            演化环境参数 (Ecology Controls)
          </h3>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-600 mb-1 font-medium">
                <span>演化总代数 (Generations)</span>
                <span className="font-bold text-indigo-600">{generations} 代</span>
              </div>
              <input
                type="range"
                min="10"
                max="200"
                step="10"
                value={generations}
                onChange={(e) => setGenerations(parseInt(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-600 mb-1 font-medium">
                <span>单次对战轮数</span>
                <span className="font-bold text-indigo-600">{roundsPerMatch} 轮</span>
              </div>
              <input
                type="range"
                min="5"
                max="50"
                step="5"
                value={roundsPerMatch}
                onChange={(e) => setRoundsPerMatch(parseInt(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-600 mb-1 font-medium">
                <span>基因突变率 (Mutation Rate)</span>
                <span className="font-bold text-rose-600">
                  {(mutationRate * 100).toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min="0.001"
                max="0.02"
                step="0.001"
                value={mutationRate}
                onChange={(e) => setMutationRate(parseFloat(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-600 mb-1 font-medium">
                <span>噪声失误率 (Noise Rate)</span>
                <span className="font-bold text-amber-600">
                  {(noiseRate * 100).toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="0.1"
                step="0.01"
                value={noiseRate}
                onChange={(e) => setNoiseRate(parseFloat(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Ecosystem Summary Badge */}
          {currentDominantInfo && (
            <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-200 text-xs text-indigo-900 space-y-1">
              <div className="font-bold flex items-center space-x-1">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                <span>第 Gen #{currentGenStep} 代主导策略:</span>
              </div>
              <div className="font-semibold text-sm" style={{ color: currentDominantInfo.color }}>
                {currentDominantInfo.name} ({currentDominantPct.toFixed(1)}%)
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Nash Equilibrium Non-Intrusive Status Notification Banner */}
      {fullEvoHistory.length > 0 && equilibriumData.isEquilibrium && !bannerDismissed && (
        <div className="relative overflow-hidden bg-slate-900 text-white p-4 sm:p-5 rounded-2xl border border-emerald-500/40 shadow-xl backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-top-3">
          {/* Ambient Glow Accent */}
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start space-x-3.5">
              <span className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30 shrink-0 mt-0.5">
                <ShieldCheck className="w-5 h-5" />
              </span>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold text-emerald-300 tracking-tight flex items-center space-x-1.5">
                    <span>纳什均衡 / 演化稳定状态 (ESS) 已达成</span>
                    <Sparkles className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Nash Equilibrium Converged
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                  群体经过 <span className="font-mono font-bold text-white">Gen #{equilibriumData.convergedGen}</span> 代复制者动态选择与自然筛选，各策略占比极差变异率仅为 <span className="font-mono text-emerald-400 font-bold">{equilibriumData.maxDelta.toFixed(2)}%</span> (&lt;1.5%)，群体演化处于**纳什均衡**与**演化稳定策略**状态。
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <span className="text-xs text-slate-400 font-medium">当前演化主导策略:</span>
                  {eqDominantInfo && (
                    <span
                      className="px-3 py-1 rounded-lg text-xs font-black flex items-center space-x-1.5 border shadow-sm"
                      style={{
                        backgroundColor: `${eqDominantInfo.color}20`,
                        borderColor: `${eqDominantInfo.color}60`,
                        color: eqDominantInfo.color,
                      }}
                    >
                      <Award className="w-4 h-4" />
                      <span>{eqDominantInfo.name} ({eqDominantInfo.shortName})</span>
                      <span className="font-mono font-bold text-white px-1.5 py-0.2 bg-black/40 rounded">
                        {equilibriumData.dominantPct.toFixed(1)}% 种群占比
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => setBannerDismissed(true)}
              className="self-start sm:self-center p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition cursor-pointer shrink-0"
              title="关闭通知"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Dynamic Stacked Area Visualization with Interactive Auto-Evolution Controls */}
      {fullEvoHistory.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          {/* Header & Dynamic Status */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-800 flex items-center space-x-2">
                <Activity className="w-5 h-5 text-indigo-600 animate-pulse" />
                <span>群体代际演化动态比例堆叠图 (Dynamic Population Generational Dynamics)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                支持逐代自动演化推演与时间轴拖拽交互，动态观测种群基因结构的消长变化。
              </p>
            </div>

            {/* Dynamic Status Indicator */}
            <div className="flex items-center space-x-2 shrink-0">
              {isPlaying ? (
                <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center space-x-2 shadow-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-ping" />
                  <span>动态演化推演中... (Gen #{currentGenStep})</span>
                </span>
              ) : currentGenStep >= maxGenStep ? (
                <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>已完成全部 {generations} 代演化</span>
                </span>
              ) : (
                <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center space-x-1.5">
                  <Pause className="w-3.5 h-3.5 fill-amber-600" />
                  <span>演化暂停在 Gen #{currentGenStep}</span>
                </span>
              )}
            </div>
          </div>

          {/* Dynamic Interactive Playback Toolbar */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Playback Action Buttons */}
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={handleTogglePlayPause}
                  className={`px-4 py-2 rounded-lg text-xs font-extrabold flex items-center space-x-2 shadow-sm transition cursor-pointer ${
                    isPlaying
                      ? 'bg-amber-500 hover:bg-amber-600 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                  title={isPlaying ? '暂停演化' : '播放自动演化'}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-white" />
                      <span>暂停演化</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-white" />
                      <span>{currentGenStep >= maxGenStep ? '重新播放' : '自动演化'}</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleStepBackward}
                  disabled={currentGenStep <= 0}
                  className="p-2 bg-white hover:bg-slate-100 disabled:opacity-40 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                  title="退后 1 代"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                <button
                  onClick={handleStepForward}
                  disabled={currentGenStep >= maxGenStep}
                  className="p-2 bg-white hover:bg-slate-100 disabled:opacity-40 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                  title="前进 1 代"
                >
                  <SkipForward className="w-4 h-4" />
                </button>

                <button
                  onClick={handleResetToZero}
                  className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
                  title="重置到第 0 代"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>重置</span>
                </button>

                <button
                  onClick={handleJumpToEnd}
                  className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
                  title="跳转至末代"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  <span>至末代</span>
                </button>
              </div>

              {/* Playback Speed Controls with Free Slider and Presets */}
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 bg-white px-3 py-2 rounded-lg border border-slate-200">
                <div className="flex items-center space-x-1.5 font-bold text-slate-700 shrink-0">
                  <Gauge className="w-4 h-4 text-indigo-600" />
                  <span>演化播放帧间隔:</span>
                  <span className="font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200 font-extrabold text-xs">
                    {playbackSpeed} ms/代
                  </span>
                </div>

                {/* Interactive Continuous Speed Slider */}
                <div className="flex items-center space-x-2 shrink-0">
                  <span className="text-[10px] text-slate-500 font-bold">快 (10ms)</span>
                  <input
                    type="range"
                    min="10"
                    max="500"
                    step="10"
                    value={playbackSpeed}
                    onChange={(e) => setPlaybackSpeed(parseInt(e.target.value))}
                    className="w-28 sm:w-36 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    title="拖拽滑块自由调节每一代的时间间隔（毫秒）"
                  />
                  <span className="text-[10px] text-slate-500 font-bold">慢 (500ms)</span>
                </div>

                {/* Preset Speed Shortcuts */}
                <div className="flex items-center space-x-1 border-l border-slate-200 pl-2 shrink-0">
                  {[
                    { label: '极速 20ms', speed: 20 },
                    { label: '快速 60ms', speed: 60 },
                    { label: '标准 120ms', speed: 120 },
                    { label: '慢速 300ms', speed: 300 },
                  ].map((s) => (
                    <button
                      key={s.label}
                      onClick={() => setPlaybackSpeed(s.speed)}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                        playbackSpeed === s.speed
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-indigo-600 bg-slate-50 hover:bg-slate-100'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Scrubber Timeline Slider */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between items-center text-xs text-slate-600 font-mono">
                <span className="font-bold text-slate-700">演化代数进度 (Generation Timeline):</span>
                <span className="font-extrabold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                  Gen #{currentGenStep} / {maxGenStep} 代
                </span>
              </div>
              <input
                type="range"
                min="0"
                max={maxGenStep}
                value={currentGenStep}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCurrentGenStep(parseInt(e.target.value));
                }}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          </div>

          {/* Current Generation Real-Time Ecology Snapshot Bar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 bg-slate-50/80 rounded-xl border border-slate-200">
            {/* Coop Index Gauge */}
            <div className="md:col-span-4 flex flex-col justify-between p-3 bg-white rounded-lg border border-slate-200">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
                <span className="flex items-center space-x-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  <span>当前合作倾角 (Cooperation Index)</span>
                </span>
                <span className="font-mono font-black text-indigo-600 text-sm">
                  {coopRatio.toFixed(1)}%
                </span>
              </div>

              <div className="w-full bg-slate-100 rounded-full h-2.5 my-2 overflow-hidden flex">
                <div
                  className="bg-emerald-500 h-full transition-all duration-300"
                  style={{ width: `${coopRatio}%` }}
                />
                <div
                  className="bg-rose-500 h-full transition-all duration-300"
                  style={{ width: `${100 - coopRatio}%` }}
                />
              </div>

              <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                <span className="text-emerald-700 font-bold">合作阵营: {coopRatio.toFixed(1)}%</span>
                <span className="text-rose-700 font-bold">背叛/零和: {(100 - coopRatio).toFixed(1)}%</span>
              </div>
            </div>

            {/* Individual Strategy Micro Progress Bars */}
            <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {STRATEGIES.map((s) => {
                const val = (currentPoint[s.id] as number) || 0;
                return (
                  <div key={s.id} className="p-2 bg-white rounded-lg border border-slate-200 space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold">
                      <span className="truncate pr-1" style={{ color: s.color }}>
                        {s.shortName}
                      </span>
                      <span className="font-mono text-slate-800 font-bold">
                        {val.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-full transition-all duration-200 rounded-full"
                        style={{ width: `${val}%`, backgroundColor: s.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dynamic Area Chart View */}
          <div className="h-80 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={visibleHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="generation"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  domain={[0, maxGenStep]}
                  type="number"
                  label={{
                    value: '演化代数 (Generation)',
                    position: 'insideBottom',
                    offset: -5,
                    style: { fontSize: '11px', fill: '#475569' },
                  }}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  label={{
                    value: '群体占比 (%)',
                    angle: -90,
                    position: 'insideLeft',
                    style: { fontSize: '11px', fill: '#475569' },
                  }}
                  domain={[0, 100]}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl text-xs space-y-1 font-mono border border-slate-700">
                          <div className="font-bold text-amber-300 border-b border-slate-700 pb-1 flex justify-between items-center">
                            <span>演化代数 Gen #{label}</span>
                            {Number(label) === maxGenStep && (
                              <span className="text-[10px] bg-emerald-500 text-slate-950 px-1 rounded font-sans font-bold">
                                演化终点 (ESS)
                              </span>
                            )}
                          </div>
                          {payload.map((item) => (
                            <div key={item.name} className="flex justify-between items-center space-x-3">
                              <span style={{ color: item.color }} className="font-semibold">
                                {item.name}:
                              </span>
                              <span className="font-bold text-white">
                                {Number(item.value).toFixed(1)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '10px' }} iconSize={10} />

                {/* Terminal Equilibrium Point Vertical Line Indicator */}
                {currentGenStep === maxGenStep && (
                  <ReferenceLine
                    x={maxGenStep}
                    stroke="#059669"
                    strokeWidth={2.5}
                    strokeDasharray="4 4"
                  >
                    <Label
                      value="🎯 演化终点 (稳定均衡点 ESS)"
                      position="insideTopLeft"
                      fill="#047857"
                      fontSize={11}
                      fontWeight="bold"
                    />
                  </ReferenceLine>
                )}

                {STRATEGIES.map((s) => (
                  <Area
                    key={s.id}
                    type="monotone"
                    dataKey={s.id}
                    name={s.name}
                    stackId="1"
                    stroke={s.color}
                    fill={s.color}
                    fillOpacity={0.75}
                    isAnimationActive={false}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Terminal Equilibrium Point (ESS) Highlight Callout Card */}
          {currentGenStep === maxGenStep && (
            <div className="p-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-xl border border-emerald-500/40 shadow-lg space-y-3 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/30 pb-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-emerald-500/20 rounded-lg text-emerald-400 border border-emerald-500/40">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-sm font-extrabold text-emerald-300">
                      演化终点策略高亮分布 (Terminal Nash Equilibrium & ESS Distribution)
                    </span>
                    <span className="ml-2 font-mono text-xs text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
                      Gen #{maxGenStep} 终点代
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {equilibriumData.isEquilibrium ? (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center space-x-1">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                      <span>收敛至演化稳定策略 (ESS)</span>
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      演化终点 (动态震荡平衡)
                    </span>
                  )}
                </div>
              </div>

              {/* Strategy Distribution Bar at Terminal Point */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                {STRATEGIES.map((s) => {
                  const finalPoint = fullEvoHistory[maxGenStep] || {};
                  const val = (finalPoint[s.id] as number) || 0;
                  const isDominant = s.id === equilibriumData.dominantStrat;
                  return (
                    <div
                      key={s.id}
                      className={`p-2.5 rounded-lg border transition ${
                        isDominant
                          ? 'bg-emerald-500/15 border-emerald-400/80 shadow-md ring-1 ring-emerald-400/30'
                          : 'bg-black/30 border-slate-700/60'
                      }`}
                    >
                      <div className="flex justify-between items-center text-xs mb-1">
                        <span className="font-bold truncate" style={{ color: s.color }}>
                          {s.name}
                        </span>
                        {isDominant && (
                          <span className="text-[10px] font-black bg-amber-400 text-slate-950 px-1.5 py-0.2 rounded font-sans shrink-0">
                            🏆 主导
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-slate-400 font-mono">终点占比:</span>
                        <span className="font-mono text-sm font-extrabold text-white">
                          {val.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1.5 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${val}%`, backgroundColor: s.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

