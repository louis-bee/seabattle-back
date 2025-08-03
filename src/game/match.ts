//匹配玩家
import useGameMap from "../store/gameMap";
import { EventEmitter } from "node:events";
import { userId } from "../type/game";

const eventBus = new EventEmitter();

let waitId: string | undefined = undefined;
let waitName: string | undefined = undefined

type MatchMessage = {
  gameId: string;
  enemyId: string;
  enemyName: string
};

export async function matchPlayer(userId: string, userName: string): Promise<MatchMessage> {
  return new Promise<MatchMessage>((resolve) => {
    if (waitId && waitId !== userId && waitName) {
      // 有对手，立即可匹配
      const gameMap = useGameMap();
      const gameId = gameMap.initGame(waitId, userId);
      console.log(`玩家1(${waitId})玩家2(${userId})匹配成功`);
      // 通知对手
      eventBus.emit(`match-success-${waitId}`, { gameId, enemyId: userId, enemyName: userName });

      resolve({ gameId, enemyId: waitId, enemyName: waitName });

      // 清空等待者
      waitId = undefined;
      waitName = undefined
    } else {
      // 没有对手，开始等待
      console.log(`玩家1(${userId})等待匹配...`);

      waitId = userId;
      waitName = userName
      eventBus.once(`match-success-${userId}`, (data: MatchMessage) => {
        resolve(data)
      });
    }
  });
}

export function clearWait(userId: userId) {
  eventBus.removeAllListeners(`match-success-${userId}`)
  if (waitId === userId) {
    waitId = undefined
    waitName = undefined
  }

}