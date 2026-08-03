import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  X,
  Compass,
  ArrowRight,
  Calculator,
  Lightbulb,
} from 'lucide-react';
import { MathTex, MathText } from './MathTex';
import { ALL_KNOWLEDGE_SLICES } from './Module9KnowledgeGuide';

interface KnowledgeGuideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tabId: number) => void;
}

export const KnowledgeGuideDrawer: React.FC<KnowledgeGuideDrawerProps> = ({
  isOpen,
  onClose,
  onSelectTab,
}) => {
  const [activeSliceId, setActiveSliceId] = useState<number>(1);
  const activeSlice =
    ALL_KNOWLEDGE_SLICES.find((s) => s.id === activeSliceId) || ALL_KNOWLEDGE_SLICES[0];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50"
          />

          {/* Sliced Guide Modal/Drawer Panel */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-x-4 top-12 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:top-16 md:w-[920px] max-h-[88vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl z-50 text-slate-100 flex flex-col overflow-hidden"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
                  <Compass className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-base font-bold text-white tracking-wide">
                      博弈论与重复博弈 知识导引切片全景
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400">
                    贯穿 8 大实验模块的核心定理公理、推导与交互仿真速查
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Slices Navigation Tab Pills Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
                {ALL_KNOWLEDGE_SLICES.map((slice) => {
                  const Icon = slice.icon;
                  const isSelected = activeSliceId === slice.id;
                  return (
                    <button
                      key={slice.id}
                      onClick={() => setActiveSliceId(slice.id)}
                      className={`p-2 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500/20 border-amber-500 text-white shadow-md ring-1 ring-amber-400/50'
                          : 'bg-slate-800/40 hover:bg-slate-800 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <Icon
                          className={`w-3.5 h-3.5 ${
                            isSelected ? 'text-amber-300' : 'text-slate-400'
                          }`}
                        />
                        <span className="text-[8px] font-mono bg-slate-950 px-1 py-0.2 rounded text-slate-400">
                          {slice.id}
                        </span>
                      </div>
                      <div className="text-[10px] font-bold truncate">
                        {slice.title.split(':')[0]}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Slice Highlight Card */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-mono text-amber-300 bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                        {activeSlice.tag}
                      </span>
                      <span className="text-xs text-slate-400">
                        {activeSlice.moduleName}
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-white mt-1">{activeSlice.title}</h4>
                  </div>

                  <button
                    onClick={() => {
                      onSelectTab(activeSlice.tabId);
                      onClose();
                    }}
                    className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl transition shadow-sm cursor-pointer self-start sm:self-auto"
                  >
                    <span>直达 {activeSlice.moduleName}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* KaTeX Formula Box */}
                <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 flex flex-col items-center justify-center text-emerald-300">
                  <div className="text-[10px] font-sans uppercase tracking-widest text-slate-400 mb-1 flex items-center space-x-1">
                    <Calculator className="w-3.5 h-3.5 text-emerald-400" />
                    <span>核心 KaTeX 定理公式:</span>
                  </div>
                  <div className="text-base sm:text-lg font-bold py-1">
                    <MathTex tex={activeSlice.coreFormula} inline={false} />
                  </div>
                </div>

                {/* Summary & Points */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-2">
                    <div className="font-bold text-amber-300 flex items-center space-x-1.5">
                      <BookOpen className="w-4 h-4 text-amber-400" />
                      <span>精炼原理解析</span>
                    </div>
                    <div className="text-slate-300 leading-relaxed">
                      <MathText text={activeSlice.summary} />
                    </div>
                  </div>

                  <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-2">
                    <div className="font-bold text-emerald-300 flex items-center space-x-1.5">
                      <Lightbulb className="w-4 h-4 text-emerald-400" />
                      <span>核心推导要点</span>
                    </div>
                    <ul className="space-y-1.5 text-slate-300">
                      {activeSlice.keyPoints.map((pt, i) => (
                        <li key={i} className="flex items-start space-x-1.5">
                          <span className="text-emerald-400 font-bold">•</span>
                          <span>
                            <MathText text={pt} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Quick Jump Buttons Footer Grid */}
              <div className="border-t border-slate-800 pt-3 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-bold text-slate-200">
                    博弈论全景图谱模块快速直达 (Quick Jump to Module)
                  </span>
                  <span className="text-[10px]">点击跳转至对应模块</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {ALL_KNOWLEDGE_SLICES.slice(0, 8).map((slice) => (
                    <button
                      key={slice.id}
                      onClick={() => {
                        onSelectTab(slice.tabId);
                        onClose();
                      }}
                      className="p-2 bg-slate-950 hover:bg-slate-800 rounded-lg border border-slate-800 text-left cursor-pointer transition flex items-center justify-between"
                    >
                      <span className="text-indigo-300 font-bold text-[11px] truncate">
                        {slice.moduleName}
                      </span>
                      <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/80 text-xs text-slate-400 flex items-center justify-between">
              <span>Repeated Games Lab &copy; 2026 知识导引切片引擎</span>
              <button
                onClick={onClose}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs transition cursor-pointer"
              >
                关闭导引
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
