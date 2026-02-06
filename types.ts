
export interface BoardState {
  queens: number[]; // Index is row, value is column. -1 means no queen in that row.
  row: number;
  col: number;
  status: 'searching' | 'backtracking' | 'success' | 'conflict' | 'none';
}

export interface Solution {
  queens: number[];
}

export type SolverAction = 'step' | 'solve_all' | 'reset';

export interface SolverStep {
  board: number[];
  currentRow: number;
  currentCol: number;
  status: BoardState['status'];
}
