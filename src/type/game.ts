export type Board = BoardRow[]

export type BoardRow = CellData[]

export interface CellData {
  address: Address
  status: 'unshoot' | 'miss' | 'goal' | 'down'
  hasBoat: 0 | BoatLength
}

export type BoatLength = 1 | 2 | 3 | 4
export interface Address {
  x: number
  y: number
}

export type GameData = {
  status: boolean //对方是否已经选择
  address: Address | undefined //对方选择的方位
  boardMap: Map<userId, BoardData>
}

export interface BoardData {
  board: Board
  aliveNum: AliveNum
}

export interface AliveNum {
  total: number,
  four: number,
  three: number,
  two: number,
  one: number
}

export type userId = string

export type gameId = string