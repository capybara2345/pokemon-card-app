import { Metadata } from "next";
import { readFileSync } from "fs";
import { join } from "path";
import TournamentDeckList from "./TournamentDeckList";
import { auth } from "@/auth";

import { cookies } from "next/headers";
import { translations, type Lang } from "../i18n/translations";
import { SITE_URL } from "../lib/constants";

export const metadata: Metadata = {
  title: "토너먼트 덱 | Tournament Decks",
  description:
    "Pokémon Pocket TCG 토너먼트에서 사용된 상위 덱 리스트를 확인하세요. 최근 토너먼트에서 좋은 성적을 거둔 덱 아키타입과 카드 구성을 살펴보세요. PTCGP tournament meta decks, archetypes, and matchups.",
  keywords: [
    "포켓몬 포켓 토너먼트 덱",
    "포켓몬 포켓 메타",
    "포켓몬 포켓 덱 리스트",
    "pokemon pocket tournament decks",
    "pokemon tcg pocket meta",
    "pokemon pocket deck tier list",
    "PTCGP tournament",
    "pokemon pocket best decks",
    "ポケポケ トーナメントデッキ",
    "ポケポケ メタ",
    "ポケポケ デッキリスト",
    "ポケポケ デッキ Tier",
    "ポケポケ 最強デッキ",
    "ポケポケ 大会デッキ",
    "ポケモンTCGポケット メタ",
    "ポケポケ デッキメタ",
    "ポケポケ 勝率",
    "ポケポケ おすすめデッキ",
  ],
  openGraph: {
    title: "토너먼트 덱 | Pokemon TCG Pocket Tournament Decks",
    description:
      "최근 토너먼트에서 상위 덱 리스트와 매치업 데이터를 확인하세요.",
    url: `${SITE_URL}/tournament-decks`,
    type: "website",
  },
  alternates: {
    canonical: `${SITE_URL}/tournament-decks`,
  },
};

interface CardItem {
  count: number;
  id: string;
  name: string;
  koName: string | null;
  enName: string | null;
  image: string;
  numericId: number | null;
  expansion: string | null;
  hp: number | null;
}

export interface EnrichedDeck {
  name: string;
  displayName: string;
  winRate: number | null;
  totalGames: number | null;
  bestScore: number;
  bestStrength: number;
  popularity: number;
  percentOfGames: number;
  /** 토너먼트 데이터에서 해당 아키타입이 처음 관측된 시각 (ISO) */
  firstSeenAt?: string | null;
  cards: CardItem[];
  energyTypes: string[];
  matchups: DeckMatchup[];
}

export interface DeckMatchup {
  /** 상대 덱의 name (아키타입 ID) */
  name: string;
  displayName: string;
  /** 0~100 */
  winRate: number;
  games: number;
}

type MatchupsJson = Record<string, { name: string; winRate: number; totalGames: number }[]>;

/** 표본이 적은 상성은 우연에 좌우되므로 이 경기 수 이상만 표시 */
const MIN_MATCHUP_GAMES = 10;

interface TournamentDecksJson {
  updatedAt: string;
  decks: Array<
    Omit<EnrichedDeck, "displayName" | "matchups"> & {
      displayNameKo: string;
      displayNameEn: string;
    }
  >;
}

function loadJson<T>(filename: string): T {
  const path = join(process.cwd(), "public", "data", filename);
  const content = readFileSync(path, "utf-8");
  try {
    return JSON.parse(content) as T;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to parse ${filename}: ${message}`);
  }
}

export default async function TournamentDecksPage() {
  const cookieStore = await cookies();
  const lang = (cookieStore.get("lang")?.value ?? "ko") as Lang;
  const t = translations[lang].tournament;

  const session = await auth();

  let data: TournamentDecksJson;
  try {
    data = loadJson<TournamentDecksJson>("tournament-decks.json");
  } catch {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-md text-center space-y-3">
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {t.pageTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {lang === "en"
              ? "Tournament data is temporarily unavailable. Please try again later."
              : "토너먼트 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."}
          </p>
        </div>
      </main>
    );
  }

  let matchupData: MatchupsJson = {};
  try {
    matchupData = loadJson<MatchupsJson>("matchup-data.json");
  } catch (err) {
    console.warn("matchup data unavailable:", err);
  }

  const displayNames = new Map(
    data.decks.map((d) => [d.name, lang === "ko" ? d.displayNameKo : d.displayNameEn])
  );
  const enriched: EnrichedDeck[] = data.decks.map((deck) => ({
    ...deck,
    displayName: displayNames.get(deck.name) ?? deck.name,
    matchups: (matchupData[deck.name] ?? [])
      .filter((m) => m.name !== deck.name && m.totalGames >= MIN_MATCHUP_GAMES)
      .flatMap((m) => {
        const displayName = displayNames.get(m.name);
        return displayName
          ? [{ name: m.name, displayName, winRate: Math.round(m.winRate * 1000) / 10, games: m.totalGames }]
          : [];
      })
      .sort((a, b) => b.winRate - a.winRate),
  }));

  const topDecks = enriched.slice(0, 5);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name:
      lang === "en"
        ? "Pokémon Pocket Tournament Deck List"
        : "포켓몬 포켓 토너먼트 덱 리스트",
    itemListElement: topDecks.map((deck, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: deck.displayName,
      description:
        lang === "en"
          ? `Win rate ${deck.winRate ?? "-"}% · ${deck.totalGames ?? "-"} games · Popularity ${(deck.popularity * 100).toFixed(1)}%`
          : `승률 ${deck.winRate ?? "-"}% · ${deck.totalGames ?? "-"}경기 · 인기도 ${(deck.popularity * 100).toFixed(1)}%`,
    })),
  };

  return (
    <main className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="flex flex-col gap-4 p-4 md:p-6 min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors">
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
          {t.pageTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t.subtitle}
        </p>

        <TournamentDeckList decks={enriched} session={session} minMatchupGames={MIN_MATCHUP_GAMES} />

        <div className="text-center text-[10px] text-slate-400 dark:text-slate-500 mt-2">
          <a
            href="https://play.limitlesstcg.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-600 dark:hover:text-slate-300 underline underline-offset-2"
          >
            {t.source}
          </a>
        </div>
      </div>
    </main>
  );
}
