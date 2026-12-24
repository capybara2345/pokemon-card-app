import { NextResponse } from "next/server";
import { getAdminDb } from "../../lib/firebaseAdmin";
import { fetchCards } from "../../lib/fetchCards";
import { auth } from "../../../auth";

// Firestore 배치 최대 한도
const BATCH_SIZE = 499;

const ADMIN_EMAILS = (process.env.SYNC_ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export async function POST() {
  const session = await auth();
  const userEmail = session?.user?.email?.toLowerCase() ?? "";

  // SYNC_ADMIN_EMAILS가 비어 있으면 아무도 실행할 수 없다
  if (!userEmail || !ADMIN_EMAILS.includes(userEmail)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const cards = await fetchCards();

    if (cards.length === 0) {
      return NextResponse.json({ error: "No cards available to sync" }, { status: 400 });
    }

    const db = getAdminDb();
    const cardsCol = db.collection("cards");
    const existingRefs = await cardsCol.listDocuments();

    // 새 데이터를 먼저 쓰고, 목록에서 빠진 카드만 마지막에 삭제 (중간에 실패해도 데이터가 비지 않음)
    const newIds = new Set<string>();
    for (let i = 0; i < cards.length; i += BATCH_SIZE) {
      const batch = db.batch();
      for (const card of cards.slice(i, i + BATCH_SIZE)) {
        const id = String(card.ID);
        newIds.add(id);
        batch.set(cardsCol.doc(id), card);
      }
      await batch.commit();
    }

    const stale = existingRefs.filter((ref) => !newIds.has(ref.id));
    for (let i = 0; i < stale.length; i += BATCH_SIZE) {
      const batch = db.batch();
      for (const ref of stale.slice(i, i + BATCH_SIZE)) batch.delete(ref);
      await batch.commit();
    }

    return NextResponse.json({
      success: true,
      deleted: stale.length,
      written: cards.length,
      total: cards.length,
    });
  } catch (err) {
    console.error("sync-cards error:", err);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}
