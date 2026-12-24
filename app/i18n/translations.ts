export type Lang = "ko" | "en";

export type Translations = {
    nav: {
    home: string;
    cardList: string;
    deckBuilder: string;
    tournamentDecks: string;
  };
  auth: {
    login: string;
    loginShort: string;
    logout: string;
  };
  theme: {
    light: string;
    dark: string;
  };
  lang: {
    label: string;
  };
  app: {
    cardListTitle: string;
  };
  home: {
    latestNews: string;
    bookmarks: string;
    officialSite: string;
    viewMore: string;
    features: string;
    cardListDesc: string;
    deckBuilderDesc: string;
    tournamentDesc: string;
    eventCalendar: string;
    upcomingEvents: string;
    tentativeEvents: string;
    estimatedDate: string;
    noEvents: string;
    ongoing: string;
    scheduleDisclaimer: string;
    weekdays: string[];
    months: string[];
  };
  search: {
    placeholder: string;
    deckPlaceholder: string;
    noResults: string;
    total: (filtered: number, total: number) => string;
    pageOf: (page: number, total: number) => string;
  };
  filter: {
    clear: string;
    pokemonType: string;
    trainers: string;
    evolutionStage: string;
    skillEnergy: string;
    retreatEnergy: string;
    cardType: string;
    expansion: string;
    all: string;
    hasAbility: string;
    hasColorlessSkill: string;
    hasColorlessSkillShort: string;
    perPage: string;
    detailFilter: string;
    energyCount: (n: number) => string;
    keywordGroups: {
      abnormal: string;
      defense: string;
      bonusDamage: string;
      damage: string;
      energy: string;
      recovery: string;
      swap: string;
      deckHand: string;
      disrupt: string;
      evolution: string;
      skillCoin: string;
      other: string;
    };
  };
  pokemonType: Record<string, string>;
  evolution: Record<string, string>;
  cardTypeLabel: {
    megaEx: string;
    dualType: string;
    baby: string;
    ultraBeast: string;
    ancient: string;
    future: string;
  };
  keywords: Record<string, string>;
  card: {
    imageLoading: string;
    noWeakness: string;
    retreat: string;
    ability: string;
    keyword: string;
    type: string;
    name: string;
    evolutionLabel: string;
    retreatEnergyLabel: string;
    weakness: string;
    expansion: string;
    skillEnergy: string;
    skillName: string;
    effect: string;
    damage: string;
    relatedSupporters: string;
    relatedItems: string;
    relatedTools: string;
    relatedStadium: string;
    preparing: string;
    viewKeywords: string;
  };
  pagination: {
    prev: string;
    next: string;
  };
  tournament: {
    pageTitle: string;
    subtitle: string;
    searchPlaceholder: string;
    sortScore: string;
    sortWinRate: string;
    sortTotalGames: string;
    sortPopularity: string;
    sortRecentRegistered: string;
    allGames: string;
    gamesAbove: (n: number) => string;
    lastUpdated: string;
    decksCount: string;
    games: string;
    score: string;
    popularity: string;
    winRate: string;
    noResults: string;
    viewAsImage: string;
    viewAsText: string;
    downloadImage: string;
    deckComposition: string;
    copyCardName: string;
    imageLoading: string;
    source: string;
    openInBuilder: string;
    matchups: string;
    matchupsNote: (n: number) => string;
    strongAgainst: string;
    weakAgainst: string;
    noMatchups: string;
  };
  misc: {
    disclaimer: string;
  };
  deck: {
    title: string;
    pageTitle: string;
    subtitle: string;
    save: string;
    saveNew: string;
    load: string;
    clear: string;
    viewImage: string;
    viewImageShort: string;
    imageDownload: string;
    saveDeckTitle: string;
    savedDecksTitle: string;
    update: string;
    namePlaceholder: string;
    addCards: string;
    loading: string;
    noDecks: string;
    noResults: string;
    updated: string;
    saved: string;
    saveError: string;
    emptyError: string;
    nameRequired: string;
    favoriteError: string;
    clickToRemove: string;
    copyName: string;
    showDetail: string;
    showSimple: string;
    requiredEnergy: string;
    share: string;
    shareShort: string;
    shareCopied: string;
    shareLoaded: string;
    draftRestored: string;
    memo: string;
    memoPlaceholder: string;
    copyDeck: string;
    copyOf: string;
    undo: string;
    columns: {
      qty: string;
      name: string;
      type: string;
      expansion: string;
    };
  };
  favorites: {
    title: string;
    addTitle: (current: number, max: number) => string;
    removeTitle: string;
  };
  profile: {
    friendId: string;
    friendIdPlaceholder: string;
    save: string;
    saved: string;
    saveError: string;
  };
  recommended: {
    title: string;
    synergy: string;
    empty: string;
  };
  diagnosis: {
    button: string;
    title: string;
    noWarnings: string;
    compositionTitle: string;
    typeTitle: string;
    pokemon: string;
    trainer: string;
    noPokemon: string;
    noTrainer: string;
    fewPokemon: (n: number) => string;
    fewTrainer: (n: number) => string;
    noStage1: string;
    noBasic: string;
    missingPreEvolution: (evoName: string, preName: string) => string;
    missingSynergyTarget: (cardName: string, targetName: string) => string;
    keywordsTitle: string;
    strengthWeaknessTitle: string;
    strengthLabel: string;
    weaknessLabel: string;
    strongAgainst: (type: string) => string;
    weakAgainst: (type: string) => string;
    noWeaknessInDeck: string;
    noStrength: string;
    weakToItemBan: string;
    weakToSupportBan: string;
    strongVsItemHeavy: string;
    strongVsSupportHeavy: string;
    strongVsStatusDeck: string;
    strongVsEnergyDeck: string;
    weakToEnergyDeck: string;
    weakToExDeck: string;
    strongVsBenchCountDeck: string;
    weakToBenchCountDeck: string;
    fastDeckRotation: string;
    slowDeckRotation: string;
    fastEnergySupply: string;
    weakToToolTrash: string;
    strongVsToolTrash: string;
    strongVsItemBan: string;
    strongVsSupportBan: string;
  };
};

export const ko: Translations = {
  nav: {
    home: "홈",
    cardList: "카드 리스트",
    deckBuilder: "덱 빌더",
    tournamentDecks: "토너먼트 덱",
  },
  auth: {
    login: "Google 로그인",
    loginShort: "로그인",
    logout: "로그아웃",
  },
  theme: {
    light: "라이트",
    dark: "다크",
  },
  lang: {
    label: "EN",
  },
  app: {
    cardListTitle: "포켓몬 포켓 카드 리스트",
  },
  home: {
    latestNews: "최신 소식",
    bookmarks: "즐겨찾기",
    officialSite: "공식 사이트",
    viewMore: "더 보기",
    features: "주요 기능",
    cardListDesc: "전체 카드 검색 및 필터",
    deckBuilderDesc: "덱 구성 및 저장",
    tournamentDesc: "최신 메타 덱 확인",
    eventCalendar: "이벤트 캘린더",
    upcomingEvents: "다가오는 이벤트",
    tentativeEvents: "예상 일정",
    estimatedDate: "예상 기간",
    noEvents: "예정된 이벤트가 없습니다.",
    ongoing: "진행 중",
    scheduleDisclaimer:
      "일정은 ptcgpocket.gg(비공식 가이드)에서 수집한 정보이며, 공식 일정이 아닙니다. 언제든 변경될 수 있습니다.",
    weekdays: ["일", "월", "화", "수", "목", "금", "토"],
    months: [
      "1월", "2월", "3월", "4월", "5월", "6월",
      "7월", "8월", "9월", "10월", "11월", "12월",
    ],
  },
  search: {
    placeholder: "이름, 기술명, 키워드 등으로 검색...",
    deckPlaceholder: "이름, 기술명, 키워드로 검색...",
    noResults: "검색 결과가 없습니다.",
    total: (filtered, total) => `총 ${filtered}장 / ${total}장`,
    pageOf: (page, total) => `페이지 ${page} / ${total}`,
  },
  filter: {
    clear: "초기화",
    pokemonType: "포켓몬 타입",
    trainers: "트레이너스",
    evolutionStage: "진화단계",
    skillEnergy: "기술에너지",
    retreatEnergy: "후퇴에너지",
    cardType: "카드타입",
    expansion: "확장팩",
    all: "전체",
    hasAbility: "특성있음",
    hasColorlessSkill: "무색기술있음(무색 포켓몬 제외)",
    hasColorlessSkillShort: "무색기술있음",
    perPage: "페이지당",
    detailFilter: "상세 필터",
    energyCount: (n) => `${n}개`,
    keywordGroups: {
      abnormal: "상태 이상",
      defense: "방어/면역",
      bonusDamage: "추가 피해",
      damage: "피해/공격",
      energy: "에너지 관련",
      recovery: "회복 관련",
      swap: "교체/이동",
      deckHand: "덱·패 조작",
      disrupt: "방해/차단",
      evolution: "진화 관련",
      skillCoin: "기술/동전",
      other: "기타",
    },
  },
  pokemonType: {
    풀: "풀",
    불: "불",
    물: "물",
    번개: "번개",
    초: "초",
    격투: "격투",
    악: "악",
    강철: "강철",
    드래곤: "드래곤",
    무색: "무색",
  },
  evolution: {
    기본: "기본",
    "1진화": "1진화",
    "2진화": "2진화",
  },
  cardTypeLabel: {
    megaEx: "메가ex",
    dualType: "듀얼타입",
    baby: "베이비",
    ultraBeast: "울트라비스트",
    ancient: "고대",
    future: "미래",
  },
  keywords: {
    'HP 강제 감소': 'HP 강제 감소',
    'HP 기반 피해': 'HP 기반 피해',
    'HP 절반': 'HP 절반',
    'HP 조건 실패': 'HP 조건 실패',
    'HP 조건 피해 강화': 'HP 조건 피해 강화',
    'HP 증가': 'HP 증가',
    'HP 회복 금지': 'HP 회복 금지',
    'ex 기반 피해': 'ex 기반 피해',
    '교체 시 피해': '교체 시 피해',
    '기사회생': '기사회생',
    '기술 계승': '기술 계승',
    '기술 데미지 감소 부여': '기술 데미지 감소 부여',
    '기술 데미지 면역': '기술 데미지 면역',
    '기술 복사': '기술 복사',
    '기술 사용 금지': '기술 사용 금지',
    '기술 사용 금지 부여': '기술 사용 금지 부여',
    '기술 사용 조건': '기술 사용 조건',
    '기술 실패 부여': '기술 실패 부여',
    '기술 효과 면역': '기술 효과 면역',
    '기술비용 감소': '기술비용 감소',
    '기술비용 증가': '기술비용 증가',
    '기절 복수 피해': '기절 복수 피해',
    '기절 시 귀환': '기절 시 귀환',
    '기절 유발': '기절 유발',
    '다중 타입': '다중 타입',
    '데미지 감소': '데미지 감소',
    '다음 차례 데미지 감소': '다음 차례 데미지 감소',
    '데미지 강화': '데미지 강화',
    '데미지 반사': '데미지 반사',
    '데미지 이동': '데미지 이동',
    '데미지 포켓몬 교체': '데미지 포켓몬 교체',
    '덱 드로우': '덱 드로우',
    '덱 서치': '덱 서치',
    '덱 조건 피해': '덱 조건 피해',
    '덱 조작': '덱 조작',
    '덱 파괴': '덱 파괴',
    '덱 확인': '덱 확인',
    '도구 기반 피해': '도구 기반 피해',
    '도구 2장 부착': '도구 2장 부착',
    '도구 회수': '도구 회수',
    '도구 트래쉬': '도구 트래쉬',
    '독 부여': '독 부여',
    '독 피해 강화': '독 피해 강화',
    '동전 기반 피해': '동전 기반 피해',
    '동전 기술 실패 위험': '동전 기술 실패 위험',
    '동전 상태이상': '동전 상태이상',
    '동전 재던지기': '동전 재던지기',
    '동전 피격 방어': '동전 피격 방어',
    '동전 확정 앞면': '동전 확정 앞면',
    '등장 추가 피해': '등장 추가 피해',
    '등장 조건 실패': '등장 조건 실패',
    '랜덤 범위 피해': '랜덤 범위 피해',
    '랜덤 상태이상 부여': '랜덤 상태이상 부여',
    '마비 부여': '마비 부여',
    '반격 기절': '반격 기절',
    '반격 피해': '반격 피해',
    '벤치 수 기반 피해': '벤치 수 기반 피해',
    '벤치 전개': '벤치 전개',
    '벤치 타겟 피해': '벤치 타겟 피해',
    '벤치 피해': '벤치 피해',
    '상대 강제 교체': '상대 강제 교체',
    '상대 귀환 강제': '상대 귀환 강제',
    '상대 벤치 전개': '상대 벤치 전개',
    '상대 벤치 피해': '상대 벤치 피해',
    '상대 에너지 트래쉬': '상대 에너지 트래쉬',
    '상대 패 트래쉬': '상대 패 트래쉬',
    '상태이상 기반 피해': '상태이상 기반 피해',
    '상태이상 회복': '상태이상 회복',
    '서포트 기반 피해': '서포트 기반 피해',
    '서포트 복사': '서포트 복사',
    '서포트 차단': '서포트 차단',
    '스킵 진화': '스킵 진화',
    '스타디움 기반 피해': '스타디움 기반 피해',
    '스타디움 제거': '스타디움 제거',
    '아이템 차단': '아이템 차단',
    '약점 강화': '약점 강화',
    '약점 무시': '약점 무시',
    '약점 무효': '약점 무효',
    '에너지 2배': '에너지 2배',
    '에너지 기반 피해': '에너지 기반 피해',
    '에너지 부착': '에너지 부착',
    '에너지 부착 차단': '에너지 부착 차단',
    '에너지 부착 페널티': '에너지 부착 페널티',
    '에너지 이동': '에너지 이동',
    '에너지 진화': '에너지 진화',
    '에너지 타입 변경': '에너지 타입 변경',
    '에너지 트래쉬': '에너지 트래쉬',
    '연속 기술': '연속 기술',
    '이전기술 시너지 피해': '이전기술 시너지 피해',
    '자신 교체': '자신 교체',
    '자신 귀환': '자신 귀환',
    '자신 데미지 비례 피해': '자신 데미지 비례 피해',
    '자신 덱 트래쉬': '자신 덱 트래쉬',
    '자신 잠듦': '자신 잠듦',
    '자신 혼란': '자신 혼란',
    '자신 회복': '자신 회복',
    '자해': '자해',
    '잠듦 면역': '잠듦 면역',
    '잠듦 부여': '잠듦 부여',
    '지연 피해': '지연 피해',
    '진화 서치': '진화 서치',
    '진화 차단': '진화 차단',
    '진화 트리거 효과': '진화 트리거 효과',
    '차례 종료': '차례 종료',
    '첫 피격 면역': '첫 피격 면역',
    '추가 포인트': '추가 포인트',
    '충전 피해': '충전 피해',
    '타입 기반 피해': '타입 기반 피해',
    '타입 지정 교체': '타입 지정 교체',
    '퇴화': '퇴화',
    '트래쉬 기반 피해': '트래쉬 기반 피해',
    '트래쉬 회수': '트래쉬 회수',
    '트레이너스 차단': '트레이너스 차단',
    '도구 차단': '도구 차단',
    '특성 기반 피해': '특성 기반 피해',
    '특성 제거 부여': '특성 제거 부여',
    '특수 진화': '특수 진화',
    '특수상태 면역': '특수상태 면역',
    '특정 포켓몬 기반 피해': '특정 포켓몬 기반 피해',
    '패 수 기반 피해': '패 수 기반 피해',
    '패 조작': '패 조작',
    '패 확인': '패 확인',
    '포인트 기반 피해': '포인트 기반 피해',
    '포인트 차단': '포인트 차단',
    '포켓몬 체크 피해': '포켓몬 체크 피해',
    '피격 데미지 증가': '피격 데미지 증가',
    '피격 복수 피해': '피격 복수 피해',
    '필드 수 기반 피해': '필드 수 기반 피해',
    '필드 에너지 기반 피해': '필드 에너지 기반 피해',
    '혼란 부여': '혼란 부여',
    '화상 부여': '화상 부여',
    '화석 포켓몬': '화석 포켓몬',
    '효과 무시': '효과 무시',
    '후퇴 금지': '후퇴 금지',
    '후퇴 에너지 기반 피해': '후퇴 에너지 기반 피해',
    '후퇴비용 감소': '후퇴비용 감소',
    '후퇴비용 증가': '후퇴비용 증가',
  },
  card: {
    imageLoading: "이미지 준비중",
    noWeakness: "약점 없음",
    retreat: "후퇴",
    ability: "특성",
    keyword: "키워드",
    type: "타입",
    name: "이름",
    evolutionLabel: "진화",
    retreatEnergyLabel: "후퇴에너지",
    weakness: "약점",
    expansion: "확장팩",
    skillEnergy: "필요 에너지",
    skillName: "기술명",
    effect: "효과",
    damage: "피해",
    relatedSupporters: "관련서포터",
    relatedItems: "관련아이템",
    relatedTools: "관련도구",
    relatedStadium: "관련스타디움",
    preparing: "준비중입니다",
    viewKeywords: "보기",
  },
  pagination: {
    prev: "이전",
    next: "다음",
  },
  tournament: {
    pageTitle: "포켓몬 포켓 토너먼트 덱 — 최신 메타 덱 리스트",
    subtitle: "최근 토너먼트에서 좋은 성적을 거둔 덱 리스트입니다.",
    searchPlaceholder: "덱 이름 검색...",
    sortScore: "점수 높은 순",
    sortWinRate: "승률 높은 순",
    sortTotalGames: "경기 수 많은 순",
    sortPopularity: "인기도 높은 순",
    sortRecentRegistered: "최근 등록 순",
    allGames: "모든 경기",
    gamesAbove: (n) => `${n}경기 이상`,
    lastUpdated: "최신 업데이트:",
    decksCount: "개 덱",
    games: "경기",
    score: "점수",
    popularity: "인기도",
    winRate: "승률",
    noResults: "검색 조건에 맞는 덱이 없습니다.",
    viewAsImage: "이미지로 보기",
    viewAsText: "텍스트로 보기",
    downloadImage: "이미지 다운로드",
    deckComposition: "덱 구성",
    copyCardName: "포켓몬명 복사",
    imageLoading: "이미지 준비중",
    source: "데이터 출처: Limitless",
    openInBuilder: "덱 빌더로 열기",
    matchups: "상성",
    matchupsNote: (n) => `${n}경기 이상 맞붙은 덱 기준`,
    strongAgainst: "유리한 상대",
    weakAgainst: "불리한 상대",
    noMatchups: "상성을 보여줄 만큼 경기 기록이 많지 않습니다.",
  },
  misc: {
    disclaimer: "* 중복된 카드는 제외하였습니다.",
  },
  deck: {
    title: "나의 덱",
    pageTitle: "포켓몬 포켓 덱 빌더",
    subtitle: "최대 20장, 같은 이름 최대 2장",
    save: "저장",
    saveNew: "새로 저장",
    load: "불러오기",
    clear: "초기화",
    viewImage: "이미지로 보기",
    viewImageShort: "이미지",
    imageDownload: "이미지 다운로드",
    saveDeckTitle: "덱 저장",
    savedDecksTitle: "저장된 덱",
    update: "업데이트",
    namePlaceholder: "덱 이름 입력...",
    addCards: "카드를 추가해보세요",
    loading: "불러오는 중...",
    noDecks: "저장된 덱이 없습니다.",
    noResults: "검색 결과가 없습니다.",
    updated: "덱이 업데이트되었습니다.",
    saved: "덱이 저장되었습니다.",
    saveError: "저장 실패: ",
    emptyError: "덱이 비어 있습니다. 카드를 추가해주세요.",
    nameRequired: "덱 이름을 입력해주세요.",
    favoriteError: "즐겨찾기 실패",
    clickToRemove: "클릭하면 1장 제거",
    copyName: "포켓몬명 복사",
    showDetail: "상세보기",
    showSimple: "간소화",
    requiredEnergy: "필요 에너지",
    share: "링크 공유",
    shareShort: "공유",
    shareCopied: "덱 링크가 복사되었습니다!",
    shareLoaded: "덱을 불러왔습니다.",
    draftRestored: "작성 중이던 덱을 복원했습니다.",
    memo: "메모",
    memoPlaceholder: "전략 메모, 교체 후보 카드, 플레이 팁 등...",
    copyDeck: "복사본으로 새 덱 만들기",
    copyOf: "복사본 - ",
    undo: "실행 취소",
    columns: {
      qty: "수량",
      name: "이름",
      type: "타입",
      expansion: "확장팩",
    },
  },
  favorites: {
    title: "즐겨찾기",
    addTitle: (current, max) => `즐겨찾기 추가 (${current}/${max})`,
    removeTitle: "즐겨찾기 해제",
  },
  profile: {
    friendId: "친구 ID",
    friendIdPlaceholder: "포켓몬 POCKET ID",
    save: "저장",
    saved: "저장되었습니다.",
    saveError: "저장 실패",
  },
  recommended: {
    title: "추천 카드",
    synergy: "덱에 있는 포켓몬과 시너지가 있는 카드",
    empty: "덱에 카드를 추가하면 시너지 카드를 추천해드립니다",
  },
  diagnosis: {
    button: "덱 진단",
    title: "덱 진단",
    noWarnings: "덱 구성이 양호합니다.",
    compositionTitle: "구성 비율",
    typeTitle: "타입별 분포",
    pokemon: "포켓몬",
    trainer: "트레이너스",
    noPokemon: "포켓몬 카드가 없습니다.",
    noTrainer: "트레이너스 카드가 없습니다.",
    fewPokemon: (n) => `포켓몬 ${n}장 (권장 8장 이상)`,
    fewTrainer: (n) => `트레이너스 ${n}장 (권장 4장 이상)`,
    noStage1: "2진화 포켓몬이 있지만 1진화 포켓몬이 없습니다.",
    noBasic: "진화 포켓몬이 있지만 기본 포켓몬이 없습니다.",    missingPreEvolution: (evoName, preName) => `${evoName}을(를) 진화시킬 ${preName}이(가) 덱에 없습니다.`,    missingSynergyTarget: (cardName, targetName) => `${cardName}이(가) 참조하는 「${targetName}」이(가) 덱에 없어 시너지가 떨어집니다.`,    keywordsTitle: "키워드 집합",
    strengthWeaknessTitle: "강점 / 약점",
    strengthLabel: "강점",
    weaknessLabel: "약점",
    strongAgainst: (type) => `타입 덱에 강합니다`,
    weakAgainst: (type) => `타입 덱에 약합니다`,
    noWeaknessInDeck: "덱은 약점 타입이 없습니다",
    noStrength: "분석 불가",
    weakToItemBan: "아이템 금지 덱에 약합니다",
    weakToSupportBan: "서포트 금지 덱에 약합니다",
    strongVsItemHeavy: "아이템을 많이 보유한 덱에 강합니다",
    strongVsSupportHeavy: "서포트를 많이 보유한 덱에 강합니다",
    strongVsStatusDeck: "특수상태를 부여하는 덱에 강합니다",
    strongVsEnergyDeck: "에너지 기반 피해 덱에 강합니다",
    weakToEnergyDeck: "에너지 기반 피해 덱에 약합니다",
    weakToExDeck: "ex 기반 피해 덱에 약합니다",
    strongVsBenchCountDeck: "벤치 수 기반 피해 덱에 강합니다",
    weakToBenchCountDeck: "벤치 수 기반 피해 덱에 약합니다",
    fastDeckRotation: "덱 회전이 빠릅니다",
    slowDeckRotation: "덱 회전이 느립니다",
    fastEnergySupply: "에너지 수급이 빠릅니다",
    weakToToolTrash: "도구 트래쉬 덱에 약합니다",
    strongVsToolTrash: "도구 트래쉬 덱에 강합니다",    strongVsItemBan: "아이템 차단 덱에 강합니다",
    strongVsSupportBan: "서포트 차단 덱에 강합니다",  },
};

export const en: Translations = {
  nav: {
    home: "Home",
    cardList: "Card List",
    deckBuilder: "Deck Builder",
    tournamentDecks: "Tournament Decks",
  },
  auth: {
    login: "Sign in with Google",
    loginShort: "Sign in",
    logout: "Sign out",
  },
  theme: {
    light: "Light",
    dark: "Dark",
  },
  lang: {
    label: "한국어",
  },
  app: {
    cardListTitle: "Pokémon Pocket Card List",
  },
  home: {
    latestNews: "Latest News",
    bookmarks: "Bookmarks",
    officialSite: "Official Site",
    viewMore: "Learn more",
    features: "Features",
    cardListDesc: "Search and filter all cards",
    deckBuilderDesc: "Build and save decks",
    tournamentDesc: "Check latest meta decks",
    eventCalendar: "Event Calendar",
    upcomingEvents: "Upcoming Events",
    tentativeEvents: "Estimated Schedule",
    estimatedDate: "Est. period",
    noEvents: "No upcoming events.",
    ongoing: "Ongoing",
    scheduleDisclaimer:
      "Schedule is collected from ptcgpocket.gg (unofficial guide), not an official source, and may change at any time.",
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    months: [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ],
  },
  search: {
    placeholder: "Search by name, skill, keyword...",
    deckPlaceholder: "Search by name, skill, keyword...",
    noResults: "No results found.",
    total: (filtered, total) => `${filtered} / ${total} cards`,
    pageOf: (page, total) => `Page ${page} / ${total}`,
  },
  filter: {
    clear: "Clear",
    pokemonType: "Pokémon Type",
    trainers: "Trainers",
    evolutionStage: "Evolution",
    skillEnergy: "Skill Energy",
    retreatEnergy: "Retreat Energy",
    cardType: "Card Type",
    expansion: "Expansion",
    all: "All",
    hasAbility: "Has Ability",
    hasColorlessSkill: "Has Colorless Skill (excl. Colorless Pokémon)",
    hasColorlessSkillShort: "Has Colorless Skill",
    perPage: "per page",
    detailFilter: "Advanced",
    energyCount: (n) => `${n}`,
    keywordGroups: {
      abnormal: "Status Conditions",
      defense: "Defense/Immunity",
      bonusDamage: "Bonus Damage",
      damage: "Damage/Attack",
      energy: "Energy",
      recovery: "Recovery",
      swap: "Swap/Move",
      deckHand: "Deck/Hand",
      disrupt: "Disruption",
      evolution: "Evolution",
      skillCoin: "Skills/Coins",
      other: "Other",
    },
  },
  pokemonType: {
    풀: "Grass",
    불: "Fire",
    물: "Water",
    번개: "Lightning",
    초: "Psychic",
    격투: "Fighting",
    악: "Darkness",
    강철: "Metal",
    드래곤: "Dragon",
    무색: "Colorless",
  },
  evolution: {
    기본: "Basic",
    "1진화": "Stage 1",
    "2진화": "Stage 2",
  },
  cardTypeLabel: {
    megaEx: "Mega ex",
    dualType: "Dual Type",
    baby: "Baby",
    ultraBeast: "Ultra Beast",
    ancient: "Ancient",
    future: "Future",
  },
  keywords: {
    'HP 강제 감소': 'Forced HP Reduction',
    'HP 기반 피해': 'HP-Based Damage',
    'HP 절반': 'Half HP',
    'HP 조건 실패': 'HP Condition Failed',
    'HP 조건 피해 강화': 'HP Condition Damage Boost',
    'HP 증가': 'HP Increase',
    'HP 회복 금지': 'HP Recovery Blocked',
    'ex 기반 피해': 'ex-Based Damage',
    '교체 시 피해': 'Swap Damage',
    '기사회생': 'Last Stand',
    '기술 계승': 'Skill Inheritance',
    '기술 데미지 감소 부여': 'Skill Damage Reduction',
    '기술 데미지 면역': 'Skill Damage Immunity',
    '기술 복사': 'Skill Copy',
    '기술 사용 금지': 'Skill Ban',
    '기술 사용 금지 부여': 'Inflict Skill Ban',
    '기술 사용 조건': 'Skill Use Condition',
    '기술 실패 부여': 'Inflict Skill Fail',
    '기술 효과 면역': 'Skill Effect Immunity',
    '기술비용 감소': 'Skill Cost Reduction',
    '기술비용 증가': 'Skill Cost Increase',
    '기절 복수 피해': 'Faint Revenge Damage',
    '기절 시 귀환': 'Faint Return',
    '기절 유발': 'Faint Induce',
    '다중 타입': 'Multi-Type',
    '데미지 감소': 'Damage Reduction',
    '다음 차례 데미지 감소': 'Next-Turn Damage Reduction',
    '데미지 강화': 'Damage Boost',
    '데미지 반사': 'Damage Reflection',
    '데미지 이동': 'Damage Transfer',
    '데미지 포켓몬 교체': 'Damage Swap',
    '덱 드로우': 'Deck Draw',
    '덱 서치': 'Deck Search',
    '덱 조건 피해': 'Deck Condition Damage',
    '덱 조작': 'Deck Manipulation',
    '덱 파괴': 'Deck Destruction',
    '덱 확인': 'Deck Check',
    '도구 기반 피해': 'Tool-Based Damage',
    '도구 2장 부착': 'Dual Tool Attach',
    '도구 회수': 'Tool Recovery',
    '도구 트래쉬': 'Tool Trash',
    '독 부여': 'Inflict Poison',
    '독 피해 강화': 'Poison Damage Boost',
    '동전 기반 피해': 'Coin-Based Damage',
    '동전 기술 실패 위험': 'Coin Skill Fail Risk',
    '동전 상태이상': 'Coin Status',
    '동전 재던지기': 'Coin Re-Toss',
    '동전 피격 방어': 'Coin Hit Guard',
    '동전 확정 앞면': 'Coin Fixed Heads',
    '등장 추가 피해': 'Entry Bonus Damage',
    '등장 조건 실패': 'Entry Condition Failed',
    '랜덤 범위 피해': 'Random Range Damage',
    '랜덤 상태이상 부여': 'Inflict Random Status',
    '마비 부여': 'Inflict Paralysis',
    '반격 기절': 'Counter Faint',
    '반격 피해': 'Counter Damage',
    '벤치 수 기반 피해': 'Bench Count Damage',
    '벤치 전개': 'Bench Setup',
    '벤치 타겟 피해': 'Bench Target Damage',
    '벤치 피해': 'Bench Damage',
    '상대 강제 교체': 'Opponent Forced Swap',
    '상대 귀환 강제': 'Opponent Forced Return',
    '상대 벤치 전개': 'Opponent Bench Setup',
    '상대 벤치 피해': 'Opponent Bench Damage',
    '상대 에너지 트래쉬': 'Opponent Energy Trash',
    '상대 패 트래쉬': 'Opponent Hand Trash',
    '상태이상 기반 피해': 'Status-Based Damage',
    '상태이상 회복': 'Status Recovery',
    '서포트 기반 피해': 'Support-Based Damage',
    '서포트 복사': 'Support Copy',
    '서포트 차단': 'Support Block',
    '스킵 진화': 'Skip Evolution',
    '스타디움 기반 피해': 'Stadium-Based Damage',
    '스타디움 제거': 'Stadium Removal',
    '아이템 차단': 'Item Block',
    '약점 강화': 'Weakness Boost',
    '약점 무시': 'Ignore Weakness',
    '약점 무효': 'Weakness Nullify',
    '에너지 2배': 'Double Energy',
    '에너지 기반 피해': 'Energy-Based Damage',
    '에너지 부착': 'Energy Attachment',
    '에너지 부착 차단': 'Energy Attach Block',
    '에너지 부착 페널티': 'Energy Attach Penalty',
    '에너지 이동': 'Energy Transfer',
    '에너지 진화': 'Energy Evolution',
    '에너지 타입 변경': 'Energy Type Change',
    '에너지 트래쉬': 'Energy Trash',
    '연속 기술': 'Continuous Skill',
    '이전기술 시너지 피해': 'Previous Skill Synergy Damage',
    '자신 교체': 'Self Swap',
    '자신 귀환': 'Self Return',
    '자신 데미지 비례 피해': 'Self Damage Proportional',
    '자신 덱 트래쉬': 'Self Deck Trash',
    '자신 잠듦': 'Self Sleep',
    '자신 혼란': 'Self Confusion',
    '자신 회복': 'Self Recovery',
    '자해': 'Self Damage',
    '잠듦 면역': 'Sleep Immunity',
    '잠듦 부여': 'Inflict Sleep',
    '지연 피해': 'Delayed Damage',
    '진화 서치': 'Evolution Search',
    '진화 차단': 'Evolution Block',
    '진화 트리거 효과': 'Evolution Trigger Effect',
    '차례 종료': 'End Turn',
    '첫 피격 면역': 'First Hit Immunity',
    '추가 포인트': 'Bonus Points',
    '충전 피해': 'Charged Damage',
    '타입 기반 피해': 'Type-Based Damage',
    '타입 지정 교체': 'Type-Specified Swap',
    '퇴화': 'Devolve',
    '트래쉬 기반 피해': 'Trash-Based Damage',
    '트래쉬 회수': 'Trash Recovery',
    '트레이너스 차단': 'Trainer Block',
    '도구 차단': 'Tool Block',
    '특성 기반 피해': 'Ability-Based Damage',
    '특성 제거 부여': 'Inflict Ability Remove',
    '특수 진화': 'Special Evolution',
    '특수상태 면역': 'Special Condition Immunity',
    '특정 포켓몬 기반 피해': 'Specific Pokémon-Based Damage',
    '패 수 기반 피해': 'Hand Count Damage',
    '패 조작': 'Hand Manipulation',
    '패 확인': 'Hand Check',
    '포인트 기반 피해': 'Point-Based Damage',
    '포인트 차단': 'Point Block',
    '포켓몬 체크 피해': 'Pokémon Check Damage',
    '피격 데미지 증가': 'Hit Damage Increase',
    '피격 복수 피해': 'Multi-Hit Revenge Damage',
    '필드 수 기반 피해': 'Field Count Damage',
    '필드 에너지 기반 피해': 'Field Energy Damage',
    '혼란 부여': 'Inflict Confusion',
    '화상 부여': 'Inflict Burn',
    '화석 포켓몬': 'Fossil Pokémon',
    '효과 무시': 'Ignore Effect',
    '후퇴 금지': 'Retreat Blocked',
    '후퇴 에너지 기반 피해': 'Retreat Energy Damage',
    '후퇴비용 감소': 'Retreat Cost Reduction',
    '후퇴비용 증가': 'Retreat Cost Increase',
  },
  card: {
    imageLoading: "Image loading",
    noWeakness: "No weakness",
    retreat: "Retreat",
    ability: "Ability",
    keyword: "Keyword",
    type: "Type",
    name: "Name",
    evolutionLabel: "Evo",
    retreatEnergyLabel: "Retreat",
    weakness: "Weakness",
    expansion: "Expansion",
    skillEnergy: "Skill Energy",
    skillName: "Skill",
    effect: "Effect",
    damage: "DMG",
    relatedSupporters: "Supporters",
    relatedItems: "Items",
    relatedTools: "Tools",
    relatedStadium: "Stadium",
    preparing: "Coming soon",
    viewKeywords: "View",
  },
  pagination: {
    prev: "Prev",
    next: "Next",
  },
  tournament: {
    pageTitle: "Pokémon Pocket Tournament Decks — Latest Meta Deck Lists",
    subtitle: "Deck lists that performed well in recent tournaments.",
    searchPlaceholder: "Search deck name...",
    sortScore: "Score (High to Low)",
    sortWinRate: "Win Rate (High to Low)",
    sortTotalGames: "Games Played (High to Low)",
    sortPopularity: "Popularity (High to Low)",
    sortRecentRegistered: "Recently Added",
    allGames: "All Games",
    gamesAbove: (n) => `${n}+ Games`,
    lastUpdated: "Last updated:",
    decksCount: "decks",
    games: "Games",
    score: "Score",
    popularity: "Popularity",
    winRate: "Win Rate",
    noResults: "No decks match your search.",
    viewAsImage: "Image View",
    viewAsText: "Text View",
    downloadImage: "Download Image",
    deckComposition: "Deck List",
    copyCardName: "Copy Card Name",
    imageLoading: "Image loading",
    source: "Data source: Limitless",
    openInBuilder: "Open in Deck Builder",
    matchups: "Matchups",
    matchupsNote: (n) => `Against decks with ${n}+ games`,
    strongAgainst: "Strong against",
    weakAgainst: "Weak against",
    noMatchups: "Not enough games to show matchups.",
  },
  misc: {
    disclaimer: "* Data may differ from the actual game. Duplicate cards are excluded.",
  },
  deck: {
    title: "My Deck",
    pageTitle: "Pokémon Pocket Deck Builder",
    subtitle: "Max 20 cards, max 2 of the same name",
    save: "Save",
    saveNew: "Save New",
    load: "Load",
    clear: "Clear",
    viewImage: "View as Image",
    viewImageShort: "Image",
    imageDownload: "Download Image",
    saveDeckTitle: "Save Deck",
    savedDecksTitle: "Saved Decks",
    update: "Update",
    namePlaceholder: "Enter deck name...",
    addCards: "Add cards to your deck",
    loading: "Loading...",
    noDecks: "No saved decks.",
    noResults: "No results found.",
    updated: "Deck updated.",
    saved: "Deck saved.",
    saveError: "Save failed: ",
    emptyError: "Deck is empty. Please add some cards.",
    nameRequired: "Please enter a deck name.",
    favoriteError: "Favorite failed",
    clickToRemove: "Click to remove one",
    copyName: "Copy Pokémon name",
    showDetail: "Detail",
    showSimple: "Simple",
    requiredEnergy: "Required Energy",
    share: "Share Link",
    shareShort: "Share",
    shareCopied: "Deck link copied!",
    shareLoaded: "Deck loaded.",
    draftRestored: "Restored your unsaved deck.",
    memo: "Memo",
    memoPlaceholder: "Strategy notes, alt cards, tips...",
    copyDeck: "Copy as New Deck",
    copyOf: "Copy of ",
    undo: "Undo",
    columns: {
      qty: "Qty",
      name: "Name",
      type: "Type",
      expansion: "Expansion",
    },
  },
  favorites: {
    title: "Favorites",
    addTitle: (current, max) => `Add to Favorites (${current}/${max})`,
    removeTitle: "Remove from Favorites",
  },
  profile: {
    friendId: "Friend ID",
    friendIdPlaceholder: "Pokémon POCKET ID",
    save: "Save",
    saved: "Saved.",
    saveError: "Failed to save",
  },
  recommended: {
    title: "Recommended",
    synergy: "Cards with synergy for your deck",
    empty: "Add cards to your deck to see synergy picks",
  },
  diagnosis: {
    button: "Diagnose",
    title: "Deck Diagnosis",
    noWarnings: "Deck composition looks good.",
    compositionTitle: "Composition",
    typeTitle: "Type Distribution",
    pokemon: "Pokémon",
    trainer: "Trainers",
    noPokemon: "No Pokémon cards in deck.",
    noTrainer: "No Trainer cards in deck.",
    fewPokemon: (n) => `${n} Pokémon (8+ recommended)`,
    fewTrainer: (n) => `${n} Trainers (4+ recommended)`,
    noStage1: "Has Stage 2 but no Stage 1 Pokémon.",
    noBasic: "Has evolved Pokémon but no Basic.",
    missingPreEvolution: (evoName, preName) => `No ${preName} in deck to evolve into ${evoName}.`,
    missingSynergyTarget: (cardName, targetName) => `${cardName} references 「${targetName}」 but it's not in the deck — synergy reduced.`,
    keywordsTitle: "Keywords",
    strengthWeaknessTitle: "Strengths / Weaknesses",
    strengthLabel: "Strengths",
    weaknessLabel: "Weaknesses",
    strongAgainst: (type) => `Strong against ${type}-type decks`,
    weakAgainst: (type) => `Weak against ${type}-type decks`,
    noWeaknessInDeck: "This deck has no type weaknesses",
    noStrength: "N/A",
    weakToItemBan: "Weak against Item-lock decks",
    weakToSupportBan: "Weak against Supporter-lock decks",
    strongVsItemHeavy: "Strong against Item-heavy decks",
    strongVsSupportHeavy: "Strong against Supporter-heavy decks",
    strongVsStatusDeck: "Strong against decks that inflict Special Conditions",
    strongVsEnergyDeck: "Strong against energy-cost-based damage decks",
    weakToEnergyDeck: "Weak against energy-cost-based damage decks",
    weakToExDeck: "Weak against ex-based damage decks",
    strongVsBenchCountDeck: "Strong against bench-count-based damage decks",
    weakToBenchCountDeck: "Weak against bench-count-based damage decks",
    fastDeckRotation: "Fast deck rotation",
    slowDeckRotation: "Slow deck rotation",
    fastEnergySupply: "Fast energy supply",
    weakToToolTrash: "Weak against tool-trash decks",
    strongVsToolTrash: "Strong against tool-trash decks",
    strongVsItemBan: "Strong against item-ban decks",
    strongVsSupportBan: "Strong against support-ban decks",
  },
};

export const translations: Record<Lang, Translations> = { ko, en };
