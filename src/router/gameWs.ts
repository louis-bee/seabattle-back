import type { WsApp } from "../type/websocket";
import useWsMap from "../store/wsMap";
import { ReceiveMessage } from "../type/message";
import useGame from "../game";
import WebSocket from 'ws';

export default function GameWs(app: WsApp) {
  app.ws('/game', function (ws, req) {
    const userName = req.query.userName as string
    const wsMap = useWsMap()
    const userId = wsMap.addWs(ws)
    console.log(`${userId} connect success`);
    const helloMsg = { type: 'info', data: { message: '连接成功等待匹配对手...' } }
    ws.send(JSON.stringify(helloMsg));

    const game = useGame(userId, userName)

    ws.on('message', ((data: WebSocket.RawData) => {
      const message: ReceiveMessage = JSON.parse(data.toString())
      game.handleMessage(message)
    }));

    ws.on('close', () => {
      console.log(`user:${userId} close connection`);
      game.closeMatch()
    });
  });
}