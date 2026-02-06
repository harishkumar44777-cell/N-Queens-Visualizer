
import { SolverStep } from '../types';

/**
 * Matches the user's Java implementation logic:
 * solve(col, board, ans, leftRow, lowerDiagonal, upperDiagonal, n)
 */
export function* solveNQueensGenerator(n: number): Generator<SolverStep> {
  const board = Array.from({ length: n }, () => new Array(n).fill('.'));
  
  // State arrays similar to the Java implementation
  const leftRow = new Array(n).fill(0);
  const lowerDiagonal = new Array(2 * n - 1).fill(0);
  const upperDiagonal = new Array(2 * n - 1).fill(0);

  function* backtrack(col: number): Generator<SolverStep> {
    if (col === n) {
      // Convert 2D char board back to the number array format used by Chessboard component
      const finalBoard = new Array(n).fill(-1);
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (board[r][c] === 'Q') finalBoard[r] = c;
        }
      }
      yield { board: finalBoard, currentRow: -1, currentCol: col, status: 'success' };
      return;
    }

    for (let row = 0; row < n; row++) {
      // Yield current "trying" state
      const currentBoard = new Array(n).fill(-1);
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (board[r][c] === 'Q') currentBoard[r] = c;
        }
      }
      // Temporarily show where we are trying to place
      currentBoard[row] = col;
      
      yield { board: [...currentBoard], currentRow: row, currentCol: col, status: 'searching' };

      if (
        leftRow[row] === 0 &&
        lowerDiagonal[row + col] === 0 &&
        upperDiagonal[n - 1 + col - row] === 0
      ) {
        // Place queen (Java: board[row][col] = 'Q')
        board[row][col] = 'Q';
        leftRow[row] = 1;
        lowerDiagonal[row + col] = 1;
        upperDiagonal[n - 1 + col - row] = 1;

        yield* backtrack(col + 1);

        // Backtrack (Java: board[row][col] = '.')
        board[row][col] = '.';
        leftRow[row] = 0;
        lowerDiagonal[row + col] = 0;
        upperDiagonal[n - 1 + col - row] = 0;
        
        yield { board: [...currentBoard], currentRow: row, currentCol: col, status: 'backtracking' };
      } else {
        yield { board: [...currentBoard], currentRow: row, currentCol: col, status: 'conflict' };
      }
    }
  }

  yield* backtrack(0);
}

export function findAllSolutions(n: number): number[][] {
  const solutions: number[][] = [];
  const board = Array.from({ length: n }, () => new Array(n).fill('.'));
  const leftRow = new Array(n).fill(0);
  const lowerDiagonal = new Array(2 * n - 1).fill(0);
  const upperDiagonal = new Array(2 * n - 1).fill(0);

  function solve(col: number) {
    if (col === n) {
      const sol = new Array(n).fill(-1);
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (board[r][c] === 'Q') sol[r] = c;
        }
      }
      solutions.push(sol);
      return;
    }
    for (let row = 0; row < n; row++) {
      if (leftRow[row] === 0 && lowerDiagonal[row + col] === 0 && upperDiagonal[n - 1 + col - row] === 0) {
        board[row][col] = 'Q';
        leftRow[row] = 1;
        lowerDiagonal[row + col] = 1;
        upperDiagonal[n - 1 + col - row] = 1;
        solve(col + 1);
        board[row][col] = '.';
        leftRow[row] = 0;
        lowerDiagonal[row + col] = 0;
        upperDiagonal[n - 1 + col - row] = 0;
      }
    }
  }

  solve(0);
  return solutions;
}
