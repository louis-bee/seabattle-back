import type { BoardData, BoatLength } from '../type/game'
import _ from 'lodash'

export function randomNumber(length: number = 8): string {
  if (!Number.isInteger(length) || length <= 0) {
    throw new TypeError('length must be a positive integer');
  }
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
}

export function randomGameId() {
  return randomNumber(5)
}

export function randomUserId() {
  return randomNumber(10)
}

export function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function initBoard(): BoardData {
  const SIZE = 10

  let board: BoardData = Array.from({ length: 10 }, (v1, row) =>
    Array.from({ length: 10 }, (v2, col) => ({ status: 'unshoot', address: { x: col, y: row }, hasBoat: 0 })),
  )


  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < i + 1; j++) {
      const length = 4 - i as BoatLength
      randomPlace(length)
    }
  }

  return board

  function randomPlace(length: BoatLength) {
    while (true) {
      const z = Boolean(randomInt(0, 1))
      const y = randomInt(0, 9)
      const x = randomInt(0, 9)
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

        if (isEmpty(y, x + i)) {
          newBoard[y][x + i].hasBoat = length
        } else {
          return -2 //贴贴
        }
      }
    } else {
      for (let i = 0; i < length; i++) {
        if (isEmpty(y + i, x)) {
          newBoard[y + i][x].hasBoat = length
        } else {
          return -2 //贴贴
        }
      }
    }
    board = _.cloneDeep(newBoard)
    return 1 //成功摆放
  }

  function isEmpty(y: number, x: number) {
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
}