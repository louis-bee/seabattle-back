import type { WsApp } from "../type/websocket";
import type { ReceiveMessage } from "../type/message";
import type WebSocket from 'ws';
import { controller } from "../logic";

export default function GameWs(app: WsApp) {
  app.ws('/game', function (ws, req) {
    const { handleConnect, handleMessage, handleClose } = controller()

    handleConnect(ws, req)

    ws.on('message', ((data: WebSocket.RawData) => {
      const message: ReceiveMessage = JSON.parse(data.toString())
      handleMessage(message)
    }));

    ws.on('close', () => {
      handleClose()
    });
  });
}