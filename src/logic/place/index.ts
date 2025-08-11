import type { gameId, PlaceBoard, userId } from "../../type/game";
import useGameMap from "../../store/gameMap";
import { BattleData, ReceiveMessage } from "../../type/message";
import { removeInfo } from "../../utils/removeInfo";
import sendMessage from "../../utils/sendMessage";
import { initBoard, placeToBoard } from "./placeLogic";

interface PlaceFinishData {
  board: PlaceBoard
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
    const board = placeToBoard(data.board)
    const boardData = {
      board,
      aliveNum: {
        total: 10,
        one: 4,
        two: 3,
        three: 2,
        four: 1
      }
    }
    const repeatPlace = gameMap.placeBoard({ gameId, userId, boardData })
    if (repeatPlace) return
    if (gameMap.getStatus(gameId) === 'placed') {
      const enemyId = gameMap.getEnemyId(gameId, userId)!
      const enemyBoard = gameMap.getBoardData(gameId, enemyId)!
      const invisibleEnemyBoard = removeInfo(enemyBoard)
      const invisibleMyBoard = removeInfo(boardData)
      gameMap.setStatus(gameId, 'firing')
      sendMessage(userId, {
        type: 'place:finish',
        data: {
          message: '双方摆放完成, 战斗即将开始',
          battleData: <BattleData>{
            status: 'init',
            myBoard: boardData,
            enemyBoard: invisibleEnemyBoard
          }
        }
      })
      sendMessage(enemyId, {
        type: 'place:finish',
        data: {
          message: '双方摆放完成, 战斗即将开始',
          battleData: <BattleData>{
            status: 'init',
            myBoard: enemyBoard,
            enemyBoard: invisibleMyBoard
          }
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