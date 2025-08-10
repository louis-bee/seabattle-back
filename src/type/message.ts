import type { Board, Address, userId, gameId } from "./game"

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

export interface FireRes {
  newBoard: Board
  message: string
}

export interface FireReq {
  address: Address
}