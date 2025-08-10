import type { BoardData } from "../type/game";
import { cloneDeep } from "lodash";
import { SIZE } from "../config/chessConfig";

export function removeInfo(board: BoardData): BoardData {
  const newBoard = cloneDeep(board.board)
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      newBoard[y][x].hasBoat === 0
    }
  }
  return {
    aliveNum: board.aliveNum,
    board: newBoard
  }
}