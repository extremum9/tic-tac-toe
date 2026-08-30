import type { Board, Mark } from './match-store';

const WINNING_COMBINATIONS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
] as const;

export const checkWinner = (board: Board): Mark | null => {
  for (const { 0: cellA, 1: cellB, 2: cellC } of WINNING_COMBINATIONS) {
    if (board[cellA] && board[cellA] === board[cellB] && board[cellA] === board[cellC]) {
      return board[cellA];
    }
  }
  return null;
};
