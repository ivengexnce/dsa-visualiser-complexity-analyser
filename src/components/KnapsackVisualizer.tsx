import React, { useState } from 'react';

export const KnapsackVisualizer: React.FC = () => {
  const items = [
    { name: 'Item 1', w: 2, v: 3 },
    { name: 'Item 2', w: 3, v: 4 },
    { name: 'Item 3', w: 4, v: 5 },
    { name: 'Item 4', w: 5, v: 8 },
  ];
  const capacity = 7;

  // Compute 0/1 Knapsack DP Table
  const n = items.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const { w, v } = items[i - 1];
    for (let c = 0; c <= capacity; c++) {
      if (w <= c) {
        dp[i][c] = Math.max(dp[i - 1][c], v + dp[i - 1][c - w]);
      } else {
        dp[i][c] = dp[i - 1][c];
      }
    }
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-base font-bold text-white">0/1 Knapsack Dynamic Programming Table</h3>
          <p className="text-xs text-slate-400">Time Complexity: O(nW) • Space Complexity: O(nW)</p>
        </div>
        <div className="text-xs font-mono bg-indigo-950 text-indigo-300 border border-indigo-800 px-3 py-1.5 rounded-lg">
          Max Value: {dp[n][capacity]}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-center text-xs font-mono">
          <thead>
            <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <th className="p-2 text-left">Item (w, v)</th>
              {Array.from({ length: capacity + 1 }, (_, w) => (
                <th key={w} className="p-2">Cap {w}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {dp.map((row, i) => (
              <tr key={i} className="hover:bg-slate-800/50">
                <td className="p-2 text-left text-slate-300 font-sans">
                  {i === 0 ? 'Base State (0)' : `${items[i - 1].name} (w:${items[i - 1].w}, v:${items[i - 1].v})`}
                </td>
                {row.map((val, c) => (
                  <td key={c} className={`p-2 ${i === n && c === capacity ? 'bg-emerald-950 text-emerald-400 font-bold' : 'text-slate-300'}`}>
                    {val}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
