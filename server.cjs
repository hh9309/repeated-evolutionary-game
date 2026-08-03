var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json({ limit: "10mb" }));
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    return new import_genai.GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  };
  app.post("/api/diagnose", async (req, res) => {
    try {
      const { gameType, roundsLog, metrics, context } = req.body;
      const ai = getGeminiClient();
      if (!ai) {
        return res.json({
          diagnosticText: generateFallbackDiagnostic(metrics, gameType),
          isFallback: true
        });
      }
      const prompt = `\u4F60\u662F\u4E00\u4F4D\u4E13\u6CE8\u4E8E\u535A\u5F08\u8BBA (Game Theory)\u3001\u884C\u4E3A\u7ECF\u6D4E\u5B66\u4E0E\u591A\u667A\u80FD\u4F53\u5F3A\u5316\u5B66\u4E60 (MARL) \u7684\u8D44\u6DF1\u4E13\u5BB6\u8BCA\u65AD\u7CFB\u7EDF\u3002
\u8BF7\u5BF9\u4EE5\u4E0B\u201C\u56DA\u5F92\u56F0\u5883\u4E0E\u91CD\u590D\u535A\u5F08\u5B9E\u9A8C\u5BA4\u201D\u7684\u5BF9\u5C40/\u7B97\u6CD5\u6F14\u5316\u6570\u636E\u8FDB\u884C\u6DF1\u5EA6\u884C\u4E3A\u8BCA\u65AD\uFF1A

\u3010\u535A\u5F08\u573A\u666F\u3011: ${gameType || "\u91CD\u590D\u56DA\u5F92\u56F0\u5883"}
\u3010\u7EDF\u8BA1\u6307\u6807\u3011: 
- \u5408\u4F5C\u7387 (Cooperation Rate): ${metrics?.cooperationRate ?? "N/A"}%
- \u62A5\u590D\u6307\u6570 (Retaliation Index): ${metrics?.retaliationIndex ?? "N/A"}%
- \u5BBD\u5BB9\u5EA6 (Forgiveness Index): ${metrics?.forgivenessIndex ?? "N/A"}%
- \u6311\u8845\u7387 (Provocation Rate): ${metrics?.provocationRate ?? "N/A"}%
- \u5E73\u5747\u6BCF\u8F6E\u6536\u76CA: ${metrics?.avgPayoff ?? "N/A"}
\u3010\u5BF9\u5C40/\u8BAD\u7EC3\u4E0A\u4E0B\u6587\u3011: ${context || "\u6807\u51C6\u91CD\u590D\u535A\u5F08\u5BF9\u51B3"}
\u3010\u6700\u8FD1\u5BF9\u5C40\u8BB0\u5F55\u7247\u6BB5\u3011:
${JSON.stringify(roundsLog?.slice(-15) || [], null, 2)}

\u8BF7\u8F93\u51FA\u4E00\u4EFD\u7B26\u5408\u5B66\u672F\u4E0E\u5B9E\u7528\u517C\u987E\u7684\u8BCA\u65AD\u62A5\u544A\uFF0C\u5305\u542B\u4EE5\u4E0B 4 \u4E2A\u90E8\u5206\uFF1A
1. \u3010\u7B56\u7565\u673A\u5236\u9274\u5B9A\u3011\uFF1A\u660E\u786E\u8BC6\u522B\u73A9\u5BB6/\u667A\u80FD\u4F53\u7684\u535A\u5F08\u6A21\u5F0F\uFF08\u5982\uFF1A\u662F\u5426\u63A5\u8FD1 \u9488\u950B\u76F8\u5BF9TFT\u3001\u51B7\u9177\u89E6\u53D1Grim Trigger\u3001Pavlov/Win-Stay-Lose-Shift \u6216 \u968F\u673A\u6311\u8845\u578B\uFF09\u3002
2. \u3010\u7F3A\u9677\u4E0E\u6F0F\u6D1E\u5206\u6790\u3011\uFF1A\u5206\u6790\u5728\u9762\u5BF9\u7279\u5B9A\u5BF9\u624B\u6216\u566A\u58F0\u73AF\u5883\uFF08Noise/Mistakes\uFF09\u65F6\u5B58\u5728\u7684\u95EE\u9898\uFF08\u5982\uFF1A\u8FC7\u5EA6\u60E9\u7F5A\u3001\u9677\u5165\u6B7B\u9501\u3001\u6613\u88AB\u5229\u7528\u7B49\uFF09\u3002
3. \u3010\u53C2\u6570\u4F18\u5316\u4E0E\u8C03\u6574\u5EFA\u8BAE\u3011\uFF1A\u9488\u5BF9 $\\delta$ (\u6298\u6263\u56E0\u5B50)\u3001$\\alpha$ (\u5B66\u4E60\u7387)\u3001$\\epsilon$ (\u63A2\u7D22\u7387) \u6216\u6536\u76CA\u77E9\u9635\u6743\u91CD\u63D0\u51FA\u5177\u4F53\u7684\u4F18\u5316\u6307\u5BFC\u3002
4. \u3010\u7B56\u7565\u6F14\u5316\u9884\u6D4B\u3011\uFF1A\u9884\u6D4B\u8BE5\u7B56\u7565\u5728\u957F\u671F\u7FA4\u4F53\u6F14\u5316\uFF08Replicator Dynamics\uFF09\u4E2D\u7684\u80DC\u7387\u4E0E\u751F\u6001\u5360\u6709\u7387\u8D8B\u52BF\u3002

\u8BF7\u4EE5 Markdown \u683C\u5F0F\u56DE\u7B54\uFF0C\u8BED\u8A00\u4FDD\u6301\u5B66\u672F\u4E25\u8C28\u4E14\u6613\u4E8E\u7406\u89E3\u3002`;
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt
      });
      return res.json({
        diagnosticText: response.text
      });
    } catch (err) {
      console.error("Gemini API error:", err);
      return res.json({
        diagnosticText: generateFallbackDiagnostic(req.body.metrics, req.body.gameType),
        isFallback: true
      });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}
function generateFallbackDiagnostic(metrics, gameType) {
  const coop = metrics?.cooperationRate ?? 50;
  const ret = metrics?.retaliationIndex ?? 50;
  const forg = metrics?.forgivenessIndex ?? 50;
  return `### \u{1F4CA} \u667A\u80FD\u535A\u5F08\u884C\u4E3A\u5206\u6790\u62A5\u544A (\u4E13\u5BB6\u5206\u6790)

#### 1. \u3010\u7B56\u7565\u673A\u5236\u9274\u5B9A\u3011
\u5F53\u524D\u7B56\u7565\u5728 **${gameType || "\u91CD\u590D\u535A\u5F08"}** \u4E2D\u5C55\u73B0\u51FA **${coop > 70 ? "\u9AD8\u5EA6\u5408\u4F5C\u503E\u5411" : coop < 30 ? "\u653B\u51FB/\u7ADE\u4E89\u5BFC\u5411" : "\u6761\u4EF6\u53CD\u5E94\u4E0E\u7B56\u7565\u5E73\u8861\u578B"}** \u6A21\u5F0F\u3002
- **\u5408\u4F5C\u7387**: ${coop}% | **\u62A5\u590D\u6307\u6570**: ${ret}% | **\u5BBD\u5BB9\u5EA6**: ${forg}%

#### 2. \u3010\u7F3A\u9677\u4E0E\u6F0F\u6D1E\u5206\u6790\u3011
- ${forg < 35 ? "\u26A0\uFE0F **\u5BBD\u5BB9\u5EA6\u8F83\u4F4E**\uFF1A\u9762\u5BF9\u5355\u6B21\u5076\u7136\u80CC\u53DB\uFF08\u5982\u73AF\u5883\u566A\u58F0\uFF09\uFF0C\u5BB9\u6613\u5F15\u53D1\u65E0\u9650\u4E92\u76F8\u80CC\u53DB\u6B7B\u9501\uFF08Retaliatory Lock-in\uFF09\u3002" : "\u2705 **\u5177\u5907\u5BBD\u5BB9\u6062\u590D\u673A\u5236**\uFF1A\u5728\u5BF9\u65B9\u91CD\u65B0\u5408\u4F5C\u540E\u80FD\u53CA\u65F6\u4FEE\u590D\u5408\u4F5C\u5173\u7CFB\u3002"}
- ${ret > 65 ? "\u26A1 **\u60E9\u7F5A\u673A\u5236\u4E25\u5389**\uFF1A\u5177\u5907\u5F3A\u5A01\u6151\u529B\uFF0C\u53EF\u6709\u6548\u9632\u6B62\u5BF9\u624B\u5265\u524A\uFF0C\u4F46\u5728\u6709\u9650\u535A\u5F08\u672B\u671F\u6613\u51FA\u73B0\u672B\u5C3E\u80CC\u53DB\uFF08Endgame Effect\uFF09\u3002" : "\u{1F4A1} **\u60E9\u7F5A\u5F3A\u5EA6\u9002\u4E2D**\uFF1A\u5EFA\u8BAE\u4FDD\u6301\u9002\u5EA6\u5A01\u6151\u529B\u4EE5\u9632\u8303\u5265\u524A\u578B\u7B56\u7565\u3002"}

#### 3. \u3010\u53C2\u6570\u4E0E\u673A\u5236\u4F18\u5316\u5EFA\u8BAE\u3011
1. **\u6298\u6263\u56E0\u5B50 $\\delta$ \u8C03\u6574**\uFF1A\u786E\u4FDD\u6298\u6263\u56E0\u5B50\u6EE1\u8DB3\u6761\u4EF6 $\\delta \\ge \\frac{T - R}{T - P}$ \uFF08\u901A\u5E38\u5EFA\u8BAE $\\delta \\ge 0.67$\uFF09\uFF0C\u4EE5\u7EF4\u6301\u957F\u671F\u5408\u4F5C\u7684\u81EA\u6211\u5B9E\u65BD\u5747\u8861\uFF08Self-enforcing Equilibrium\uFF09\u3002
2. **Q-Learning / MARL \u7B56\u7565\u5FAE\u8C03**\uFF1A\u9002\u5EA6\u964D\u4F4E\u8870\u51CF\u540E\u7684\u63A2\u7D22\u7387 $\\epsilon$\uFF0C\u907F\u514D\u5728\u540E\u8BAD\u7EC3\u9636\u6BB5\u56E0\u65E0\u610F\u4E49\u968F\u673A\u52A8\u4F5C\u7834\u574F\u5DF2\u5EFA\u7ACB\u7684\u535A\u5F08\u9ED8\u5951\u3002

#### 4. \u3010\u7FA4\u843D\u6F14\u5316\u9884\u6D4B\u3011
\u5728\u963F\u514B\u585E\u5C14\u7F57\u5FB7\u7FA4\u843D\u6F14\u5316\u4E2D\uFF0C\u7C7B\u4F3C\u7B56\u7565\u5728\u5168\u80CC\u53DB\u7FA4\u4F53\u4E2D\u80FD\u901A\u8FC7\u4E0E\u540C\u7C7B\u5408\u4F5C\u5FEB\u901F\u79EF\u7D2F\u4F18\u52BF\uFF0C\u9884\u8BA1\u5C06\u5728 15-25 \u4EE3\u5185\u8FBE\u5230\u751F\u6001\u4F18\u52BF\u5360\u6BD4\uFF08>60%\uFF09\u3002`;
}
startServer();
//# sourceMappingURL=server.cjs.map
