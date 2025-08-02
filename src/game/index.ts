import useWsMap from "../store/wsMap";
import { FireReq, FireRes, ReceiveMessage, SendMessage } from "../type/message";
import useGameMap from "../store/gameMap";
import matchPlayer from './match'
import sendMessage from "../utils/sendMessage";
import { Address, GameData, gameId, userId } from "../type/game";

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
    sendMessage(wsMap.getWs(enemyId), message)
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
    const myShotRes = getFireRes(data.address, game, myId, enemyId)

    if (game.status) {
      //判断对方的炮击结果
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
    //判断结果
    const enemeyBoard = game.boardMap.get(enemyId)!
    switch (enemeyBoard[y][x].status) {
      case 'unshoot': break
      case 'miss': break
      case 'goal': break
      case 'down': break
    }
    enemeyBoard[y][x].status = 'goal'

    const res = {
      newBoard: enemeyBoard,
      message: "goal"
    }
    return res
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