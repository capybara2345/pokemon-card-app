const fs = require('fs');
const XLSX = require('xlsx');
const {
  translateCardName,
  translateMove,
  translateAbility,
  translateKeywords,
  translateAttribute,
  translateEnergy,
  translateEffect,
  lookupPokemonName,
} = require('./translation_helpers');

// ── Pokemon name map (Korean → English) ──────────────────────────────────────
const POKEMON_NAMES = {
  // ── Gen 1 ──
  '이상해씨':'Bulbasaur','이상해풀':'Ivysaur','이상해꽃':'Venusaur',
  '캐터피':'Caterpie','단데기':'Metapod','버터플':'Butterfree',
  '뿔충이':'Weedle','딱충이':'Kakuna','독침붕':'Beedrill',
  '구구':'Pidgey','피죤':'Pidgeotto','피죤투':'Pidgeot',
  '꼬부기':'Squirtle','꼬부기물뿌리개':'Squirtle','어니부기':'Wartortle','거북왕':'Blastoise',
  '파이리':'Charmander','리자드':'Charmeleon','리자몽':'Charizard',
  '메가리자몽X':'Mega Charizard X','메가리자몽Y':'Mega Charizard Y',
  '아보':'Ekans','아보크':'Arbok',
  '피츄':'Pichu','피카츄':'Pikachu','라이츄':'Raichu',
  '니드런♀️':'Nidoran♀','니드런♂️':'Nidoran♂',
  '니드리나':'Nidorina','니드리노':'Nidorino',
  '니드퀸':'Nidoqueen','니드킹':'Nidoking',
  '삐삐':'Igglybuff','푸린':'Jigglypuff','푸크린':'Wigglytuff','푸푸린':'Wigglytuff',
  '삐':'Cleffa','삐딱구리':'Clefairy','픽시':'Clefable',
  '뚜벅초':'Oddish','뚜벅쵸':'Oddish','냄새꼬':'Gloom','라플레시아':'Vileplume',
  '파라스':'Paras','파라섹트':'Parasect',
  '콘팡':'Venonat','도나리':'Venomoth',
  '디그다':'Diglett','닥트리오':'Dugtrio',
  '나옹':'Meowth','나옹마':'Persian',
  '초라기':'Psyduck','고라파덕':'Golduck',
  '망키':'Mankey','성원숭':'Primeape',
  '가디':'Growlithe','가디안':'Arcanine',
  '발챙이':'Poliwag','슈륙챙이':'Poliwhirl','왕구리':'Poliwrath','수륙챙이':'Politoed',
  '캐이시':'Abra','윤겔라':'Kadabra','후딘':'Alakazam',
  '알통몬':'Machop','근육몬':'Machoke','괴력몬':'Machamp',
  '셀러':'Tentacool','탱그릴':'Tentacruel',
  '코일':'Magnemite','레어코일':'Magneton','자포코일':'Magnezone',
  '가로막구리':"Farfetch'd",'갈가부기':"Sirfetch'd",
  '두두':'Doduo','두트리오':'Dodrio',
  '수레기':'Seel','쥬레곤':'Dewgong',
  '질퍽이':'Grimer','질뻐기':'Muk',
  '고오스':'Gastly','고우스트':'Haunter','팬텀':'Gengar',
  '데구리':'Geodude','꼬마돌':'Graveler','딱구리':'Golem',
  '포니타':'Ponyta','날쌩마':'Rapidash',
  '주뱃':'Zubat','골뱃':'Golbat','크로뱃':'Crobat',
  '아라리':'Exeggcute','나시':'Exeggutor',
  '텅구리':'Cubone','텅비드':'Marowak',
  '코뿌리':'Rhyhorn','거대코뿌리':'Rhydon',
  '럭키':'Chansey','해피너스':'Blissey',
  '덩쿠리':'Tangela','덩쿠림보':'Tangrowth',
  '캥카':'Kangaskhan','메가캥카':'Mega Kangaskhan',
  '에레브':'Electabuzz','에레키블':'Electivire','에레키드':'Elekid',
  '마그비':'Magby','마그마그':'Magmar','마그마번':'Magmortar',
  '스라크':'Scyther','쁘사이저':'Pinsir',
  '켄타로스':'Tauros',
  '잉어킹':'Magikarp','갸라도스':'Gyarados','메가갸라도스':'Mega Gyarados',
  '라프라스':'Lapras',
  '메타몽':'Ditto',
  '이브이':'Eevee','에브이':'Eevee',
  '쥬피썬더':'Jolteon','부스터':'Flareon','샤워즈':'Vaporeon',
  '글레이시아':'Glaceon','리피아':'Leafeon',
  '에스피온':'Espeon','블래키':'Umbreon',
  '님피아':'Sylveon',
  '폴리곤':'Porygon','폴리곤2':'Porygon2','폴리곤Z':'Porygon-Z','플리곤2':'Porygon2',
  '암나이트':'Kabuto','암팰리스':'Kabutops',
  '투구':'Omanyte','투구뿌논':'Omastar',
  '프테라':'Aerodactyl',
  '잠만보':'Snorlax',
  '미뇽':'Dratini','신뇽':'Dragonair','망나뇽':'Dragonite',
  '썬더':'Zapdos','파이어':'Moltres','프리져':'Articuno',
  '뮤츠':'Mewtwo','뮤':'Mew',
  '프리지오':'Articuno',
  '식스테일':'Vulpix','나인테일':'Ninetales',
  '럭키미튼':'Chansey',
  // ── Gen 2 ──
  '치코리타':'Chikorita','베이리프':'Bayleef','메가니움':'Meganium',
  '브케인':'Cyndaquil','마그케인':'Quilava','블레이범':'Typhlosion',
  '리아코':'Totodile','엘리게이':'Croconaw','장크로다일':'Feraligatr',
  '토게피':'Togepi','토게틱':'Togetic','토게키스':'Togekiss',
  '빈나두':'Natu','노고치':'Natu','네이티':'Natu','네이티오':'Xatu',
  '메리프':'Mareep','보송송':'Flaaffy','전룡':'Ampharos','메가전룡':'Mega Ampharos',
  '아르코':'Bellossom',
  '마릴':'Marill','마릴리':'Azumarill',
  '수리둥보':'Sudowoodo','부란다':'Bonsly',
  '통통코':'Hoppip','두코':'Skiploom','솜솜코':'Jumpluff',
  '에이팜':'Aipom','대여르':'Ambipom',
  '해너츠':'Sunkern','해루미':'Sunflora',
  '들눈해':'Sunkern',
  '왕자리':'Yanma','메가자리':'Yanmega',
  '우파':'Wooper','누오':'Quagsire','팔데아 우파':'Paldean Wooper',
  '무우마':'Misdreavus','무우마직':'Mismagius',
  '안농':'Unown',
  '으랏차':'Wobbuffet',
  '킬리아':'Girafarig','기린리가':'Farigiraf',
  '피콘':'Pineco','단단지':'Forretress',
  '두빅굴':'Dunsparce',
  '글라이거':'Gligar','글라이온':'Gliscor',
  '강챙이':'Qwilfish',
  '헤라크로스':'Heracross',
  '깜지곰':'Sneasel','깜눈크':'Weavile','꾸왁스':'Sneasler',
  '링곰':'Ursaring','반곰':'Teddiursa',
  '석탄산':'Slugma','마그카르고':'Magcargo',
  '눈꼬마':'Swinub','눈쓰개':'Piloswine','맘복치':'Mamoswine',
  '고지':'Corsola','코산호':'Corsola','산호르곤':'Cursola',
  '가라르 코산호':'Galarian Corsola','가라르 산호르곤':'Cursola',
  '쏘겨모':'Remoraid','오케이징':'Octillery',
  '딜리버드':'Delibird',
  '만타인':'Mantine','파크로우':'Mantyke',
  '강철톤':'Aggron','메가강철톤':'Mega Aggron',
  '데기라스':'Larvitar','두파팡':'Pupitar','마기라스':'Tyranitar',
  '라이코':'Raikou','앤테이':'Entei','스이쿤':'Suicune',
  '루기아':'Lugia','칠색조':'Ho-Oh',
  '세레비':'Celebi',
  '루리리':'Azurill',
  '레디바':'Ledyba','레디안':'Ledian',
  '아리아도스':'Ariados','페이검':'Spinarak',
  '사랑동이':'Snubbull','뽀뽀라':'Granbull',
  '동탁군':'Chimecho','징동':'Chingling',
  '쥬쥬':'Mime Jr.','심보러':'Mime Jr.',
  '마임맨':'Mr. Mime','가라르 마임맨':'Galarian Mr. Mime',
  '마임꽁꽁':'Mr. Rime','가라르 마임꽁꽁':'Mr. Rime',
  '탕구리':'Happiny',
  // ── Gen 3 ──
  '나무지기':'Treecko','나무돌이':'Grovyle','나무킹':'Sceptile',
  '아차모':'Torchic','파이숭이':'Combusken','번치코':'Blaziken','메가번치코':'Mega Blaziken',
  '물짱이':'Mudkip','습퍼':'Marshtomp','대짱이':'Swampert','메가대짱이':'Mega Swampert',
  '지그제구리':'Zigzagoon','직구리':'Linoone',
  '꼬렛':'Zigzagoon','꾸꾸리':'Linoone',
  '개무소':'Wurmple','실쿤':'Silcoon','뷰티플라이':'Beautifly',
  '카스쿤':'Cascoon','독케일':'Dustox',
  '로파파':'Lombre','루브도':'Ludicolo',
  '도토링':'Seedot','잎새코':'Nuzleaf','다탱구':'Shiftry',
  '테일로':'Taillow','스왈로':'Swellow',
  '비구술':'Surskit','비나방':'Masquerain',
  '버섯꼬':'Shroomish','버섯모':'Breloom',
  '노보청':'Slakoth','야부엉':'Vigoroth','게을로':'Slaking','게을킹':'Slaking',
  '노라키':'Nincada','누니머기':'Ninjask','누리레느':'Shedinja',
  '소곤룡':'Whismur','두드리짱':'Loudred','폭음룡':'Exploud',
  '맘박쥐':'Makuhita','하리뭉':'Hariyama',
  '솔랙':'Sableye',
  '메더':'Mawile','메가메더':'Mega Mawile',
  '가라르 메더':'Galarian Mawile',
  '갱도라':'Aron','강챙이는':'Lairon','강철톤은':'Aggron',
  '찌리리공':'Electrike','마크탕':'Manectric','메가썬더볼트':'Mega Manectric',
  '플러시':'Plusle','마이농':'Minun',
  '네오비트':'Illumise','볼비트':'Volbeat',
  '로젤리아':'Roselia','로즈레이드':'Roserade',
  '고디보미':'Gulpin','고디탱':'Swalot',
  '고디모아젤':'Wailord',
  '아쿠스타':'Wailmer',
  '돌살이':'Numel','거뮤마':'Camerupt',
  '코터스':'Torkoal',
  '미끄메라':'Spoink','미끄래곤':'Grumpig',
  '벼리짱':'Spinda',
  '어리짱':'Trapinch','비조도':'Vibrava','비조푸':'Flygon',
  '선인왕':'Cacnea','밤선인':'Cacturne',
  '트로피우스':'Tropius',
  '춤추새':'Swablu','삼삼드래':'Altaria',
  '보만다':'Salamence','메가보만다':'Mega Salamence',
  '이어롤':'Beldum','이어롭':'Metang','메가이어롭':'Mega Metagross',
  '레지락':'Regirock','레지아이스':'Regice','레지스틸':'Registeel','레지기가스':'Regigigas',
  '라티아스':'Latias','라티오스':'Latios','메가라티오스':'Mega Latios',
  '그란돈':'Groudon','레쿠쟈':'Rayquaza',
  '지라치':'Jirachi',
  '가재군':'Corphish','가재장군':'Crawdaunt',
  '바오키':'Lileep','바오프':'Cradily','바리톱스':'Armaldo',
  '깝질무':'Anorith','방패톱스':'Cradily',
  '프로토가':'Tirtouga','폭거북스':'Carracosta',
  '아켄':'Archen','아케오스':'Archeops',
  '더스트나':'Trubbish','갱도라':'Garbodor',
  '비주기':'Duskull','해골몽':'Duskull','호바귀':'Dusclops','휠구':'Dusknoir',
  // ── Gen 4 ──
  '모부기':'Turtwig','수풀부기':'Grotle','토대부기':'Torterra',
  '불꽃숭이':'Chimchar','파이숭이2':'Monferno','초염몽':'Infernape',
  '팽도리':'Piplup','팽태자':'Prinplup','엠페르트':'Empoleon',
  '쫀도기':'Starly','찌르호크':'Staravia','찌르버드':'Staraptor',
  '비버니':'Bidoof','비버통':'Bibarel',
  '귀뚤뚜기':'Kricketot','귀뚤톡크':'Kricketune',
  '꼬링크':'Shinx','럭시오':'Luxio','렌트라':'Luxray',
  '도롱충이':'Burmy','도롱마담':'Wormadam','나메일':'Mothim',
  '세꿀버리':'Combee','비퀸':'Vespiquen',
  '파치리스':'Pachirisu',
  '브이젤':'Buizel','플로젤':'Floatzel',
  '체리버':'Cherubi','체리꼬':'Cherrim',
  '깨비물거미':'Shellos','깨비드릴조':'Gastrodon',
  '둥실라이드':'Drifloon','보스로라':'Drifblim',
  '나루림':'Buneary','나룸퍼프':'Lopunny',
  '무우마':'Misdreavus','무우마직':'Mismagius',
  '야부엉':'Murkrow','야느와르몽':'Honchkrow',
  '얼루기':'Glameow','레파르다스':'Purugly',
  '앱솔':'Absol','메가앱솔':'Mega Absol',
  '눈여야':'Snover','눈설왕':'Abomasnow',
  '리오르':'Riolu','루카리오':'Lucario','메가루카리오':'Mega Lucario',
  '하마돈':'Hippopotas','하마축':'Hippowdon',
  '스콜피':'Skorupi','드래피온':'Drapion',
  '독개굴':'Croagunk','독파리':'Toxicroak',
  '무스틈니':'Carnivine',
  '찌르성게':'Finneon',
  '맘박쥐':'Makuhita',
  '눈쓰개':'Piloswine',
  '에레키블':'Electivire',
  '마그마번':'Magmortar',
  '로토무':'Rotom','워시로토무':'Wash Rotom','커트로토무':'Mow Rotom',
  '프로스트로토무':'Frost Rotom','히트로토무':'Heat Rotom','스핀로토무':'Fan Rotom',
  '유크시':'Uxie','엠라이트':'Mesprit','아그놈':'Azelf',
  '디아루가':'Dialga','펄기아':'Palkia','기라티나':'Giratina',
  '오리진 디아루가':'Origin Dialga','오리진 펄기아':'Origin Palkia',
  '크레세리아':'Cresselia',
  '피오네':'Phione','마나피':'Manaphy',
  '다크라이':'Darkrai','다크펫':'Darkrai',
  '쉐이미':'Shaymin','샤미드':'Shaymin',
  '아르세우스':'Arceus',
  '골루그':'Golurk','골비람':'Golett',
  // ── Gen 5 ──
  '주리비얀':'Snivy','샤비':'Servine','샤로다':'Serperior',
  '자마슈':'Morelull','마셰이드':'Shiinotic',
  '달콤아':'Bounsweet','달무리나':'Steenee','달코퀸':'Tsareena',
  '꼬시레':'Wimpod','갑주무사':'Golisopod',
  '미꾸리':'Oshawott','염버니':'Dewott','대검귀':'Samurott',
  '요테리':'Patrat','미루핵':'Watchog',
  '치라미':'Minccino','치라치노':'Cinccino',
  '꼬지모':'Purrloin','꼬지보리':'Liepard',
  '소미안':'Cottonee','엘풍':'Whimsicott',
  '치릴리':'Petilil','드레디어':'Lilligant',
  '레트라':'Basculin','알로라 레트라':'Basculin',
  '모래꿍':'Sandile','모래성이당':'Krokorok','악비아르':'Krookodile',
  '다꼬리':'Darumaka','달막화':'Darmanitan','불비달마':'Darmanitan',
  '마라카치':'Maractus',
  '시라칸':'Tirtouga','시라소몬':'Carracosta',
  '윽우지':'Trubbish',
  '동미러':'Zorua','조로아':'Zorua','조로아크':'Zoroark',
  '멍파치':'Blitzle','제브라이카':'Zebstrika',
  '화강돌':'Roggenrola','돌헨진':'Boldore','견고라스':'Gigalith',
  '두더류':'Drilbur','돌핀맨':'Excadrill',
  '으랏차':'Audino',
  '맘모꾸리':'Timburr','완철포':'Gurdurr','도동':'Conkeldurr',
  '개구마르':'Tympole','두까비':'Palpitoad',
  '비리디온':'Virizion','코바르온':'Cobalion','테라키온':'Terrakion','케르디오':'Keldeo',
  '토네로스':'Tornadus',
  '레시라무':'Reshiram',
  '메로엣타':'Meloetta',
  '게노세크트':'Genesect',
  '야나프':'Pansage','야나키':'Simisage',
  '몽나':'Munna','몽얌나':'Musharna',
  '아이앤트':'Durant',
  '딱정곤':'Karrablast','에리본':'Escavalier',
  '뿔카노':'Foongus','버프론':'Amoonguss',
  '더시마사리':'Frillish','시마사리':'Jellicent',
  '찌리배리':'Joltik','찌리리공':'Galvantula',
  '기기어르':'Klink','기기기어르':'Klinklang',
  '전지충이':'Eelektrik','전룡':'Eelektross',
  '에써르':'Elgyem','에블리':'Beheeyem',
  '모스노우':'Cryogonal',
  '치갈기':'Mienfoo','파쪼옥':'Mienshao',
  '검호':'Pawniard','쌍검킬':'Bisharp','탄차곤':'Bisharp',
  '워글':'Braviary',
  '비주기':'Vullaby','벰크':'Mandibuzz',
  '불카모스':'Heatmor',
  '한바이트':'Deino','다태우지네':'Zweilous','태우지네':'Hydreigon',
  '불켜미':'Larvesta','화살꼬빈':'Volcarona',
  '화염레오':'Volcarona',
  '모노두':'Deino',
  '코발리온':'Cobalion',
  '싸리용':'Shelmet',
  '저리더프':'Joltik','저리릴':'Galvantula','저리어':'Galvantula',
  // ── Gen 6 ──
  '도치마론':'Chespin','도치보구':'Quilladin','브리가론':'Chesnaught',
  '훼니엑스':'Fennekin','테르나':'Braixen','마폭시':'Delphox',
  '개구리기':'Froakie','개굴반장':'Frogadier','개굴닌자':'Greninja',
  '분이벌레':'Scatterbug','분떠도리':'Spewpa','비비용':'Vivillon',
  '화염레오2':'Litleo','라우드본':'Pyroar',
  '플라베베':'Flabébé','플라엣테':'Floette','플라제스':'Florges',
  '메이클':'Skiddo','고고트':'Gogoat',
  '판짱':'Pancham','판파치':'Pangoro',
  '쌔비냥':'Espurr','고요':'Meowstic',
  '방패컵스':'Honedge','쌍검자비':'Doublade','킬가르도':'Aegislash',
  '파비코':'Spritzee','파비코리':'Aromatisse','메가파비코리':'Mega Aromatisse',
  '슈쁘':'Swirlix',
  '인괴':'Inkay','칼라마네로':'Malamar',
  '코리갑':'Binacle',
  '클레피':'Klefki',
  '케오퍼스':'Clauncher','클레스퍼트라':'Clawitzer',
  '발바로':'Helioptile',
  '티고라스':'Tyrunt','케라마스':'Tyrantrum',
  '아마루스':'Amaura','아마루르가':'Aurorus',
  '타입:널':'Type: Null','실버디':'Silvally',
  '거북손손':'Binacle','거북손데스':'Barbaracle',
  '나목령':'Phantump','대로트':'Trevenant',
  '펌킨인':'Pumpkaboo','포트데스':'Gourgeist',
  '베라카스':'Bergmite','빙큐보':'Cubchoo','늑골라':'Beartic',
  '노라키':'Noibat','또르박쥐':'Noivern',
  '제르네아스':'Xerneas','이벨타르':'Yveltal',
  // ── Gen 7 ──
  '나몰빼미':'Rowlet','빼미스로우':'Dartrix','모크나이퍼':'Decidueye',
  '냐오불':'Litten','냐오히트':'Torracat','어흥염':'Incineroar',
  '꼬이밍고':'Popplio',
  '가보리':'Yungoos','가비루사':'Gumshoos','형사구스':'Gumshoos',
  '턱지충이':'Grubbin',
  '짜랑꼬':'Crabrawler','짜랑고우':'Crabominable',
  '짜랑랑':'Fomantis','라란티스':'Lurantis',
  '따라큐':'Mimikyu',
  '루나아라':'Lunala','솔가레오':'Solgaleo',
  '네크로즈마':'Necrozma',
  '네크로즈마 새벽의 날개':'Dawn Wings Necrozma',
  '네크로즈마 황혼의 갈기':'Dusk Mane Necrozma',
  '울트라네크로즈마':'Ultra Necrozma',
  '카푸꼬꼬꼭':'Tapu Koko','카푸느지느':'Tapu Lele',
  '카푸브루루':'Tapu Bulu','카푸파인':'Tapu Fini',
  '매시붕':'Buzzwole','페로코체':'Pheromosa','종이신도':'Kartana',
  '카디나르마':'Celesteela',
  '타타륜':'Dhelmise',
  '아고용':'Jangmo-o','곤율거니':'Hakamo-o','곤율랭':'Kommo-o',
  '니로우':'Nihilego',
  '유니란':'Solosis','두리쥐':'Duosion','란쿨루스':'Reuniclus',
  '코스모그':'Cosmog','코스모움':'Cosmoem',
  '암멍이':'Rockruff','암스타':'Lycanroc','암트르':'Lycanroc',
  '멜탄':'Meltan','멜메탈':'Melmetal','멜리시':'Meltan',
  '마기아나':'Magearna',
  '루나돈':'Lunatone','솔랙':'Solrock',
  '데넨네':'Dedenne','데덴네':'Dedenne','랑딸랑':'Dedenne',
  '모토마':'Morpeko',
  '뜨아거':'Turtonator','터검니':'Turtonator',
  '짜랑고우거':'Crabominable',
  '대코파스':'Nosepass','코코파스':'Probopass',
  '토쇠골':'Dhelmise',
  '한카리아스':'Garchomp','딥상어동':'Garchomp',
  '샤크니아':'Garchomp','샤프니아':'Gible','샴나':'Gabite',
  // ── Gen 8 ──
  '흥나숭':'Grookey','채키몽':'Thwackey','고릴타':'Rillaboom',
  '꽉쥐':'Quaxly',
  '꼬모카':'Gossifleur','백솜모카':'Eldegoss',
  '꽁어름':'Snom','모스노우':'Frosmoth',
  '과사삭벌레':'Applin','단지래플':'Appletun',
  '독수':'Toxel','독파리2':'Toxtricity',
  '보르쥐':'Morgrem','보르그':'Grimmsnarl',
  '오기지게':'Obstagoon',
  '드래캄':'Drakloak','드래피온2':'Dragapult',
  '비스트월':'Stonjourner',
  '인다우':'Indeedee',
  '모르페코':'Morpeko',
  '크리만':'Dracovish',
  '두개도스':'Arctovish',
  '애버라스':'Dreepy',
  '대포무노':'Regidrago',
  '코라이돈':'Koraidon',
  '쌍검킬':'Bisharp','절각참':'Hitmonchan','절벼게':'Hitmonlee',
  '저승갓숭':'Gallade',
  '삐딱구리':'Clefairy',
  '에레브':'Electabuzz',
  // ── Gen 9 ──
  '나오하':'Sprigatito','나로테':'Floragato','마스카나':'Meowscarada',
  '꾸왁스':'Quaxwell',
  '타랜툴라':'Tarountula','트래피더':'Spidops',
  '콩알뚜기':'Nymble',
  '미니브':'Smoliv','올리뇨':'Dolliv','올리르바':'Arboliva',
  '그푸리':'Bramblin','공푸리':'Brambleghast',
  '캡싸이':'Capsakid','스코빌런':'Scovillain',
  '구르데':'Rellor',
  '총지엔':'Wo-Chien','파오젠':'Chien-Pao','딩루':'Ting-Lu',
  '오거폰 벽록의 가면':'Ogerpon Teal Mask',
  '오거폰 우물의 가면':'Ogerpon Wellspring Mask',
  '오거폰 주춧돌의 가면':'Ogerpon Cornerstone Mask',
  '오거폰 화덕의 가면':'Ogerpon Hearthflame Mask',
  '오거폰':'Ogerpon',
  '냐오불':'Charcadet','냐오히트':'Armarouge',
  '에나비':'Flittle','에리본':'Espathra',
  '빠모':'Pawmi','빠모트':'Pawmo','빠르모트':'Pawmot',
  '오뚝군':'Pawmi',
  '오라티프':'Tinkatink','오롱털':'Tinkatuff','완철포2':'Tinkaton',
  '드니꽁':'Frigibax','드니차':'Arctibax','드닐레이브':'Baxcalibur',
  '팔데아 우파':'Paldean Wooper',
  '팔데아 켄타로스':'Paldean Tauros',
  '팔데아 토오':'Paldean Tauros',
  '미라이돈':'Miraidon',
  '포챠나':'Salandit','포푸니':'Salazzle','포푸니라':'Salazzle',
  '홍수몬':'Palossand','해무기':'Palossand',
  '펄스멍':'Shuckle',
  // ── Alolan forms ──
  '알로라 고지':'Alolan Exeggutor',
  '알로라 꼬렛':'Alolan Rattata',
  '알로라 꼬마돌':'Alolan Graveler',
  '알로라 나시':'Alolan Exeggutor',
  '알로라 나옹':'Alolan Meowth',
  '알로라 나인테일':'Alolan Ninetales',
  '알로라 닥트리오':'Alolan Dugtrio',
  '알로라 데구리':'Alolan Geodude',
  '알로라 디그다':'Alolan Diglett',
  '알로라 딱구리':'Alolan Golem',
  '알로라 라이츄':'Alolan Raichu',
  '알로라 레트라':'Alolan Rattata',
  '알로라 모래두지':'Alolan Sandshrew',
  '알로라 식스테일':'Alolan Vulpix',
  '알로라 질뻐기':'Alolan Muk',
  '알로라 질퍽이':'Alolan Grimer',
  '알로라 텅구리':'Alolan Cubone',
  '알로라 페르시온':'Alolan Persian',
  // ── Galarian forms ──
  '가라르 가로막구리':"Galarian Farfetch'd",
  '가라르 나옹':'Galarian Meowth',
  '가라르 나이킹':'Perrserker',
  '가라르 날쌩마':'Galarian Rapidash',
  '가라르 마임꽁꽁':'Mr. Rime',
  '가라르 마임맨':'Galarian Mr. Mime',
  '가라르 메더':'Galarian Mawile',
  '가라르 산호르곤':'Cursola',
  '가라르 지그제구리':'Galarian Zigzagoon',
  '가라르 직구리':'Galarian Linoone',
  '가라르 코산호':'Galarian Corsola',
  '가라르 포니타':'Galarian Ponyta',
  // ── Additional missing names ──
  // Grass
  '모다피':'Gloom','우츠동':'Victreebel','우츠보트':'Weepinbell',
  // Fire
  '윈디':'Arcanine','마그마':'Quilava','앤티골':'Slugma',
  '염뉴트':'Charmander','델빌':'Houndour','헬가':'Houndoom',
  '파이어로':'Talonflame','영치코':'Fletchinder','레오꼬':'Litleo',
  '래비풋':'Raboot','악뜨거':'Turtonator','카르본':'Camerupt',
  // Water
  '골덕':'Golduck','왕눈해':'Starmie','크랩':'Krabby','킹크랩':'Kingler',
  '콘치':'Shellder','왕콘치':'Cloyster',
  '별가사리':'Staryu','네오라이트':'Lanturn',
  '깨물부기':'Squirtle','메꾸리':'Horsea','메깅':'Seadra',
  '바다그다':'Alolan Dugtrio','바닥트리오':'Alolan Dugtrio',
  '키요공':'Spheal','모단단게':'Crawdaunt','물거미':'Dewpider',
  '바닐프티':'Vanillite','바닐리치':'Vanillish','배바닐라':'Vanilluxe',
  '침바루':'Crabrawler','총어':'Basculin',
  '야돈':'Slowpoke','루주라':'Jynx','밀로틱':'Milotic','타만타':'Mantine',
  '연꽃몬':'Lombre','로토스':'Lotad',
  '고래왕자':'Wailmer','고래왕':'Wailord',
  '앗차프':'Surskit','앗차키':'Masquerain',
  '동챙이':'Seel','탱탱겔':'Politoed',
  '크레베이스':'Spheal',
  '찌로꼬치':'Chinchou','꼬치조':'Lanturn',
  '배쓰나이':'Basculin','블로스터':'Clawitzer',
  '늪짱이':'Mudkip','아꾸왁':'Psyduck','웨이니발':'Wailmer',
  '터벅고래':'Walrein',
  // Electric
  '붐볼':'Voltorb','목도리키텔':'Ampharos','일레도리자드':'Electivire',
  '전툴라':'Galvantula','썬더라이':'Raichu','썬더볼트':'Manectric',
  '토게데마루':'Togedemaru','에몽가':'Emolga','전수목':'Trevenant',
  '일레즌':'Toxtricity','찌리비':'Blitzle','찌리비크':'Zebstrika',
  // Psychic
  '슬리프':'Drowzee','슬리퍼':'Hypno',
  '랄토스':'Ralts','리그레':'Snubbull',
  '미라몽':'Drifblim','깜까미':'Misdreavus',
  '어둠대신':'Honchkrow','큐아링':'Orbeetle',
  '카푸나비나':'Tapu Lele','마빌크':'Alcremie',
  '마휘핑':'Whipped Dream',
  '마자용':'Chingling','키링키':'Klefki',
  '블루':'Jynx',
  '데스마스':'Yamask','데스니칸':'Cofagrigus',
  '프레프티르':'Gardevoir','듀란':'Ralts',
  '데인차':'Arctibax','바우첼':'Inkay',
  '하느라기':'Swoobat','망망이':'Woobat',
  '묘두기':'Meowth',
  // Fighting
  '모래두지':'Sandshrew','롱스톤':'Larvitar','때때무노':'Stunfisk',
  '마샤도':'Hitmonchan','카포에라':'Hitmontop',
  '엘레이드':'Gallade','코코리':'Riolu','요가랑':'Meditite','요가램':'Medicham',
  '루가루암':'Lycanroc','만마드':'Mudbray',
  '내던숭이':'Primeape','메테노':'Minior',
  '메깅':'Seadra','메꾸리':'Horsea',
  '배루키':'Pancham','악비르':'Bisharp',
  '모단단게':'Crawdaunt','포곰곰':'Cubchoo','이븐곰':'Beartic',
  '탄동':'Charcoal','단굴':'Rolycoly',
  '기가이어스':'Gigalith','육파리':'Crabominable',
  // Darkness
  '또가스':'Koffing','또도가스':'Weezing',
  '마디네':'Spinarak','펜드라':'Ariados',
  '돈크로우':'Honchkrow','그라에나':'Mightyena',
  '스컹뿡':'Stunky','스컹탱크':'Skuntank',
  '땃쭈르':'Poochyena','깨봉이':'Mightyena',
  '악식킹':'Weavile','베베놈':'Poipole',
  '세비퍼':'Seviper','디헤드':'Bisharp',
  '메롱꿍':'Morpeko','엑스레그':'Krokorok',
  '마피티프':'Mabilis',
  // Metal
  '입치트':'Gardevoir','자망칼':'Ferroseed','무장조':'Corviknight',
  '부르롱':'Cufant','부르르룸':'Copperajah',
  '몰드류':'Ferroseed','슈바르고':'Escavalier',
  '철시드':'Ferroseed','너트령':'Ferrothorn',
  '차곡차곡':'Steelix','토게데마루':'Togedemaru',
  '쏘콘':'Pawniard','기어르':'Klink',
  '단칼빙':'Bisharp','아머까오':'Ting-Lu',
  '꿈트렁':'Cufant',
  '할비롱':'Dreepy',
  // Dragon
  '미끄네일':'Drampa','아공이':'Axew',
  '쉘곤':'Shelgon','액슨도':'Axew','액스라이즈':'Haxorus',
  // Colorless
  '깨비참':'Swablu','페르시온':'Persian',
  '내루미':'Eevee','배우르':'Togetic','페라페':'Togekiss',
  '내룸벨트':'Togekiss',
  '겟핸보숭':'Ambipom','찌르꼬':'Starly',
  '몬냥이':'Meowth','부우부':'Lickitung',
  '델케티':'Delcatty','콕코구리':'Pidgey',
  '크라파':'Jigglypuff','왕큰부리':'Fearow',
  '영구스':'Yungoos','자말라':'Jangmo-o','바랜드':'Kommo-o',
  '철화구야':'Zamazenta','다부니':'Ducklett',
  '탐리스':'Tandemaus','요씽리스':'Maushold',
  '꼬리선':'Mr. Mime','밀탱크':'Miltank',
  '쟝고':'Togekiss','맛보돈':'Glameow','퍼퓨돈':'Purugly',
  '시비꼬':'Swablu',
  // ── Mega evolutions ──
  '메가이상해꽃':'Mega Venusaur',
  '메가쁘사이저':'Mega Pinsir',
  '메가리자몽X':'Mega Charizard X',
  '메가리자몽Y':'Mega Charizard Y',
  '메가거북왕':'Mega Blastoise',
  '메가피죤투':'Mega Pidgeot',
  '메가갸라도스':'Mega Gyarados',
  '메가팬텀':'Mega Gengar',
  '메가가디안':'Mega Gardevoir',
  '메가엘레이드':'Mega Gallade',
  '메가마임맨':'Mega Mr. Mime',
  '메가이어롭':'Mega Metagross',
  '메가강철톤':'Mega Aggron',
  '메가캥카':'Mega Kangaskhan',
  '메가대짱이':'Mega Swampert',
  '메가번치코':'Mega Blaziken',
  '메가핫삼':'Mega Scizor',
  '메가대꿈이':'Mega Mawile',
  '메가루카리오':'Mega Lucario',
  '메가앱솔':'Mega Absol',
  '메가자리':'Yanmega',
  '메가라티오스':'Mega Latios',
  '메가썬더볼트':'Mega Manectric',
  '메가야도란':'Mega Slowbro',
  '메가요가램':'Mega Kangaskhan',
  '메가입치트':'Mega Gardevoir',
  '메가전룡':'Mega Ampharos',
  '메가파비코리':'Mega Aromatisse',
  '핫삼':'Scizor',
  '야도뇽':'Slowpoke','야도란':'Slowbro','야도킹':'Slowking',
  '루차불':'Hawlucha',
  '제라오라':'Zeraora',
  '히드런':'Heatran',
  '활화르바':'Houndour','하데리어':'Houndoom',
  '점토도리':'Hippopotas',
  '투구푸스':'Swinub',
  '모란':'Mothim',
  '모으령':'Chandelure',
  '샹델라':'Chandelure',
  '누리공':'Klang','누리레느':'Klinklang',
  '고디보미':'Gulpin','고디탱':'Swalot',
  '고디모아젤':'Wailord','아쿠스타':'Wailmer',
  '더듬이':'Snom',
  '맨돌핀':'Marshtomp',
  '머드나기':'Mudkip',
  '모야모':'Fletchling','타부자고':'Talonflame',
  '파라꼬':'Paras','파라블레이즈':'Parasect',
  '파르빗':'Farfetch\'d',
  '파르셀':'Karrablast','파르토':'Escavalier',
  '파밀리쥐':'Pachirisu',
  '파오리':'Seel',
  '피그점프':'Spoink','피그킹':'Grumpig',
  '딩루':'Ting-Lu',
  '줄뮤마':'Stunfisk',
  '쏘드라':'Horsea','시드라':'Seadra','킹드라':'Kingdra',
  '노공룡':'Goomy','그랑블루':'Goodra',
  '형광어':'Bruxish',
  '히포포타스':'Hippopotas',
  '대용 (더미)':'',
  '달막화':'Darmanitan',
  '트리미앙':'Meowstic',
  '트리토돈':'Gastrodon',
  '떨구새':'Swanna','스완나':'Swannaでしょ',
  '엥엥':'Wooper',
  '람블링':'Rellor',
  '램펄드':'Cranidos',
  '램프라':'Shieldon',
  '빈티나':'Centiskorch',
  '불화살빈':'Sizzlipede',
  '완철포':'Tinkaton',
  '모토마':'Morpeko',
  '오라티프':'Tinkatink','오롱털':'Tinkatuff',
  '태깅구르':'Tauros',
  '한바이트':'Deino',
  '태우지네':'Hydreigon',
  '이벨타르':'Yveltal',
  '뽀뽀라':'Granbull',
  '루티아':'Luvdisc',
  '위유이':'Xurkitree',
  '어써러셔':'Oranguru',
  '흔들풍손':'Oranguru',
  '하랑우탄':'Oranguru',
  '도동':'Conkeldurr',
  '스트린더':'Toxtricity',
  '에이스번':'Cinderace',
  '우락고래':'Wailord',
  '우르':'Ursaluna',
  '약어리':'Dratini',
  '야부엉':'Murkrow',
  '랜턴':'Lanturn',
  '켄타로스':'Tauros',
  '팔데아 켄타로스':'Paldean Tauros',
};

// Special full-name overrides
const NAME_OVERRIDES = {
  '오거폰 벽록의 가면 ex':'Ogerpon Teal Mask ex',
  '오거폰 우물의 가면 ex':'Ogerpon Wellspring Mask ex',
  '오거폰 주춧돌의 가면 ex':'Ogerpon Cornerstone Mask ex',
  '오거폰 화덕의 가면 ex':'Ogerpon Hearthflame Mask ex',
  '네크로즈마 새벽의 날개 ex':'Dawn Wings Necrozma ex',
  '네크로즈마 황혼의 갈기 ex':'Dusk Mane Necrozma ex',
  '오리진 디아루가 ex':'Origin Dialga ex',
  '오리진 펄기아 ex':'Origin Palkia ex',
  '알로라 나인테일 ex':'Alolan Ninetales ex',
  '알로라 라이츄 ex':'Alolan Raichu ex',
  '알로라 닥트리오 ex':'Alolan Dugtrio ex',
  '알로라 질뻐기 ex':'Alolan Muk ex',
  '가라르 가로막구리 ex':"Galarian Farfetch'd ex",
  '팔데아 토오 ex':'Paldean Tauros ex',
  '울트라네크로즈마 ex':'Ultra Necrozma ex',
};

// Trainer card type translation (for 타입 field)
const CARD_TYPES = {
  '화석':'Fossil', '아이템':'Item', '서포트':'Supporter',
  '스타디움':'Stadium', '도구':'Pokémon Tool',
};

// Sheet names
const SHEET_NAMES = {
  '풀포켓몬':'Grass','불포켓몬':'Fire','물포켓몬':'Water',
  '전기포켓몬':'Lightning','번개포켓몬':'Lightning','초능력포켓몬':'Psychic','격투포켓몬':'Fighting',
  '악포켓몬':'Darkness','강철포켓몬':'Metal','드래곤포켓몬':'Dragon',
  '일반포켓몬':'Colorless','트레이너스':'Trainers','프로모':'Promo',
};

const POKEMON_TYPE_SET = new Set(['풀','불','물','번개','초','격투','악','강철','드래곤','무색']);

function translateName(raw, cardType) {
  return translateCardName(raw, cardType, POKEMON_NAMES, NAME_OVERRIDES);
}

const ENERGY = {
  '풀':'Grass','불':'Fire','물':'Water','번개':'Lightning',
  '초':'Psychic','격투':'Fighting','악':'Darkness',
  '강철':'Metal','드래곤':'Dragon','무색':'Colorless',
};

const EXPANSIONS = {
  '최강의 유전자':'Genetic Apex','환상이 있는 섬':'Mythical Island',
  '시공의 격투':'Space-Time Smackdown','초극의 빛':'Triumphant Light',
  '샤이닝 하이':'Shining Revelry','쌍천의 수호자':'Celestial Guardians',
  '이차원 크라이시스':'Extradimensional Crisis','이브이 가든':'Eevee Grove',
  '하늘과 바다의 인도':'Wisdom of Sea and Sky','미지의 수역':'Secluded Springs',
  '메가라이징':'Mega Rising','홍련 블레이즈':'Crimson Blaze',
  '몽환퍼레이드':'Fantastical Parade','팔데아원더':'Paldean Wonders',
  '샤이닝 메가':'Mega Shine',
  '파동 비트':'Pulsing Aura',
  '진격 패러독스':'Paradox Drive',
  '미라클 데이즈':'Everyday Wonders',
  '천공의 지배자':'Ruler of the Skies',
  '로켓단의 야망':"Team Rocket's Ambition",
  '듀얼 퓨전':'Dual Fusion',
  '은빛 바다의 전설':'Legend of the Silver Ocean',
  '프로모':'Promo-A',
};

const EVOLUTION = { '기본':'Basic','1진화':'Stage 1','2진화':'Stage 2' };

const HEADER_MAP = {
  '타입':'Type','ID':'ID','Serial':'Serial','속성':'Attribute','이름':'Name','이전이름':'BeforeName',
  '진화':'Stage','HP':'HP',
  '기술명':'Move 1','기술명2':'Move 2',
  '기술추가효과':'Move 1 Effect',' 기술추가효과2':'Move 2 Effect','기술추가효과2':'Move 2 Effect',
  '기술에너지':'Move 1 Energy','기술에너지2':'Move 2 Energy',
  '필요에너지':'Move 1 Energy','필요에너지2':'Move 2 Energy',
  '피해량':'Damage 1','피해량2':'Damage 2',
  '후퇴에너지':'Retreat Energy',
  '특성':'Ability','특성효과':'Ability Effect',
  '약점':'Weakness','키워드':'Keywords','확장팩':'Expansion',
};

// ── Main ──────────────────────────────────────────────────────────────────────
const wb = XLSX.readFile('app/data/card_list.xlsx');

// 공식 영문명: Serial이 PocketDecks v5(public/data/cards.json)에 있으면 그 카드 이름이 정답이다.
// 손으로 만든 POKEMON_NAMES에는 어긋난 항목이 많아서(예: 모다피 → Gloom),
// Serial로 맞춘 "한글 이름 → 공식 영문명"을 NAME_OVERRIDES보다 앞에 둔다.
// 이름·진화 전 이름·효과 문구 속 「이름」이 모두 이 대응표를 따른다.
// 로컬 대체 이미지(/cards-en/...)로 들어온 카드는 이 파일의 출력에서 온 이름이라 제외한다.
const OFFICIAL_BY_SERIAL = new Map();
const OFFICIAL_KO_EN = {};
{
  const apiPath = 'public/data/cards.json';
  const apiCards = fs.existsSync(apiPath) ? JSON.parse(fs.readFileSync(apiPath, 'utf8')) : [];
  for (const c of apiCards) {
    if (c.id && c.name && /^https?:/.test(c.image || '')) OFFICIAL_BY_SERIAL.set(String(c.id).trim(), c.name);
  }
  const conflicts = [];
  for (const sheetName of wb.SheetNames) {
    for (const row of XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: '' })) {
      const official = OFFICIAL_BY_SERIAL.get(String(row['Serial'] || '').trim());
      const ko = String(row['이름'] || '').trim();
      if (!official || !ko) continue;
      if (OFFICIAL_KO_EN[ko] && OFFICIAL_KO_EN[ko] !== official) conflicts.push(ko + ': ' + OFFICIAL_KO_EN[ko] + ' / ' + official);
      else OFFICIAL_KO_EN[ko] = official;
    }
  }
  if (conflicts.length) console.log('⚠  Official name conflicts (first kept):\n  ' + conflicts.join('\n  '));
}
const NAME_MAP = { ...NAME_OVERRIDES, ...OFFICIAL_KO_EN };
const newWb = XLSX.utils.book_new();
let totalRows = 0;
const allUntranslated = [];

for (const sheetName of wb.SheetNames) {
  const ws = wb.Sheets[sheetName];

  if (sheetName === '추천덱') {
    const raw = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
    if (raw.length) {
      raw[0] = raw[0].map((h) => {
        const s = String(h).trim();
        if (s === '생성일') return 'Created';
        if (s === '타입') return 'Type';
        if (s === '덱 이름') return 'Deck Name';
        return h;
      });
    }
    XLSX.utils.book_append_sheet(newWb, XLSX.utils.aoa_to_sheet(raw), 'Recommended Decks');
    continue;
  }

  const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });

  const translated = rows.map(row => {
    const cardType = String(row['타입'] || '').trim();
    const newRow = {};
    for (const [ko, val] of Object.entries(row)) {
      const enHeader = HEADER_MAP[ko] || ko;
      let newVal = val;
      if (enHeader === 'Name')
        newVal = OFFICIAL_BY_SERIAL.get(String(row['Serial'] || '').trim()) ?? translateCardName(val, cardType, POKEMON_NAMES, NAME_MAP);
      else if (enHeader === 'BeforeName')       newVal = lookupPokemonName(val, POKEMON_NAMES, NAME_MAP);
      else if (enHeader === 'Type' || enHeader === 'Weakness') {
        newVal = String(val ?? '')
          .split('/')
          .map((part) => {
            const token = part.trim();
            return ENERGY[token] ?? CARD_TYPES[token] ?? token;
          })
          .filter(Boolean)
          .join('/');
      }
      else if (enHeader === 'Attribute')        newVal = translateAttribute(val);
      else if (enHeader === 'Stage')            newVal = EVOLUTION[val] || val;
      else if (enHeader === 'Expansion')        newVal = EXPANSIONS[val] || val;
      else if (enHeader === 'Move 1' || enHeader === 'Move 2')
                                                newVal = translateMove(val);
      else if (enHeader === 'Ability')          newVal = translateAbility(val);
      else if (enHeader === 'Keywords')         newVal = translateKeywords(val);
      else if (enHeader === 'Move 1 Effect' || enHeader === 'Move 2 Effect' || enHeader === 'Ability Effect')
                                                newVal = translateEffect(val, POKEMON_NAMES, NAME_MAP);
      else if (enHeader === 'Move 1 Energy' || enHeader === 'Move 2 Energy')
                                                newVal = translateEnergy(val);
      newRow[enHeader] = newVal;
    }
    return newRow;
  });

  translated.forEach(r => {
    if (/[가-힣]/.test(String(r['Name']))) {
      allUntranslated.push({ name: r['Name'], sheet: sheetName, expansion: r['Expansion'] || '' });
    }
  });

  const enName = SHEET_NAMES[sheetName] || sheetName;
  XLSX.utils.book_append_sheet(newWb, XLSX.utils.json_to_sheet(translated), enName);
  totalRows += translated.length;
}

if (allUntranslated.length) {
  console.log('⚠  Untranslated names (' + allUntranslated.length + '):');
  allUntranslated.forEach(r => console.log('  ' + r.name + '  [' + r.sheet + ']'));
} else {
  console.log('✓ All names translated');
}

let koRemain = 0;
for (const sn of newWb.SheetNames) {
  const rows = XLSX.utils.sheet_to_json(newWb.Sheets[sn], { defval: '' });
  for (const r of rows) {
    for (const v of Object.values(r)) {
      if (/[가-힣]/.test(String(v || ''))) koRemain++;
    }
  }
}
console.log('Korean text cells remaining in EN file:', koRemain);

XLSX.writeFile(newWb, 'app/data/card_list_en.xlsx');
console.log('Saved: app/data/card_list_en.xlsx  (' + wb.SheetNames.length + ' sheets, ' + totalRows + ' rows)');
console.log('Tip: run npm run export:cards to refresh public/data cards_*.json');
