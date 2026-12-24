"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { buildCardListQuery, parseCardListQuery, PAGE_SIZES } from "../lib/cardListQuery";
import { useEscapeKey } from "../lib/useEscapeKey";
import { createPortal } from "react-dom";
import {
  type PokemonCard,
  resolveCardImageSrc,
  getCardImageAlternateSrc,
  cardMatchesTypeFilter,
  cardTypeParts,
  isDualCardType,
  isPokemonCardType,
} from "../data/cards";
import { TypePills } from "./TypePills";
import {
  getRelatedItems,
  getRelatedStadium,
  getRelatedSupporters,
  getRelatedTools,
  getRelatedSortValue,
} from "../lib/relatedTrainers";
import { buildCardNameLookup } from "../lib/cardNameLookup";
import { cardMatchesCardTypeFilter, parseCardTypeFlags } from "../lib/cardTypeFlags";
import { CardNameBadges } from "./CardNameBadges";
import { RelatedCardNames } from "./RelatedCardNames";
import { useLanguage } from "../i18n/context";

const TYPE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  풀: { bg: "bg-green-100", text: "text-green-800", border: "border-green-300" },
  불: { bg: "bg-red-100", text: "text-red-800", border: "border-red-300" },
  물: { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-300" },
  번개: { bg: "bg-yellow-100", text: "text-yellow-800", border: "border-yellow-300" },
  초: { bg: "bg-purple-100", text: "text-purple-800", border: "border-purple-300" },
  악: { bg: "bg-gray-800", text: "text-gray-100", border: "border-gray-600" },
  격투: { bg: "bg-orange-100", text: "text-orange-800", border: "border-orange-300" },
  땅: { bg: "bg-amber-100", text: "text-amber-800", border: "border-amber-300" },
  무색: { bg: "bg-gray-100", text: "text-gray-700", border: "border-gray-300" },  강철: { bg: "bg-slate-200", text: "text-slate-700", border: "border-slate-400" },
  드래곤: { bg: "bg-orange-100", text: "text-orange-800", border: "border-orange-300" },
  // EN aliases
  Grass: { bg: "bg-green-100", text: "text-green-800", border: "border-green-300" },
  Fire: { bg: "bg-red-100", text: "text-red-800", border: "border-red-300" },
  Water: { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-300" },
  Lightning: { bg: "bg-yellow-100", text: "text-yellow-800", border: "border-yellow-300" },
  Psychic: { bg: "bg-purple-100", text: "text-purple-800", border: "border-purple-300" },
  Darkness: { bg: "bg-gray-800", text: "text-gray-100", border: "border-gray-600" },
  Fighting: { bg: "bg-orange-100", text: "text-orange-800", border: "border-orange-300" },
  Colorless: { bg: "bg-gray-100", text: "text-gray-700", border: "border-gray-300" },
  Metal: { bg: "bg-slate-200", text: "text-slate-700", border: "border-slate-400" },
  Dragon: { bg: "bg-orange-100", text: "text-orange-800", border: "border-orange-300" },
};

const EVOLUTION_COLORS: Record<string, string> = {
  기본: "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
  "1진화": "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300",
  "2진화": "bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-300",
  // EN aliases
  Basic: "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
  "Stage 1": "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300",
  "Stage 2": "bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-300",
};



const EVOLUTION_ORDER = ["기본", "1진화", "2진화", "Basic", "Stage 1", "Stage 2"];
const PAGE_SIZE = 50;

function countEnergy(energy: string | undefined): number {
  if (!energy || energy.trim() === "" || energy.trim() === "-") return 0;
  return energy.split("/").reduce((sum, seg) => {
    const trimmed = seg.trim();
    if (!trimmed || trimmed === "-") return sum;
    const m = trimmed.match(/(\d+)/);
    return sum + (m ? parseInt(m[1], 10) : 1);
  }, 0);
}

type SortDir = "asc" | "desc" | null;

type GridColumnKey =
  | keyof PokemonCard
  | "관련서포터"
  | "관련아이템"
  | "관련도구"
  | "관련스타디움";

const RELATED_COLUMN_KEYS = new Set<GridColumnKey>([
  "관련서포터",
  "관련아이템",
  "관련도구",
  "관련스타디움",
]);

export default function CardGrid({ cards }: { cards: PokemonCard[] }) {
  const { t, lang } = useLanguage();

  const cardNameLookup = useMemo(
    () => buildCardNameLookup(cards, lang),
    [cards, lang],
  );

  const COLUMNS: { key: GridColumnKey; label: string; width: string }[] = [
    { key: "타입", label: t.card.type, width: "w-24 min-w-[6rem]" },
    { key: "이름", label: t.card.name, width: "w-28 min-w-[7rem]" },
    { key: "진화", label: t.card.evolutionLabel, width: "w-14 min-w-[3.5rem]" },
    { key: "HP", label: "HP", width: "w-12 min-w-[3rem]" },
    { key: "기술명", label: t.card.skillName, width: "w-24 min-w-[6rem]" },
    { key: "기술추가효과", label: t.card.effect, width: "w-40 min-w-[10rem]" },
    { key: "필요에너지", label: t.filter.skillEnergy, width: "w-20 min-w-[5rem]" },
    { key: "피해량", label: t.card.damage, width: "w-12 min-w-[3rem]" },
    { key: "후퇴에너지", label: t.filter.retreatEnergy, width: "w-14 min-w-[3.5rem]" },
    { key: "특성", label: t.card.ability, width: "w-20 min-w-[5rem]" },
    { key: "약점", label: t.card.weakness, width: "w-14 min-w-[3.5rem]" },
    { key: "관련서포터", label: t.card.relatedSupporters, width: "w-24 min-w-[6rem]" },
    { key: "관련아이템", label: t.card.relatedItems, width: "w-24 min-w-[6rem]" },
    { key: "관련도구", label: t.card.relatedTools, width: "w-24 min-w-[6rem]" },
    { key: "관련스타디움", label: t.card.relatedStadium, width: "w-24 min-w-[6rem]" },
    { key: "키워드", label: t.card.keyword, width: "w-16 min-w-[4rem]" },
    { key: "확장팩", label: t.card.expansion, width: "w-28 min-w-[7rem]" },
  ];

  // 뒤로 가기로 돌아와도 맞는 값을 얻도록 서버 prop이 아니라 현재 주소에서 읽는다
  const searchParams = useSearchParams();
  const [initialQuery] = useState(() => parseCardListQuery(Object.fromEntries(searchParams)));
  const [search, setSearch] = useState(initialQuery.search);
  const [debouncedSearch, setDebouncedSearch] = useState(initialQuery.search);
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 200);
    return () => clearTimeout(t);
  }, [search]);
  const [requestedPage, setPage] = useState(initialQuery.page);
  const [filters, setFilters] = useState<{
    타입: string[];
    진화: string[];
    키워드: string[];
    확장팩: string[];
    후퇴에너지: string[];
  }>(() => ({
    타입: initialQuery.types,
    진화: initialQuery.evolutions,
    키워드: initialQuery.keywords,
    // 확장팩 이름은 언어마다 다르므로 현재 목록에 있는 것만 적용
    확장팩: cards.some((c) => c.확장팩 === initialQuery.expansion) ? [initialQuery.expansion] : [],
    후퇴에너지: initialQuery.retreat ? [initialQuery.retreat] : [],
  }));
  const [sort, setSort] = useState<{ key: GridColumnKey | null; dir: SortDir }>({
    key: null,
    dir: null,
  });
  const [showAdvanced, setShowAdvanced] = useState(
    initialQuery.keywords.length > 0 || initialQuery.hasAbility || initialQuery.colorless
  );
  const [filterCardTypes, setFilterCardTypes] = useState<string[]>(initialQuery.cardTypes);
  const [filterSpecial, setFilterSpecial] = useState(initialQuery.hasAbility);
  const [filterColorless, setFilterColorless] = useState(initialQuery.colorless);
  const [dark, setDark] = useState(false);
  const [selectedCard, setSelectedCard] = useState<PokemonCard | null>(null);
  const [mobileDetail, setMobileDetail] = useState<PokemonCard | null>(null);
  const [pageSize, setPageSize] = useState(initialQuery.pageSize);
  const [filterSkillEnergy, setFilterSkillEnergy] = useState<number[]>(
    initialQuery.skillEnergy === null ? [] : [initialQuery.skillEnergy]
  );
  const listTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = saved === "dark" || (!saved && prefersDark);
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const resetPage = () => setPage(1);

  const toggleFilter = (
    group: keyof typeof filters,
    value: string
  ) => {
    resetPage();
    setFilters((prev) => {
      const current = prev[group];
      return {
        ...prev,
        [group]: current.includes(value)
          ? current.filter((v) => v !== value)
          : [...current, value],
      };
    });
  };

  const handleSort = (key: GridColumnKey) => {
    setSort((prev) => {
      if (prev.key === key) {
        if (prev.dir === "asc") return { key, dir: "desc" };
        if (prev.dir === "desc") return { key: null, dir: null };
      }
      return { key, dir: "asc" };
    });
  };

  const filterOptions = useMemo(() => {
    const allTypes = [...new Set(cards.map((c) => c.타입))];
    return {
      포켓몬타입: allTypes.filter((t) => isPokemonCardType(t) && !isDualCardType(t)),
      트레이너스타입: allTypes.filter((t) => !isPokemonCardType(t)),
      진화: EVOLUTION_ORDER.filter((e) => cards.some((c) => c.진화 === e)),
      키워드: [...new Set(
        cards.flatMap((c) =>
          c.키워드 ? c.키워드.split(",").map((k) => k.trim()).filter(Boolean) : []
        )
      )].sort((a, b) => a.localeCompare(b, "ko")),
      확장팩: [...new Set(cards.map((c) => c.확장팩).filter(Boolean))],
      후퇴에너지: [...new Set(cards.map((c) => String(c.후퇴에너지)))].sort(
        (a, b) => Number(a) - Number(b)
      ),
    };
  }, [cards]);

  // 확장팩별 전체 카드 수
  const expansionCardCount = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of cards) {
      if (c.확장팩) map.set(c.확장팩, (map.get(c.확장팩) ?? 0) + 1);
    }
    return map;
  }, [cards]);

  // 카드 ID별 기술에너지 수 사전 계산 (필터용)
  const energyCounts = useMemo(() => {
    const map = new Map<number, { e1: number; e2: number }>();
    for (const c of cards) {
      map.set(c.ID, {
        e1: countEnergy(c.필요에너지),
        e2: c.기술명2 ? countEnergy(c.필요에너지2) : -1,
      });
    }
    return map;
  }, [cards]);

  const filtered = useMemo(() => {
    let result = cards;

    if (debouncedSearch.trim()) {
      const q = debouncedSearch.trim().toLowerCase();
      const SEARCH_FIELDS: (keyof PokemonCard)[] = ["이름", "기술명", "기술명2", "기술추가효과", "기술추가효과2", "키워드", "특성", "특성효과"];
      result = result.filter((card) =>
        SEARCH_FIELDS.some((key) => String(card[key] ?? "").toLowerCase().includes(q))
      );
    }

    if (filters.타입.length)
      result = result.filter((c) => cardMatchesTypeFilter(c.타입, filters.타입));
    if (filters.진화.length)
      result = result.filter((c) => filters.진화.includes(c.진화));
    if (filters.키워드.length)
      result = result.filter((c) =>
        c.키워드 &&
        filters.키워드.some((kw) =>
          c.키워드.split(",").map((k) => k.trim()).includes(kw)
        )
      );
    if (filters.확장팩.length)
      result = result.filter((c) => filters.확장팩.includes(c.확장팩));
    if (filters.후퇴에너지.length)
      result = result.filter((c) => {
        if (filters.후퇴에너지.includes("0") && !isPokemonCardType(c.타입)) return false;
        return filters.후퇴에너지.includes(String(c.후퇴에너지));
      });
    if (filterCardTypes.length)
      result = result.filter((c) =>
        filterCardTypes.some((ct) =>
          ct === "듀얼타입" ? isDualCardType(c.타입) : cardMatchesCardTypeFilter(c.카드타입, ct),
        ),
      );
    if (filterSpecial)
      result = result.filter((c) => c.특성효과 && c.특성효과 !== "-");
    if (filterColorless) {
      const isColorlessOnly = (energy: string) =>
        !!energy && energy !== "-" &&
        energy.split("/").every((seg) => /^무색\d*$/.test(seg.trim()));
      result = result.filter((c) =>
        c.타입 !== "무색" &&
        (isColorlessOnly(c.필요에너지) || (!!c.필요에너지2 && isColorlessOnly(c.필요에너지2)))
      );
    }
    if (filterSkillEnergy.length) {
      result = result.filter((c) => {
        if (filterSkillEnergy.includes(0) && !isPokemonCardType(c.타입)) return false;
        const ec = energyCounts.get(c.ID);
        if (!ec) return false;
        return filterSkillEnergy.includes(ec.e1) || (ec.e2 >= 0 && filterSkillEnergy.includes(ec.e2));
      });
    }

    if (sort.key && sort.dir) {
      const { key, dir } = sort;
      result = [...result].sort((a, b) => {
        const av = RELATED_COLUMN_KEYS.has(key)
          ? getRelatedSortValue(a, key as "관련서포터" | "관련아이템" | "관련도구" | "관련스타디움")
          : a[key as keyof PokemonCard];
        const bv = RELATED_COLUMN_KEYS.has(key)
          ? getRelatedSortValue(b, key as "관련서포터" | "관련아이템" | "관련도구" | "관련스타디움")
          : b[key as keyof PokemonCard];
        if (typeof av === "number" && typeof bv === "number") {
          return dir === "asc" ? av - bv : bv - av;
        }
        const an = parseFloat(String(av));
        const bn = parseFloat(String(bv));
        if (!isNaN(an) && !isNaN(bn)) {
          return dir === "asc" ? an - bn : bn - an;
        }
        return dir === "asc"
          ? String(av).localeCompare(String(bv), "ko")
          : String(bv).localeCompare(String(av), "ko");
      });
    }

    return result;
  }, [cards, debouncedSearch, filters, sort, filterCardTypes, filterSpecial, filterColorless, filterSkillEnergy, energyCounts]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(requestedPage, totalPages);

  // 검색 조건을 주소에 반영해 새로고침·공유·뒤로 가기에서도 유지
  useEffect(() => {
    const query = buildCardListQuery({
      search: debouncedSearch,
      types: filters.타입,
      evolutions: filters.진화,
      keywords: filters.키워드,
      expansion: filters.확장팩[0] ?? "",
      retreat: filters.후퇴에너지[0] ?? "",
      cardTypes: filterCardTypes,
      skillEnergy: filterSkillEnergy[0] ?? null,
      hasAbility: filterSpecial,
      colorless: filterColorless,
      page,
      pageSize,
    });
    if (query !== window.location.search) {
      window.history.replaceState(null, "", `${window.location.pathname}${query}`);
    }
  }, [debouncedSearch, filters, filterCardTypes, filterSkillEnergy, filterSpecial, filterColorless, page, pageSize]);

  const closeDetail = useCallback(() => {
    setSelectedCard(null);
    setMobileDetail(null);
  }, []);
  useEscapeKey(selectedCard !== null || mobileDetail !== null, closeDetail);

  const goToPage = (next: number) => {
    setPage(next);
    listTopRef.current?.scrollIntoView({ block: "start" });
  };

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const typeColor = (type: string) => {
    if (TYPE_COLORS[type]) return TYPE_COLORS[type];
    const first = cardTypeParts(type)[0];
    return TYPE_COLORS[first] ?? { bg: "bg-gray-100", text: "text-gray-700", border: "border-gray-300" };
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6 min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            {t.app.cardListTitle}
          </h1>
          <div className="flex items-center gap-2">
          </div>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t.search.total(filtered.length, cards.length)}
          {totalPages > 1 && (
            <span className="ml-2 text-slate-400 dark:text-slate-500">({t.search.pageOf(page, totalPages)})</span>
          )}
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">
          🔍
        </span>
        <input
          type="text"
          placeholder={t.search.placeholder}
          value={search}
          onChange={(e) => { setSearch(e.target.value); resetPage(); }}
          className="w-full pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 placeholder:text-slate-400 dark:placeholder:text-slate-500"
        />
        {search && (
          <button
            aria-label={t.filter.clear}
            onClick={() => { setSearch(""); resetPage(); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 text-xs"
          >
            ✕
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3">
        {/* 기본 필터 행 */}
        <div className="flex flex-wrap items-center gap-4">
          {/* 포켓몬 타입 */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{t.filter.pokemonType}</span>
            <div className="flex gap-1 flex-wrap">
              {filterOptions.포켓몬타입.map((opt) => {
                const active = filters.타입.includes(opt);
                const tc = typeColor(opt);
                return (
                  <button key={opt} onClick={() => toggleFilter("타입", opt)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer border ${active ? `${tc.bg} ${tc.text} ${tc.border}` : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-400"}`}
                  >{t.pokemonType[opt] ?? opt}</button>
                );
              })}
            </div>
          </div>

          {/* 트레이너스 타입 */}
          {filterOptions.트레이너스타입.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{t.filter.trainers}</span>
              <div className="flex gap-1 flex-wrap">
                {filterOptions.트레이너스타입.map((opt) => {
                  const active = filters.타입.includes(opt);
                  return (
                    <button
                      key={opt}
                      onClick={() => toggleFilter("타입", opt)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer border ${
                        active
                          ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700"
                          : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-400"
                      }`}
                    >{opt}</button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 진화단계 */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{t.filter.evolutionStage}</span>
            <div className="flex gap-1 flex-wrap">
              {filterOptions.진화.map((opt) => {
                const active = filters.진화.includes(opt);
                return (
                  <button key={opt} onClick={() => toggleFilter("진화", opt)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer border ${active ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700" : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-400"}`}
                  >{t.evolution[opt] ?? opt}</button>
                );
              })}
            </div>
          </div>

          {/* 카드타입 (ex / 메가ex) */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide shrink-0">{t.filter.cardType}</span>
            <div className="flex items-center gap-1 flex-wrap">
              {(["ex", "메가ex", "듀얼타입"] as const).map((ct) => {
                const active = filterCardTypes.includes(ct);
                const activeCls =
                  ct === "ex" ? "bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700"
                  : ct === "메가ex" ? "bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700"
                  : "bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300 border-violet-300 dark:border-violet-700";
                const label = ct === "메가ex" ? t.cardTypeLabel.megaEx : ct === "듀얼타입" ? t.cardTypeLabel.dualType : ct;
                return (
                  <button key={ct} onClick={() => { setFilterCardTypes((prev) => prev.includes(ct) ? prev.filter((v) => v !== ct) : [...prev, ct]); resetPage(); }}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${active ? activeCls : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-400"}`}
                  >{label}</button>
                );
              })}
            </div>
          </div>

          {/* 기술에너지 개수 필터 */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide shrink-0">
              {t.filter.skillEnergy}
            </span>
            <select
              value={filterSkillEnergy[0] !== undefined ? String(filterSkillEnergy[0]) : ""}
              onChange={(e) => { setFilterSkillEnergy(e.target.value !== "" ? [Number(e.target.value)] : []); resetPage(); }}
              className="px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 cursor-pointer"
            >
              <option value="">{t.filter.all}</option>
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>{t.filter.energyCount(n)}</option>
              ))}
            </select>
          </div>

          {/* 후퇴에너지 필터 */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide shrink-0">
              {t.filter.retreatEnergy}
            </span>
            <select
              value={filters.후퇴에너지[0] ?? ""}
              onChange={(e) => { setFilters((prev) => ({ ...prev, 후퇴에너지: e.target.value ? [e.target.value] : [] })); resetPage(); }}
              className="px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 cursor-pointer"
            >
              <option value="">{t.filter.all}</option>
              {filterOptions.후퇴에너지.map((opt) => (
                <option key={opt} value={opt}>{t.filter.energyCount(Number(opt))}</option>
              ))}
            </select>
          </div>

          {/* 확장팩 필터 (셀렉트박스) */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide shrink-0">{t.filter.expansion}</span>
            <select
              value={filters.확장팩[0] ?? ""}
              onChange={(e) => { setFilters((prev) => ({ ...prev, 확장팩: e.target.value ? [e.target.value] : [] })); resetPage(); }}
              className="px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 cursor-pointer"
            >
              <option value="">{t.filter.all}</option>
              {filterOptions.확장팩.map((opt) => (
                <option key={opt} value={opt}>{opt} ({expansionCardCount.get(opt) ?? 0})</option>
              ))}
            </select>
          </div>

          {/* 상세필터 토글 버튼 */}
          <div className="ml-auto flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t.filter.perPage}</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); resetPage(); }}
                className="px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 cursor-pointer"
              >
                {PAGE_SIZES.map((n) => (
                  <option key={n} value={n}>{n}개</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setShowAdvanced((v) => !v)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                showAdvanced
                  ? "bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700"
                  : "bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-400"
              }`}
            >
              {t.filter.detailFilter}
              <span className="text-[10px]">{showAdvanced ? "▲" : "▼"}</span>
            </button>
          </div>
        </div>

        {/* 상세 필터 패널 */}
        {showAdvanced && (
          <div className="flex flex-col gap-3 p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {/* 카드타입 / 특성 (베이비 / 울트라비스트 / 특성 / 무색기술) */}
            <div className="flex items-start gap-3">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide pt-1 min-w-[48px] whitespace-nowrap">{t.filter.cardType}</span>
              <div className="flex items-center gap-1 flex-wrap">
              <button
                onClick={() => { setFilterCardTypes((prev) => prev.includes("베이비") ? prev.filter((v) => v !== "베이비") : [...prev, "베이비"]); resetPage(); }}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  filterCardTypes.includes("베이비")
                    ? "bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 border-sky-300 dark:border-sky-700"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-400"
                }`}
              >{t.cardTypeLabel.baby}</button>
              <button
                onClick={() => { setFilterCardTypes((prev) => prev.includes("울트라비스트") ? prev.filter((v) => v !== "울트라비스트") : [...prev, "울트라비스트"]); resetPage(); }}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  filterCardTypes.includes("울트라비스트")
                    ? "bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300 border-teal-300 dark:border-teal-700"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-400"
                }`}
              >{t.cardTypeLabel.ultraBeast}</button>
              <button
                onClick={() => { setFilterCardTypes((prev) => prev.includes("고대") ? prev.filter((v) => v !== "고대") : [...prev, "고대"]); resetPage(); }}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  filterCardTypes.includes("고대")
                    ? "bg-lime-100 dark:bg-lime-900/50 text-lime-700 dark:text-lime-300 border-lime-300 dark:border-lime-700"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-400"
                }`}
              >{t.cardTypeLabel.ancient}</button>
              <button
                onClick={() => { setFilterCardTypes((prev) => prev.includes("미래") ? prev.filter((v) => v !== "미래") : [...prev, "미래"]); resetPage(); }}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  filterCardTypes.includes("미래")
                    ? "bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300 border-cyan-300 dark:border-cyan-700"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-400"
                }`}
              >{t.cardTypeLabel.future}</button>
              <button
                onClick={() => { setFilterSpecial((v) => !v); resetPage(); }}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  filterSpecial
                    ? "bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-700"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-400"
                }`}
              >{t.filter.hasAbility}</button>
              <button
                onClick={() => { setFilterColorless((v) => !v); resetPage(); }}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  filterColorless
                    ? "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 border-gray-400 dark:border-gray-500"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-400"
                }`}
              >{t.filter.hasColorlessSkillShort}</button>
              </div>
            </div>

            {/* 키워드 필터 - 그룹별 */}
            {(() => {
              const allKw = filterOptions.키워드;
              const used = new Set<string>();
              const take = (pred: (k: string) => boolean) => {
                const r = allKw.filter((k) => !used.has(k) && pred(k));
                r.forEach((k) => used.add(k));
                return r;
              };
              const 상태이상키워드 = take((k) => /독|혼란|마비|잠듦|화상|상태이상/.test(k));
              const 방어면역키워드 = take((k) => /면역/.test(k) || ["약점 무시","약점 무효","효과 무시","데미지 감소","기술 데미지 감소 부여","기사회생","동전 피격 방어","HP 만땅 데미지 감소"].includes(k));
              const 추가피해키워드 = take((k) => k.includes("기반 피해"));
              const 피해키워드 = take((k) => /피해/.test(k) || ["자해","반격 기절","데미지 반사","데미지 이동","데미지 강화","HP 강제 감소","HP 절반","기절 유발","지연 피해","피격 데미지 증가"].includes(k));
              const 에너지키워드 = take((k) => /에너지/.test(k) || ["후퇴비용 감소","후퇴비용 증가","기술비용 감소","기술비용 증가"].includes(k));
              const 회복키워드 = take((k) => /회복/.test(k) || k === "HP 증가");
              const 교체이동키워드 = take((k) => /교체/.test(k) || ["자신 귀환","기절 시 귀환","상대 귀환 강제","벤치 전개","상대 벤치 전개"].includes(k));
              const 덱패조작키워드 = take((k) => /드로우|덱 서치|덱 조작|덱 확인|트래쉬 회수|패 조작|패 확인|자신 덱 트래쉬/.test(k));
              const 방해차단키워드 = take((k) => /차단|금지|덱 파괴|스태디움 제거|도구 트래쉬/.test(k) || ["상대 패 트래쉬","포인트 차단"].includes(k));
              const 진화키워드 = take((k) => /진화|퇴화|화석/.test(k));
              const 기술동전키워드 = take((k) => /기술 계승|기술 복사|기술 사용 조건|서포트 복사|연속 기술|차례 종료|동전 확정|HP 조건 실패|추가 포인트/.test(k));
              const 기타키워드 = take(() => true);
              const kwGroups = [
                { label: t.filter.keywordGroups.abnormal, options: 상태이상키워드 },
                { label: t.filter.keywordGroups.defense, options: 방어면역키워드 },
                { label: t.filter.keywordGroups.bonusDamage, options: 추가피해키워드 },
                { label: t.filter.keywordGroups.damage, options: 피해키워드 },
                { label: t.filter.keywordGroups.energy, options: 에너지키워드 },
                { label: t.filter.keywordGroups.recovery, options: 회복키워드 },
                { label: t.filter.keywordGroups.swap, options: 교체이동키워드 },
                { label: t.filter.keywordGroups.deckHand, options: 덱패조작키워드 },
                { label: t.filter.keywordGroups.disrupt, options: 방해차단키워드 },
                { label: t.filter.keywordGroups.evolution, options: 진화키워드 },
                { label: t.filter.keywordGroups.skillCoin, options: 기술동전키워드 },
                { label: t.filter.keywordGroups.other, options: 기타키워드 },
              ].filter((g) => g.options.length > 0);

              return kwGroups.map(({ label, options }) => (
                <div key={label} className="flex items-start gap-3">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide pt-1 min-w-[48px] whitespace-nowrap">
                    {label}
                  </span>
                  <div className="flex gap-1 flex-wrap">
                    {options.map((opt) => {
                      const active = filters.키워드.includes(opt);
                      return (
                        <button
                          key={opt}
                          onClick={() => toggleFilter("키워드", opt)}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700"
                              : "bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-400"
                          }`}
                        >
                          {t.keywords[opt] ?? opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ));
            })()}
          </div>
        )}

        {/* 초기화 버튼 */}
        {(filters.타입.length || filters.진화.length || filters.키워드.length || filters.확장팩.length || filters.후퇴에너지.length || filterCardTypes.length || filterSpecial || filterColorless || filterSkillEnergy.length) ? (
          <div>
            <button
              onClick={() => { setFilters({ 타입: [], 진화: [], 키워드: [], 확장팩: [], 후퇴에너지: [] }); setFilterCardTypes([]); setFilterSpecial(false); setFilterColorless(false); setFilterSkillEnergy([]); resetPage(); }}
              className="px-2.5 py-1 rounded-full text-xs font-medium text-red-500 dark:text-red-400 border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
            >
              {t.filter.clear}
            </button>
          </div>
        ) : null}
      </div>

      {/* 페이지 이동 시 스크롤 기준점 */}
      <div ref={listTopRef} aria-hidden className="-mb-4 scroll-mt-16" />

      {/* Mobile List */}
      <div className="block md:hidden rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm bg-white dark:bg-slate-800 divide-y divide-slate-100 dark:divide-slate-700">
        {paginated.length === 0 && (
          <div className="text-center py-12 text-slate-400 dark:text-slate-500 text-sm">
            {t.search.noResults}
          </div>
        )}
        {paginated.map((card) => {
          const nameText = card.이름.replace(/\s+ex$/i, "").trim();
          const typeFlags = parseCardTypeFlags(card.카드타입);
          return (
            <div key={card.ID} className="flex items-center gap-2 px-3 py-2.5">
              <TypePills type={card.타입} className="shrink-0" />
              <span className="flex-1 text-sm font-semibold text-slate-800 dark:text-slate-100 min-w-0 truncate inline-flex items-center gap-1 flex-wrap">
                <span className="truncate">{nameText}</span>
                <CardNameBadges
                  flags={typeFlags}
                  megaExLabel={t.cardTypeLabel.megaEx}
                  ancientLabel={t.cardTypeLabel.ancient}
                  futureLabel={t.cardTypeLabel.future}
                />
              </span>
              <span className={`shrink-0 inline-block px-2 py-0.5 rounded text-xs font-medium ${EVOLUTION_COLORS[card.진화] ?? "bg-gray-100 text-gray-600"}`}>
                {card.진화}
              </span>
              <button
                type="button"
                onClick={() => setMobileDetail(card)}
                className="shrink-0 px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700 hover:bg-indigo-100 dark:hover:bg-indigo-800/40 transition-colors"
              >
                {t.deck.showDetail}
              </button>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm bg-white dark:bg-slate-800">
        <table className="text-sm w-full border-collapse table-fixed min-w-[88rem]">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs uppercase tracking-wide">
              {COLUMNS.map(({ key, label, width }) => (
                <th
                  key={key}
                  onClick={() => handleSort(key)}
                  className={`${width} px-3 py-3 text-center font-semibold whitespace-nowrap cursor-pointer select-none hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors`}
                >
                  <span className="flex items-center justify-center gap-1">
                    {label}
                    <SortIcon currentKey={key} sort={sort} />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={COLUMNS.length}
                  className="text-center py-12 text-slate-400 dark:text-slate-500 text-sm"
                >
                  {t.search.noResults}
                </td>
              </tr>
            )}
            {paginated.flatMap((card, idx) => {
              const typeFlags = parseCardTypeFlags(card.카드타입);
              const rowBg = typeFlags.megaEx
                ? "bg-rose-50/60 dark:bg-rose-900/10 hover:bg-rose-100/60 dark:hover:bg-rose-900/20"
                : typeFlags.ultraBeast
                  ? "bg-teal-50/60 dark:bg-teal-900/10 hover:bg-teal-100/60 dark:hover:bg-teal-900/20"
                  : typeFlags.ex
                    ? "bg-amber-50/60 dark:bg-amber-900/10 hover:bg-amber-100/60 dark:hover:bg-amber-900/20"
                    : typeFlags.baby
                      ? "bg-sky-50/60 dark:bg-sky-900/10 hover:bg-sky-100/60 dark:hover:bg-sky-900/20"
                      : typeFlags.ancient
                        ? "bg-lime-50/60 dark:bg-lime-900/10 hover:bg-lime-100/60 dark:hover:bg-lime-900/20"
                        : typeFlags.future
                          ? "bg-cyan-50/60 dark:bg-cyan-900/10 hover:bg-cyan-100/60 dark:hover:bg-cyan-900/20"
                          : "hover:bg-indigo-50/40 dark:hover:bg-indigo-900/20";
              const py = "py-2.5";
              const rs = card.기술명2 ? 2 : 1;
              const nameText = card.이름.replace(/\s+ex$/i, "").trim();
              const rowCls = `border-t border-slate-100 dark:border-slate-700 transition-colors ${rowBg}`;
              const row2Cls = `border-t border-dashed border-slate-200 dark:border-slate-700/60 transition-colors ${rowBg}`;

              const firstRow = (
                <tr key={`${card.이름}-${idx}-0`} className={rowCls}>
                  {/* 타입 */}
                  <td rowSpan={rs} className={`px-3 ${py} text-center align-middle`}>
                    <TypePills type={card.타입} />
                  </td>

                  {/* 이름 */}
                  <td rowSpan={rs} className={`px-3 ${py} text-center font-semibold whitespace-nowrap align-middle`}>
                    <button
                      type="button"
                      onClick={() => setSelectedCard(card)}
                      className="hover:underline decoration-dotted underline-offset-2 cursor-pointer transition-opacity hover:opacity-75 inline-flex items-center justify-center gap-1 flex-wrap"
                    >
                      <span className="text-slate-800 dark:text-slate-100">{nameText}</span>
                      <CardNameBadges
                        flags={typeFlags}
                        megaExLabel={t.cardTypeLabel.megaEx}
                        ancientLabel={t.cardTypeLabel.ancient}
                        futureLabel={t.cardTypeLabel.future}
                      />
                    </button>
                  </td>

                  {/* 진화 */}
                  <td rowSpan={rs} className={`px-3 ${py} text-center align-middle`}>
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${EVOLUTION_COLORS[card.진화] ?? "bg-gray-100 text-gray-600"}`}
                    >
                      {card.진화}
                    </span>
                  </td>

                  {/* HP */}
                  <td rowSpan={rs} className={`px-3 ${py} text-center font-bold align-middle`}>
                    <span className={valueColor(card.HP)}>{card.HP === 0 ? "—" : card.HP}</span>
                  </td>

                  {/* 기술명1 */}
                  <td className={`px-3 ${py} whitespace-nowrap align-middle`}>
                    {card.기술명 && card.기술명 !== "-" ? (
                      <span className="text-slate-700 dark:text-slate-200">{card.기술명}</span>
                    ) : (
                      <span className="text-slate-300 dark:text-slate-600">—</span>
                    )}
                  </td>

                  {/* 기술추가효과1 */}
                  <td className={`px-3 ${py} text-xs text-slate-500 dark:text-slate-400 max-w-[160px] align-middle`}>
                    {card.기술추가효과 === "-" ? (
                      <span className="text-slate-300 dark:text-slate-600">—</span>
                    ) : card.기술추가효과}
                  </td>

                  {/* 필요에너지1 */}
                  <td className={`px-3 ${py} text-center align-middle`}>
                    <EnergyPips energy={card.필요에너지} />
                  </td>

                  {/* 피해량1 */}
                  <td className={`px-3 ${py} text-center font-semibold align-middle`}>
                    <span className={valueColor(card.피해량)}>{card.피해량 && card.피해량 !== "0" && card.피해량 !== "-" ? card.피해량 : "—"}</span>
                  </td>

                  {/* 후퇴에너지 */}
                  <td rowSpan={rs} className={`px-3 ${py} text-center align-middle`}>
                    <span className="flex gap-0.5 justify-center">
                      {Array.from({ length: card.후퇴에너지 }).map((_, i) => (
                        <img key={i} src="/energy/colorless.png" alt="무색" className="inline-block w-3.5 h-3.5" />
                      ))}
                    </span>
                    {card.후퇴에너지 === 0 && <span className="text-slate-300 dark:text-slate-600">—</span>}
                  </td>

                  {/* 특성 */}
                  <td rowSpan={rs} className={`px-3 ${py} text-xs text-slate-500 dark:text-slate-400 align-middle`}>
                    {card.특성 ? (
                      <SpecialAbilityBadge name={card.특성} effect={card.특성효과} />
                    ) : (
                      <span className="text-slate-300 dark:text-slate-600">—</span>
                    )}
                  </td>

                  {/* 약점 */}
                  <td rowSpan={rs} className={`px-3 ${py} text-center align-middle`}>
                    {card.약점 ? (
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-xs font-medium ${typeColor(card.약점).bg} ${typeColor(card.약점).text}`}
                      >
                        {card.약점}
                      </span>
                    ) : (
                      <span className="text-slate-300 dark:text-slate-600">—</span>
                    )}
                  </td>

                  {/* 관련서포터 */}
                  <td rowSpan={rs} className={`px-2 ${py} text-xs text-slate-500 dark:text-slate-400 align-middle break-words`}>
                    <RelatedCardNames
                      names={getRelatedSupporters(card)}
                      lookup={cardNameLookup}
                      onSelect={setSelectedCard}
                    />
                  </td>

                  {/* 관련아이템 */}
                  <td rowSpan={rs} className={`px-2 ${py} text-xs text-slate-500 dark:text-slate-400 align-middle break-words`}>
                    <RelatedCardNames
                      names={getRelatedItems(card)}
                      lookup={cardNameLookup}
                      onSelect={setSelectedCard}
                    />
                  </td>

                  {/* 관련도구 */}
                  <td rowSpan={rs} className={`px-2 ${py} text-xs text-slate-500 dark:text-slate-400 align-middle break-words`}>
                    <RelatedCardNames
                      names={getRelatedTools(card)}
                      lookup={cardNameLookup}
                      onSelect={setSelectedCard}
                    />
                  </td>

                  {/* 관련스타디움 */}
                  <td rowSpan={rs} className={`px-2 ${py} text-xs text-slate-500 dark:text-slate-400 align-middle break-words`}>
                    <RelatedCardNames
                      names={getRelatedStadium(card)}
                      lookup={cardNameLookup}
                      onSelect={setSelectedCard}
                    />
                  </td>

                  {/* 키워드 */}
                  <td rowSpan={rs} className={`px-3 ${py} text-center align-middle`}>
                    {card.키워드 ? (
                      <KeywordBadge keywords={card.키워드} />
                    ) : (
                      <span className="text-slate-300 dark:text-slate-600">—</span>
                    )}
                  </td>

                  {/* 확장팩 */}
                  <td rowSpan={rs} className={`px-3 ${py} text-center text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap align-middle`}>
                    {card.확장팩}
                  </td>
                </tr>
              );

              if (!card.기술명2) return [firstRow];

              return [
                firstRow,
                <tr key={`${card.이름}-${idx}-1`} className={row2Cls}>
                  {/* 기술명2 */}
                  <td className={`px-3 ${py} whitespace-nowrap text-slate-700 dark:text-slate-200 align-middle`}>
                    {card.기술명2}
                  </td>

                  {/* 기술추가효과2 */}
                  <td className={`px-3 ${py} text-xs text-slate-500 dark:text-slate-400 max-w-[160px] align-middle`}>
                    {!card.기술추가효과2 || card.기술추가효과2 === "-" ? (
                      <span className="text-slate-300 dark:text-slate-600">—</span>
                    ) : card.기술추가효과2}
                  </td>

                  {/* 필요에너지2 */}
                  <td className={`px-3 ${py} text-center align-middle`}>
                    <EnergyPips energy={card.필요에너지2 ?? ""} />
                  </td>

                  {/* 피해량2 */}
                  <td className={`px-3 ${py} text-center font-semibold align-middle`}>
                    <span className={valueColor(card.피해량2 ?? "0")}>{card.피해량2 && card.피해량2 !== "0" && card.피해량2 !== "-" ? card.피해량2 : "—"}</span>
                  </td>
                </tr>,
              ];
            })}
          </tbody>
        </table>
      </div>

      {/* Card Image Modal */}
      {selectedCard && typeof window !== "undefined" && createPortal(
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedCard(null)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <div className="relative pointer-events-auto bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-5 flex flex-col items-center gap-3 w-[min(24rem,90vw)]">
              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg leading-none px-1"
              >
                ✕
              </button>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{selectedCard.이름}</p>
              <CardImage id={selectedCard.ID} name={selectedCard.이름} image={selectedCard.image} />
            </div>
          </div>
        </>,
        document.body
      )}

      {/* Mobile Detail Sheet */}
      {mobileDetail && typeof window !== "undefined" && createPortal(
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileDetail(null)}
          />
          <div className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] flex flex-col rounded-t-2xl bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700 shrink-0 gap-2">
              <span className="text-base font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 flex-wrap min-w-0">
                {mobileDetail.이름.replace(/\s+ex$/i, "").trim()}
                <CardNameBadges
                  flags={parseCardTypeFlags(mobileDetail.카드타입)}
                  megaExLabel={t.cardTypeLabel.megaEx}
                  ancientLabel={t.cardTypeLabel.ancient}
                  futureLabel={t.cardTypeLabel.future}
                />
              </span>
              <button
                type="button"
                onClick={() => setMobileDetail(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg leading-none px-1"
              >
                ✕
              </button>
            </div>
            <div className="overflow-y-auto p-4 flex flex-col gap-4">
              <div className="flex justify-center">
                <div className="w-48">
                  <CardImage id={mobileDetail.ID} name={mobileDetail.이름} image={mobileDetail.image} />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col items-center gap-1 bg-slate-50 dark:bg-slate-700/50 rounded-lg p-2">
                  <span className="text-xs text-slate-400">{t.card.type}</span>
                  <TypePills type={mobileDetail.타입} />
                </div>
                <div className="flex flex-col items-center gap-1 bg-slate-50 dark:bg-slate-700/50 rounded-lg p-2">
                  <span className="text-xs text-slate-400">{t.card.evolutionLabel}</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${EVOLUTION_COLORS[mobileDetail.진화] ?? "bg-gray-100 text-gray-600"}`}>{mobileDetail.진화}</span>
                </div>
                <div className="flex flex-col items-center gap-1 bg-slate-50 dark:bg-slate-700/50 rounded-lg p-2">
                  <span className="text-xs text-slate-400">HP</span>
                  <span className={`text-sm font-bold ${valueColor(mobileDetail.HP)}`}>{mobileDetail.HP === 0 ? "—" : mobileDetail.HP}</span>
                </div>
              </div>
              {mobileDetail.특성 && (
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">{t.card.ability}: {mobileDetail.특성}</span>
                  {mobileDetail.특성효과 && mobileDetail.특성효과 !== "-" && (
                    <p className="text-xs text-slate-600 dark:text-slate-300">{mobileDetail.특성효과}</p>
                  )}
                </div>
              )}
              <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3 flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <EnergyPips energy={mobileDetail.필요에너지} />
                  <span className="flex-1 text-sm font-semibold text-slate-700 dark:text-slate-200">{mobileDetail.기술명 && mobileDetail.기술명 !== "-" ? mobileDetail.기술명 : <span className="text-slate-300 dark:text-slate-600 font-normal">—</span>}</span>
                  <span className={`text-sm font-bold shrink-0 ${valueColor(mobileDetail.피해량)}`}>
                    {mobileDetail.피해량 && mobileDetail.피해량 !== "0" && mobileDetail.피해량 !== "-" ? mobileDetail.피해량 : "—"}
                  </span>
                </div>
                {mobileDetail.기술추가효과 && mobileDetail.기술추가효과 !== "-" && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">{mobileDetail.기술추가효과}</p>
                )}
              </div>
              {mobileDetail.기술명2 && (
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3 flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <EnergyPips energy={mobileDetail.필요에너지2 ?? ""} />
                    <span className="flex-1 text-sm font-semibold text-slate-700 dark:text-slate-200">{mobileDetail.기술명2}</span>
                    <span className={`text-sm font-bold shrink-0 ${valueColor(mobileDetail.피해량2 ?? "0")}`}>
                      {mobileDetail.피해량2 && mobileDetail.피해량2 !== "0" && mobileDetail.피해량2 !== "-" ? mobileDetail.피해량2 : "—"}
                    </span>
                  </div>
                  {mobileDetail.기술추가효과2 && mobileDetail.기술추가효과2 !== "-" && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{mobileDetail.기술추가효과2}</p>
                  )}
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-2 flex flex-col gap-1">
                  <span className="text-xs text-slate-400">{t.card.retreatEnergyLabel}</span>
                  <span className="flex gap-0.5 flex-wrap">
                    {Array.from({ length: mobileDetail.후퇴에너지 }).map((_, i) => (
                      <img key={i} src="/energy/colorless.png" alt="무색" className="inline-block w-3.5 h-3.5" />
                    ))}
                    {mobileDetail.후퇴에너지 === 0 && <span className="text-slate-300 dark:text-slate-600">—</span>}
                  </span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-2 flex flex-col gap-1">
                  <span className="text-xs text-slate-400">{t.card.weakness}</span>
                  {mobileDetail.약점 ? (
                    <span className={`inline-block px-1.5 py-0.5 rounded text-xs font-medium w-fit ${typeColor(mobileDetail.약점).bg} ${typeColor(mobileDetail.약점).text}`}>{mobileDetail.약점}</span>
                  ) : (
                    <span className="text-slate-300 dark:text-slate-600">—</span>
                  )}
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-2">
                <span className="text-xs text-slate-400">{t.card.expansion}: </span>
                <span className="text-xs text-slate-600 dark:text-slate-300">{mobileDetail.확장팩}</span>
              </div>
              {getRelatedSupporters(mobileDetail).length > 0 && (
                <div className="bg-teal-50 dark:bg-teal-900/20 rounded-lg p-3 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-teal-600 dark:text-teal-400">{t.card.relatedSupporters}</span>
                  <RelatedCardNames
                    names={getRelatedSupporters(mobileDetail)}
                    lookup={cardNameLookup}
                    onSelect={setSelectedCard}
                    className="text-xs text-slate-600 dark:text-slate-300"
                  />
                </div>
              )}
              {getRelatedItems(mobileDetail).length > 0 && (
                <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">{t.card.relatedItems}</span>
                  <RelatedCardNames
                    names={getRelatedItems(mobileDetail)}
                    lookup={cardNameLookup}
                    onSelect={setSelectedCard}
                    className="text-xs text-slate-600 dark:text-slate-300"
                  />
                </div>
              )}
              {getRelatedTools(mobileDetail).length > 0 && (
                <div className="bg-violet-50 dark:bg-violet-900/20 rounded-lg p-3 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-violet-700 dark:text-violet-400">{t.card.relatedTools}</span>
                  <RelatedCardNames
                    names={getRelatedTools(mobileDetail)}
                    lookup={cardNameLookup}
                    onSelect={setSelectedCard}
                    className="text-xs text-slate-600 dark:text-slate-300"
                  />
                </div>
              )}
              {getRelatedStadium(mobileDetail).length > 0 && (
                <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-3 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{t.card.relatedStadium}</span>
                  <RelatedCardNames
                    names={getRelatedStadium(mobileDetail)}
                    lookup={cardNameLookup}
                    onSelect={setSelectedCard}
                    className="text-xs text-slate-600 dark:text-slate-300"
                  />
                </div>
              )}
              {mobileDetail.키워드 && (
                <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-3 flex flex-col gap-2">
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{t.card.keyword}</span>
                  <div className="flex flex-wrap gap-1">
                    {mobileDetail.키워드.split(",").map((k) => k.trim()).filter(Boolean).map((kw) => (
                      <span key={kw} className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-700/50 rounded px-2 py-0.5 border border-indigo-200 dark:border-indigo-700">{t.keywords[kw] ?? kw}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>,
        document.body
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <>
          {/* 모바일: 이전/다음 + 현재/전체 */}
          <div className="flex sm:hidden items-center justify-center gap-2">
            <button
              onClick={() => goToPage(1)}
              disabled={page === 1}
              className="px-2 py-1 rounded text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
            >«</button>
            <button
              onClick={() => goToPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-3 py-1 rounded text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
            >{t.pagination.prev}</button>
            <span className="px-3 py-1 rounded text-xs bg-indigo-600 text-white font-bold">
              {page} / {totalPages}
            </span>
            <button
              onClick={() => goToPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="px-3 py-1 rounded text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
            >{t.pagination.next}</button>
            <button
              onClick={() => goToPage(totalPages)}
              disabled={page === totalPages}
              className="px-2 py-1 rounded text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
            >»</button>
          </div>
          {/* sm 이상: 번호 전체 표시 */}
          <div className="hidden sm:flex items-center justify-center gap-2">
            <button
              onClick={() => goToPage(1)}
              disabled={page === 1}
              className="px-2 py-1 rounded text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
            >«</button>
            <button
              onClick={() => goToPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-3 py-1 rounded text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
            >{t.pagination.prev}</button>
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                .reduce<(number | "...")[]>((acc, p, i, arr) => {
                  if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("...");
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === "..." ? (
                    <span key={`ellipsis-${i}`} className="px-2 py-1 text-xs text-slate-400 dark:text-slate-500">…</span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => goToPage(p as number)}
                      className={`px-3 py-1 rounded text-xs border transition-colors ${
                        page === p
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                      }`}
                    >{p}</button>
                  )
                )}
            </div>
            <button
              onClick={() => goToPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="px-3 py-1 rounded text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
            >{t.pagination.next}</button>
            <button
              onClick={() => goToPage(totalPages)}
              disabled={page === totalPages}
              className="px-2 py-1 rounded text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
            >»</button>
          </div>
        </>
      )}

      <p className="text-xs text-slate-400 dark:text-slate-500 text-center mt-2">
        {t.misc.disclaimer}
      </p>
    </div>
  );
}

function SortIcon({
  currentKey,
  sort,
}: {
  currentKey: GridColumnKey;
  sort: { key: GridColumnKey | null; dir: SortDir };
}) {
  if (sort.key !== currentKey) {
    return <span className="text-slate-300 dark:text-slate-600 text-[10px]">⇅</span>;
  }
  return (
    <span className="text-indigo-500 text-[10px]">
      {sort.dir === "asc" ? "↑" : "↓"}
    </span>
  );
}

function valueColor(v: string | number): string {
  const n = typeof v === "number" ? v : parseInt(String(v), 10);
  if (!n || n <= 0) return "text-slate-300 dark:text-slate-600";
  if (n < 100) return "text-green-600 dark:text-green-400";
  if (n < 200) return "text-blue-600 dark:text-blue-400";
  if (n < 300) return "text-amber-500 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

const ENERGY_PIP_COLORS: Record<string, string> = {
  풀: "bg-green-400 border-green-600",
  불: "bg-red-400 border-red-600",
  물: "bg-blue-400 border-blue-600",
  번개: "bg-yellow-300 border-yellow-500",
  초: "bg-purple-400 border-purple-600",
  악: "bg-gray-700 border-gray-900",
  격투: "bg-orange-400 border-orange-600",
  땅: "bg-amber-400 border-amber-600",
  무색: "bg-gray-200 border-gray-400",
  강철: "bg-slate-400 border-slate-600",
  드래곤: "bg-indigo-400 border-indigo-600",
  // EN aliases
  Grass: "bg-green-400 border-green-600",
  Fire: "bg-red-400 border-red-600",
  Water: "bg-blue-400 border-blue-600",
  Lightning: "bg-yellow-300 border-yellow-500",
  Psychic: "bg-purple-400 border-purple-600",
  Darkness: "bg-gray-700 border-gray-900",
  Fighting: "bg-orange-400 border-orange-600",
  Colorless: "bg-gray-200 border-gray-400",
  Metal: "bg-slate-400 border-slate-600",
  Dragon: "bg-indigo-400 border-indigo-600",
};

const ENERGY_IMAGES: Partial<Record<string, string>> = {
  풀: "/energy/grass.png",
  불: "/energy/fire.png",
  물: "/energy/water.png",
  번개: "/energy/lightning.png",
  초: "/energy/psychic.png",
  악: "/energy/darkness.png",
  격투: "/energy/fighting.png",
  강철: "/energy/steel.png",
  드래곤: "/energy/dragon.png",
  무색: "/energy/colorless.png",
  // EN aliases
  Grass: "/energy/grass.png",
  Fire: "/energy/fire.png",
  Water: "/energy/water.png",
  Lightning: "/energy/lightning.png",
  Psychic: "/energy/psychic.png",
  Darkness: "/energy/darkness.png",
  Fighting: "/energy/fighting.png",
  Metal: "/energy/steel.png",
  Dragon: "/energy/dragon.png",
  Colorless: "/energy/colorless.png",
};

function getEnergyImageSrc(type: string): string | undefined {
  const normalized = type.normalize("NFC").trim();
  return ENERGY_IMAGES[normalized] ?? ENERGY_IMAGES[type.trim()];
}

function EnergyPips({ energy }: { energy: string }) {
  if (!energy) return <span className="text-slate-300 dark:text-slate-600">—</span>;

  // "풀1/무색2" 형태를 파싱
  const segments = energy.split("/");
  const pips: { type: string; colorClass: string }[] = [];

  for (const seg of segments) {
    const match = seg.trim().match(/^(.+?)(\d+)$/);
    if (!match) continue;
    const [, typeName, countStr] = match;
    const count = parseInt(countStr, 10);
    const colorClass = ENERGY_PIP_COLORS[typeName.normalize("NFC").trim()] ?? "bg-gray-200 border-gray-400";
    for (let i = 0; i < count; i++) {
      pips.push({ type: typeName, colorClass });
    }
  }

  if (pips.length === 0) return <span className="text-slate-300 dark:text-slate-600">—</span>;

  return (
    <span className="flex gap-0.5 flex-wrap justify-center items-center">
      {pips.map((pip, i) => {
        const imgSrc = getEnergyImageSrc(pip.type);
        return imgSrc ? (
          <img key={i} src={imgSrc} alt={pip.type} title={pip.type} className="inline-block w-3.5 h-3.5 object-contain" />
        ) : (
          <span key={i} title={pip.type} className={`inline-block w-3.5 h-3.5 rounded-full border ${pip.colorClass}`} />
        );
      })}
    </span>
  );
}

function CardImage({ id, name, image }: { id: number; name: string; image?: string }) {
  const [missing, setMissing] = useState(false);
  const { t, lang } = useLanguage();
  const [src, setSrc] = useState(() => resolveCardImageSrc(id, image, lang));

  useEffect(() => {
    setSrc(resolveCardImageSrc(id, image, lang));
    setMissing(false);
  }, [id, image, lang]);

  const handleError = () => {
    const alt = getCardImageAlternateSrc(id, image, src, lang);
    if (alt) setSrc(alt);
    else setMissing(true);
  };

  return missing ? (
    <div className="w-full aspect-[3/4] flex items-center justify-center rounded-lg border-2 border-dashed border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50">
      <span className="text-sm text-slate-400 dark:text-slate-500">{t.card.preparing}</span>
    </div>
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      onError={handleError}
      className="w-full rounded-lg shadow-md object-contain"
    />
  );
}

function KeywordBadge({ keywords }: { keywords: string }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const { lang, t } = useLanguage();
  const kwList = keywords.split(",").map((k) => k.trim()).filter(Boolean);

  const handleClick = () => {
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const tooltipHeight = Math.min(kwList.length * 28 + 24, 240);
      const above = window.innerHeight - rect.bottom < tooltipHeight;
      setPos({
        top: above ? rect.top - tooltipHeight - 4 : rect.bottom + 4,
        left: Math.min(rect.left, window.innerWidth - 224),
      });
    }
    setOpen((v) => !v);
  };

  return (
    <div className="relative inline-block">
      <button
        ref={btnRef}
        type="button"
        onClick={handleClick}
        className="px-2 py-0.5 rounded text-[11px] font-medium border border-indigo-200 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-800/40 transition-colors cursor-pointer"
      >
        {t.card.viewKeywords}
      </button>
      {open && pos && typeof window !== "undefined" && createPortal(
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-50 w-52 rounded-lg shadow-lg border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-800 p-3"
          >
            <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 mb-2">{t.card.keyword}</p>
            <div className="flex flex-col gap-1">
              {kwList.map((kw) => (
                <span key={kw} className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-700/50 rounded px-2 py-0.5">
                  {t.keywords[kw] ?? kw}
                </span>
              ))}
            </div>
          </div>
        </>,
        document.body
      )}
    </div>
  );
}

function SpecialAbilityBadge({ name, effect }: { name: string; effect: string }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleClick = () => {
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const tooltipHeight = 120;
      const above = window.innerHeight - rect.bottom < tooltipHeight;
      setPos({
        top: above ? rect.top - tooltipHeight - 4 : rect.bottom + 4,
        left: Math.min(rect.left, window.innerWidth - 264),
      });
    }
    setOpen((v) => !v);
  };

  return (
    <div className="relative inline-block">
      <button
        ref={btnRef}
        type="button"
        onClick={handleClick}
        className="text-purple-700 dark:text-purple-400 font-medium underline decoration-dotted underline-offset-2 cursor-pointer hover:text-purple-500 dark:hover:text-purple-300 transition-colors"
      >
        {name}
      </button>
      {open && pos && typeof window !== "undefined" && createPortal(
        <>
          {/* backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          {/* tooltip */}
          <div
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-50 w-64 rounded-lg shadow-lg border border-purple-200 dark:border-purple-700 bg-white dark:bg-slate-800 p-3"
          >
            <p className="text-xs font-semibold text-purple-700 dark:text-purple-400 mb-1">{name}</p>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {effect && effect !== "-" ? effect : "효과 없음"}
            </p>
          </div>
        </>,
        document.body
      )}
    </div>
  );
}
