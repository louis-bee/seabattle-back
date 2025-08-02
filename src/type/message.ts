import { BoardData, Address } from "./game"

export interface ReceiveMessage {
  type: 'fire' | 'quit' | 'info'
  data?: any
}

export interface SendMessage {
  type: 'match' | 'fireRes' | 'fire' | 'quit' | 'info'
  data?: any
}

export interface FireRes {
  newBoard: BoardData
  message: string
}

export interface FireReq {
  address: Address
}