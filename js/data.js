/* 세트 19: Prismatic Tour (패치 19.2b) 기본 시드 데이터
 * file:// 더블클릭 실행 시에도 모든 기능이 즉시 동작하도록 JS 객체로 내장되어 있습니다.
 * GitHub Pages / Vercel / Cloudflare Pages에 배포 후 GitHub Actions를 켜면
 * data/*.json의 최신 데이터로 자동 교체됩니다.
 */
window.TFT_SEED = {
  patch: '19.2b',
  setName: 'Set 19: Prismatic Tour',
  updatedAt: '2026-12-22 20:30 KST',
  modeLabel: '시연용 샘플 데이터',

  /* 1. 친구 랭킹보드 초기 데이터 (실제 친구 10명 - 전적새로고침.bat 또는 RIOT API로 실시간 갱신) */
  friends: [
    { id: 'f1', name: '명사수', riotId: '명사수', tag: 'ADC', tier: 'UNRANKED', division: '', lp: 0, games: 0, top4Rate: 0, winRate: 0, avgPlace: 0, favoriteComp: '', mainItems: [], recent: [], memo: 'RIOT API 새로고침 대기 중' },
    { id: 'f2', name: '난 슬플때 드럼통에 들어가', riotId: '난 슬플때 드럼통에 들어가', tag: '자살안함', tier: 'UNRANKED', division: '', lp: 0, games: 0, top4Rate: 0, winRate: 0, avgPlace: 0, favoriteComp: '', mainItems: [], recent: [], memo: 'RIOT API 새로고침 대기 중' },
    { id: 'f3', name: 'Bugatti Chiron', riotId: 'Bugatti Chiron', tag: 'blue', tier: 'UNRANKED', division: '', lp: 0, games: 0, top4Rate: 0, winRate: 0, avgPlace: 0, favoriteComp: '', mainItems: [], recent: [], memo: 'RIOT API 새로고침 대기 중' },
    { id: 'f4', name: 'I U', riotId: 'I U', tag: '밤편지', tier: 'UNRANKED', division: '', lp: 0, games: 0, top4Rate: 0, winRate: 0, avgPlace: 0, favoriteComp: '', mainItems: [], recent: [], memo: 'RIOT API 새로고침 대기 중' },
    { id: 'f5', name: '도 현', riotId: '도 현', tag: 'ehgus', tier: 'UNRANKED', division: '', lp: 0, games: 0, top4Rate: 0, winRate: 0, avgPlace: 0, favoriteComp: '', mainItems: [], recent: [], memo: 'RIOT API 새로고침 대기 중' },
    { id: 'f6', name: '이 샤', riotId: '이 샤', tag: 'isha', tier: 'UNRANKED', division: '', lp: 0, games: 0, top4Rate: 0, winRate: 0, avgPlace: 0, favoriteComp: '', mainItems: [], recent: [], memo: 'RIOT API 새로고침 대기 중' },
    { id: 'f7', name: '투덜투덜', riotId: '투덜투덜', tag: 'KR2', tier: 'UNRANKED', division: '', lp: 0, games: 0, top4Rate: 0, winRate: 0, avgPlace: 0, favoriteComp: '', mainItems: [], recent: [], memo: 'RIOT API 새로고침 대기 중' },
    { id: 'f8', name: 'XGRANDMASTERX', riotId: 'XGRANDMASTERX', tag: 'KR1', tier: 'UNRANKED', division: '', lp: 0, games: 0, top4Rate: 0, winRate: 0, avgPlace: 0, favoriteComp: '', mainItems: [], recent: [], memo: 'RIOT API 새로고침 대기 중' },
    { id: 'f9', name: '몰라그냥해쫌', riotId: '몰라그냥해쫌', tag: 'KR1', tier: 'UNRANKED', division: '', lp: 0, games: 0, top4Rate: 0, winRate: 0, avgPlace: 0, favoriteComp: '', mainItems: [], recent: [], memo: 'RIOT API 새로고침 대기 중' },
    { id: 'f10', name: '팜하니', riotId: '팜하니', tag: '팜지노', tier: 'UNRANKED', division: '', lp: 0, games: 0, top4Rate: 0, winRate: 0, avgPlace: 0, favoriteComp: '', mainItems: [], recent: [], memo: 'RIOT API 새로고침 대기 중' }
  ],

  /* 2. 메타 조합 비교 (MetaTFT / TFT Labs / 롤체지지 드롭다운 전환) */
  metaSources: [
    {
      id: 'metatft',
      label: 'MetaTFT',
      short: 'MetaTFT',
      url: 'https://www.metatft.com/comps',
      description: '글로벌 랭크 매치 통계 기반 (픽률·평균 등수·아이템 승률)',
      updatedAt: '2026-12-22 19:00 KST',
      patch: '19.2b'
    },
    {
      id: 'tftlabs',
      label: 'TFT Labs',
      short: 'TFT Labs',
      url: 'https://tftlabs.gg',
      description: '고티어(마스터+) 프로·랭커 메타 심층 분석 및 증강 시너지 중심',
      updatedAt: '2026-12-22 18:30 KST',
      patch: '19.2b'
    },
    {
      id: 'lolchess',
      label: '롤체지지 (LoLCHESS)',
      short: '롤체지지',
      url: 'https://lolchess.gg/meta',
      description: '한국 서버 유저 선호도·초반 빌드업·배치 가이드 중심',
      updatedAt: '2026-12-22 20:00 KST',
      patch: '19.2b'
    }
  ],

  /* 조합 기본 정보 + 각 사이트별(MetaTFT/TFT Labs/롤체지지) 티어·통계 차이 */
  comps: [
    {
      id: 'pentakill-morde',
      name: '펜타킬 모데카이저',
      enName: 'Pentakill Mordekaiser',
      style: 'Fast 9',
      difficulty: '높음',
      traits: ['펜타킬', '고코스트 밸류', '브루저', '마법사'],
      levelTiming: '3-2 6렙 → 4-2 8렙 → 5-1 9렙',
      augments: ['경제 증강(레벨업!)', '보석 연꽃', '전투 준비', '판도라의 아이템'],
      buildUpTip: '초중반 펜타킬/브루저 앞라인에 모데카이저 아이템을 먼저 줘서 연승하거나 피를 지킨 뒤, 9렙에서 멜과 고코스트 밸류 기물을 붙여 마무리합니다.',
      carries: [
        { name: '모데카이저', cost: 5, role: '메인 캐리', items: ['구인수의 격노검', '밤의 끝자락', '피바라기'], alt: '수은, 거인의 결의' },
        { name: '멜', cost: 5, role: '서브 캐리', items: ['공허의 지팡이', '모렐로노미콘', '쇼진의 창'], alt: '역병의 보석(유물), 푸른 파수꾼' }
      ],
      board: [
        { row: 0, col: 2, name: '탱커', cost: 4 },
        { row: 0, col: 3, name: '모데카이저', cost: 5 },
        { row: 0, col: 4, name: '브루저', cost: 3 },
        { row: 3, col: 0, name: '서포터', cost: 3 },
        { row: 3, col: 6, name: '멜', cost: 5 }
      ],
      bySource: {
        metatft: { tier: 'S', avgPlace: 3.74, top4: 61.2, pickRate: 1.8, rank: 1, note: '19.2b 글로벌 TOP4·승률 최상위권' },
        tftlabs: { tier: 'S', avgPlace: 3.62, top4: 63.5, pickRate: 1.6, rank: 1, note: '마스터+ 고점 1순위, 멜 서브 캐리 시 압도적' },
        lolchess: { tier: 'S', avgPlace: 3.85, top4: 59.4, pickRate: 1.4, rank: 2, note: '한국 서버 9렙 도달만 성공하면 우승 확률 매우 높음' }
      }
    },
    {
      id: 'jugg-ashe-lulu',
      name: '돌격대 애쉬 & 룰루',
      enName: 'Wall of Sound Ashe & Lulu',
      style: '리롤',
      difficulty: '보통',
      traits: ['돌격대', '명사수', '주문술사', '탱커 라인'],
      levelTiming: '3-2 6렙 → 7렙 슬로우 리롤 (3성 완성 후 8렙)',
      augments: ['교환의 장', '리롤 특화', '사이버네틱 외피', '도구함'],
      buildUpTip: '핫픽스 소폭 조정 이후에도 애쉬/룰루 조합은 여전히 안정적인 순방 보증 수표입니다. 앞라인(타릭/애니) 탱커 템을 챙기는 게 핵심입니다.',
      carries: [
        { name: '애쉬', cost: 3, role: '물리 캐리', items: ['최후의 속삭임', '무한의 대검', '죽음의 검'], alt: '거인 학살자, 크라켄의 분노' },
        { name: '룰루', cost: 3, role: '마법 캐리', items: ['대천사의 지팡이', '쇼진의 창', '푸른 파수꾼'], alt: '보석 건틀릿, 라바돈의 죽음모자' },
        { name: '타릭', cost: 3, role: '메인 탱커', items: ['크라운가드', '가고일 돌갑옷', '워모그의 갑옷'], alt: '구원, 용의 발톱' }
      ],
      board: [
        { row: 0, col: 2, name: '애니', cost: 2 },
        { row: 0, col: 3, name: '타릭', cost: 3 },
        { row: 0, col: 4, name: '전위', cost: 2 },
        { row: 3, col: 0, name: '애쉬', cost: 3 },
        { row: 3, col: 6, name: '룰루', cost: 3 }
      ],
      bySource: {
        metatft: { tier: 'S', avgPlace: 3.92, top4: 58.1, pickRate: 2.3, rank: 2, note: '19.2b 너프 후에도 픽률·순방률 최상위 유지' },
        tftlabs: { tier: 'A', avgPlace: 4.04, top4: 55.8, pickRate: 2.0, rank: 3, note: '겹침이 심할 땐 8렙 플렉스로 선회 권장' },
        lolchess: { tier: 'S', avgPlace: 3.81, top4: 60.2, pickRate: 2.6, rank: 1, note: '한국 서버 최고 인기 국밥 순방 덱' }
      }
    },
    {
      id: 'illbeats-draven-kaisa',
      name: '일비트 드레이븐 & 카이사',
      enName: 'Draven n Bass / Backline Bangers',
      style: 'Fast 8',
      difficulty: '보통',
      traits: ['일비트', '처형자', '속사포', '난동꾼'],
      levelTiming: '4-2 8렙 리롤 → 핵심 4코 2성 완성 후 9렙',
      augments: ['무기 창고', '공격력 증가', '단결된 의지', '아이템 꾸러미'],
      buildUpTip: '공격 속도/치명타 아이템을 자연스럽게 소화하는 AD 듀오 캐리 덱입니다. 브라움과 일라오이가 버텨주는 동안 뒷라인을 빠르게 정리합니다.',
      carries: [
        { name: '드레이븐', cost: 4, role: '메인 AD', items: ['무한의 대검', '쇼진의 창', '방패파괴자'], alt: '최후의 속삭임, 피바라기' },
        { name: '카이사', cost: 4, role: '서브 AD', items: ['구인수의 격노검', '크라켄의 분노', '최후의 속삭임'], alt: '거인 학살자, 루난의 허리케인' },
        { name: '브라움', cost: 4, role: '메인 탱커', items: ['수호자의 맹세', '크라운가드', '워모그의 갑옷'], alt: '가고일 돌갑옷, 저녁갑주' }
      ],
      board: [
        { row: 0, col: 2, name: '일라오이', cost: 4 },
        { row: 0, col: 3, name: '브라움', cost: 4 },
        { row: 3, col: 1, name: '드레이븐', cost: 4 },
        { row: 3, col: 5, name: '카이사', cost: 4 }
      ],
      bySource: {
        metatft: { tier: 'S', avgPlace: 3.98, top4: 56.9, pickRate: 1.9, rank: 3, note: 'AD 아이템 각이 명확할 때 가장 무난한 4코 덱' },
        tftlabs: { tier: 'S', avgPlace: 3.91, top4: 58.3, pickRate: 2.1, rank: 2, note: '4-2 타이밍 파워 스파이크가 매우 강함' },
        lolchess: { tier: 'A', avgPlace: 4.08, top4: 55.1, pickRate: 1.7, rank: 3, note: '일라오이/브라움 탱템 완성 여부가 순방 핵심' }
      }
    },
    {
      id: 'td-qiyana-reroll',
      name: '트루 데미지 키아나 리롤',
      enName: 'True Damage Qiyana Reroll',
      style: '리롤',
      difficulty: '보통',
      traits: ['트루 데미지', '난동꾼', '주문술사', '암살/기습'],
      levelTiming: '초반 연패/연승 후 6~7렙 키아나·이블린 3성 작',
      augments: ['회복 구슬', '영웅의 꾸러미', '티탄의 힘', '생명의 손길'],
      buildUpTip: '초반 BF 대검·장갑 각이 잘 나왔을 때 선택합니다. 키아나의 생존력을 높이는 쌍정의의 손길 + 밤의 끝자락 세팅이 핵심입니다.',
      carries: [
        { name: '키아나', cost: 2, role: '메인 캐리', items: ['정의의 손길', '정의의 손길', '밤의 끝자락'], alt: '피바라기, 무한의 대검' },
        { name: '이블린', cost: 3, role: '서브 AP', items: ['내셔의 이빨', '라바돈의 죽음모자', '방패파괴자'], alt: '보석 건틀릿, 마법공학 총검' },
        { name: '그라가스', cost: 3, role: '탱커/유틸', items: ['저녁갑주', '이온 충격기', '태양불꽃 망토'], alt: '워모그의 갑옷, 구원' }
      ],
      board: [
        { row: 0, col: 1, name: '키아나', cost: 2 },
        { row: 0, col: 3, name: '그라가스', cost: 3 },
        { row: 0, col: 4, name: '에코', cost: 3 },
        { row: 1, col: 5, name: '이블린', cost: 3 }
      ],
      bySource: {
        metatft: { tier: 'A', avgPlace: 4.12, top4: 53.8, pickRate: 1.5, rank: 4, note: '선점 없는 빈집에서 1등 포텐셜이 뛰어남' },
        tftlabs: { tier: 'A', avgPlace: 4.09, top4: 54.6, pickRate: 1.2, rank: 4, note: '배치 싸움으로 상대 원딜 저격 가능' },
        lolchess: { tier: 'A', avgPlace: 4.15, top4: 53.4, pickRate: 1.6, rank: 4, note: '밤끝 없으면 중반에 급사하므로 필수 제작' }
      }
    },
    {
      id: 'bodyguard-jax-sera',
      name: '경호대 잭스 & 세라핀 리롤',
      enName: 'Bodyguard Jax & Seraphine',
      style: '리롤',
      difficulty: '쉬움',
      traits: ['경호대', '비전 마법사', 'K/DA', '싸움꾼'],
      levelTiming: '6렙 슬로우 리롤 → 잭스/세라핀 3성',
      augments: ['방어 태세', '유물 대장간', '이상주의', '치명적 꽃봉오리'],
      buildUpTip: '19.2b 핫픽스로 초반 위력이 소폭 조정됐지만, 로비에서 겹치지 않는다면 운영이 매우 쉬워 입문자·친구 내전에 추천되는 덱입니다.',
      carries: [
        { name: '잭스', cost: 2, role: '전위 브루저', items: ['거인의 결의', '피바라기', '쇼진의 창'], alt: '스테락의 도전, 수은' },
        { name: '세라핀', cost: 3, role: '서브 AP', items: ['쇼진의 창', '공허의 지팡이', '모렐로노미콘'], alt: '보석 건틀릿, 대천사의 지팡이' }
      ],
      board: [
        { row: 0, col: 2, name: '탱커', cost: 2 },
        { row: 0, col: 3, name: '잭스', cost: 2 },
        { row: 0, col: 4, name: '경호대', cost: 3 },
        { row: 3, col: 3, name: '세라핀', cost: 3 }
      ],
      bySource: {
        metatft: { tier: 'B', avgPlace: 4.28, top4: 50.4, pickRate: 1.4, rank: 5, note: '핫픽스 직후 티어 소폭 하락, 빈집 전용' },
        tftlabs: { tier: 'B', avgPlace: 4.35, top4: 48.9, pickRate: 0.9, rank: 5, note: '찬란한/유물 보조 시 여전히 1등 가능' },
        lolchess: { tier: 'A', avgPlace: 4.18, top4: 52.8, pickRate: 1.9, rank: 5, note: '쉬운 난이도 덕분에 플래~다이아 구간 순방률 준수' }
      }
    },
    {
      id: 'mel-blighting-cheese',
      name: '역병의 보석 멜 (특수 밸류)',
      enName: 'Blighting Jewel Mel Exodia',
      style: '플렉스',
      difficulty: '쉬움',
      traits: ['유물 시너지', '주문술사', '마나 순환', '고코스트 밸류'],
      levelTiming: '유물 모루에서 역병의 보석 획득 → 8~9렙 멜 투입',
      augments: ['이동식 대장간', '살아있는 대장간', '보석 연꽃', '마나 흐름'],
      buildUpTip: '다단히트/광역 마법 피해로 마법 저항력을 순식간에 깎고 마나를 폭풍 회복하는 19.2b 대표 날먹 콤보입니다. 앞라인 버티는 탱템만 챙겨주면 됩니다.',
      carries: [
        { name: '멜', cost: 5, role: '핵심 날먹 캐리', items: ['역병의 보석', '쇼진의 창', '모렐로노미콘'], alt: '마나자네, 푸른 파수꾼' },
        { name: '타릭', cost: 3, role: '시간 끌기 탱커', items: ['워모그의 갑옷', '가고일 돌갑옷', '크라운가드'], alt: '구원, 용의 발톱' }
      ],
      board: [
        { row: 0, col: 2, name: '브라움', cost: 4 },
        { row: 0, col: 3, name: '타릭', cost: 3 },
        { row: 0, col: 4, name: '일라오이', cost: 4 },
        { row: 3, col: 0, name: '멜', cost: 5 }
      ],
      bySource: {
        metatft: { tier: 'OP', avgPlace: 3.31, top4: 72.4, pickRate: 0.4, rank: 1, note: '조건부(역병의 보석) 달성 시 압도적 아웃라이어' },
        tftlabs: { tier: 'OP', avgPlace: 3.18, top4: 75.0, pickRate: 0.3, rank: 1, note: '유물 모루에서 역병 뜨면 무조건 각 보는 1티어 날먹' },
        lolchess: { tier: 'S', avgPlace: 3.45, top4: 69.8, pickRate: 0.5, rank: 1, note: '핫픽스/패치 전까지 꿀 빨기 좋은 대표 특수 덱' }
      }
    }
  ],

  /* 3. 아이템 도감 (좋은 완성 아이템 / 찬란한 아이템 / 유물) */
  items: [
    /* 좋은 완성 아이템 */
    { id: 'n1', name: '쇼진의 창', category: 'normal', tier: 'S+', role: '마나/캐스터', recipe: ['B.F. 대검', '여신의 눈물'], stats: '공격력 +15, 주문력 +15, 마나 +15', effect: '기본 공격 시 마나를 5 추가로 회복합니다.', fit: ['멜', '룰루', '드레이븐', '세라핀'], tip: '현재 메타 거의 모든 AP/스킬 캐리가 집어가는 범용 1순위 템.' },
    { id: 'n2', name: '구인수의 격노검', category: 'normal', tier: 'S+', role: 'AD 딜러', recipe: ['곡궁', '쓸데없이 큰 지팡이'], stats: '공격 속도 +10%, 주문력 +10', effect: '기본 공격 시 공격 속도가 5% 중첩 증가합니다.', fit: ['모데카이저', '카이사'], tip: '전투가 길어질수록 폭주. 모데카이저·카이사 삼신기 고정 파츠.' },
    { id: 'n3', name: '밤의 끝자락', category: 'normal', tier: 'S', role: 'AD 딜러', recipe: ['B.F. 대검', '쇠사슬 조끼'], stats: '공격력 +10, 방어력 +20', effect: '체력 60% 이하 시 잠시 은신하며 해로운 효과를 제거하고 어그로를 초기화합니다.', fit: ['모데카이저', '키아나'], tip: '근접 캐리의 생존 보험. 없으면 광역 딜에 먼저 터집니다.' },
    { id: 'n4', name: '무한의 대검', category: 'normal', tier: 'S', role: 'AD 딜러', recipe: ['B.F. 대검', '연습용 장갑'], stats: '공격력 +35, 치명타 확률 +35%', effect: '스킬에 치명타가 적용됩니다.', fit: ['애쉬', '드레이븐'], tip: 'AD 스킬 캐리의 딜 고점을 여는 핵심 아이템.' },
    { id: 'n5', name: '최후의 속삭임', category: 'normal', tier: 'S', role: 'AD 딜러', recipe: ['곡궁', '연습용 장갑'], stats: '공격력 +15, 공속 +20%, 치확 +20%', effect: '물리 피해를 입히면 3초간 방어력을 30% 파쇄합니다.', fit: ['애쉬', '카이사'], tip: '단단한 경호대/돌격대 앞라인을 뚫으려면 필수.' },
    { id: 'n6', name: '공허의 지팡이', category: 'normal', tier: 'S', role: 'AP 딜러', recipe: ['곡궁', '여신의 눈물'], stats: '주문력 +35, 공속 +15%, 마나 +15', effect: '마법 피해를 입히면 대상 마법 저항력을 30% 파쇄합니다.', fit: ['멜', '세라핀'], tip: 'AP 덱의 마저 깎이 원탑. 멜과 궁합이 극상.' },
    { id: 'n7', name: '모렐로노미콘', category: 'normal', tier: 'S', role: '유틸/치감', recipe: ['쓸데없이 큰 지팡이', '거인의 허리띠'], stats: '주문력 +25, 체력 +150, 공속 +10%', effect: '스킬 피해 시 10초간 불태우기(체력 피해) 및 상처(치유 감소 33%) 적용.', fit: ['멜', '세라핀'], tip: '광역 스킬 챔피언에게 줘야 치감 효율이 극대화됩니다.' },
    { id: 'n8', name: '크라운가드', category: 'normal', tier: 'S+', role: '탱커', recipe: ['쓸데없이 큰 지팡이', '쇠사슬 조끼'], stats: '주문력 +10, 방어력 +20, 체력 +100', effect: '전투 시작 시 최대 체력의 25% 보호막을 얻고, 보호막 종료 시 주문력을 획득합니다.', fit: ['타릭', '브라움', '애니'], tip: '초반 연승과 후반 메인 탱커 모두 소화하는 1티어 방템.' },
    { id: 'n9', name: '가고일 돌갑옷', category: 'normal', tier: 'S', role: '탱커', recipe: ['쇠사슬 조끼', '음전자 망토'], stats: '방어력 +25, 마저 +25, 체력 +100', effect: '자신을 공격하는 적 하나당 방어력과 마법 저항력이 +10 증가합니다.', fit: ['타릭', '브라움', '일라오이'], tip: '단독 전열(원탱) 배치할수록 가치가 폭등.' },
    { id: 'n10', name: '워모그의 갑옷', category: 'normal', tier: 'S', role: '탱커', recipe: ['거인의 허리띠', '거인의 허리띠'], stats: '체력 +600', effect: '최대 체력이 추가로 12% 증가합니다.', fit: ['타릭', '브라움', '그라가스'], tip: '초반에 만들면 피관리 최고. 크라운가드/구원과 시너지 좋음.' },
    { id: 'n11', name: '피바라기', category: 'normal', tier: 'A', role: 'AD 딜러', recipe: ['B.F. 대검', '음전자 망토'], stats: '공격력 +15, 주문력 +15, 마저 +20', effect: '모든 피해 흡혈 +20%. 체력 40% 이하 시 보호막 획득.', fit: ['모데카이저', '잭스'], tip: '브루저/근접 캐리의 유지력을 담당하는 국밥 아이템.' },
    { id: 'n12', name: '거인의 결의', category: 'normal', tier: 'A', role: '탱커', recipe: ['곡궁', '쇠사슬 조끼'], stats: '공속 +10%, 방어력 +20', effect: '피해를 입히거나 받을 때 공격력·주문력이 중첩되고, 최대 중첩 시 방/마저 증가.', fit: ['잭스', '모데카이저'], tip: '잭스 리롤 핵심 템. 스택이 빨리 쌓일수록 괴물이 됨.' },
    { id: 'n13', name: '정의의 손길', category: 'normal', tier: 'A', role: 'AD 딜러', recipe: ['여신의 눈물', '연습용 장갑'], stats: '마나 +15, 치확 +20%', effect: '공격력·주문력 증가 + 모든 피해 흡혈을 라운드마다 강화 부여.', fit: ['키아나'], tip: '키아나 리롤에서 쌍정손+밤끝 조합이 정석.' },
    { id: 'n14', name: '대천사의 지팡이', category: 'normal', tier: 'A', role: 'AP 딜러', recipe: ['쓸데없이 큰 지팡이', '여신의 눈물'], stats: '주문력 +20, 마나 +15', effect: '전투 중 5초마다 주문력이 +30 영구 증가합니다.', fit: ['룰루'], tip: '앞라인이 단단한 룰루 덱에서 후반 화력을 폭발시킴.' },
    { id: 'n15', name: '수호자의 맹세', category: 'normal', tier: 'S', role: '탱커', recipe: ['쇠사슬 조끼', '여신의 눈물'], stats: '방어력 +20, 마나 +30', effect: '첫 스킬 시전을 앞당기고 체력 40% 이하 시 보호막과 방/마저를 부여.', fit: ['브라움', '일라오이'], tip: '핵심 CC 탱커가 스킬을 한 번 더 빠르게 쓰게 해줌.' },

    /* 찬란한 아이템 */
    { id: 'r1', name: '찬란한 구인수의 격노검', category: 'radiant', tier: 'S+', role: 'AD 딜러', stats: '공속 +20%, 주문력 +20', effect: '기본 공격 시 공속이 대폭(10%) 중첩 증가합니다. (기존의 2배 효율)', fit: ['모데카이저', '카이사'], tip: '집어 들면 1등 각이 열리는 찬란한 끝판왕 중 하나.' },
    { id: 'r2', name: '찬란한 쇼진의 창', category: 'radiant', tier: 'S+', role: '마나/캐스터', stats: '공격력 +35, 주문력 +35, 마나 +15', effect: '기본 공격 시 마나를 10 추가로 회복합니다.', fit: ['멜', '룰루', '드레이븐'], tip: '스킬 난사 머신으로 만들어 주는 최상급 찬란한 템.' },
    { id: 'r3', name: '찬란한 밤의 끝자락', category: 'radiant', tier: 'S', role: 'AD 딜러', stats: '공격력 +30, 방어력 +30, 공속 +25%', effect: '은신 발동 시 해로운 효과 제거 + 회복/공격 속도 대폭 상승.', fit: ['모데카이저', '키아나'], tip: '근접 캐리가 절대 안 죽고 상대 팀을 쓸어버리게 만듭니다.' },
    { id: 'r4', name: '찬란한 무한의 대검', category: 'radiant', tier: 'S', role: 'AD 딜러', stats: '공격력 +65, 치확 +75%', effect: '스킬 치명타 적용 + 압도적인 치명타 피해량 제공.', fit: ['애쉬', '드레이븐'], tip: '원딜의 딜량을 단숨에 1.5배 이상 끌어올립니다.' },
    { id: 'r5', name: '찬란한 크라운가드', category: 'radiant', tier: 'S+', role: '탱커', stats: '주문력 +20, 방어력 +40, 체력 +200', effect: '초대형 보호막(50%) 부여 + 만료 시 높은 주문력 상승.', fit: ['타릭', '브라움'], tip: '탱커 한 명이 적 덱 전체를 10초 넘게 버티게 해줌.' },
    { id: 'r6', name: '찬란한 워모그의 갑옷', category: 'radiant', tier: 'S', role: '탱커', stats: '체력 +1000', effect: '최대 체력 +20% 및 지속적인 최대 체력 비례 회복.', fit: ['타릭', '브라움', '그라가스'], tip: '체력 4000~5000대 불사신 탱커 완성.' },
    { id: 'r7', name: '찬란한 피바라기', category: 'radiant', tier: 'S', role: 'AD 딜러', stats: '공격력 +40, 주문력 +40, 마저 +30', effect: '모든 피해 흡혈 대폭 증가 + 초대형 저체력 보호막.', fit: ['모데카이저', '잭스'], tip: '잭스/모데카이저가 혼자 남아도 피가 계속 찹니다.' },
    { id: 'r8', name: '찬란한 보석 건틀릿', category: 'radiant', tier: 'A', role: 'AP 딜러', stats: '주문력 +70, 치확 +55%', effect: '스킬에 치명타 적용, 한 방 폭딜을 극대화.', fit: ['룰루', '이블린'], tip: '보석 연꽃 없이도 폭딜 각을 만들어 주는 찬란한 템.' },

    /* 유물 아이템 */
    { id: 'a1', name: '역병의 보석', category: 'artifact', tier: 'S+', role: 'AP 딜러', stats: '주문력 +40', effect: '마법 피해로 적 마법 저항력을 중첩 감소시키고, 마저가 0인 적에게 추가 마나를 대량 회복합니다.', fit: ['멜', '세라핀'], tip: '19.2b 최고 화제의 날먹 유물! 다단히트 AP 캐리(멜)에게 주면 스킬을 무한으로 난사합니다.' },
    { id: 'a2', name: '마나자네', category: 'artifact', tier: 'S+', role: '마나/캐스터', stats: '공격력 +15, 공속 +15%, 마나 +15', effect: '첫 스킬 시전 후 5초에 걸쳐 마나를 120 회복합니다.', fit: ['멜', '룰루', '드레이븐'], tip: '전투 시작 5초 안에 스킬을 2~3번 퍼붓는 사기 유물.' },
    { id: 'a3', name: '존야의 역설', category: 'artifact', tier: 'S', role: 'AP 딜러', stats: '주문력 +45, 방어력 +25, 마저 +25', effect: '체력이 40% 이하로 떨어지면 3초간 무적(대상 지정 불가) 상태가 됩니다.', fit: ['이블린', '모데카이저', '키아나'], tip: '한 턴 버티면서 역전 캐리하게 만드는 최상위 생존 유물.' },
    { id: 'a4', name: '거물의 갑옷', category: 'artifact', tier: 'S', role: '탱커', stats: '체력 +200', effect: '피해를 입을 때마다 방/마저·체력이 중첩되며 최대 중첩 시 골드를 수급합니다.', fit: ['타릭', '브라움', '잭스'], tip: '초중반에 먹으면 스노우볼링 골드 수익이 말도 안 되게 큽니다.' },
    { id: 'a5', name: '저격수의 집중', category: 'artifact', tier: 'S', role: 'AD 딜러', stats: '공격력 +15, 주문력 +15, 공격 사거리 +1', effect: '대상과의 거리 1칸당 피해량이 +9% 증가합니다.', fit: ['애쉬', '카이사', '멜'], tip: '사거리 +1만으로도 포지셔닝 안정성이 급상승합니다.' },
    { id: 'a6', name: '죽음불꽃 손아귀', category: 'artifact', tier: 'A', role: 'AP 딜러', stats: '주문력 +50, 마나 +15', effect: '전투 시작 시 현재 대상을 저주해 최대 체력 비례 피해 + 피해 증폭을 가합니다.', fit: ['이블린', '세라핀'], tip: '상대 핵심 탱커나 캐리를 초반에 순삭할 때 최고.' },
    { id: 'a7', name: '황금 수집가', category: 'artifact', tier: 'S', role: 'AD 딜러', stats: '공격력 +30, 치확 +30%', effect: '체력 12% 이하의 적을 처형하며 처치 시 확률적으로 골드를 획득합니다.', fit: ['드레이븐', '키아나'], tip: '초반에 잡으면 돈이 복사되어 9렙을 공짜로 갑니다.' },
    { id: 'a8', name: '빛의 방패 왕관', category: 'artifact', tier: 'A', role: '탱커', stats: '방어력 +45, 마저 +45', effect: '주기적으로 주변 아군에게 자신의 방/마저 기반 보호막을 부여합니다.', fit: ['브라움', '타릭'], tip: '탱커 아이템이 부족한 덱에서 팀 전체 생존력을 크게 올려줍니다.' }
  ],

  /* 4. 날먹 조합 레이더 (자동 업데이트 연동 대상) */
  cheese: [
    {
      id: 'ch1',
      title: '역병의 보석 멜 (무한 스킬 난사)',
      badge: '유물 날먹',
      powerScore: 98,
      riskLabel: '핫픽스 주의',
      patch: '19.2b',
      required: '유물 [역병의 보석] + 멜 + 쇼진의 창 또는 마나자네',
      whyStrong: '멜의 넓은 광역·다단 마법 피해가 역병의 보석과 만나 적 마법 저항력을 0까지 깎아 버리고, 이후 틱마다 마나가 폭풍 회복되어 스킬을 쉴 새 없이 난사합니다.',
      steps: [
        '유물 모루 / 대장간 증강에서 역병의 보석이 보이면 최우선 선택',
        '초반에는 광역/지속 마법 피해 2~3코 기물에 임시로 장착해 연승 피관리',
        '8~9렙 도달 후 멜에게 역병의 보석 + 쇼진의 창 + 모렐로노미콘 장착, 앞라인 탱커만 세워두기'
      ],
      source: 'MetaTFT Outliers · 커뮤니티 모니터링',
      sourceUrl: 'https://www.metatft.com/comps',
      updatedAt: '2026-12-22 19:40 KST'
    },
    {
      id: 'ch2',
      title: '마나자네 룰루 / 세라핀 속사 포격',
      badge: '유물 날먹',
      powerScore: 91,
      riskLabel: '조건부 S+',
      patch: '19.2b',
      required: '유물 [마나자네] + 룰루 또는 세라핀 + 공허의 지팡이',
      whyStrong: '전투 시작 직후 첫 스킬을 시전하자마자 5초 동안 마나 120이 회복되어 상대 뒷라인이 반응하기 전에 광역 마법 딜로 터뜨립니다.',
      steps: [
        '초반 마나자네 확보 시 AP 리롤/운영 유연하게 선택',
        '공허의 지팡이(마저 파쇄)를 같이 넣어 초반 폭발력 극대화',
        '상대 핵심 딜러 대각선 끝자리에 배치해 스킬 각을 최대한 넓히기'
      ],
      source: 'TFT Labs · YouTube 팁 수집',
      sourceUrl: 'https://tftlabs.gg',
      updatedAt: '2026-12-22 18:20 KST'
    },
    {
      id: 'ch3',
      title: '거물의 갑옷 + 황금 수집가 연승 돈복사',
      badge: '초반 빌드업',
      powerScore: 89,
      riskLabel: '안정형 꿀덱',
      patch: '19.2b',
      required: '유물 [거물의 갑옷] 또는 [황금 수집가]',
      whyStrong: '실전 전투력도 강력하면서 매 라운드 골드를 추가로 뽑아내, 4-5 전에 남들보다 훨씬 빠르게 9렙 펜타킬 모데카이저 밸류 덱으로 전환합니다.',
      steps: [
        '2-1 증강에서 유물 선택지 확보 → 골드 수급 유물이 뜨면 즉시 픽',
        '3라운드 내내 강한 앞라인 유지하며 골드 이자 50+ 유지',
        '남들이 8렙 리롤할 때 9렙 먼저 올라가 모데카이저 + 멜 독점'
      ],
      source: 'r/CompetitiveTFT 트렌드',
      sourceUrl: 'https://www.reddit.com/r/CompetitiveTFT/',
      updatedAt: '2026-12-22 17:10 KST'
    },
    {
      id: 'ch4',
      title: '저격수의 집중 애쉬/카이사 원거리 안전 폭딜',
      badge: '숨은 1티어',
      powerScore: 86,
      riskLabel: '빈집 추천',
      patch: '19.2b',
      required: '유물 [저격수의 집중] + 최후의 속삭임',
      whyStrong: '공격 사거리 +1 증가 덕분에 근접 브루저나 광역기에 전혀 닿지 않는 구석에서 거리 비례 추가 피해로 앞라인부터 안전하게 녹입니다.',
      steps: [
        '애쉬/룰루 리롤 또는 일비트 드레이븐&카이사 덱에서 활용',
        '카이사/애쉬를 4열 맨 구석에 고정하고 탱커를 중앙 전열에 집중 배치',
        '상대 암살/키아나 각만 반대로 피해주면 순방 확률 수직 상승'
      ],
      source: '롤체지지 상위 랭커 리포트',
      sourceUrl: 'https://lolchess.gg/meta',
      updatedAt: '2026-12-22 16:50 KST'
    }
  ],

  /* 5. 설정된 유튜버 채널 & 팁 영상 (유튜브 oEmbed로 실제 제목·채널명·썸네일 자동 동기화) */
  youtubers: [],

  videos: [
    {
      id: 'v1',
      youtuberId: '',
      channelName: '유튜브 채널 불러오는 중...',
      title: '유튜브 영상 제목 불러오는 중...',
      topic: '운영법',
      start: 0,
      videoId: 'nakEH9YO0v4',
      url: 'https://youtu.be/nakEH9YO0v4?si=0gjjvjJEuQcY9iDv',
      metaSynced: false
    },
    {
      id: 'v2',
      youtuberId: '',
      channelName: '유튜브 채널 불러오는 중...',
      title: '[롤토체스 강의] 현메타 티어 올리는 법',
      topic: '덱 공략',
      start: 0,
      videoId: 'tHoP5edS9ug',
      url: 'https://youtu.be/tHoP5edS9ug?si=n86ZhfT6A454sFsX',
      metaSynced: false
    },
    {
      id: 'v3',
      youtuberId: '',
      channelName: '유튜브 채널 불러오는 중...',
      title: '유튜브 영상 제목 불러오는 중...',
      topic: '운영법',
      start: 150,
      videoId: '_OJqtpfIz5I',
      url: 'https://www.youtube.com/watch?v=_OJqtpfIz5I&t=150s',
      metaSynced: false
    },
    {
      id: 'v4',
      youtuberId: '',
      channelName: '한원코치',
      title: "'난 롤체를 잘하고싶다' 진심인 사람들에게",
      topic: '운영법',
      start: 0,
      videoId: 'bn0o8e5sJLs',
      url: 'https://youtu.be/bn0o8e5sJLs?si=xZrYZpWlJWh9e5SL',
      metaSynced: false
    }
  ],

  /* 6. 개발자 직접 작성 팁 */
  tips: [
    {
      id: 't-smeech-calc',
      title: '스미치 해금 계산기 (9특성 자동 조합 도구)',
      author: '개발자',
      category: '필수 도구',
      pinned: true,
      tags: ['스미치', '해금 계산기', '9특성', '19.2b'],
      updatedAt: '2026-12-23',
      likes: 10,
      linkUrl: 'https://kkomi.baechi.xyz/smeech/',
      linkLabel: '스미치 해금 계산기 열기',
      content: '7코스트 스미치 해금 조건(고유 특성이 아닌 특성 9개 이상 활성화 · 9레벨)을 현재 보유 기물과 상징 기준으로 빠르게 계산해 주는 필수 웹 도구입니다.'
    },
    {
      id: 't1',
      title: '친구들 내전 & 랭크 올릴 때 1순위 원칙 (피 관리!)',
      author: '개발자',
      category: '친구들 전용',
      pinned: true,
      tags: ['기초', '순방', '19.2b'],
      updatedAt: '2026-12-22',
      likes: 6,
      content: '1) 2-1에 방향이 안 잡혀도 "워모그 / 크라운가드 / 쇼진" 같은 범용 아이템은 절대 아끼지 말고 먼저 만드세요.\n2) 3라운드 체력이 70 미만으로 떨어지면 무리하게 9렙 보지 말고 7~8렙에서 안정화하는 게 랭크 평균 등수를 훨씬 높여줍니다.\n3) 매 라운드 정찰해서 리롤 덱 2명 이상 겹치면 바로 빠져나오세요!'
    },
    {
      id: 't2',
      title: '패치 19.2b 핫픽스 간단 메모',
      author: '개발자',
      category: '패치 메모',
      pinned: true,
      tags: ['19.2b', '밸런스', '핫픽스'],
      updatedAt: '2026-12-19',
      likes: 4,
      content: '• 애니 / 애쉬 / 룰루, 잭스 등 초반 과하게 강했던 리롤·탱커 라인이 소폭 하향되었습니다.\n• 그래도 빈집이면 애쉬&룰루는 여전히 순방 1티어!\n• 요즘 1등 고점은 펜타킬 모데카이저(9렙 밸류)랑 유물 뜬 멜(역병의 보석)이 최강입니다.'
    },
    {
      id: 't3',
      title: '유물 모루 열었을 때 고민되면 이 순서로 집기',
      author: '개발자',
      category: '아이템/유물',
      pinned: false,
      tags: ['유물', '역병의 보석', '마나자네'],
      updatedAt: '2026-12-18',
      likes: 5,
      content: '1티어 (보이면 거의 무조건): 역병의 보석, 마나자네, 거물의 갑옷(초반), 황금 수집가(초반)\n2티어 (상황 좋으면 1등): 존야의 역설, 저격수의 집중\n3티어 (탱커/빈 슬롯 채우기): 빛의 방패 왕관, 죽음불꽃 손아귀'
    }
  ]
};
