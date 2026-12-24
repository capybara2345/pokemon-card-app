"use server";

import { auth } from "@/auth";
import { getAdminDb } from "@/app/lib/firebaseAdmin";
import {
  MAX_DECKS,
  MAX_FAVORITES,
  type ActionResult,
  type DeckCard,
  type SavedDeck,
} from "@/app/lib/deckTypes";

// 서버 액션은 직접 POST로도 호출될 수 있으므로 입력을 모두 검증한다.
const MAX_NAME_LENGTH = 100;
const MAX_MEMO_LENGTH = 500;
const MAX_DECK_CARDS = 20;

class UserError extends Error {}

/** 로그인 사용자를 세션에서 확인한 뒤 실행한다. 이메일은 절대 인자로 받지 않는다. */
async function withUser<T>(run: (email: string) => Promise<T>): Promise<ActionResult<T>> {
  try {
    const session = await auth();
    const email = session?.user?.email;
    if (!email) return { success: false, error: "로그인이 필요합니다." };
    return { success: true, data: await run(email) };
  } catch (err) {
    if (err instanceof UserError) return { success: false, error: err.message };
    console.error("deck action error:", err);
    return { success: false, error: "요청을 처리하지 못했습니다." };
  }
}

function decksCol(email: string) {
  return getAdminDb().collection("users").doc(email).collection("decks");
}

function favoritesDoc(email: string) {
  return getAdminDb().collection("users").doc(email).collection("favorites").doc("default");
}

function parseDeckId(value: unknown): string {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(value)) {
    throw new UserError("잘못된 덱입니다.");
  }
  return value;
}

function parseName(value: unknown): string {
  const name = typeof value === "string" ? value.trim() : "";
  if (!name || name.length > MAX_NAME_LENGTH) throw new UserError("덱 이름을 확인해 주세요.");
  return name;
}

function parseMemo(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string" || value.length > MAX_MEMO_LENGTH) {
    throw new UserError(`메모는 최대 ${MAX_MEMO_LENGTH}자까지 저장할 수 있습니다.`);
  }
  return value;
}

function parseCardId(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    throw new UserError("잘못된 카드입니다.");
  }
  return value;
}

function parseCards(value: unknown): { cards: DeckCard[]; cardCount: number } {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_DECK_CARDS) {
    throw new UserError("덱 구성을 확인해 주세요.");
  }
  const cards = value.map((item) => {
    const count = item?.count;
    if (!Number.isInteger(count) || count < 1) throw new UserError("덱 구성을 확인해 주세요.");
    return { cardId: parseCardId(item?.cardId), count: count as number };
  });
  const cardCount = cards.reduce((sum, card) => sum + card.count, 0);
  if (cardCount > MAX_DECK_CARDS) throw new UserError("덱 구성을 확인해 주세요.");
  return { cards, cardCount };
}

export async function saveDeck(
  name: string,
  cards: DeckCard[],
  memo?: string
): Promise<ActionResult<string>> {
  return withUser(async (email) => {
    const now = new Date().toISOString();
    const data = {
      name: parseName(name),
      ...parseCards(cards),
      memo: parseMemo(memo),
      createdAt: now,
      updatedAt: now,
    };
    const col = decksCol(email);
    const ref = col.doc();
    await getAdminDb().runTransaction(async (tx) => {
      const existing = await tx.get(col);
      if (existing.size >= MAX_DECKS) {
        throw new UserError(`덱은 최대 ${MAX_DECKS}개까지 저장할 수 있습니다.`);
      }
      tx.create(ref, data);
    });
    return ref.id;
  });
}

export async function updateDeck(
  deckId: string,
  name: string,
  cards: DeckCard[],
  memo?: string
): Promise<ActionResult<null>> {
  return withUser(async (email) => {
    await decksCol(email).doc(parseDeckId(deckId)).update({
      name: parseName(name),
      ...parseCards(cards),
      memo: parseMemo(memo),
      updatedAt: new Date().toISOString(),
    });
    return null;
  });
}

export async function updateDeckMemo(deckId: string, memo: string): Promise<ActionResult<null>> {
  return withUser(async (email) => {
    await decksCol(email).doc(parseDeckId(deckId)).update({
      memo: parseMemo(memo),
      updatedAt: new Date().toISOString(),
    });
    return null;
  });
}

export async function loadDecks(): Promise<ActionResult<SavedDeck[]>> {
  return withUser(async (email) => {
    const snapshot = await decksCol(email).orderBy("updatedAt", "desc").get();
    return snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name,
        cards: data.cards,
        cardCount: data.cardCount,
        memo: data.memo ?? "",
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    });
  });
}

export async function deleteDeck(deckId: string): Promise<ActionResult<null>> {
  return withUser(async (email) => {
    await decksCol(email).doc(parseDeckId(deckId)).delete();
    return null;
  });
}

export async function loadFavorites(): Promise<ActionResult<number[]>> {
  return withUser(async (email) => {
    const snap = await favoritesDoc(email).get();
    return (snap.data()?.cardIds as number[] | undefined) ?? [];
  });
}

export async function toggleFavorite(cardId: number): Promise<ActionResult<number[]>> {
  return withUser(async (email) => {
    const id = parseCardId(cardId);
    const ref = favoritesDoc(email);
    return getAdminDb().runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const current = (snap.data()?.cardIds as number[] | undefined) ?? [];
      const removing = current.includes(id);
      if (!removing && current.length >= MAX_FAVORITES) {
        throw new UserError(`즐겨찾기는 최대 ${MAX_FAVORITES}개까지 가능합니다.`);
      }
      const cardIds = removing ? current.filter((c) => c !== id) : [...current, id];
      tx.set(ref, { cardIds, updatedAt: new Date().toISOString() });
      return cardIds;
    });
  });
}
