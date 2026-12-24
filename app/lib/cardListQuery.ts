/** 카드 리스트의 검색 조건 ↔ URL 쿼리 변환 */
type CardListQuery = {
  search: string;
  types: string[];
  evolutions: string[];
  keywords: string[];
  expansion: string;
  retreat: string;
  cardTypes: string[];
  skillEnergy: number | null;
  hasAbility: boolean;
  colorless: boolean;
  page: number;
  pageSize: number;
};

export const DEFAULT_PAGE_SIZE = 50;
export const PAGE_SIZES = [10, 25, 50, 100, 200];

export function parseCardListQuery(raw: Record<string, string>): CardListQuery {
  const one = (key: string) => raw[key] ?? "";
  const list = (key: string) => one(key).split(",").filter(Boolean);
  const pageSize = Number(one("size"));
  const page = Number(one("page"));
  const energy = one("energy");

  return {
    search: one("q"),
    types: list("type"),
    evolutions: list("evo"),
    keywords: list("kw"),
    expansion: one("set"),
    retreat: one("retreat"),
    cardTypes: list("ct"),
    skillEnergy: /^[0-5]$/.test(energy) ? Number(energy) : null,
    hasAbility: one("ability") === "1",
    colorless: one("colorless") === "1",
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
  };
}

/** 기본값은 생략한다. 결과는 "" 또는 "?q=..." */
export function buildCardListQuery(query: CardListQuery): string {
  const params = new URLSearchParams();
  const set = (key: string, value: string) => {
    if (value) params.set(key, value);
  };
  set("q", query.search.trim());
  set("type", query.types.join(","));
  set("evo", query.evolutions.join(","));
  set("kw", query.keywords.join(","));
  set("set", query.expansion);
  set("retreat", query.retreat);
  set("ct", query.cardTypes.join(","));
  set("energy", query.skillEnergy === null ? "" : String(query.skillEnergy));
  set("ability", query.hasAbility ? "1" : "");
  set("colorless", query.colorless ? "1" : "");
  set("page", query.page > 1 ? String(query.page) : "");
  set("size", query.pageSize === DEFAULT_PAGE_SIZE ? "" : String(query.pageSize));
  const str = params.toString();
  return str ? `?${str}` : "";
}
