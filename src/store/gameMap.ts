import type { BoardData, GameData, gameId, userId } from "../type/game"
import { randomGameId } from "../utils/generator"

const gameMap = new Map<string, GameData>()


export default function useGameMap() {

  function initGame(user1: string, user2: string) {
    let gameId = randomGameId()
    while (gameMap.has(gameId)) {
      gameId = randomGameId()
    }
    const initData: GameData = {
      status: false,
      address: undefined,
      boardMap: new Map()
    }
    initData.boardMap.set(user1, initBoard())
    initData.boardMap.set(user2, initBoard())

    function initBoard(): BoardData {
      return Array.from({ length: 10 }, (v1, row) =>
        Array.from({ length: 10 }, (v2, col) => ({ status: 'unshoot', address: { x: col, y: row } })),
      )
    }

    gameMap.set(gameId, initData)
    return gameId
  }

  function getGame(id: gameId): GameData {
    if (gameMap.has(id)) {
      return gameMap.get(id)!
    }
    throw new Error(`gameId:${id} Not Fount`)
  }

  function deleteGame(id: gameId) {
    return gameMap.delete(id)
  }

  return {
    initGame,
    getGame,
    deleteGame
  }
}

