/**
 * @license
 * Repeated Games Lab (囚徒困境与重复博弈实验室)
 */

import React, { useState } from 'react';
import { PayoffMatrix } from './types';
import { Navbar } from './components/Navbar';
import { Module1ClassicModel } from './components/Module1ClassicModel';
import { Module2StrategySandbox } from './components/Module2StrategySandbox';
import { Module3MARLSandbox } from './components/Module3MARLSandbox';
import { Module4EvolutionarySim } from './components/Module4EvolutionarySim';
import { Module5CaseStudies } from './components/Module5CaseStudies';
import { Module6CodeEngine } from './components/Module6CodeEngine';
import { Module7AIDiagnostics } from './components/Module7AIDiagnostics';
import { Module8ReportExport } from './components/Module8ReportExport';
import { Module9KnowledgeGuide } from './components/Module9KnowledgeGuide';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<number>(1);
  const [matrix, setMatrix] = useState<PayoffMatrix>({
    T: 5,
    R: 3,
    P: 1,
    S: 0,
  });
  const [discountFactor, setDiscountFactor] = useState<number>(0.95);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans selection:bg-indigo-500 selection:text-white flex flex-col">
      {/* Top Header Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        matrix={matrix}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {activeTab === 1 && (
              <Module1ClassicModel
                matrix={matrix}
                setMatrix={setMatrix}
                discountFactor={discountFactor}
                setDiscountFactor={setDiscountFactor}
              />
            )}

            {activeTab === 2 && (
              <Module2StrategySandbox
                matrix={matrix}
                discountFactor={discountFactor}
              />
            )}

            {activeTab === 3 && <Module3MARLSandbox matrix={matrix} />}

            {activeTab === 4 && (
              <Module4EvolutionarySim
                matrix={matrix}
                discountFactor={discountFactor}
                setDiscountFactor={setDiscountFactor}
              />
            )}

            {activeTab === 5 && <Module5CaseStudies />}

            {activeTab === 6 && <Module6CodeEngine matrix={matrix} />}

            {activeTab === 7 && <Module7AIDiagnostics />}

            {activeTab === 8 && (
              <Module8ReportExport
                matrix={matrix}
                discountFactor={discountFactor}
              />
            )}

            {activeTab === 9 && (
              <Module9KnowledgeGuide onSelectTab={setActiveTab} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-4 text-xs text-center">
        <div className="max-w-7xl mx-auto px-4">
          囚徒困境与重复博弈实验室 (Repeated Games Lab) &copy; 2026 | 基于博弈论与多智能体强化学习 (MARL)
        </div>
      </footer>
    </div>
  );
}
