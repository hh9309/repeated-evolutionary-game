import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Initialize Gemini client lazily
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API Route: AI Behavior & Game Diagnostics
  app.post("/api/diagnose", async (req, res) => {
    try {
      const { gameType, roundsLog, metrics, context } = req.body;

      const ai = getGeminiClient();
      if (!ai) {
        return res.json({
          diagnosticText: generateFallbackDiagnostic(metrics, gameType),
          isFallback: true,
        });
      }

      const prompt = `你是一位专注于博弈论 (Game Theory)、行为经济学与多智能体强化学习 (MARL) 的资深专家诊断系统。
请对以下“囚徒困境与重复博弈实验室”的对局/算法演化数据进行深度行为诊断：

【博弈场景】: ${gameType || "重复囚徒困境"}
【统计指标】: 
- 合作率 (Cooperation Rate): ${metrics?.cooperationRate ?? "N/A"}%
- 报复指数 (Retaliation Index): ${metrics?.retaliationIndex ?? "N/A"}%
- 宽容度 (Forgiveness Index): ${metrics?.forgivenessIndex ?? "N/A"}%
- 挑衅率 (Provocation Rate): ${metrics?.provocationRate ?? "N/A"}%
- 平均每轮收益: ${metrics?.avgPayoff ?? "N/A"}
【对局/训练上下文】: ${context || "标准重复博弈对决"}
【最近对局记录片段】:
${JSON.stringify(roundsLog?.slice(-15) || [], null, 2)}

请输出一份符合学术与实用兼顾的诊断报告，包含以下 4 个部分：
1. 【策略机制鉴定】：明确识别玩家/智能体的博弈模式（如：是否接近 针锋相对TFT、冷酷触发Grim Trigger、Pavlov/Win-Stay-Lose-Shift 或 随机挑衅型）。
2. 【缺陷与漏洞分析】：分析在面对特定对手或噪声环境（Noise/Mistakes）时存在的问题（如：过度惩罚、陷入死锁、易被利用等）。
3. 【参数优化与调整建议】：针对 $\\delta$ (折扣因子)、$\\alpha$ (学习率)、$\\epsilon$ (探索率) 或收益矩阵权重提出具体的优化指导。
4. 【策略演化预测】：预测该策略在长期群体演化（Replicator Dynamics）中的胜率与生态占有率趋势。

请以 Markdown 格式回答，语言保持学术严谨且易于理解。`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
      });

      return res.json({
        diagnosticText: response.text,
      });
    } catch (err: any) {
      console.error("Gemini API error:", err);
      return res.json({
        diagnosticText: generateFallbackDiagnostic(req.body.metrics, req.body.gameType),
        isFallback: true,
      });
    }
  });

  // Vite middleware in dev
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

function generateFallbackDiagnostic(metrics: any, gameType: string) {
  const coop = metrics?.cooperationRate ?? 50;
  const ret = metrics?.retaliationIndex ?? 50;
  const forg = metrics?.forgivenessIndex ?? 50;

  return `### 📊 智能博弈行为分析报告 (专家分析)

#### 1. 【策略机制鉴定】
当前策略在 **${gameType || "重复博弈"}** 中展现出 **${coop > 70 ? "高度合作倾向" : coop < 30 ? "攻击/竞争导向" : "条件反应与策略平衡型"}** 模式。
- **合作率**: ${coop}% | **报复指数**: ${ret}% | **宽容度**: ${forg}%

#### 2. 【缺陷与漏洞分析】
- ${forg < 35 ? "⚠️ **宽容度较低**：面对单次偶然背叛（如环境噪声），容易引发无限互相背叛死锁（Retaliatory Lock-in）。" : "✅ **具备宽容恢复机制**：在对方重新合作后能及时修复合作关系。"}
- ${ret > 65 ? "⚡ **惩罚机制严厉**：具备强威慑力，可有效防止对手剥削，但在有限博弈末期易出现末尾背叛（Endgame Effect）。" : "💡 **惩罚强度适中**：建议保持适度威慑力以防范剥削型策略。"}

#### 3. 【参数与机制优化建议】
1. **折扣因子 $\\delta$ 调整**：确保折扣因子满足条件 $\\delta \\ge \\frac{T - R}{T - P}$ （通常建议 $\\delta \\ge 0.67$），以维持长期合作的自我实施均衡（Self-enforcing Equilibrium）。
2. **Q-Learning / MARL 策略微调**：适度降低衰减后的探索率 $\\epsilon$，避免在后训练阶段因无意义随机动作破坏已建立的博弈默契。

#### 4. 【群落演化预测】
在阿克塞尔罗德群落演化中，类似策略在全背叛群体中能通过与同类合作快速积累优势，预计将在 15-25 代内达到生态优势占比（>60%）。`;
}

startServer();
