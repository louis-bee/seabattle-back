import WebSocket from 'ws';
import { randomUserId } from '../utils/generator';

const wsMap = new Map<string, WebSocket>()

export default function useWsMap() {

  function addWs(ws: WebSocket) {
    let userId = randomUserId()
    while (wsMap.has(userId)) {
      userId = randomUserId()
    }
    wsMap.set(userId, ws)
    return userId
  }

  function getWs(id: string): WebSocket {
    if (wsMap.has(id)) {
      return wsMap.get(id)!
    }
    throw new Error(`websocket:${id} Not Found`)
  }

  function deleteWs(id: string) {
    return wsMap.delete(id)
  }

  function hasWs(id: string) {
    return wsMap.has(id)
  }

  return {
    getWs,
    deleteWs,
    addWs,
    hasWs
  }
}