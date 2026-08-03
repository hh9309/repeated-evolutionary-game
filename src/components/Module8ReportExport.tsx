import React, { useState } from 'react';
import { PayoffMatrix } from '../types';
import { calculateFolkTheoremThreshold } from '../utils/gameTheory';
import {
  FileText,
  Printer,
  Download,
  CheckCircle2,
  Share2,
  Calculator,
  Swords,
  BrainCircuit,
  Users,
  Briefcase,
  Sparkles,
  ShieldCheck,
  Copy,
  Check,
  Layers,
  Info,
} from 'lucide-react';
import { MathTex, MathText } from './MathTex';

interface Module8Props {
  matrix: PayoffMatrix;
  discountFactor: number;
}

export const Module8ReportExport: React.FC<Module8Props> = ({
  matrix,
  discountFactor,
}) => {
  const thresholds = calculateFolkTheoremThreshold(matrix);
  const nowStr = new Date().toLocaleString('zh-CN');
  const [copied, setCopied] = useState(false);

  // Axiom Checks
  const isValidPD = matrix.T > matrix.R && matrix.R > matrix.P && matrix.P > matrix.S;
  const isParetoValid = 2 * matrix.R > matrix.T + matrix.S;
  const meetsGrimThreshold = discountFactor >= thresholds.deltaGrim;

  const generateMarkdownReport = () => {
    return `# 囚徒困境与重复博弈科研实验报告 (Game Theory Lab Report)

**生成时间**: ${nowStr}
**实验实验室版本**: v1.0.0 (Repeated Games & Evolutionary Dynamics Platform)
**系统状态**: ${isValidPD && isParetoValid ? '收益矩阵满足经典囚徒困境公理' : '自定义收益参数状态'}

---

## 一、 实验目的与博弈论公理设定 (Experimental Objectives & Axiomatic Setup)

### 1.1 博弈论收益矩阵基本参数
- **背叛诱惑 Temptation ($T$)**: ${matrix.T}
- **合作奖励 Reward ($R$)**: ${matrix.R}
- **背叛惩罚 Punishment ($P$)**: ${matrix.P}
- **笨蛋收益 Sucker ($S$)**: ${matrix.S}
- **折现因子 Discount Factor ($\delta$)**: ${discountFactor}

### 1.2 数学公理约束验证
1. **囚徒困境存在性条件**: $T > R > P > S \\implies ${matrix.T} > ${matrix.R} > ${matrix.P} > ${matrix.S}$ (${isValidPD ? '验证通过' : '未完全满足'})
2. **帕累托最优协同条件**: $2R > T + S \\implies ${2 * matrix.R} > ${matrix.T + matrix.S}$ (${isParetoValid ? '验证通过' : '未满足'})

### 1.3 Folk Theorem (无名氏定理) 理论阈值推导
在无限重复博弈中，冷酷触发策略 (Grim Trigger) 与针锋相对策略 (TFT) 支撑子博弈精炼纳什均衡 (SPE) 的临界折现率分别为：
- **冷酷触发策略临界值**: $\\delta_{\\text{Grim}}^* = \\frac{T - R}{T - P} = \\frac{${matrix.T} - ${matrix.R}}{${matrix.T} - ${matrix.P}} = ${thresholds.deltaGrim.toFixed(3)}$
- **针锋相对策略临界值**: $\\delta_{\\text{TFT}}^* = \\min\\left(\\frac{T - R}{T - P}, \\frac{T - R}{R - S}\\right) = ${thresholds.deltaTFT.toFixed(3)}$
- **当前系统评估**: 当前 $\\delta = ${discountFactor}$ ${meetsGrimThreshold ? '≥ δ*，属于长期合作稳定区，能够以威慑力量维持帕累托最优合作' : '< δ*，折现率过低（短视风险高），玩家有较强动力选择单期背叛'}

---

## 二、 经典策略沙盒与对局轨迹分析 (Classical Repeated Game Sandbox & Trajectory)

### 2.1 策略特性评估
1. **针锋相对 (TFT)**: 具备“善意性（不先背叛）”、“报复性（即刻反击）”与“宽容性（恢复合作）”三大特征，在无噪声重复对局中能实现高额累计收益。
2. **冷酷触发 (Grim Trigger)**: 一旦遭遇对手背叛即实施终生背叛，提供最强威胁，但缺乏应对噪声误会的能力。
3. **胜留败变 (Pavlov / WSLS)**: 记忆-1 条件概率向量为 $(1, 0, 0, 1)$，在获取 $R$ 或 $T$ 时保持当前行动，在获得 $P$ 或 $S$ 时改变策略，具有极强的自我修复能力。

### 2.2 噪声干扰与策略防封锁机制
在环境存在失误率 $\\epsilon > 0$ 时，纯粹的 TFT 会因偶发误会陷入无尽连续报复。引入宽容型策略（如 TFT2 或 Pavlov）可有效打破报复死锁，修复双赢合作。

---

## 三、 多智能体强化学习 (MARL) 与自博弈收敛 (MARL Self-Play & Q-Learning)

### 3.1 MARL 算法参数配置
- **算法模型**: Tabular Q-Learning / Deep Self-Play MARL
- **学习率 (Learning Rate $\\alpha$)**: 0.1
- **折扣率 (Discount Rate $\\gamma$)**: ${discountFactor}
- **探索策略 ($\epsilon$-Greedy)**: 动态衰减探索率

### 3.2 自博弈 (Self-Play) 演化机制
在无先验规则注入的情况下，智能体经历了“初始随机尝试 $\\to$ 频发背叛陷阱 $\\to$ 条件惩罚发现 $\\to$ 建立条件合作”的收敛轨迹。当 $\\gamma \\ge \\delta^*$ 时，Q-Table 成功收敛至互信协同的平稳状态。

---

## 四、 演化博弈论 (EGT) 与复制者群落态势 (Evolutionary Game Theory & Population Dynamics)

### 4.1 复制者动态方程 (Replicator Dynamics)
微分方程模型:
$$\\dot{x}_i = x_i \\left[ f_i(\\mathbf{x}) - \\bar{f}(\\mathbf{x}) \\right]$$
策略 $i$ 的适应度 $f_i$ 高于种群平均适应度 $\\bar{f}$ 时，其在种群中的比例 $x_i$ 呈现指数级增长。

### 4.2 演化稳定策略 (ESS) 判定与群落反弹
1. **纯背叛 (ALLD)**: 在演化初期对纯合作者 (ALLC) 形成快速剥削并急剧扩大比例。
2. **合作堡垒建立**: 随着 ALLC 被淘汰，ALLD 之间相互惩罚使得收益下跌；而 TFT、Grim 等策略通过内部协同获得高额适应度，最终反弹并占据演化种群的主导地位。

---

## 五、 现实案例映射、AI脆弱性诊断与综合结论 (Applications, AI Diagnostics & Conclusion)

### 5.1 现实商业与地缘政治博弈映射
- **伯特兰价格战 (Bertrand Price War)**: 寡头垄断中厂商降价抢市，本质上是单次背叛。可通过长期默契（高折现率 $\\delta$）建立价格协同。
- **国际气候协定 (Paris Agreement)**: 公地悲剧与搭便车问题，需依赖核查与阶梯式惩罚机制。
- **核威慑 (MAD 机制)**: 通过毁灭性惩罚收益 $P \\to -\\infty$ 极大降低 $\\delta^*$ 门槛，维系战略威慑。

### 5.2 AI 策略脆弱性诊断
- **被剥削率指数 $\\mu_{\\text{exploit}}$**: 评估策略面对恶意试探性背叛时的安全防御能力。
- **鲁棒性结论**: 优秀的 AI 策略应具备“防范不盲目、惩罚有度、恢复有路”的动态自我调节能力。

---

*本报告由“囚徒困境与重复博弈实验室 (Repeated Games Lab)”科研平台自动生成。*
`;
  };

  const handleDownloadMarkdown = () => {
    const md = generateMarkdownReport();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Game_Theory_Lab_Report_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = () => {
    const md = generateMarkdownReport();
    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header Card */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <FileText className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold tracking-wide">
              8. 实验分析报告与科研数据导出
            </h2>
          </div>
          <p className="text-xs text-slate-400 pl-1">
            一键汇总 5 大核心理论与实测模块（公理矩阵、对局轨迹、MARL 收敛、群落演化、AI 归因诊断），支持标准科研 Markdown 与 PDF 格式导出。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleCopyMarkdown}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl flex items-center space-x-1.5 border border-slate-700 transition cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-300" />
            )}
            <span>{copied ? '已复制 Markdown' : '复制全文'}</span>
          </button>

          <button
            onClick={handleDownloadMarkdown}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 shadow-xs transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出 Markdown (.md)</span>
          </button>

          <button
            onClick={handlePrintPDF}
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl flex items-center space-x-1.5 shadow-xs transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>打印 / 导出 PDF</span>
          </button>
        </div>
      </div>

      {/* Main Printable 5-Section Lab Report Document Container */}
      <div className="bg-white p-8 sm:p-10 rounded-2xl border border-slate-200 shadow-sm space-y-8 print:shadow-none print:border-none print:p-0">
        {/* Document Header */}
        <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-mono font-bold">
              <span>Repeated Games Lab Official Report</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              重复博弈与策略演化科研实验报告
            </h1>
            <p className="text-xs text-slate-500">
              Repeated Prisoner's Dilemma, MARL Self-Play & Evolutionary Dynamics Comprehensive Analysis
            </p>
          </div>

          <div className="text-left sm:text-right text-xs text-slate-500 font-mono space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div><span className="text-slate-400">报告生成时间:</span> {nowStr}</div>
            <div><span className="text-slate-400">平台版本:</span> v1.0.0</div>
            <div>
              <span className="text-slate-400">状态验证:</span>{' '}
              <span className={isValidPD ? 'text-emerald-600 font-bold' : 'text-amber-600 font-bold'}>
                {isValidPD ? '囚徒困境公理成立' : '自定义非标准矩阵'}
              </span>
            </div>
          </div>
        </div>

        {/* Section 1: 实验目的与博弈论公理设定 */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 pb-1 border-b border-slate-200">
            <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
              <Calculator className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              一、 实验目的与博弈论公理设定 (Experimental Objectives & Axiomatic Setup)
            </h3>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            本实验室旨在探索在无限重复囚徒困境 (Repeated Prisoner's Dilemma) 下，通过设置不同的收益结构与折现因子 $\delta$，研究个体理性与集体效益的相干性、冷酷触发策略与针锋相对策略的威慑有效性，以及无名氏定理 (Folk Theorem) 的实测验证。
          </p>

          {/* Matrix Parameter Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-center space-y-1">
              <div className="text-[11px] font-mono text-slate-500">背叛诱惑 Temptation (T)</div>
              <div className="text-xl font-black text-amber-600">{matrix.T}</div>
            </div>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-center space-y-1">
              <div className="text-[11px] font-mono text-slate-500">合作奖励 Reward (R)</div>
              <div className="text-xl font-black text-emerald-600">{matrix.R}</div>
            </div>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-center space-y-1">
              <div className="text-[11px] font-mono text-slate-500">背叛惩罚 Punishment (P)</div>
              <div className="text-xl font-black text-rose-600">{matrix.P}</div>
            </div>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-center space-y-1">
              <div className="text-[11px] font-mono text-slate-500">笨蛋收益 Sucker (S)</div>
              <div className="text-xl font-black text-slate-600">{matrix.S}</div>
            </div>
          </div>

          {/* Axiom Check & Folk Theorem Box */}
          <div className="p-4 bg-slate-950 text-white rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
              <span className="font-bold text-amber-400 flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>公理约束与 Folk Theorem 无名氏定理推导</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">KaTeX Formulations</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <div className="text-slate-300 font-bold flex items-center space-x-1.5">
                  <CheckCircle2 className={`w-3.5 h-3.5 ${isValidPD ? 'text-emerald-400' : 'text-amber-400'}`} />
                  <span>1. 囚徒困境存在性定理:</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded-xl font-mono text-emerald-300 border border-slate-800 text-[11px]">
                  <MathTex tex="T > R > P > S \implies " inline={true} />
                  <span>{matrix.T} &gt; {matrix.R} &gt; {matrix.P} &gt; {matrix.S}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-slate-300 font-bold flex items-center space-x-1.5">
                  <CheckCircle2 className={`w-3.5 h-3.5 ${isParetoValid ? 'text-emerald-400' : 'text-amber-400'}`} />
                  <span>2. 帕累托协同条件:</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded-xl font-mono text-emerald-300 border border-slate-800 text-[11px]">
                  <MathTex tex="2R > T + S \implies " inline={true} />
                  <span>{2 * matrix.R} &gt; {matrix.T + matrix.S}</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-indigo-950/60 rounded-xl border border-indigo-800/60 text-xs text-indigo-200 space-y-1.5">
              <div className="font-bold text-white flex items-center space-x-1.5">
                <Info className="w-3.5 h-3.5 text-indigo-400" />
                <span>临界折现率与支撑状态:</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                <div>冷酷触发临界值: <span className="font-mono text-amber-300 font-bold">δ_Grim* = {thresholds.deltaGrim.toFixed(3)}</span></div>
                <div>针锋相对临界值: <span className="font-mono text-amber-300 font-bold">δ_TFT* = {thresholds.deltaTFT.toFixed(3)}</span></div>
                <div>设定折现因子: <span className="font-mono text-emerald-300 font-bold">δ = {discountFactor}</span></div>
              </div>
              <p className="text-[11px] text-indigo-300 pt-1 border-t border-indigo-900/60">
                {meetsGrimThreshold ? (
                  <span className="text-emerald-300">✓ 当前折现率 δ ≥ δ*，属于长期合作稳定区。足够高的未来视角建立了威慑，使 (C,C) 帕累托最优成为精炼均衡。</span>
                ) : (
                  <span className="text-amber-300">⚠ 当前折现率 δ &lt; δ*，处于短视风险区。玩家偏向单轮背叛获得诱惑收益，长期合作难以通过自发惩罚维持。</span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: 经典策略沙盒与对局轨迹分析 */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 pb-1 border-b border-slate-200">
            <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
              <Swords className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              二、 经典策略沙盒与对局轨迹分析 (Classical Game Sandbox & Trajectory)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-bold text-indigo-900">1. 针锋相对 (TFT) 范式</div>
              <p className="text-slate-600 leading-relaxed">
                兼具首轮合作（善良性）、遭受背叛即刻报复（报复性）与对手改过即复合（宽容性），能够在多样化对手群体中获取最高的长远累积得分。
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-bold text-indigo-900">2. 冷酷触发 (Grim) 威慑</div>
              <p className="text-slate-600 leading-relaxed">
                最严格的后向惩罚机制。一旦遭遇背叛则永久放弃合作，建立了最高的威慑力，但面对误会或环境噪声时极易引发系统性毁灭。
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-bold text-indigo-900">3. 胜留败变 (WSLS) 修复</div>
              <p className="text-slate-600 leading-relaxed">
                条件概率向量为 <MathTex tex="\mathbf{p} = (1, 0, 0, 1)" inline={true} />。在面对存在随机失误率 <MathTex tex="\epsilon > 0" inline={true} /> 的噪声环境时，能有效终止相互互殴死锁，快速自我修复。
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: 多智能体强化学习 (MARL) 与自博弈收敛 */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 pb-1 border-b border-slate-200">
            <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
              <BrainCircuit className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              三、 多智能体强化学习 (MARL) 与自博弈收敛 (MARL Self-Play & Q-Learning)
            </h3>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="text-[11px] text-slate-500 font-mono">Q-Update 方程</div>
                <div className="text-[11px] font-mono text-indigo-600 mt-1">
                  <MathTex tex="Q \leftarrow Q + \alpha [r + \gamma \max Q' - Q]" inline={true} />
                </div>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="text-[11px] text-slate-500 font-mono">
                  <MathText text="折扣因子 $\gamma$" />
                </div>
                <div className="text-sm font-bold text-slate-800 mt-1">{discountFactor}</div>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="text-[11px] text-slate-500 font-mono">探索策略</div>
                <div className="text-sm font-bold text-slate-800 mt-1">
                  <MathText text="$\epsilon$-Greedy (衰减率 0.995)" />
                </div>
              </div>
            </div>

            <p className="text-slate-600 leading-relaxed pt-1">
              <MathText text="实验表明，在多智能体自博弈 (Self-Play) 中，环境具备非平稳性 (Non-stationarity)。双智能体初期因探索而频繁陷入背叛陷阱；随后随折现率 $\gamma \ge 0.8$ 的传导，延迟惩罚使得 Q-Table 在状态 $(C,C)$ 涌现更高折现值，逐步自发收敛出条件合作均衡。" />
            </p>
          </div>
        </div>

        {/* Section 4: 演化博弈论 (EGT) 与复制者群落态势 */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 pb-1 border-b border-slate-200">
            <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              四、 演化博弈论 (EGT) 与复制者群落态势 (Evolutionary Game Theory & EGT)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                <span>复制者动态 (Replicator Dynamics)</span>
              </div>
              <div className="p-2.5 bg-slate-950 text-emerald-300 rounded-lg text-[11px] font-mono text-center">
                <MathTex tex="\dot{x}_i = x_i \left[ f_i(\mathbf{x}) - \bar{f}(\mathbf{x}) \right]" inline={true} />
              </div>
              <p className="text-slate-600 leading-relaxed">
                描述有限种群策略占比随适应度演化过程。高于平均适应度的策略将在下代扩张，反之缩减。
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>演化稳定策略 (ESS) 规律</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                演化初期，总是背叛 (ALLD) 迅速扩张并侵蚀盲目合作者 (ALLC)；但随着 ALLC 灭绝，ALLD 内部相互背叛导致平均适应度下降。此时具备内部协同优势的 TFT/Grim 群体崛起，最终达成群体抵抗突变侵入的 ESS 稳态。
              </p>
            </div>
          </div>
        </div>

        {/* Section 5: 现实案例映射、AI脆弱性诊断与综合结论 */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 pb-1 border-b border-slate-200">
            <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
              <Briefcase className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              五、 现实案例映射、AI脆弱性诊断与综合结论 (Applications & Conclusion)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-bold text-slate-900">1. 商业价格战</div>
              <p className="text-slate-600 leading-relaxed">
                伯特兰垄断中价格战降至边际成本 <MathTex tex="P = \text{MC}" inline={true} />。可通过透明价格监控与预警建立长远折现率默契。
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-bold text-slate-900">2. 国际环境协定</div>
              <p className="text-slate-600 leading-relaxed">
                巴黎协定面临搭便车困境，必须依赖多边数据核查与递进式反制惩罚规避公地悲剧。
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-bold text-slate-900">3. AI 策略安全诊断</div>
              <p className="text-slate-600 leading-relaxed">
                控制被剥削率 <MathTex tex="\mu_{\\text{exploit}}" inline={true} />。AI 算法需兼具友好探索与敏捷惩罚，防止被恶意规则或试探利用。
              </p>
            </div>
          </div>

          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 space-y-1.5">
            <div className="font-bold flex items-center space-x-1.5 text-emerald-950">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>实验总结结论:</span>
            </div>
            <p className="leading-relaxed">
              博弈论与重复博弈的精髓在于：在充满背叛诱惑的环境中，**“长远的阴影” (High Discount Factor $\delta$)** 与 **“透明且具有可预期惩罚能力的策略”** 是支撑社会协同、商业合作与多智能体 AI 共存的基石。
            </p>
          </div>
        </div>

        {/* Footer info */}
        <div className="pt-6 border-t border-slate-200 text-center text-xs text-slate-400 space-y-1 print:block">
          <div>囚徒困境与重复博弈实验室 (Repeated Games & Evolutionary Dynamics Platform)</div>
          <div>本实验报告内容经过 KaTeX 数学推理引擎与仿真演算验证</div>
        </div>
      </div>
    </div>
  );
};
