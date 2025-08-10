import { randomInt } from "../../utils/generator"
import type { Board, BoatLength, PlaceBoard, PlaceBoardData } from "../../type/game"
import _, { cloneDeep } from 'lodash'
import { SIZE } from "../../config/chessConfig"

export function initBoard(): PlaceBoardData {

  let board: Board = Array.from({ length: SIZE }, (v1, row) =>
    Array.from({ length: SIZE }, (v2, col) => ({ status: 'unshoot', address: { x: col, y: row }, hasBoat: 0 })),
  )

  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < i + 1; j++) {
      const length = 4 - i as BoatLength
      randomPlace(length)
    }
  }

  const placeBoard = boardToPlace(board)

  return {
    board: placeBoard,
    boatNum: {
      total: 0,
      four: 0,
      three: 0,
      two: 0,
      one: 0,
    }
  }

  function randomPlace(length: BoatLength) {
    while (true) {
      const z = Boolean(randomInt(0, 1))
      const y = randomInt(0, SIZE - 1)
      const x = randomInt(0, SIZE - 1)
      const success = placeBoat(z, y, x, length)
      if (success === 1) return
    }
  }

  function placeBoat(z: boolean, y: number, x: number, length: BoatLength) {
    if ((z === false && x > SIZE - length) || (z === true && y > SIZE - length) || x < 0 || y < 0) {
      return -1  //超出范围
    }
    if (board[y][x].hasBoat > 0) {
      return -2 //重复 
    }
    // 摆放
    const newBoard = _.cloneDeep(board)
    if (z === false) {
      for (let i = 0; i < length; i++) {

        if (isEmpty(board, y, x + i)) {
          newBoard[y][x + i].hasBoat = length
        } else {
          return -2 //贴贴
        }
      }
    } else {
      for (let i = 0; i < length; i++) {
        if (isEmpty(board, y + i, x)) {
          newBoard[y + i][x].hasBoat = length
        } else {
          return -2 //贴贴
        }
      }
    }
    board = _.cloneDeep(newBoard)
    return 1 //成功摆放
  }
}


export function isEmpty(board: Board, y: number, x: number) {
  // 左上
  if (x > 0 && y > 0 && board[y - 1][x - 1].hasBoat !== 0) return false;
  // 左
  if (x > 0 && board[y][x - 1].hasBoat !== 0) return false;
  // 左下
  if (x > 0 && y < SIZE - 1 && board[y + 1][x - 1].hasBoat !== 0) return false;
  // 下
  if (y < SIZE - 1 && board[y + 1][x].hasBoat !== 0) return false;
  // 右下
  if (x < SIZE - 1 && y < SIZE - 1 && board[y + 1][x + 1].hasBoat !== 0) return false;
  // 右
  if (x < SIZE - 1 && board[y][x + 1].hasBoat !== 0) return false;
  // 右上
  if (x < SIZE - 1 && y > 0 && board[y - 1][x + 1].hasBoat !== 0) return false;
  // 上
  if (y > 0 && board[y - 1][x].hasBoat !== 0) return false;
  return true;
}


export function placeToBoard(placeBoard: PlaceBoard): Board {
  const board = cloneDeep(placeBoard) as unknown as Board
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      board[y][x].status = 'unshoot'
    }
  }
  return board
}

export function boardToPlace(board: Board): PlaceBoard {
  const placeBoard = cloneDeep(board) as unknown as PlaceBoard
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (placeBoard[y][x].hasBoat) placeBoard[y][x].status = 'occupy'
    }
  }
  return placeBoard
}