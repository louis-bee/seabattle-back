import { Board, Address } from "./game"

export interface ReceiveMessage {
  type: 'fire' | 'quit' | 'info'
  data?: any
}

export interface SendMessage {
  type: 'match' | 'fireRes' | 'fire' | 'quit' | 'info' | 'endGame'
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