import React, { useState } from 'react';
import { SortingVisualizer } from './components/SortingVisualizer';
import { EmpiricalChart } from './components/EmpiricalChart';
import { KnapsackVisualizer } from './components/KnapsackVisualizer';
import { GraphPathfindingVisualizer } from './components/GraphPathfindingVisualizer';
import { BarChart3, GitFork, Cpu } from 'lucide-react';

export const App: React.FC = () => {
  const [tab, setTab] = useState<'sorting' | 'empirical' | 'knapsack' | 'graph'>('sorting');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-base font-bold text-white flex items-center gap-2">
            ⚡ DSA Visualiser & Complexity Analyser
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-400 border border-indigo-800 font-mono">
              Theoretical vs Empirical
            </span>
          </h1>
          <p className="text-xs text-slate-400">Sorting • Graph Iterative Traversals • DP Knapsack • Chart.js</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setTab('sorting')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${tab === 'sorting' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
          >
            Sorting Steps
          </button>
          <button
            onClick={() => setTab('empirical')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${tab === 'empirical' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
          >
            Big-O Curves
          </button>
          <button
            onClick={() => setTab('knapsack')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${tab === 'knapsack' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
          >
            0/1 Knapsack DP
          </button>
          <button
            onClick={() => setTab('graph')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${tab === 'graph' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
          >
            Graph Pathfinding
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-6 space-y-6">
        {tab === 'sorting' && <SortingVisualizer />}
        {tab === 'empirical' && <EmpiricalChart />}
        {tab === 'knapsack' && <KnapsackVisualizer />}
        {tab === 'graph' && <GraphPathfindingVisualizer />}
      </main>
    </div>
  );
};

export default App;
