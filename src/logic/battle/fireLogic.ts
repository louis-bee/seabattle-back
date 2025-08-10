import { Board, BoardData } from "../../type/game";
import { SIZE } from "../../config/chessConfig";
import _ from 'lodash'

export type ShotRes = 'miss' | 'repeat' | 'goal' | 'dead'

export function shot(boardData: BoardData, y: number, x: number) {

  const board = boardData.board

  if (board[y][x].status !== 'unshoot') { //1 重复的情况（兜底）
    return 'repeat'
  } else {                              //2 正常情况
    if (board[y][x].hasBoat === 0) {    //2.1 空 
      board[y][x].status = 'miss'
      return 'miss'
    } else {                            //2.2 非空
      board[y][x].status = 'goal'
      if (isDead(board, y, x, 'none')) {  //2.2.1 击沉
        updateDead(board, y, x)
        updateAliveNum(boardData, y, x)
        return 'dead'
      } else {                            //2.2.3 正常击中
        return 'goal'
      }
    }
  }

}

function updateAliveNum(boardData: BoardData, y: number, x: number) {
  const aliveObj = boardData.aliveNum
  switch (boardData.board[y][x].hasBoat) {
    case 1: {
      aliveObj.one -= 1
      break
    }
    case 2: {
      aliveObj.two -= 1
      break
    }
    case 3: {
      aliveObj.three -= 1
      break
    }
    case 4: {
      aliveObj.four -= 1
      break
    }
  }
  aliveObj.total = aliveObj.one + aliveObj.two + aliveObj.three + aliveObj.four
}

export type Direction = 'none' | 'up' | 'down' | 'left' | 'right'

// 递归：从炮击点向四个方向搜索，返回每个方向是否还有未击中的非空格子
export function isDead(board: Board, y: number, x: number, direct: Direction) {
  if (!board[y][x].hasBoat)   //1.没船 true
    return true
  if (board[y][x].hasBoat && board[y][x].status === 'unshoot') { //2.1.有船>未炮击  false
    return false
  } else {                                                       //2.2.有船>炮击过
    if (board[y][x].status === 'goal') {  // 正常的话，只会出现goal的情况
      if (direct === 'none') { //起点，四个方向都搜索
        if (y > 0) { // 上
          if (!isDead(board, y - 1, x, 'up')) return false // //剪枝处理：如果某一个方向还有未击中的，直接返回false;否则继续搜索其他方向
        }
        if (y < SIZE - 1) { // 下
          if (!isDead(board, y + 1, x, 'down')) return false
        }
        if (x > 0) { // 左
          if (!isDead(board, y, x - 1, 'left')) return false
        }
        if (x < SIZE - 1) { // 右
          if (!isDead(board, y, x + 1, 'right')) return false
        }
        return true //所有方向都没问题，返回true
      }
      //非起点，单个方向搜索
      if (direct === 'up' && y > 0) {//上
        return isDead(board, y - 1, x, 'up')
      }
      else if (direct === 'down' && y < SIZE - 1) { //下
        return isDead(board, y + 1, x, 'down')
      }
      else if (direct === 'left' && x > 0) { //左
        return isDead(board, y, x - 1, 'left')
      }
      else if (direct === 'right' && x < SIZE - 1) { //右
        return isDead(board, y, x + 1, 'right')
      }
      else {  //统一处理边界，到边界则可判true
        return true
      }
    } else {
      //正常不会走到这条分支(兜底处理)
      console.error('isDead函数异常')
      return false
    }
  }

}

//将status从击中改为击沉
export function updateDead(board: Board, y: number, x: number) {
  board[y][x].status = 'down';

  // 上
  if (y > 0 && board[y - 1][x].status === 'goal') {
    board[y - 1][x].status = 'down';
    if (y > 1 && board[y - 2][x].status === 'goal') {
      board[y - 2][x].status = 'down';
      if (y > 2 && board[y - 3][x].status === 'goal') {
        board[y - 3][x].status = 'down';
      }
    }
    return;
  }

  // 下
  if (y < SIZE - 1 && board[y + 1][x].status === 'goal') {
    board[y + 1][x].status = 'down';
    if (y < SIZE - 2 && board[y + 2][x].status === 'goal') {
      board[y + 2][x].status = 'down';
      if (y < SIZE - 3 && board[y + 3][x].status === 'goal') {
        board[y + 3][x].status = 'down';
      }
    }
    return;
  }

  // 左
  if (x > 0 && board[y][x - 1].status === 'goal') {
    board[y][x - 1].status = 'down';
    if (x > 1 && board[y][x - 2].status === 'goal') {
      board[y][x - 2].status = 'down';
      if (x > 2 && board[y][x - 3].status === 'goal') {
        board[y][x - 3].status = 'down';
      }
    }
    return;
  }

  // 右
  if (x < SIZE - 1 && board[y][x + 1].status === 'goal') {
    board[y][x + 1].status = 'down';
    if (x < SIZE - 2 && board[y][x + 2].status === 'goal') {
      board[y][x + 2].status = 'down';
      if (x < SIZE - 3 && board[y][x + 3].status === 'goal') {
        board[y][x + 3].status = 'down';
      }
    }
    return;
  }
}