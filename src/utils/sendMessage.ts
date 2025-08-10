import type { SendMessage } from "../type/message";
import useWsMap from "../store/wsMap";
import { errorMap } from "../config/errorType"

export default function (userId: string, message: SendMessage) {
  const ws = useWsMap().getWs(userId)
  try {
    const rawData = JSON.stringify(message)
    ws.send(rawData)
  } catch (err) {
    console.error('error', errorMap['发送失败'], '/userId:', userId, '/ws: ', ws);
  }
}