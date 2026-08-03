import React, { useState, useEffect } from 'react';
import { DiagnosticMetrics, GameRound } from '../types';
import {
  Sparkles,
  Bot,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  BarChart2,
  Settings,
  Send,
  Key,
  Cpu,
  MessageSquare,
  Eye,
  EyeOff,
  X,
  Info,
  User,
  ShieldCheck,
} from 'lucide-react';

interface Module7Props {
  lastRoundsLog?: GameRound[];
  lastMetrics?: DiagnosticMetrics;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  modelUsed?: string;
}

export const Module7AIDiagnostics: React.FC<Module7Props> = ({
  lastRoundsLog = [],
  lastMetrics = {
    cooperationRate: 70,
    retaliationIndex: 80,
    forgivenessIndex: 40,
    provocationRate: 5,
    avgPayoff: 2.8,
  },
}) => {
  const [metrics, setMetrics] = useState<DiagnosticMetrics>(lastMetrics);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [diagnosticReport, setDiagnosticReport] = useState<string>('');

  // ----------------------------------------------------------------------
  // LLM Configurations & Browser LocalStorage
  // ----------------------------------------------------------------------
  const [apiKey, setApiKey] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('gemini-2.5-flash');
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Temporary state in settings modal
  const [tempApiKey, setTempApiKey] = useState<string>('');
  const [tempModel, setTempModel] = useState<string>('gemini-2.5-flash');
  const [settingsSuccessNotice, setSettingsSuccessNotice] = useState<boolean>(false);

  // Load configuration from browser localStorage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('user_llm_api_key') || '';
    const savedModel = localStorage.getItem('user_llm_model') || 'gemini-2.5-flash';
    setApiKey(savedKey);
    setSelectedModel(savedModel);
    setTempApiKey(savedKey);
    setTempModel(savedModel);
  }, []);

  // Save Settings Handler
  const handleSaveSettings = () => {
    localStorage.setItem('user_llm_api_key', tempApiKey.trim());
    localStorage.setItem('user_llm_model', tempModel);
    setApiKey(tempApiKey.trim());
    setSelectedModel(tempModel);
    setSettingsSuccessNotice(true);
    setTimeout(() => {
      setSettingsSuccessNotice(false);
      setIsSettingsOpen(false);
    }, 1200);
  };

  // ----------------------------------------------------------------------
  // Interactive Chat / Q&A State
  // ----------------------------------------------------------------------
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      content:
        '您好！我是您的博弈论与 AI 策略诊断专家顾问。您可以询问任何关于囚徒困境、重复博弈参数、MARL 强化学习收敛性以及冷酷触发/针锋相对策略的改进建议。',
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      modelUsed: selectedModel,
    },
  ]);
  const [inputQuestion, setInputQuestion] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  // ----------------------------------------------------------------------
  // Client-Side LLM API Invocation Function
  // ----------------------------------------------------------------------
  const callLLMAPI = async (promptText: string): Promise<string> => {
    if (!apiKey) {
      setIsSettingsOpen(true);
      throw new Error('未配置 API-Key，请先在右上角⚙️设置中输入 API-Key');
    }

    if (selectedModel.startsWith('gemini')) {
      // Gemini API Direct Fetch
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: promptText }],
            },
          ],
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error?.message || `Gemini API 请求失败 (HTTP ${response.status})`);
      }

      const data = await response.json();
      const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!generatedText) {
        throw new Error('Gemini API 返回格式异常，未找到生成文本。');
      }
      return generatedText;
    } else {
      // DeepSeek API Direct Fetch (https://api.deepseek.com/chat/completions)
      const endpoint = 'https://api.deepseek.com/chat/completions';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            {
              role: 'system',
              content: '你是一位资深的博弈论、演化博弈论与多智能体强化学习 (MARL) 算法科研诊断专家。',
            },
            {
              role: 'user',
              content: promptText,
            },
          ],
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error?.message || `DeepSeek API 请求失败 (HTTP ${response.status})`);
      }

      const data = await response.json();
      const generatedText = data.choices?.[0]?.message?.content;
      if (!generatedText) {
        throw new Error('DeepSeek API 返回格式异常，未找到生成文本。');
      }
      return generatedText;
    }
  };

  // ----------------------------------------------------------------------
  // Handler: Run Full Diagnostic Report
  // ----------------------------------------------------------------------
  const handleRunDiagnosis = async (presetMetrics?: DiagnosticMetrics) => {
    const targetMetrics = presetMetrics || metrics;

    if (!apiKey) {
      setIsSettingsOpen(true);
      return;
    }

    setIsLoading(true);

    const prompt = `请作为资深博弈论与 AI 智能体行为诊断专家，针对以下博弈量化指标生成一份专业且富有深度的科研诊断报告：
- 合作率 (Cooperation Rate): ${targetMetrics.cooperationRate}%
- 报复指数 (Retaliation Index): ${targetMetrics.retaliationIndex}%
- 宽容度 (Forgiveness Index): ${targetMetrics.forgivenessIndex}%
- 挑衅率 (Provocation Rate): ${targetMetrics.provocationRate}%
- 平均每轮收益 (Avg Payoff): ${targetMetrics.avgPayoff} 分

请在报告中分析：
1. 策略博弈心理与行动倾向评估（是否过于好斗、盲目合作或缺乏韧性）；
2. 面对恶意策略（如 ALLD）或噪声失误时的安全脆弱性分析；
3. 基于 Folk Theorem（无名氏定理）与 Q-Learning 参数建议的具体优化对策。`;

    try {
      const resText = await callLLMAPI(prompt);
      setDiagnosticReport(resText);
    } catch (err: any) {
      console.error('Diagnosis error:', err);
      setDiagnosticReport(
        `### ⚠ 大模型调用提醒 / 本地回退分析\n**错误提示**: ${err.message || 'API 调用未成功'}\n\n` +
          `#### 📊 当前量化行为指标诊断 (模拟分析):\n` +
          `- **合作率**: ${targetMetrics.cooperationRate}%\n` +
          `- **报复指数**: ${targetMetrics.retaliationIndex}%\n` +
          `- **宽容度**: ${targetMetrics.forgivenessIndex}%\n` +
          `- **挑衅率**: ${targetMetrics.provocationRate}%\n\n` +
          `**专家对策**: 请点击右上角⚙️图标配置有效的 API-Key (${selectedModel})，以解锁完整的云端大模型实时推理能力。`
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ----------------------------------------------------------------------
  // Handler: Send Chat Question
  // ----------------------------------------------------------------------
  const handleSendMessage = async (customQuestion?: string) => {
    const qText = (customQuestion || inputQuestion).trim();
    if (!qText) return;

    if (!apiKey) {
      setIsSettingsOpen(true);
      return;
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: qText,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    if (!customQuestion) setInputQuestion('');
    setIsChatLoading(true);

    const fullPrompt = `你是一位专业博弈论专家。用户当前探讨的博弈上下文：
- 合作率: ${metrics.cooperationRate}%
- 报复指数: ${metrics.retaliationIndex}%
- 宽容度: ${metrics.forgivenessIndex}%

用户问题: "${qText}"
请简明扼要地以 Markdown 格式解答该博弈论问题。`;

    try {
      const resText = await callLLMAPI(fullPrompt);
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: resText,
        timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        modelUsed: selectedModel,
      };
      setChatMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `❌ 请求失败: ${err.message || '未知错误'}\n请检查右上角⚙️设置中的 API-Key 及网络连接。`,
        timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        modelUsed: selectedModel,
      };
      setChatMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header with Right-Side Gear Settings Icon */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <span>7. AI 心理与博弈行为诊断系统 (AI Behavior Diagnostics)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            由 Gemini / DeepSeek AI 大模型驱动，提供博弈心理诊断、智能对话答疑及漏洞归因。
          </p>
        </div>

        {/* Right Action Bar: Diagnosis Trigger & Gear Settings Icon Button */}
        <div className="flex items-center space-x-3">
          <button
            id="run-ai-diag-btn"
            onClick={() => handleRunDiagnosis()}
            disabled={isLoading}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:bg-indigo-400 text-white rounded-xl text-xs font-bold flex items-center space-x-2 shadow-xs transition cursor-pointer"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Bot className="w-4 h-4" />
            )}
            <span>{isLoading ? '大模型推理计算中...' : '生成 AI 诊断报告'}</span>
          </button>

          {/* Far-Right Gear Settings Icon Button */}
          <button
            onClick={() => {
              setTempApiKey(apiKey);
              setTempModel(selectedModel);
              setIsSettingsOpen(true);
            }}
            title="大模型 API-Key 与模型参数配置"
            className={`p-2.5 rounded-xl border transition cursor-pointer flex items-center space-x-1.5 ${
              apiKey
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                : 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900 animate-pulse'
            }`}
          >
            <Settings className="w-4 h-4 text-slate-700" />
            <span className="text-xs font-bold hidden sm:inline">
              {apiKey ? selectedModel.split('-')[0].toUpperCase() : '配置 API-Key'}
            </span>
            <span
              className={`w-2 h-2 rounded-full ${
                apiKey ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            ></span>
          </button>
        </div>
      </div>

      {/* Preset Profiles & Metric Gauges Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Metric Gauges Slices */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center justify-between border-b border-slate-100 pb-2">
            <span>当前诊断量化指标 (Behavioral Metrics)</span>
            <BarChart2 className="w-4 h-4 text-slate-400" />
          </h3>

          <div className="space-y-3">
            {/* Cooperation Rate */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-700">合作率 (Cooperation Rate)</span>
                <span className="text-emerald-600">{metrics.cooperationRate}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${metrics.cooperationRate}%` }}
                ></div>
              </div>
            </div>

            {/* Retaliation Index */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-700">报复指数 (Retaliation Index)</span>
                <span className="text-rose-600">{metrics.retaliationIndex}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="bg-rose-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${metrics.retaliationIndex}%` }}
                ></div>
              </div>
            </div>

            {/* Forgiveness Index */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-700">宽容度 (Forgiveness Index)</span>
                <span className="text-blue-600">{metrics.forgivenessIndex}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${metrics.forgivenessIndex}%` }}
                ></div>
              </div>
            </div>

            {/* Provocation Rate */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-700">挑衅率 (Provocation Rate)</span>
                <span className="text-amber-600">{metrics.provocationRate}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="bg-amber-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${metrics.provocationRate}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Preset Profiles */}
          <div className="pt-2">
            <div className="text-xs font-bold text-slate-700 mb-2">快速载入典型案例指标:</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  const m = {
                    cooperationRate: 85,
                    retaliationIndex: 80,
                    forgivenessIndex: 75,
                    provocationRate: 2,
                    avgPayoff: 2.95,
                  };
                  setMetrics(m);
                  handleRunDiagnosis(m);
                }}
                className="p-2 text-xs text-left bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition cursor-pointer"
              >
                <div className="font-bold text-indigo-700">【TFT 理性协同型】</div>
                <div className="text-[10px] text-slate-500">高合作、强报复、高宽容</div>
              </button>

              <button
                onClick={() => {
                  const m = {
                    cooperationRate: 30,
                    retaliationIndex: 100,
                    forgivenessIndex: 0,
                    provocationRate: 20,
                    avgPayoff: 1.8,
                  };
                  setMetrics(m);
                  handleRunDiagnosis(m);
                }}
                className="p-2 text-xs text-left bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition cursor-pointer"
              >
                <div className="font-bold text-rose-700">【死锁报复型】</div>
                <div className="text-[10px] text-slate-500">零宽容、高背叛死锁</div>
              </button>
            </div>
          </div>
        </div>

        {/* AI Markdown Report Card */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="flex items-center space-x-2">
                <Bot className="w-4 h-4 text-indigo-600" />
                <span>AI 博弈专家深度报告</span>
              </span>
              <span className="text-[11px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                {selectedModel}
              </span>
            </h3>

            <div className="mt-3 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 leading-relaxed overflow-y-auto max-h-[280px] whitespace-pre-wrap font-sans scrollbar-thin">
              {diagnosticReport ? (
                diagnosticReport
              ) : (
                <div className="text-center py-10 space-y-2">
                  <Bot className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-slate-500 font-bold">尚未生成诊断报告</p>
                  <p className="text-[11px] text-slate-400">
                    点击上方“生成 AI 诊断报告”，获取基于大模型的博弈理性诊断与优化方案。
                  </p>
                </div>
              )}
            </div>
          </div>

          {!apiKey && (
            <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs flex items-center justify-between">
              <span className="flex items-center space-x-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>尚未配置 API-Key，调用大模型前需先输入密钥</span>
              </span>
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-[11px] transition cursor-pointer"
              >
                立即配置
              </button>
            </div>
          )}
        </div>
      </div>

      {/* New Component: Large Model Q&A Interactive Chat Box (大模型回答问题对话框) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
              <MessageSquare className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                大模型博弈论对话答疑卡 (LLM Interactive QA Box)
              </h3>
              <p className="text-xs text-slate-500">
                与 {selectedModel} 实时对话，探讨重复博弈策略、无名氏定理阈值推导与智能体收敛
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-[11px] text-slate-400 font-mono">
              Engine: <strong className="text-slate-700">{selectedModel}</strong>
            </span>
          </div>
        </div>

        {/* Chat Feed */}
        <div className="bg-slate-950 text-slate-100 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4 max-h-[360px] overflow-y-auto scrollbar-thin">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="p-2 bg-indigo-600 text-white rounded-xl shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`p-3.5 rounded-2xl text-xs leading-relaxed max-w-[85%] whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none font-medium'
                    : 'bg-slate-900 text-slate-200 border border-slate-800 rounded-tl-none font-sans'
                }`}
              >
                <div className="flex items-center justify-between space-x-4 mb-1 text-[10px] text-slate-400 opacity-80 border-b border-slate-800/60 pb-1">
                  <span>{msg.role === 'user' ? '提问者 (User)' : `博弈论 AI 专家 (${msg.modelUsed || selectedModel})`}</span>
                  <span>{msg.timestamp}</span>
                </div>
                <div>{msg.content}</div>
              </div>

              {msg.role === 'user' && (
                <div className="p-2 bg-slate-800 text-slate-300 rounded-xl shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isChatLoading && (
            <div className="flex items-center space-x-2 text-xs text-indigo-400 font-mono p-2 bg-slate-900 rounded-xl border border-slate-800 self-start w-fit">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>AI 专家思考生成回答中...</span>
            </div>
          )}
        </div>

        {/* Quick Question Shortcuts */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-bold text-slate-400">快捷提问:</span>
          <button
            onClick={() => handleSendMessage('请解释 Folk Theorem（无名氏定理）临界折现率在重复博弈中的实际作用？')}
            className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] rounded-lg border border-slate-200 transition cursor-pointer"
          >
            💡 折现率临界值解析
          </button>
          <button
            onClick={() => handleSendMessage('面对失误率 5% 的环境，为什么纯粹的 TFT 会陷入连续互殴，应该如何改进？')}
            className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] rounded-lg border border-slate-200 transition cursor-pointer"
          >
            💡 噪声死锁解法
          </button>
          <button
            onClick={() => handleSendMessage('MARL 智能体自博弈时，为什么初期合作率极低，后期会逐步回升？')}
            className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] rounded-lg border border-slate-200 transition cursor-pointer"
          >
            💡 MARL 收敛轨迹
          </button>
        </div>

        {/* Input Field & Send Button */}
        <div className="flex items-center space-x-2 pt-1">
          <input
            type="text"
            value={inputQuestion}
            onChange={(e) => setInputQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={
              apiKey
                ? `用 ${selectedModel} 提问博弈论问题...`
                : '请先配置 API-Key 后发起对话提问...'
            }
            className="flex-1 bg-slate-50 text-xs font-medium px-4 py-2.5 rounded-xl border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
          />

          <button
            onClick={() => handleSendMessage()}
            disabled={isChatLoading || !inputQuestion.trim()}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>发送</span>
          </button>
        </div>
      </div>

      {/* Settings Modal (大模型设置与 API-Key 确认弹窗) */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-5">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    大模型 (LLM) 运行与 API-Key 配置
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    完全基于浏览器前端调用，纯静态部署友好
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsSettingsOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-4 text-xs">
              {/* Option 1: Hand-written API-Key */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-800 flex items-center justify-between">
                  <span className="flex items-center space-x-1">
                    <Key className="w-3.5 h-3.5 text-indigo-600" />
                    <span>1. 手工输入 API-Key:</span>
                  </span>
                  <span className="text-[10px] text-slate-400">仅保存在浏览器本地</span>
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={tempApiKey}
                    onChange={(e) => setTempApiKey(e.target.value)}
                    placeholder="输入 Gemini 或 DeepSeek API Key..."
                    className="w-full bg-slate-50 text-xs font-mono px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Option 2: Select Big Models */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-800 flex items-center space-x-1">
                  <Cpu className="w-3.5 h-3.5 text-indigo-600" />
                  <span>2. 选择大模型引擎:</span>
                </label>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setTempModel('gemini-2.5-flash')}
                    className={`p-3 rounded-xl border text-left flex flex-col justify-between cursor-pointer transition ${
                      tempModel === 'gemini-2.5-flash'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-950 ring-2 ring-indigo-500/20'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="font-extrabold text-xs">Gemini 2.5/3 Flash</div>
                    <div className="text-[10px] text-slate-500 mt-1">Google 高性能博弈分析模型</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTempModel('deepseek-v4-pro')}
                    className={`p-3 rounded-xl border text-left flex flex-col justify-between cursor-pointer transition ${
                      tempModel === 'deepseek-v4-pro'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-950 ring-2 ring-indigo-500/20'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="font-extrabold text-xs">DeepSeek V4 Pro</div>
                    <div className="text-[10px] text-slate-500 mt-1">深度推理博弈对决模型</div>
                  </button>
                </div>
              </div>

              {/* Notice Banner */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <div className="font-bold text-slate-800 flex items-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span> GitHub / 静态部署模式说明:</span>
                </div>
                <p className="leading-relaxed">
                  所有大模型 API 调用均在您的浏览器端直接请求官方 Endpoint，不需要也不依赖任何后端服务。
                </p>
              </div>

              {settingsSuccessNotice && (
                <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 font-bold flex items-center justify-center space-x-1.5 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>3. 大模型与 API-Key 确认成功！</span>
                </div>
              )}
            </div>

            {/* Modal Footer (Option 3: Confirm) */}
            <div className="flex items-center justify-end space-x-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition cursor-pointer"
              >
                取消
              </button>

              <button
                type="button"
                onClick={handleSaveSettings}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-extrabold text-xs shadow-xs transition cursor-pointer flex items-center space-x-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>3. 确认大模型与 API-Key</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
