import React, { useState } from 'react';
import {
  Grid,
  Swords,
  BrainCircuit,
  Users,
  Briefcase,
  Code,
  Sparkles,
  FileText,
  FlaskConical,
  Compass,
  BookOpen,
} from 'lucide-react';
import { PayoffMatrix } from '../types';
import { KnowledgeGuideDrawer } from './KnowledgeGuideDrawer';

interface NavbarProps {
  activeTab: number;
  setActiveTab: (tab: number) => void;
  matrix: PayoffMatrix;
}

export const NAV_ITEMS = [
  { id: 1, label: '1. 经典模型', icon: Grid, short: '模型矩阵' },
  { id: 2, label: '2. 策略对决', icon: Swords, short: '策略沙盒' },
  { id: 3, label: '3. 强化学习', icon: BrainCircuit, short: 'MARL训练' },
  { id: 4, label: '4. 演化模拟', icon: Users, short: '群落动态' },
  { id: 5, label: '5. 经典案例', icon: Briefcase, short: '商业地缘' },
  { id: 6, label: '6. 代码引擎', icon: Code, short: 'Python代码' },
  { id: 7, label: '7. AI 行为诊断', icon: Sparkles, short: '智能诊断' },
  { id: 8, label: '8. 实验报告', icon: FileText, short: '报告导出' },
  { id: 9, label: '9. 知识导引', icon: Compass, short: '知识导引' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  matrix,
}) => {
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  return (
    <header className="bg-slate-900 text-slate-100 border-b border-slate-800 sticky top-0 z-50 shadow-md">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-600/30 rounded-lg border border-indigo-500/40 text-indigo-400">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold text-slate-50 tracking-wide">
                  囚徒困境与重复博弈实验室
                </h1>
                <span className="px-2 py-0.5 text-xs font-semibold bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30">
                  Repeated Games Lab
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                博弈论、策略对决、多智能体强化学习 (MARL) & 复制者群落演化
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Quick Matrix Badge */}
            <div className="hidden md:flex items-center space-x-3 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/60 text-xs text-slate-300">
              <span className="text-slate-400 font-medium">当前矩阵:</span>
              <div className="flex items-center space-x-2 font-mono">
                <span className="bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30">
                  R={matrix.R}
                </span>
                <span className="bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30">
                  T={matrix.T}
                </span>
                <span className="bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded border border-rose-500/30">
                  P={matrix.P}
                </span>
                <span className="bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded border border-slate-600">
                  S={matrix.S}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sliced Navigation Tabs */}
      <div className="bg-slate-950/80 border-t border-slate-800/80 px-4 sm:px-6 lg:px-8 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto flex space-x-1 py-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`tab-btn-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2 px-3 py-2 text-xs font-medium rounded-md whitespace-nowrap transition-all duration-150 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-400/50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-200' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Knowledge Guide Drawer Component */}
      <KnowledgeGuideDrawer
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        onSelectTab={setActiveTab}
      />
    </header>
  );
};

