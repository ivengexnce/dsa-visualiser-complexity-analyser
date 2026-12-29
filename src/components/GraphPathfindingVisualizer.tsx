import React, { useState, useCallback } from 'react';
import { Play, RotateCcw, Grid, Sparkles } from 'lucide-react';

type Algo = 'bfs' | 'dijkstra' | 'astar';
type CellState = 'empty' | 'wall' | 'start' | 'end' | 'visited' | 'path';

const ROWS = 14;
const COLS = 24;
const START: [number, number] = [2, 2];
const END: [number, number] = [11, 21];

function createEmptyGrid(): CellState[][] {
  const g: CellState[][] = Array.from({ length: ROWS }, () => Array(COLS).fill('empty'));
  g[START[0]][START[1]] = 'start';
  g[END[0]][END[1]] = 'end';
  return g;
}

class MinHeap<T extends { f: number }> {
  private data: T[] = [];
  get size(): number { return this.data.length; }
  push(val: T): void {
    this.data.push(val);
    let i = this.data.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.data[p].f <= this.data[i].f) break;
      [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
      i = p;
    }
  }
  pop(): T | undefined {
    if (this.data.length === 0) return undefined;
    const top = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      let i = 0;
      while (true) {
        let smallest = i;
        const l = 2 * i + 1, r = 2 * i + 2;
        if (l < this.data.length && this.data[l].f < this.data[smallest].f) smallest = l;
        if (r < this.data.length && this.data[r].f < this.data[smallest].f) smallest = r;
        if (smallest === i) break;
        [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
        i = smallest;
      }
    }
    return top;
  }
}

export const GraphPathfindingVisualizer: React.FC = () => {
  const [grid, setGrid] = useState<CellState[][]>(() => createEmptyGrid());
  const [algo, setAlgo] = useState<Algo>('astar');
  const [running, setRunning] = useState(false);
  const [metrics, setMetrics] = useState<{ visited: number; pathLen: number; ms: string } | null>(null);

  const toggleWall = (r: number, c: number) => {
    if (running) return;
    if ((r === START[0] && c === START[1]) || (r === END[0] && c === END[1])) return;
    setGrid(prev => prev.map((row, ri) => row.map((cell, ci) => (ri === r && ci === c ? (cell === 'wall' ? 'empty' : 'wall') : cell))));
  };

  const generateMaze = () => {
    if (running) return;
    const g = createEmptyGrid();
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if ((r === START[0] && c === START[1]) || (r === END[0] && c === END[1])) continue;
        if (Math.random() < 0.26) g[r][c] = 'wall';
      }
    }
    setGrid(g);
    setMetrics(null);
  };

  const clearPath = useCallback(() => {
    setGrid(prev => prev.map(row => row.map(c => (c === 'visited' || c === 'path' ? 'empty' : c))));
    setMetrics(null);
  }, []);

  const runSearch = async () => {
    if (running) return;
    setRunning(true);
    const work = grid.map(row => row.map(c => (c === 'visited' || c === 'path' ? 'empty' : c)));
    setGrid(work);

    const t0 = performance.now();
    const key = (r: number, c: number) => `${r},${c}`;
    const dist = new Map<string, number>([[key(START[0], START[1]), 0]]);
    const parent = new Map<string, [number, number]>();
    const visitedOrder: [number, number][] = [];
    const seen = new Set<string>();
    const heap = new MinHeap<{ r: number; c: number; f: number }>();
    const bfsQueue: { r: number; c: number; f: number }[] = [];
    if (algo === 'bfs') bfsQueue.push({ r: START[0], c: START[1], f: 0 });
    else heap.push({ r: START[0], c: START[1], f: 0 });

    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let found = false;

    while ((algo === 'bfs' ? bfsQueue.length : heap.size) > 0) {
      const curr = (algo === 'bfs' ? bfsQueue.shift() : heap.pop())!;
      const ck = key(curr.r, curr.c);
      if (seen.has(ck)) continue;
      seen.add(ck);
      visitedOrder.push([curr.r, curr.c]);

      if (curr.r === END[0] && curr.c === END[1]) {
        found = true;
        break;
      }

      const gCurr = dist.get(ck) ?? 0;
      for (const [dr, dc] of dirs) {
        const nr = curr.r + dr;
        const nc = curr.c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        if (work[nr][nc] === 'wall') continue;
        const nk = key(nr, nc);
        const ng = gCurr + 1;
        if (!dist.has(nk) || ng < dist.get(nk)!) {
          dist.set(nk, ng);
          parent.set(nk, [curr.r, curr.c]);
          const h = algo === 'astar' ? Math.abs(END[0] - nr) + Math.abs(END[1] - nc) : 0;
          const node = { r: nr, c: nc, f: ng + h };
          if (algo === 'bfs') bfsQueue.push(node);
          else heap.push(node);
        }
      }
    }

    const elapsed = (performance.now() - t0).toFixed(2);
    const path: [number, number][] = [];
    if (found) {
      let cur: [number, number] | undefined = END;
      while (cur && !(cur[0] === START[0] && cur[1] === START[1])) {
        path.push(cur);
        cur = parent.get(key(cur[0], cur[1]));
      }
      path.reverse();
    }

    for (const [vr, vc] of visitedOrder) {
      if ((vr === START[0] && vc === START[1]) || (vr === END[0] && vc === END[1])) continue;
      setGrid(prev => prev.map((row, ri) => row.map((cell, ci) => (ri === vr && ci === vc ? 'visited' : cell))));
      await new Promise(res => setTimeout(res, 6));
    }
    for (const [pr, pc] of path) {
      if (pr === END[0] && pc === END[1]) continue;
      setGrid(prev => prev.map((row, ri) => row.map((cell, ci) => (ri === pr && ci === pc ? 'path' : cell))));
      await new Promise(res => setTimeout(res, 14));
    }

    setMetrics({ visited: visitedOrder.length, pathLen: path.length, ms: elapsed });
    setRunning(false);
  };

  const cellColor = (c: CellState) => {
    switch (c) {
      case 'start': return 'bg-emerald-500 border-emerald-400';
      case 'end': return 'bg-rose-500 border-rose-400';
      case 'wall': return 'bg-slate-600 border-slate-500';
      case 'visited': return 'bg-indigo-600/60 border-indigo-500/40';
      case 'path': return 'bg-amber-400 border-amber-300';
      default: return 'bg-slate-900 border-slate-800 hover:bg-slate-800';
    }
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Grid className="w-4 h-4 text-indigo-400" /> Graph Pathfinding (BFS · Dijkstra · A* Search)
          </h2>
          <p className="text-xs text-slate-400">Click cells to toggle walls. Green = Start, Red = Target, Amber = Shortest Path.</p>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <select
            value={algo}
            onChange={(e) => setAlgo(e.target.value as Algo)}
            disabled={running}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200"
          >
            <option value="astar">A* Search (Manhattan)</option>
            <option value="dijkstra">Dijkstra's Algorithm</option>
            <option value="bfs">Breadth-First Search (BFS)</option>
          </select>
          <button
            onClick={generateMaze}
            disabled={running}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" /> Random Walls
          </button>
          <button
            onClick={clearPath}
            disabled={running}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear Path
          </button>
          <button
            onClick={runSearch}
            disabled={running}
            className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white flex items-center gap-1"
          >
            <Play className="w-3.5 h-3.5" /> {running ? 'Running...' : 'Visualize'}
          </button>
        </div>
      </div>

      {metrics && (
        <div className="flex flex-wrap gap-4 text-xs font-mono bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5">
          <span className="text-indigo-400">Nodes Explored: {metrics.visited}</span>
          <span className="text-amber-400">Shortest Path: {metrics.pathLen || 'Unreachable'}</span>
          <span className="text-emerald-400">Compute Time: {metrics.ms} ms</span>
        </div>
      )}

      <div
        className="grid gap-1 mx-auto w-fit p-2 bg-slate-950 rounded-xl border border-slate-800"
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
      >
        {grid.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              onClick={() => toggleWall(r, c)}
              className={`w-5 h-5 sm:w-6 sm:h-6 rounded border transition ${cellColor(cell)}`}
              aria-label={`Grid cell ${r},${c}`}
            />
          ))
        )}
      </div>
    </div>
  );
};
