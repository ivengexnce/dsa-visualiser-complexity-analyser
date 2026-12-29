import React, { useState, useEffect, useRef } from 'react';
import { generateRandomArray, getBubbleSortSteps, getQuickSortSteps, SortStep } from '../algorithms/sorting';
import { Play, RotateCcw, Zap } from 'lucide-react';

export const SortingVisualizer: React.FC = () => {
  const [arraySize, setArraySize] = useState(30);
  const [speed, setSpeed] = useState(25);
  const [selectedAlgo, setSelectedAlgo] = useState<'bubble' | 'quick'>('quick');
  const [useMedian3, setUseMedian3] = useState(true);
  const [array, setArray] = useState<number[]>([]);
  const [currentStep, setCurrentStep] = useState<SortStep | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const stepsRef = useRef<SortStep[]>([]);
  const stepIdxRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);

  const resetArray = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsPlaying(false);
    const newArr = generateRandomArray(arraySize);
    setArray(newArr);
    setCurrentStep({
      array: newArr,
      comparing: [],
      swapping: [],
      sortedIndices: [],
      operations: 0,
    });
  };

  useEffect(() => {
    resetArray();
  }, [arraySize]);

  const startSort = () => {
    if (isPlaying) return;

    if (selectedAlgo === 'bubble') {
      stepsRef.current = getBubbleSortSteps(array);
    } else {
      stepsRef.current = getQuickSortSteps(array, useMedian3);
    }

    stepIdxRef.current = 0;
    setIsPlaying(true);

    timerRef.current = window.setInterval(() => {
      if (stepIdxRef.current < stepsRef.current.length) {
        setCurrentStep(stepsRef.current[stepIdxRef.current]);
        stepIdxRef.current++;
      } else {
        if (timerRef.current) clearInterval(timerRef.current);
        setIsPlaying(false);
      }
    }, speed);
  };

  const activeArray = currentStep ? currentStep.array : array;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <button
            onClick={startSort}
            disabled={isPlaying}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-sm font-medium transition"
          >
            <Play className="w-4 h-4 fill-current" />
            Sort Array
          </button>
          <button
            onClick={resetArray}
            disabled={isPlaying}
            className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition"
          >
            <RotateCcw className="w-4 h-4" />
            New Array
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <label className="flex items-center gap-2">
            <span className="text-slate-400">Algorithm:</span>
            <select
              value={selectedAlgo}
              onChange={(e) => setSelectedAlgo(e.target.value as any)}
              disabled={isPlaying}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-white"
            >
              <option value="quick">Quick Sort O(n log n)</option>
              <option value="bubble">Bubble Sort O(n²)</option>
            </select>
          </label>

          {selectedAlgo === 'quick' && (
            <label className="flex items-center gap-2 text-indigo-300">
              <input
                type="checkbox"
                checked={useMedian3}
                onChange={(e) => setUseMedian3(e.target.checked)}
                disabled={isPlaying}
                className="rounded bg-slate-950 text-indigo-600"
              />
              Median-of-3 Pivot
            </label>
          )}

          <label className="flex items-center gap-2">
            <span className="text-slate-400">Size ({arraySize}):</span>
            <input
              type="range"
              min="10"
              max="80"
              value={arraySize}
              onChange={(e) => setArraySize(Number(e.target.value))}
              disabled={isPlaying}
              className="w-24 accent-indigo-500"
            />
          </label>

          <label className="flex items-center gap-2">
            <span className="text-slate-400">Speed ({speed}ms):</span>
            <input
              type="range"
              min="5"
              max="150"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              disabled={isPlaying}
              className="w-24 accent-indigo-500"
            />
          </label>
        </div>
      </div>

      {/* Array Bars Visualization Canvas */}
      <div className="h-64 flex items-end justify-center gap-1 bg-slate-950 p-4 rounded-xl border border-slate-800/80">
        {activeArray.map((val, idx) => {
          let color = 'bg-indigo-500/80';
          if (currentStep?.sortedIndices.includes(idx)) {
            color = 'bg-emerald-500';
          } else if (currentStep?.swapping.includes(idx)) {
            color = 'bg-rose-500';
          } else if (currentStep?.comparing.includes(idx)) {
            color = 'bg-amber-400';
          }

          return (
            <div
              key={idx}
              style={{ height: `${val}%` }}
              className={`flex-1 rounded-t-sm transition-all duration-75 ${color}`}
              title={`Val: ${val}`}
            />
          );
        })}
      </div>

      {/* Metrics Banner */}
      <div className="flex justify-between items-center bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono">
        <div className="flex gap-4">
          <span className="flex items-center gap-1.5 text-amber-400">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span> Comparing
          </span>
          <span className="flex items-center gap-1.5 text-rose-400">
            <span className="w-2 h-2 rounded-full bg-rose-400"></span> Swapping
          </span>
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Sorted
          </span>
        </div>
        <div className="flex items-center gap-4 text-slate-300">
          <span>Operations: <strong className="text-white">{currentStep?.operations || 0}</strong></span>
          <span>Time: <strong className="text-indigo-400">{selectedAlgo === 'quick' ? 'O(n log n)' : 'O(n²)'}</strong></span>
        </div>
      </div>
    </div>
  );
};
