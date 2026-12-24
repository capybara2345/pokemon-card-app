import type { ActionResult } from "./deckTypes";

/** 서버 액션 결과에서 값을 꺼내고, 실패했다면 사용자에게 보여줄 메시지로 예외를 던진다 */
export async function unwrapAction<T>(action: Promise<ActionResult<T>>): Promise<T> {
  const result = await action;
  if (!result.success) throw new Error(result.error);
  return result.data;
}
