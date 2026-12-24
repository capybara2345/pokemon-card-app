import type { DeckCard } from "./deckTypes";

/** 덱을 URL에 넣을 수 있는 문자열로 변환 (/deck-builder?deck=...) */
export function encodeDeckCards(cards: DeckCard[]): string {
  const str = cards.map(({ cardId, count }) => `${cardId}:${count}`).join(",");
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}
