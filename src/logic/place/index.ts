import type { Board, gameId, userId } from "../../type/game";
import useGameMap from "../../store/gameMap";
import { ReceiveMessage } from "../../type/message";
import { removeInfo } from "../../utils/removeInfo";
import sendMessage from "../../utils/sendMessage";
import { initBoard } from "./placeLogic";

interface PlaceFinishData {
  board: Board
}

type PlaceInstance = ReturnType<typeof createPlaceInstance>

const placeCache = new Map<gameId, PlaceInstance>()

function createPlaceInstance(gameId: gameId) {

  function handleMessage(message: ReceiveMessage, userId: userId) {
    switch (message.type) {
      case 'place:random': {
        handleRandomPlace(userId)
        break
      }
      case 'place:finish': {
        handleFinish(message.data, userId)
        break
      }
    }
  }

  function handleRandomPlace(userId: userId) {
    const boardData = initBoard()
    sendMessage(userId, {
      type: 'place:random', data: {
        message: '随机摆放结果',
        boardData
      }
    })
  }

  function handleFinish(data: PlaceFinishData, userId: userId) {
    const gameMap = useGameMap()
    // TODO 校验是否合规
    const boardData = {
      board: data.board,
      aliveNum: {
        total: 10,
        one: 4,
        two: 3,
        three: 2,
        four: 1
      }
    }
    gameMap.placeBoard({ gameId, userId, boardData })
    if (gameMap.getStatus(gameId) === 'placed') {
      const enemyId = gameMap.getEnemyId(gameId, userId)!
      const enemyBoard = gameMap.getBoardData(gameId, enemyId)!
      const invisibleEnemyBoard = removeInfo(enemyBoard)
      const invisibleMyBoard = removeInfo(boardData)
      gameMap.setStatus(gameId, 'fired')
      sendMessage(userId, {
        type: 'place:finish',
        data: {
          message: '双方摆放完成, 战斗即将开始',
          enemyBoard: invisibleEnemyBoard
        }
      })
      sendMessage(enemyId, {
        type: 'place:finish',
        data: {
          message: '双方摆放完成, 战斗即将开始',
          enemyBoard: invisibleMyBoard
        }
      })
    } else {
      gameMap.setStatus(gameId, 'placed')
      sendMessage(userId, {
        type: 'place:wait',
        data: {
          message: '等待对方摆放棋盘',
        }
      })
    }
  }

  return {
    handleMessage
  }
}

export default function usePlace(gameId: gameId): PlaceInstance {
  if (placeCache.has(gameId)) {
    return placeCache.get(gameId)!
  } else {
    const newPlaceInstance = createPlaceInstance(gameId)
    placeCache.set(gameId, newPlaceInstance)
    return newPlaceInstance
  }
}