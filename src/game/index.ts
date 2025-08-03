import useWsMap from "../store/wsMap";
import { FireReq, FireRes, ReceiveMessage, SendMessage } from "../type/message";
import useGameMap from "../store/gameMap";
import matchPlayer from './match'
import sendMessage from "../utils/sendMessage";
import { Address, GameData, gameId, userId } from "../type/game";
import { shot } from "./fireLogic";

export default function useGame(userId: string) {

  const gameMap = useGameMap()
  const wsMap = useWsMap()

  let gameId: string | undefined = undefined
  const myId = userId
  let enemyId: string | undefined = undefined

  match()

  async function match() {
    const matchMessage = await matchPlayer(myId)
    gameId = matchMessage.gameId
    enemyId = matchMessage.enemyId
    const game = gameMap.getGame(gameId)
    const message: SendMessage = {
      type: 'match',
      data: {
        myBoard: game.boardMap.get(myId),
        enemyBoard: game.boardMap.get(enemyId)
      }
    }
    sendMessage(wsMap.getWs(myId), message)
  }



  function handleMessage(message: ReceiveMessage) {
    // console.log(message);
    switch (message.type) {
      case 'info': {
        console.log(message.data.message);
        break
      }
      case 'fire': {
        handleFire(message.data)
        break
      }
    }
  }

  function handleFire(data: FireReq) {
    if (!gameId || !enemyId) return
    const game = gameMap.getGame(gameId)
    if (game.status) {
      //我方炮击结果
      const myShotRes = getFireRes(data.address, game, myId, enemyId)
      //对方炮击结果
      const address = game.address!
      const enemyShotRes = getFireRes(address, game, enemyId, myId)
      //发送我方炮击结果
      sendMessage(wsMap.getWs(myId), {
        type: 'fireRes',
        data: myShotRes
      })
      sendMessage(wsMap.getWs(enemyId), {
        type: 'fire',
        data: myShotRes
      })
      //发送敌方炮击结果
      sendMessage(wsMap.getWs(myId), {
        type: 'fire',
        data: enemyShotRes
      })
      sendMessage(wsMap.getWs(enemyId), {
        type: 'fireRes',
        data: enemyShotRes
      })
      game.address = undefined
      game.status = false
    } else {
      game.address = data.address
      game.status = true
    }

  }

  function getFireRes(address: Address, game: GameData, myId: userId, enemyId: userId) {
    const { x, y } = address

    const enemeyBoard = game.boardMap.get(enemyId)!
    //判断结果 TODO 1
    const shotRes = shot(enemeyBoard, y, x)

    const resMsg = {
      newBoard: enemeyBoard,
      message: shotRes
    }
    return resMsg
  }

  function closeMatch() {
    if (enemyId && wsMap.hasWs(enemyId)) {
      const message: SendMessage = {
        type: 'quit',
      }
      sendMessage(wsMap.getWs(enemyId), message)
      if (gameId) gameMap.deleteGame(gameId)
    }
    wsMap.deleteWs(myId)
  }

  return {
    handleMessage,
    closeMatch
  }
}