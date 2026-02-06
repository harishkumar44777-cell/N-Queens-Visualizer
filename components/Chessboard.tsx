
import React from 'react';

interface ChessboardProps {
  n: number;
  queens: number[];
  currentRow: number;
  currentCol: number;
  status: 'searching' | 'backtracking' | 'success' | 'conflict' | 'none';
}

const QueenIcon = ({ color = "currentColor", size = "80%" }: { color?: string, size?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-md">
    <path d="M12 2L9 7H15L12 2Z" fill={color}/>
    <path d="M4 11L7 8L9 12L4 11Z" fill={color}/>
    <path d="M20 11L17 8L15 12L20 11Z" fill={color}/>
    <circle cx="4" cy="11" r="1.5" fill={color}/>
    <circle cx="12" cy="2" r="1.5" fill={color}/>
    <circle cx="20" cy="11" r="1.5" fill={color}/>
    <path d="M5 21H19V18C19 16.8954 18.1046 16 17 16H7C5.89543 16 5 16.8954 5 18V21Z" fill={color}/>
    <path d="M12 16L7 8H17L12 16Z" fill={color}/>
  </svg>
);

const Chessboard: React.FC<ChessboardProps> = ({ n, queens, currentRow, currentCol, status }) => {
  const cellSize = n > 10 ? 'w-8 h-8 md:w-10 md:h-10' : 'w-12 h-12 md:w-16 md:h-16';

  const renderCells = () => {
    const cells = [];
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        const isBlack = (row + col) % 2 === 1;
        const hasQueen = queens[row] === col;
        const isCurrentActive = currentRow === row && currentCol === col;
        
        let cellBg = isBlack ? 'bg-slate-700' : 'bg-slate-500';
        let queenColor = 'text-white';
        let highlight = '';
        let queenAnimation = 'scale-100 opacity-100';

        if (status === 'success' && hasQueen) {
          queenColor = 'text-emerald-400';
          cellBg = isBlack ? 'bg-slate-800' : 'bg-slate-600';
          highlight = 'ring-2 ring-emerald-500/50 ring-inset shadow-[0_0_15px_rgba(16,185,129,0.3)]';
          queenAnimation = 'scale-110 animate-pulse';
        } else if (hasQueen) {
          if (isCurrentActive && status === 'conflict') {
            queenColor = 'text-rose-400';
            highlight = 'bg-rose-900/30 ring-2 ring-rose-500 ring-inset';
          } else if (isCurrentActive && status === 'searching') {
            queenColor = 'text-sky-400';
            highlight = 'bg-sky-900/30 ring-2 ring-sky-400 ring-inset';
          }
        } else if (isCurrentActive && status === 'backtracking') {
          highlight = 'bg-amber-500/20';
        }

        cells.push(
          <div
            key={`${row}-${col}`}
            className={`${cellSize} relative flex items-center justify-center transition-all duration-300 ${cellBg} ${highlight} border-[0.5px] border-slate-900/20`}
          >
            {hasQueen && (
              <div className={`transition-all duration-300 ${queenAnimation} ${queenColor} flex items-center justify-center w-full h-full p-1`}>
                <QueenIcon />
              </div>
            )}
            
            {row === n - 1 && <span className="absolute bottom-0 right-0.5 text-[8px] opacity-20 pointer-events-none font-bold text-slate-900">{String.fromCharCode(97 + col)}</span>}
            {col === 0 && <span className="absolute top-0 left-0.5 text-[8px] opacity-20 pointer-events-none font-bold text-slate-900">{n - row}</span>}
          </div>
        );
      }
    }
    return cells;
  };

  return (
    <div 
      className="grid gap-0 border-[6px] border-slate-800 shadow-2xl rounded-lg overflow-hidden ring-1 ring-slate-700" 
      style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
    >
      {renderCells()}
    </div>
  );
};

export default Chessboard;
