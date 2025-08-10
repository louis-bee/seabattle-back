import type { userId } from "../type/game";
import type { UserInfo } from "../type/user";
import { errorMap } from "../config/errorType"

const userInfo = new Map<userId, UserInfo>()

export function useUserInfo() {

  function addUser(userId: userId, userName: string) {
    const info = {
      userId,
      userName
    }
    if (!userInfo.has(userId) || userName !== '') {
      userInfo.set(userId, info)
    }
    return getUser(userId)!
  }

  function getUser(id: userId) {
    const info = userInfo.get(id)
    if (!info) {
      console.error('error', errorMap['找不到用户信息'], '/userId:', id);
    }
    return info
  }

  function deleteUser(id: userId) {
    return userInfo.delete(id)
  }

  return {
    addUser,
    getUser,
    deleteUser
  }
}