
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Chessboard from './components/Chessboard';
import { solveNQueensGenerator, findAllSolutions } from './services/nQueensSolver';
import { SolverStep } from './types';

const JAVA_CODE = `import java.util.*;

class Solution {

    private void solve(
            int col,
            char[][] board,
            List<List<String>> ans,
            int[] leftRow,
            int[] lowerDiagonal,
            int[] upperDiagonal,
            int n
    ) {

        // Base case: all columns filled
        if (col == n) {
            List<String> temp = new ArrayList<>();
            for (int i = 0; i < n; i++) {
                temp.add(new String(board[i]));
            }
            ans.add(temp);
            return;
        }

        // Try placing queen in each row of current column
        for (int row = 0; row < n; row++) {

            if (leftRow[row] == 0 &&
                lowerDiagonal[row + col] == 0 &&
                upperDiagonal[n - 1 + col - row] == 0) {

                // Place queen
                board[row][col] = 'Q';
                leftRow[row] = 1;
                lowerDiagonal[row + col] = 1;
                upperDiagonal[n - 1 + col - row] = 1;

                // Recurse
                solve(col + 1, board, ans, leftRow, lowerDiagonal, upperDiagonal, n);

                // Backtrack
                board[row][col] = '.';
                leftRow[row] = 0;
                lowerDiagonal[row + col] = 0;
                upperDiagonal[n - 1 + col - row] = 0;
            }
        }
    }

    public List<List<String>> solveNQueens(int n) {

        List<List<String>> ans = new ArrayList<>();

        char[][] board = new char[n][n];
        for (int i = 0; i < n; i++) {
            Arrays.fill(board[i], '.');
        }

        int[] leftRow = new int[n];
        int[] lowerDiagonal = new int[2 * n - 1];
        int[] upperDiagonal = new int[2 * n - 1];

        solve(0, board, ans, leftRow, lowerDiagonal, upperDiagonal, n);

        return ans;
    }
}`;

const App: React.FC = () => {
  const [n, setN] = useState<number>(8);
  const [boardState, setBoardState] = useState<SolverStep>({
    board: new Array(8).fill(-1),
    currentRow: -1,
    currentCol: -1,
    status: 'none'
  });
  const [speed, setSpeed] = useState<number>(450);
  const [isSolving, setIsSolving] = useState<boolean>(false);
  const [solutions, setSolutions] = useState<number[][]>([]);
  const [currentSolutionIndex, setCurrentSolutionIndex] = useState<number>(-1);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  
  const generatorRef = useRef<Generator<SolverStep> | null>(null);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const reset = useCallback(() => {
    setIsSolving(false);
    if (timerRef.current) clearInterval(timerRef.current);
    generatorRef.current = null;
    startTimeRef.current = null;
    setElapsedTime(0);
    setBoardState({
      board: new Array(n).fill(-1),
      currentRow: -1,
      currentCol: -1,
      status: 'none'
    });
    setSolutions([]);
    setCurrentSolutionIndex(-1);
  }, [n]);

  const startSolving = () => {
    if (!generatorRef.current) {
      generatorRef.current = solveNQueensGenerator(n);
      startTimeRef.current = Date.now();
    }
    setIsSolving(true);
  };

  const pauseSolving = () => {
    setIsSolving(false);
  };

  const stepForward = useCallback(() => {
    if (!generatorRef.current) {
      generatorRef.current = solveNQueensGenerator(n);
      startTimeRef.current = Date.now();
    }
    const next = generatorRef.current.next();
    
    if (startTimeRef.current) {
      setElapsedTime(Date.now() - startTimeRef.current);
    }

    if (next.done) {
      setIsSolving(false);
      return;
    }
    setBoardState(next.value);
    
    if (next.value.status === 'success') {
      const found = next.value.board;
      setSolutions(prev => {
        const exists = prev.some(s => s.every((val, idx) => val === found[idx]));
        if (!exists) return [...prev, found];
        return prev;
      });
    }
  }, [n]);

  useEffect(() => {
    if (isSolving) {
      timerRef.current = window.setInterval(stepForward, 501 - speed);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isSolving, speed, stepForward]);

  const handleNChange = (val: number) => {
    const num = Math.min(Math.max(val, 4), 14);
    setN(num);
    reset();
  };

  const showAllSolutions = () => {
    reset();
    const t0 = performance.now();
    const all = findAllSolutions(n);
    const t1 = performance.now();
    setElapsedTime(t1 - t0);
    setSolutions(all);
    if (all.length > 0) {
      setCurrentSolutionIndex(0);
      setBoardState({
        board: all[0],
        currentRow: -1,
        currentCol: -1,
        status: 'success'
      });
    }
  };

  const navigateSolution = (dir: number) => {
    if (solutions.length === 0) return;
    let nextIdx = currentSolutionIndex + dir;
    if (nextIdx < 0) nextIdx = solutions.length - 1;
    if (nextIdx >= solutions.length) nextIdx = 0;
    setCurrentSolutionIndex(nextIdx);
    setBoardState({
      board: solutions[nextIdx],
      currentRow: -1,
      currentCol: -1,
      status: 'success'
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 lg:p-8 flex flex-col items-center overflow-x-hidden">
      <header className="max-w-7xl w-full text-center mb-8 animate-fade-in">
        <h1 className="text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-sky-400 via-emerald-400 to-indigo-500 mb-2 tracking-tight">
          N-Queens Visualizer
        </h1>
        <p className="text-slate-400 text-base font-medium">
          Watching column-by-column backtracking in real-time.
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 max-w-[1600px] w-full items-start">
        
        {/* Left Side: Java Reference Code */}
        <section className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 shadow-2xl xl:col-span-1 h-[650px] flex flex-col group animate-fade-in" style={{animationDelay: '0.1s'}}>
          <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-sky-400">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
              <h3 className="font-bold uppercase tracking-widest text-[10px]">Algorithm Reference</h3>
            </div>
            <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400 font-mono">Solution.java</span>
          </div>
          <div className="flex-1 overflow-auto custom-scrollbar bg-slate-950/80 rounded-xl p-4 font-mono text-[10px] leading-relaxed relative border border-slate-800 shadow-inner">
            <pre className="text-slate-300 whitespace-pre">{JAVA_CODE}</pre>
          </div>
        </section>

        {/* Center: Configuration & The Board */}
        <section className="xl:col-span-2 flex flex-col items-center space-y-6 animate-fade-in" style={{animationDelay: '0.2s'}}>
          
          <div className="w-full bg-slate-900/40 p-5 rounded-2xl border border-slate-800 backdrop-blur-sm grid grid-cols-1 md:grid-cols-2 gap-6 shadow-xl">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Board size</label>
                <span className="bg-sky-500/10 text-sky-400 px-2 py-0.5 rounded-full font-mono font-bold text-sm">{n}×{n}</span>
              </div>
              <input 
                type="range" min="4" max="14" value={n} 
                onChange={(e) => handleNChange(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
              />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Delay (ms)</label>
                <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-mono font-bold text-sm">{501 - speed}ms</span>
              </div>
              <input 
                type="range" min="10" max="500" value={speed} 
                onChange={(e) => setSpeed(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
            </div>
          </div>

          <div className="relative p-3 bg-slate-900/40 rounded-xl border border-slate-800 shadow-2xl">
             <Chessboard 
              n={n} 
              queens={boardState.board} 
              currentRow={boardState.currentRow}
              currentCol={boardState.currentCol}
              status={boardState.status}
            />
            {boardState.status === 'success' && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                 <div className="bg-emerald-500/90 text-slate-950 text-xs font-black px-6 py-2 rounded-full shadow-[0_0_30px_rgba(16,185,129,0.5)] animate-bounce tracking-[0.2em] uppercase ring-4 ring-slate-950 whitespace-nowrap">
                   Solution Found!
                 </div>
              </div>
            )}
          </div>
          
          <div className="flex flex-wrap justify-center gap-3 w-full">
            <button 
              onClick={isSolving ? pauseSolving : startSolving}
              className={`flex-1 min-w-[140px] py-3 px-6 rounded-xl font-black text-xs uppercase tracking-widest transition-all transform active:scale-95 shadow-xl ${
                isSolving 
                ? 'bg-rose-500 hover:bg-rose-400 text-white' 
                : 'bg-gradient-to-r from-emerald-500 to-sky-500 hover:brightness-110 text-slate-950'
              }`}
            >
              {isSolving ? 'Pause' : 'Visualize'}
            </button>
            <button 
              onClick={stepForward} 
              disabled={isSolving}
              className="py-3 px-6 bg-slate-800 hover:bg-slate-700 text-white rounded-xl border border-slate-700 disabled:opacity-30 transition-all font-bold text-xs uppercase tracking-widest"
            >
              Step
            </button>
            <button 
              onClick={reset}
              className="py-3 px-6 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-slate-800 transition-all font-bold text-xs uppercase tracking-widest"
            >
              Reset
            </button>
          </div>
        </section>

        {/* Right Side: Analytics */}
        <section className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 shadow-2xl xl:col-span-1 flex flex-col h-[650px] animate-fade-in" style={{animationDelay: '0.3s'}}>
          <div className="flex items-center gap-2 mb-4 text-emerald-400 border-b border-slate-800 pb-3">
             <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
             <h3 className="font-bold uppercase tracking-widest text-[10px]">Real-time Stats</h3>
          </div>

          <div className="space-y-3 mb-6">
            <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
              <span className="text-[10px] uppercase font-bold text-slate-500">Solutions</span>
              <span className="text-xl font-black text-emerald-400">{solutions.length}</span>
            </div>
            <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
              <span className="text-[10px] uppercase font-bold text-slate-500">Exec Time</span>
              <span className="text-xl font-black text-sky-400">{elapsedTime.toFixed(0)}<span className="text-[10px] ml-1">ms</span></span>
            </div>
            <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
              <span className="text-[10px] uppercase font-bold text-slate-500">Progress</span>
              <div className="flex-1 ml-4 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-300" 
                  style={{ width: `${((boardState.currentCol + 1) / n) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          <button 
            onClick={showAllSolutions}
            className="w-full bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-sky-400 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all mb-4 border border-sky-900/30"
          >
            Solve All Instantly
          </button>
          
          <div className="flex flex-col flex-1 min-h-0">
             <div className="flex items-center gap-2 mb-3">
                <button onClick={() => navigateSolution(-1)} className="flex-1 bg-slate-800 hover:bg-slate-700 p-2 rounded-lg border border-slate-700 transition-all"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="mx-auto"><polyline points="15 18 9 12 15 6"></polyline></svg></button>
                <button onClick={() => navigateSolution(1)} className="flex-1 bg-slate-800 hover:bg-slate-700 p-2 rounded-lg border border-slate-700 transition-all"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="mx-auto"><polyline points="9 18 15 12 9 6"></polyline></svg></button>
             </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-2">
                {solutions.length > 0 ? (
                  solutions.map((sol, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setCurrentSolutionIndex(idx);
                        setBoardState({ board: sol, currentRow: -1, currentCol: -1, status: 'success' });
                      }}
                      className={`w-full text-left p-3 rounded-xl text-[10px] font-mono flex items-center justify-between transition-all border ${
                        currentSolutionIndex === idx 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40 ring-1 ring-emerald-500/10' 
                        : 'bg-slate-950/50 hover:bg-slate-800 border-slate-800 text-slate-500'
                      }`}
                    >
                      <span className="font-bold"># {idx + 1}</span>
                      <span className="opacity-60">{sol.join(',')}</span>
                    </button>
                  ))
                ) : (
                  <div className="h-full flex items-center justify-center opacity-10 grayscale">
                    <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                  </div>
                )}
              </div>
          </div>
        </section>
      </div>

      <footer className="mt-8 text-slate-700 text-[10px] font-black tracking-widest uppercase flex flex-col items-center gap-1">
        <p>© 2024 N-Queens Solver Visualizer</p>
        <p className="bg-slate-900/50 px-3 py-1 rounded-full border border-slate-800">Ready for Streamlit Deployment</p>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
        
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.6s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default App;
