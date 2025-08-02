import type { BoardData, gameData, gameId, userId } from "../type/game"
import { randomGameId } from "../utils/generator"

const gameMap = new Map<string, gameData>()


export default function useGameMap() {

  function initGame(user1: string, user2: string) {
    let gameId = randomGameId()
    while (gameMap.has(gameId)) {
      gameId = randomGameId()
    }
    const initData: gameData = new Map()
    initData.set(user1, initBoard())
    initData.set(user2, initBoard())

    function initBoard(): BoardData {
      return Array.from({ length: 10 }, (v1, row) =>
        Array.from({ length: 10 }, (v2, col) => ({ status: 'unshoot', address: { x: col, y: row } })),
      )
    }

    gameMap.set(gameId, initData)
    return gameId
  }

  function getGame(id: gameId) {
    return gameMap.get(id)
  }

  return {
    initGame,
    getGame
  }
}

