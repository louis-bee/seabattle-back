import type { Board, Address, userId, gameId, BoardData } from "./game"
import type { ShotRes } from "../logic/battle/fireLogic"

export interface ReceiveMessage {
  type: string
  data?: any
}

export interface InitGameMessageData {
  gameId: gameId,
  userId: userId,
}

export interface SendMessage {
  type: string
  data?: any
}

export interface EndGameData {
  message: 'fair' | 'win' | 'lose'
}

export interface FireResultData {
  message: string
  myBoardResult: {
    message: ShotRes
    boardData: BoardData
  }
  enemyBoardResult: {
    message: ShotRes
    boardData: BoardData
  }
}

export interface FireReq {
  address: Address
}

export interface BattleData {
  status: 'init' | 'firing' | 'fired'
  myBoard: BoardData,
  enemyBoard: BoardData
}