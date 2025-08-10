import type { Address, gameId, userId } from "../../type/game";
import type { FireReq, ReceiveMessage, EndGameData } from "../../type/message";
import useWsMap from "../../store/wsMap";
import useGameMap from "../../store/gameMap";
import sendMessage from "../../utils/sendMessage";
import { shot } from "./fireLogic";
import { removeInfo } from "../../utils/removeInfo";

type GameInstance = ReturnType<typeof createGameInstance>

const gameCache = new Map<gameId, GameInstance>()

export function createGameInstance(gameId: gameId) {

  const gameMap = useGameMap()
  const wsMap = useWsMap()

  function handleMessage(message: ReceiveMessage, userId: userId) {
    switch (message.type) {
      // case 'battle:info': {
      //   console.log(message.data.message);
      //   break
      // }
      case 'battle:fire': {
        handleFire(message.data, userId)
        break
      }
    }
  }

  function handleFire(data: FireReq, userId: userId) {
    const address = data.address
    const enemyId = gameMap.getEnemyId(gameId, userId)!
    const gameStatus = gameMap.getStatus(gameId)
    //1 判断对方是否已开炮
    if (gameStatus === 'fired') {
      //1.1 对方已开炮
      const enenyShotAddress = gameMap.getFireAddress(gameId)!
      const myShotResState = getFireRes(address, gameId, enemyId) //我方炮击结果 (作用在对方)
      const enemyShotResState = getFireRes(enenyShotAddress, gameId, userId) //对方炮击结果 (作用在我方
      const myBoardData = gameMap.getBoardData(gameId, userId)! // 我方棋盘
      const enemeyBoardData = gameMap.getBoardData(gameId, enemyId)! //敌方棋盘
      const invisibleMyBoardData = removeInfo(myBoardData)
      const invisibleEnemyBoardData = removeInfo(enemeyBoardData)
      //发送炮击结果
      sendMessage(userId, {
        type: 'battle:fire-result',
        data: {
          myShotRes: {
            message: myShotResState,
            newBoard: invisibleEnemyBoardData
          },
          enemyShotRes: {
            message: enemyShotResState,
            newBoard: myBoardData
          }
        }
      })
      sendMessage(enemyId, {
        type: 'battle:fire-result',
        data: {
          myShotRes: {
            message: enemyShotResState,
            newBoard: invisibleMyBoardData
          },
          enemyShotRes: {
            message: myBoardData,
            newBoard: enemeyBoardData
          }
        }
      })

      const endRes = isEndGame(myBoardData.aliveNum.total, enemeyBoardData.aliveNum.total)
      if (endRes) {
        sendMessage(userId, {
          type: 'battle:endGame',
          data: {
            message: endRes.myEnd
          } as EndGameData
        })
        sendMessage(enemyId, {
          type: 'battle:endGame',
          data: {
            message: endRes.enemeyEnd
          } as EndGameData
        })
      }
      gameMap.resetFireAddress(gameId)
    } else {
      //1.2 为开炮
      gameMap.setFireAddress({ gameId, userId, address })
    }

  }

  function getFireRes(address: Address, gameId: gameId, enemyId: userId) {
    const { x, y } = address
    const enemeyBoard = gameMap.getBoardData(gameId, enemyId)!
    const shotRes = shot(enemeyBoard, y, x)
    return shotRes
  }

  return {
    handleMessage,
  }
}

function isEndGame(myAlive: number, enemeyAlive: number) {
  const lose = myAlive === 0
  const win = enemeyAlive === 0
  if (lose && win) return {
    myEnd: 'fair',
    enemeyEnd: 'fair'
  }
  if (lose) return {
    myEnd: 'lose',
    enemeyEnd: 'win'
  }
  if (win) return {
    myEnd: 'win',
    enemeyEnd: 'lose'
  }
  else return false
}

export default function useGame(gameId: gameId): GameInstance {
  if (gameCache.has(gameId)) {
    return gameCache.get(gameId)!
  } else {
    const newPlaceInstance = createGameInstance(gameId)
    gameCache.set(gameId, newPlaceInstance)
    return newPlaceInstance
  }
}