import useWsMap from "../store/wsMap";
import { ReceiveMessage, SendMessage } from "../type/message";
import useGameMap from "../store/gameMap";
import matchPlayer from './match'
import WebSocket from 'ws';
import sendMessage from "../utils/sendMessage";

export default function useGame(userId: string) {

  const gameMap = useGameMap()
  const wsMap = useWsMap()

  let gameId: string | undefined = undefined
  const myId = userId
  const myWs = wsMap.getWs(userId)
  let enemyId = undefined
  let enemyWs: WebSocket | undefined = undefined


  match()

  async function match() {
    const matchMessage = await matchPlayer(myId)
    gameId = matchMessage.gameId
    enemyId = matchMessage.enemyId
    enemyWs = wsMap.getWs(enemyId)
    const message: SendMessage = {
      type: 'match',
      data: gameMap.getGame(gameId)?.get(myId)
    }
    sendMessage(enemyWs, message)
  }





  function handleWsMessage(message: ReceiveMessage) {
    console.log(message);
  }

  function closeMatch() {
    if (enemyWs) {
      const message: SendMessage = {
        type: 'quit',
      }
      sendMessage(enemyWs, message)
    }
  }

  return {
    handleWsMessage,
    closeMatch
  }
}