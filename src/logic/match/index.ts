import type { UserInfo } from "../../type/user";
import type { BattleData, ReceiveMessage } from "../../type/message";
import sendMessage from "../../utils/sendMessage";
import useGameMap from '../../store/gameMap'
import { useUserInfo } from "../../store/userInfo";
import eventBus from "../../utils/eventBus";
import { removeInfo } from "../../utils/removeInfo";
import { userId } from "../../type/game";
import { boardToPlace } from "../place/placeLogic";

export interface MatchMessage {
  type: 'match:match' | 'match:'
  data?: any
}

let waitList: UserInfo | null

export function useMatch(userId: userId) {

  let userInfo = useUserInfo().getUser(userId)!

  //在这里判断是否在对局中
  init()

  function init() {
    const gameMap = useGameMap()
    //1 是否在对局中
    const gameRes = gameMap.findGame(userId)
    if (gameRes) {
      // 1.1 在对局中 判断游戏阶段
      const { gameId, status: gameStatus } = gameRes
      const enemyId = gameMap.getEnemyId(gameId, userId)!
      const enemyInfo = useUserInfo().getUser(enemyId)!
      console.log('gameID:', gameId, 'gameStatus:', gameStatus);

      eventBus.emit(`match-success-${userId}`, gameId)
      sendMessage(enemyId, { type: 'info:reconnect', data: { message: '对方重连' } })

      if (gameStatus.startsWith('plac')) {
        // 1.1.1 摆放中 判断是否摆放完成
        if (gameStatus === 'placing') {
          // 1.1.1.1 双方均未摆放 => 通知双方
          sendMessage(userId, { type: 'match:reconnect-placing', data: { message: '重连成功，请重新摆放棋盘', enemyInfo } })
        } else {
          // 1.1.1.2有一方摆放完成，先判断是不是自己摆完了
          const myBoardData = gameMap.checkPlaceStatus(gameId, userId)
          if (myBoardData) {
            // 1.1.1.2.1 自己摆完了 => 把棋盘发回给自己
            const placeBoardData = {
              boatNum: {
                total: 0,
                one: 0,
                two: 0,
                three: 0,
              },
              board: boardToPlace(myBoardData.board)
            }
            sendMessage(userId, { type: 'match:reconnect-placed', data: { message: '重连成功，请等待对手摆放', placeBoardData, enemyInfo } })
          } else {
            // 1.1.1.2.2 对方摆完了 => 通知自己继续摆放
            sendMessage(userId, { type: 'match:reconnect-placing', data: { message: '重连成功，请重新摆放棋盘', enemyInfo } })
          }
        }
      } else {
        //1.1.2 游戏中 判断开火状态，获取对局信息，发送游戏数据，通知对方玩家
        const myBoard = gameMap.getBoardData(gameId, userId)!
        const enemyBoard = gameMap.getBoardData(gameId, enemyId)!
        const invisibleEnemeyBoard = removeInfo(enemyBoard) //敌方棋盘数据脱敏
        const battleData: BattleData = {
          status: 'init',
          myBoard,
          enemyBoard: invisibleEnemeyBoard
        }
        if (gameStatus === 'firing') {
          //1.1.2.1 双方都未开火 => 返回棋盘信息，并通知对方
          sendMessage(userId, {
            type: 'match:reconnect-firing',
            data: {
              message: '重连成功，继续战斗',
              enemyInfo,
              battleData
            }
          })
        } else {
          //1.1.2.2 有一方开火了 判断是谁开火了
          const shotfrom = gameMap.getGame(gameId).shotfrom!
          if (shotfrom === userId) {
            //1.1.2.2.1 我方已经开火
            battleData.status = 'fired'
            sendMessage(userId, {
              type: 'match:reconnect-fired',
              data: {
                message: '重连成功，等待对方开火',
                enemyInfo,
                battleData
              }
            })
          } else {
            //1.1.2.2.2 对方已经开火
            battleData.status = 'firing'
            sendMessage(userId, {
              type: 'match:reconnect-firing',
              data: {
                message: '重连成功，继续战斗',
                enemyInfo,
                battleData
              }
            })
          }
        }
      }
    } else {
      sendMessage(userId, { type: 'match:reconnect-unmatch', data: { message: '无对局，返回主页面' } })
    }
  }

  function handleMessage(message: MatchMessage) {
    switch (message.type) {
      case 'match:match': {
        match(message.data)
        break
      }
      // case 'match:': {
      //   break
      // }
    }
  }

  function match(data: ReceiveMessage['data']) {
    const gameMap = useGameMap()
    userInfo = useUserInfo().addUser(userId, data.userName)
    //1.2 不在对局中 判端是否waitlist是否有玩家且id不同 //TODO: 可能eventBus没清理有问题
    if (waitList && waitList.userId !== userId) {
      //1.2.1 有玩家在等待且不是自己 构建新对局，通知双方玩家准备开始摆放
      const gameId = gameMap.initGame(userId, waitList.userId)
      sendMessage(userId, { type: 'match:success', data: { message: '匹配成功', enemyInfo: waitList, gameId } })
      sendMessage(waitList.userId, { type: 'match:success', data: { message: '匹配成功', enemyInfo: userInfo, gameId } })
      eventBus.emit(`match-success-${userId}`, gameId)
      eventBus.emit(`match-success-${waitList.userId}`, gameId)
      waitList = null
    } else {
      //1.2.2 没有玩家在等待 加入waitlist，通知玩家等待
      waitList = userInfo
      sendMessage(userId, { type: 'match:wait', data: { message: '等待匹配对手' } })
    }
  }

  function cancelWait() {
    if (waitList?.userId === userId) {
      waitList = null
    }
  }

  return {
    handleMessage,
    cancelWait
  }
}