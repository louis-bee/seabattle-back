//匹配玩家
import useGameMap from "../store/gameMap";
import { EventEmitter } from "node:events";
import { userId } from "../type/game";

const eventBus = new EventEmitter();

let waitId: string | undefined = undefined;

type MatchMessage = {
  gameId: string;
  enemyId: string;
};

export async function matchPlayer(userId: string): Promise<MatchMessage> {
  return new Promise<MatchMessage>((resolve) => {
    if (waitId && waitId !== userId) {
      // 有对手，立即可匹配
      const gameMap = useGameMap();
      const gameId = gameMap.initGame(waitId, userId);
      console.log(`玩家1(${waitId})玩家2(${userId})匹配成功`);
      // 通知对手
      eventBus.emit(`match-success-${waitId}`, { gameId, enemyId: userId });

      resolve({ gameId, enemyId: waitId });

      // 清空等待者
      waitId = undefined;
    } else {
      // 没有对手，开始等待
      console.log(`玩家1(${userId})等待匹配...`);

      waitId = userId;
      eventBus.once(`match-success-${userId}`, (data: MatchMessage) => {
        resolve(data)
      });
    }
  });
}

export function clearWait(userId: userId) {
  eventBus.removeAllListeners(`match-success-${userId}`)
  waitId = undefined
}