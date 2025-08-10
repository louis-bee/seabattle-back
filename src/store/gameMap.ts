import type { GameStatus, BoardData, GameData, gameId, userId, Address } from "../type/game"
import { randomGameId } from "../utils/generator"
import { errorMap } from "../config/errorType"

interface PlaaceBoardData {
  gameId: gameId,
  userId: userId,
  boardData: BoardData
}

interface SetAddressParams {
  gameId: gameId,
  userId: userId,
  address: Address
}

const gameMap = new Map<string, GameData>()

export default function useGameMap() {

  function initGame(user1: string, user2: string) {
    let gameId = randomGameId()
    while (gameMap.has(gameId)) {
      gameId = randomGameId()
    }
    const boardMap = new Map()
    boardMap.set(user1, undefined)
    boardMap.set(user2, undefined)
    const initData: GameData = {
      status: 'placing',
      shotfrom: undefined,
      address: undefined,
      boardMap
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

  function findGame(userId: userId) {
    const gameList = gameMap.keys()
    let gameKey = gameList.next().value
    while (gameKey) {
      const userList = getGame(gameKey).boardMap.keys()
      let userKey = userList.next().value
      while (userKey) {
        if (userKey === userId) {
          return {
            isExist: true,
            status: getStatus(gameKey),
            gameId: gameKey
          }
        }
        userKey = userList.next().value
      }
      gameKey = gameList.next().value
    }
  }

  function placeBoard(params: PlaaceBoardData) {
    const { gameId, userId, boardData } = params
    if (getBoardData(gameId, userId)?.board) return true
    getGame(gameId).boardMap.set(userId, boardData)
    return false
  }

  function getStatus(gameId: gameId) {
    return getGame(gameId).status
  }

  function setStatus(gameId: gameId, status: GameStatus) {
    gameMap.get(gameId)!.status = status
  }

  function getEnemyId(gameId: gameId, userId: userId) {
    const userList = getGame(gameId).boardMap.keys()
    const first = userList.next().value
    const second = userList.next().value
    if (!first || !second) {
      console.error('error', errorMap['获取对方id失败'], '/gameId: ', gameId, '/userId:', userId, '/first:', first, '/second', second);
    }
    return userId === first ? second : first
  }

  function getBoardData(gameId: gameId, userId: userId) {
    const boardData = gameMap.get(gameId)?.boardMap.get(userId)
    if (boardData) return boardData
    else console.error('error', errorMap['获取棋盘失败'], '/gameId: ', gameId, '/userId:', userId);
  }

  function checkPlaceStatus(gameId: gameId, userId: userId) {
    const boardMap = getGame(gameId).boardMap
    return boardMap.get(userId)
  }

  function setFireAddress(params: SetAddressParams) {
    const { gameId, address, userId } = params
    const gameData = getGame(gameId)
    gameData.address = address
    gameData.shotfrom = userId
    gameData.status = 'fired'
  }

  function getFireAddress(gameId: gameId) {
    return getGame(gameId).address
  }

  function resetFireAddress(gameId: gameId) {
    const gameData = getGame(gameId)
    gameData.address = undefined
    gameData.shotfrom = undefined
    gameData.status = 'firing'
  }

  return {
    initGame,
    getGame,
    deleteGame,
    placeBoard,
    findGame,
    getStatus,
    setStatus,
    getEnemyId,
    getBoardData,
    checkPlaceStatus,
    setFireAddress,
    getFireAddress,
    resetFireAddress
  }
}

