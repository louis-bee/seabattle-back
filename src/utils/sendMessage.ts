import { SendMessage } from "../type/message";
import WebSocket from 'ws';

export default function (ws: WebSocket, message: SendMessage) {
  const rawData = JSON.stringify(message)
  ws.send(rawData)
}