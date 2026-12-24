export type DeckCard = { cardId: number; count: number };

export type SavedDeck = {
  id: string;
  name: string;
  cards: DeckCard[];
  cardCount: number;
  memo?: string;
  createdAt: string;
  updatedAt: string;
};

export const MAX_DECKS = 10;
export const MAX_FAVORITES = 30;

/** 서버 액션 결과. 운영 환경에서는 throw한 메시지가 가려지므로 오류도 값으로 돌려준다. */
export type ActionResult<T> = { success: true; data: T } | { success: false; error: string };
