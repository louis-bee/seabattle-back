import type { Request } from 'express';
import type { UserInfo } from '../type/user';
import type WebSocket from 'ws';
import type { gameId } from '../type/game';
import type { ReceiveMessage } from "../type/message";
import type { MatchMessage } from './match/index'
import useGame from './battle';
import usePlace from './place'
import { useMatch } from './match'
import { useUserInfo } from '../store/userInfo';
import useWsMap from '../store/wsMap';
import useGameMap from '../store/gameMap';
import eventBus from '../utils/eventBus';
import sendMessage from '../utils/sendMessage';

export function controller() {

  let userInfo: UserInfo
  let gameId: gameId

  let matchLogic: ReturnType<typeof useMatch>
  let placeLogic: ReturnType<typeof usePlace>
  let gameLogic: ReturnType<typeof useGame>

  const wsMap = useWsMap()
  const gameMap = useGameMap()
  const userMap = useUserInfo()

  function handleConnect(ws: WebSocket, req: Request) {
    const userId = req.query.userId as string
    const userName = req.query.userName as string || ''
    wsMap.addWs(userId, ws)
    userInfo = userMap.addUser(userId, userName)

    eventBus.on(`match-success-${userInfo.userId}`, (_gameId: gameId) => {
      gameId = _gameId
      placeLogic = usePlace(gameId)
      gameLogic = useGame(gameId)
      eventBus.removeAllListeners(`match-success-${userInfo.userId}`)
    })

    matchLogic = useMatch(userId)

    console.log(`${userInfo.userId} connect success`);
    sendMessage(userInfo.userId, { type: 'connect:success', data: { message: '连接成功' } })
  }

  function handleMessage(message: ReceiveMessage) {
    const type = message.type as string
    switch (true) {
      case type.startsWith('info'): {
        console.log(message.data.message);
        break
      }
      case type.startsWith('match'): {
        matchLogic.handleMessage(message as MatchMessage)
        break
      }
      case type.startsWith('place'): {
        placeLogic.handleMessage(message, userInfo.userId)
        break
      }
      case type.startsWith('battle'): {
        gameLogic.handleMessage(message, userInfo.userId)
        break
      }
    }
  }

  function handleClose() {
    // 1.是否已经匹配完成
    if (gameId) {
      //1.1 匹配已完成 判断对手是否掉线
      const gameData = gameMap.getGame(gameId)
      const userlist = gameData.boardMap.keys()
      const first = userlist.next().value!
      const enemyId = first === userInfo.userId ? userlist.next().value! : first
      const enemyWs = wsMap.getWs(enemyId)
      if (enemyWs.readyState === enemyWs.CLOSED) {
        // 1.1.1 对手已掉线 => 清除所有对局和用户信息
        gameMap.deleteGame(gameId)
        wsMap.deleteWs(userInfo.userId)
        wsMap.deleteWs(enemyId)
        userMap.deleteUser(userInfo.userId)
        userMap.deleteUser(enemyId)
      } else {
        // 1.1.2 对手没掉线 => 通知对手
        sendMessage(enemyId, { type: 'info:close', data: { message: '对手掉线了' } })
      }
    } else {
      // 1.2 还在匹配中 => 清除自己的信息
      wsMap.deleteWs(userInfo.userId)
      userMap.deleteUser(userInfo.userId)
      matchLogic.cancelWait()
      eventBus.removeAllListeners(`match-succuss-${userInfo.userId}`)
    }
    console.log(`user:${userInfo.userId} close connection`);
  }

  return {
    handleConnect,
    handleMessage,
    handleClose
  }
}