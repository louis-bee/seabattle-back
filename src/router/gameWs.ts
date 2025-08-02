import type { WsApp } from "../type/websocket";
import useWsMap from "../store/wsMap";
import { ReceiveMessage } from "../type/message";
import useGame from "../game";
import WebSocket from 'ws';

export default function GameWs(app: WsApp) {
  app.ws('/game', function (ws, req) {

    console.log('connect success');

    const wsMap = useWsMap()
    const userId = wsMap.addWs(ws)

    const helloMsg = { type: 'info', data: { message: '连接成功' } }
    ws.send(JSON.stringify(helloMsg));

    const game = useGame(userId)

    ws.on('message', handleWsMessage);

    ws.on('close', handleClose);

    function handleWsMessage(data: WebSocket.RawData) {
      const message: ReceiveMessage = JSON.parse(data.toString())
      switch (message.type) {
        case 'info': {
          console.log(message.data.message);
          break
        }
        case 'fire': {
          game.handleWsMessage(message)
          break
        }
      }
    }

    function handleClose() {
      console.log(`${userId} close connection`);
      game.closeMatch()
      wsMap.deleteWs(userId)
    }

  });
}