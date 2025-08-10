import WebSocket from 'ws';
import { userId } from '../type/game';

const wsMap = new Map<string, WebSocket>()

export default function useWsMap() {

  function addWs(userId: userId, ws: WebSocket) {
    wsMap.set(userId, ws)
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