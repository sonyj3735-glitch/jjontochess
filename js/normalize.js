/* 전역 데이터 자동 정규화 모듈 (DA_Jazz19, DA_SpearOfShojin, Garen19_UniqueTrait 등
 * 외부/API 원본 코드가 화면에 노출되거나 이미지가 누락되지 않도록 자동 변환) */
window.TFTNormalize = (function () {
  const SET19 = window.TFT_SET19 || { costs: {}, traits: [] };
  const ITEMS = (window.TFT_OFFICIAL_ITEMS && window.TFT_OFFICIAL_ITEMS.items) || [];
  const PORTRAITS = window.TFT_PORTRAITS || {};
  const INFO = window.TFT_SET19_INFO || {};

  /* 1. 챔피언 ID/영문/별칭 -> 세트 19 공식 한국어 이름 매핑 */
  const champByNorm = {};
  Object.keys(SET19.costs || {}).forEach((kor) => {
    const clean = kor.replace(/\s*\(.*?\)/g, '').replace(/\s+/g, '').toLowerCase();
    if (!champByNorm[clean]) champByNorm[clean] = kor;
    champByNorm[kor.toLowerCase()] = kor;
  });
  Object.entries(PORTRAITS).forEach(([kor, url]) => {
    const m = String(url).match(/\/([^/]+)\.png$/i);
    if (m) {
      const raw = m[1].toLowerCase();
      const stripped = m[1].replace(/^DA_|^TFT\d+_|^19_|19$|_19_|_Splash$/gi, '').replace(/[^a-z0-9]/gi, '').toLowerCase();
      champByNorm[raw] = kor;
      if (stripped && !champByNorm[stripped]) champByNorm[stripped] = kor;
    }
  });
  /* 흔한 영문/축약 별칭 */
  Object.assign(champByNorm, {
    akalikda: '아칼리 (K/DA)',
    akalitruedamage: '아칼리 (True Damage)',
    akali: '아칼리 (K/DA)',
    drmundo: '문도 박사',
    leesin: '리 신',
    missfortune: '미스 포츈',
    renataglasc: '레나타 글라스크',
    twistedfate: '트위스티드 페이트',
    baronnashor: '내셔 남작',
    ksante: '크산테',
    nunu: '누누와 윌럼프',
    모데: '모데카이저',
    seraphine: '세라핀',
    seraphine19: '세라핀',
    seraphine19indie: '세라핀',
    seraphineindie19: '세라핀',
    seraphineindie: '세라핀',
    seraphine19risingstar: '세라핀',
    seraphinerisingstar19: '세라핀',
    seraphinerisingstar: '세라핀',
    seraphine19superstar: '세라핀',
    seraphinesuperstar19: '세라핀',
    seraphinesuperstar: '세라핀',
    da_seraphine19_indie: '세라핀',
    da_seraphine19_risingstar: '세라핀',
    da_seraphine19_superstar: '세라핀',
  });

  function championName(raw) {
    if (!raw) return '';
    const s = String(raw).trim();
    if (SET19.costs[s] !== undefined) return s;
    if (/seraphine/i.test(s)) return '세라핀';
    if (/sona/i.test(s)) return '소나';
    const low = s.toLowerCase();
    if (champByNorm[low]) return champByNorm[low];
    const norm = s
      .replace(/^DA_|^TFT\d+_|^19_|19$|_19_/gi, '')
      .replace(/\s*\(.*?\)/g, '')
      .replace(/[^a-z0-9가-힣]/gi, '')
      .toLowerCase();
    if (champByNorm[norm]) return champByNorm[norm];
    return '';
  }

  /* 2. 시너지 ID/영문 -> 세트 19 공식 한국어 시너지명 매핑 */
  const TRAIT_MAP = {
    '8bit': '8비트', eightbit: '8비트',
    beachpop: '비치 팝', classical: '클래식', hyperpop: '하이퍼팝',
    ionicspark: 'Ionic Spark', jazz: '재즈', kda: 'K/DA',
    pentakill: '펜타킬', truedamage: 'True Damage', heartsteel: 'HEARTSTEEL',
    rock: '락', indie: '인디', risingstar: '떠오르는 별', superstar: '슈퍼스타',
    seraphine19indietrait: '인디', seraphine19risingstartrait: '떠오르는 별', seraphine19superstartrait: '슈퍼스타',
    illbeats: '일류 비트', tango: '탱고',
    bodyguard: '경호대', juggernaut: '전쟁기계', frontman: '프론트맨',
    choreographer: '안무가', slayer: '학살자', renegade: '무법자',
    prodigy: '신동', starmaker: '스타 제조기', rapidfire: '신속타격대',
    trickshot: '재주꾼', marksman: '명사수', arcanist: '비전 마법사',
    spellweaver: '주문술사', bruiser: '난동꾼', executioner: '처형자',
    collab: '콜라보', melodicheart: '멜로딕 하트', boyband: '보이밴드',
    onemonsterband: '원 몬스터 밴드',
  };
  const officialTraitNames = new Set((SET19.traits || []).map((t) => t.name));
  (SET19.traits || []).forEach((t) => {
    const k = t.name.replace(/[^a-z0-9가-힣]/gi, '').toLowerCase();
    TRAIT_MAP[k] = t.name;
  });

  function traitName(raw) {
    if (!raw) return '';
    const s = String(raw).trim();
    if (/UniqueTrait/i.test(s)) return '';
    if (officialTraitNames.has(s)) return s;
    const stripped = s.replace(/^DA_19_|^DA_|^TFT\d+_|^Set\d+_/gi, '').replace(/19$/i, '');
    const key = stripped.replace(/[^a-z0-9가-힣]/gi, '').toLowerCase();
    return TRAIT_MAP[key] || '';
  }

  /* 3. 아이템 ID/영문/별칭 -> 공식 한국어 아이템명 매핑 */
  const itemByNorm = {};
  const itemByKor = {};
  ITEMS.forEach((it) => {
    if (!it.name) return;
    itemByKor[it.name] = it;
    itemByNorm[it.name.toLowerCase()] = it.name;
    if (it.id) {
      itemByNorm[String(it.id).toLowerCase()] = it.name;
      const n = String(it.id)
        .replace(/^TFT\d*_Item_(Artifact_)?|^DA_(Item_|Artifact_)?/gi, '')
        .replace(/[^a-z0-9]/gi, '')
        .toLowerCase();
      if (n && !itemByNorm[n]) itemByNorm[n] = it.name;
    }
  });
  const ITEM_ALIASES = {
    '방패파괴자': '타격대의 철퇴',
    '황금 수집가': '황금 징수의 총',
    '삼위일체': '무한한 삼위일체',
    '빛의 방패 왕관': '라이트실드 문장',
    '불굴의 의지': '불굴',
    '구원': '정령의 형상',
  };
  /* 세트 19 Riot Match API 신규 영문 ID(DA_*) <-> 구 TFT_Item_* 매핑 보강 */
  Object.assign(itemByNorm, {
    spiritvisage: '정령의 형상',
    redemption: '정령의 형상',
    sunfirecape: '태양불꽃 망토',
    evenshroud: '저녁갑주',
    spectralgauntlet: '저녁갑주',
    krakensfury: '크라켄의 분노',
    runaanshurricane: '크라켄의 분노',
    protectorsvow: '수호자의 맹세',
    frozenheart: '수호자의 맹세',
    voidstaff: '공허의 지팡이',
    statikkshiv: '공허의 지팡이',
    edgeofnight: '밤의 끝자락',
    guardianangel: '밤의 끝자락',
    strikersflail: '타격대의 철퇴',
    guardbreaker: '타격대의 철퇴',
    powergauntlet: '타격대의 철퇴',
    steadfastheart: '굳건한 심장',
    nightharvester: '굳건한 심장',
    redbuff: '붉은 덩굴정령',
    rapidfirecannon: '붉은 덩굴정령',
    nashorstooth: '내셔의 이빨',
    leviathan: '내셔의 이빨',
    bluebuff: '푸른 파수꾼',
    archangelsstaff: '대천사의 지팡이',
    rabadonsdeathcap: '라바돈의 죽음모자',
    deathblade: '죽음의 검',
    giantslayer: '거인 학살자',
    madredsbloodrazor: '거인 학살자',
    handofjustice: '정의의 손길',
    unendingdespair: '끝없는 절망',
    titansresolve: '거인의 결의',
    quicksilver: '수은',
    thiefsgloves: '도적의 장갑',
    dragonsclaw: '용의 발톱',
    bramblevest: '덤불 조끼',
    ionicspark: '이온 충격기',
    hextechgunblade: '마법공학 총검',
    bloodthirster: '피바라기',
    steraksgage: '스테락의 도전',
    adaptivehelm: '적응형 투구',
    warmogsarmor: '워모그의 갑옷',
    gargoylestoneplate: '가고일 돌갑옷',
    crownguard: '크라운가드',
    morellonomicon: '모렐로노미콘',
    lastwhisper: '최후의 속삭임',
    infinityedge: '무한의 대검',
    jeweledgauntlet: '보석 건틀릿',
    spearofshojin: '쇼진의 창',
    guinsoosrageblade: '구인수의 격노검',
  });

  function itemName(raw) {
    if (!raw) return '';
    const s = String(raw).trim();
    if (itemByKor[s]) return s;
    if (ITEM_ALIASES[s]) return ITEM_ALIASES[s];
    const low = s.toLowerCase();
    if (itemByNorm[low]) return itemByNorm[low];
    const norm = s
      .replace(/^TFT\d*_Item_(Artifact_)?|^DA_(Item_|Artifact_)?/gi, '')
      .replace(/[^a-z0-9]/gi, '')
      .toLowerCase();
    return itemByNorm[norm] || s;
  }

  function itemObj(raw) {
    const k = itemName(raw);
    return itemByKor[k] || null;
  }

  /* 4. 조합 전체 자동 정규화 + 4~10렙 시너지 최적화 보강 및 역할별 배치 */
  function roleBucket(cName) {
    const info = INFO[cName] || {};
    const m = (info.main || '') + ' ' + (info.role || '');
    if (/탱커/.test(m)) return 'tank';
    if (/브루저/.test(m)) return 'bruiser';
    return 'dealer';
  }
  function isFrontline(cName) {
    return roleBucket(cName) !== 'dealer';
  }

  function buildCompRoster(comp) {
    const carries = (comp.carries || [])
      .map((u) => {
        const cn = championName(u.name);
        if (!cn) return null;
        return {
          ...u,
          name: cn,
          cost: SET19.costs[cn] || u.cost || 3,
          items: (u.items || []).map(itemName).filter(Boolean).slice(0, 3),
        };
      })
      .filter(Boolean);

    const picked = new Set(carries.map((c) => c.name));
    /* 기존 board에 있던 실제 세트 19 기물도 포함 */
    (comp.board || []).forEach((b) => {
      const cn = championName(b.name);
      if (cn) picked.add(cn);
    });

    /* 핵심 시너지 기준으로 나머지 세트 19 기물을 자동 채워 10명 풀 로스터 구성 */
    const traitCounts = {};
    picked.forEach((cn) => {
      (SET19.traits || []).forEach((t) => {
        if (t.champions.includes(cn)) traitCounts[t.name] = (traitCounts[t.name] || 0) + 1;
      });
    });
    const priorityTraits = Object.keys(traitCounts).sort((a, b) => traitCounts[b] - traitCounts[a]);

    const ordered = [...picked];
    for (const tName of priorityTraits) {
      if (ordered.length >= 10) break;
      const tr = (SET19.traits || []).find((x) => x.name === tName);
      if (!tr) continue;
      const cands = tr.champions
        .filter((cn) => !picked.has(cn) && SET19.costs[cn] <= 5)
        .sort((a, b) => (SET19.costs[a] || 3) - (SET19.costs[b] || 3));
      for (const cn of cands) {
        if (ordered.length >= 10) break;
        picked.add(cn);
        ordered.push(cn);
      }
    }
    /* 그래도 10명 미만이면 고밸류 5코/탱커로 보강 */
    const flexFill = ['브라움', '타릭', '레오나', '일라오이', '오공', '모데카이저', '멜', '소나', '잔나', '애니'];
    for (const cn of flexFill) {
      if (ordered.length >= 10) break;
      if (!picked.has(cn) && SET19.costs[cn]) {
        picked.add(cn);
        ordered.push(cn);
      }
    }

    /* 레벨별 정렬: 메인 캐리 + 저코스트 시너지 기물이 먼저(Lv.5~7), 고코스트 밸류가 나중(Lv.8~10) */
    const carryNames = new Set(carries.map((c) => c.name));
    const lowCore = ordered.filter((n) => !carryNames.has(n)).sort((a, b) => (SET19.costs[a] || 3) - (SET19.costs[b] || 3));
    const mainCarryList = carries.map((c) => c.name);
    const levelPool = [];
    /* 5렙에는 핵심 캐리 1~2명 + 앞라인 2~3명이 들어가도록 균형 배치 */
    const frontPool = lowCore.filter(isFrontline);
    const backPool = lowCore.filter((n) => !isFrontline(n));

    if (mainCarryList[0]) levelPool.push(mainCarryList[0]);
    if (frontPool[0]) levelPool.push(frontPool[0]);
    if (frontPool[1]) levelPool.push(frontPool[1]);
    if (mainCarryList[1]) levelPool.push(mainCarryList[1]);
    if (backPool[0]) levelPool.push(backPool[0]);
    mainCarryList.slice(2).forEach((n) => levelPool.push(n));
    frontPool.slice(2).forEach((n) => levelPool.push(n));
    backPool.slice(1).forEach((n) => levelPool.push(n));

    const uniquePool = [...new Set(levelPool)].slice(0, 10);
    return { carries, pool: uniquePool };
  }

  function placeUnitsOnHex(unitNames, carries, itemMap = {}) {
    const carryMap = {};
    (carries || []).forEach((c) => { carryMap[c.name] = c; });

    const tanks = unitNames.filter((n) => roleBucket(n) === 'tank');
    const bruisers = unitNames.filter((n) => roleBucket(n) === 'bruiser');
    const dealers = unitNames.filter((n) => roleBucket(n) === 'dealer');

    const used = new Set();
    const takeSlot = (prefs) => {
      for (const [r, c] of prefs) {
        const k = `${r}_${c}`;
        if (!used.has(k)) { used.add(k); return [r, c]; }
      }
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 7; c++) {
          const k = `${r}_${c}`;
          if (!used.has(k)) { used.add(k); return [r, c]; }
        }
      }
      return [0, 0];
    };

    const tankSlots = [
      [0, 3], [0, 2], [0, 4], [0, 1], [0, 5], [0, 0], [0, 6],
      [1, 3], [1, 2], [1, 4],
    ];
    const bruiserSlots = [
      [1, 2], [1, 4], [1, 1], [1, 5], [1, 3], [1, 0], [1, 6],
      [2, 2], [2, 4], [2, 1], [2, 5], [2, 3], [0, 1], [0, 5],
    ];
    const dealerSlots = [
      [3, 0], [3, 6], [3, 1], [3, 5], [3, 2], [3, 4], [3, 3],
      [2, 0], [2, 6], [2, 1], [2, 5],
    ];

    const makeUnit = (name, row, col) => {
      const cInfo = carryMap[name];
      const cost = SET19.costs[name] || 3;
      const items = (itemMap[name] && itemMap[name].length) ? itemMap[name] : (cInfo ? cInfo.items : []);
      return {
        name,
        cost,
        row,
        col,
        stars: 2,
        items,
        isCarry: Boolean(cInfo || items.length),
      };
    };

    const placed = [];
    tanks.forEach((n) => { const [r, c] = takeSlot(tankSlots); placed.push(makeUnit(n, r, c)); });
    bruisers.forEach((n) => { const [r, c] = takeSlot(bruiserSlots); placed.push(makeUnit(n, r, c)); });
    dealers.forEach((n) => { const [r, c] = takeSlot(dealerSlots); placed.push(makeUnit(n, r, c)); });
    return placed;
  }

  /* 현재 필드에 시너지 1개 이상을 가장 가치 있게 추가·승급시켜 주는 기물 자동 탐색 */
  function pickBestSynergyFiller(currentNames, maxCost, lv) {
    const lv9Only = new Set(['스미치', '소나', '라칸', '내셔 남작']);
    const curSet = new Set(currentNames);
    const curCounts = {};
    (SET19.traits || []).forEach((t) => {
      const matched = currentNames.filter((n) => t.champions.includes(n));
      if (matched.length > 0) {
        /* K/DA는 K/DA 기물들의 별 레벨 합계(기본 2★)로 계산 */
        curCounts[t.name] = t.name === 'K/DA' ? matched.length * 2 : matched.length;
      }
    });

    const frontCount = currentNames.filter(isFrontline).length;
    const needFront = frontCount < Math.ceil(currentNames.length * 0.42);
    const needBack = (currentNames.length - frontCount) < Math.ceil(currentNames.length * 0.35);

    let bestName = '';
    let bestScore = -1e9;

    Object.entries(SET19.costs || {}).forEach(([cn, cost]) => {
      if (curSet.has(cn)) return;
      if (cost > maxCost) return;
      if (lv <= 8 && lv9Only.has(cn)) return;
      if (lv === 9 && cn === '소나') return;

      const cTraits = (SET19.traits || []).filter((t) => t.champions.includes(cn));
      let score = 0;
      let activatesOrUpgrades = 0;
      let sharedCount = 0;

      cTraits.forEach((t) => {
        const prev = curCounts[t.name] || 0;
        const addVal = t.name === 'K/DA' ? 2 : 1;
        const next = prev + addVal;
        const bps = t.breakpoints || [1];
        const prevTier = bps.filter((bp) => prev >= bp).length;
        const nextTier = bps.filter((bp) => next >= bp).length;

        /* 고유 1시너지(breakpoints=[1])는 덱 시너지에 진짜 기여할 때만 소폭 가산 */
        if (bps.length === 1 && bps[0] === 1) {
          score += (lv >= 9 ? 18 : 4);
          return;
        }
        if (nextTier > prevTier) {
          activatesOrUpgrades += 1;
          /* 기존 시너지 단계 상승(2->4, 3->5 등)에 높은 가중치 */
          score += prevTier === 0 ? 130 : 165;
        } else if (prev > 0) {
          sharedCount += 1;
          score += 38;
        }
      });

      /* 아무 시너지도 못 켜고 공유도 못 하면 큰 감점 (무지성 모데·잔나 투입 방지) */
      if (activatesOrUpgrades === 0 && sharedCount === 0) {
        score -= 200;
      }

      /* 해금 기물은 덱 시너지를 실제로 활성화할 때만 허용 */
      if (INFO[cn]?.unlock && activatesOrUpgrades === 0) {
        score -= 90;
      }

      /* 앞라인/뒷라인 균형 보너스 */
      const b = roleBucket(cn);
      if (needFront && (b === 'tank' || b === 'bruiser')) score += 28;
      if (needBack && b === 'dealer') score += 22;

      /* 레벨대에 맞는 코스트 선호 (저렙은 저코스트, 고렙은 시너지 맞는 고코스트) */
      score += lv >= 8 ? cost * 7 : (5 - cost) * 6;

      if (score > bestScore) {
        bestScore = score;
        bestName = cn;
      }
    });

    return bestName;
  }

  /* 성급 규칙 자동 적용:
   * [공통 기본 규칙 (밸류덱 기준, 해당 외 1성)]
   * - 4렙: 1코 2성 | 5~6렙: 1~2코 2성 | 7렙: 1~3코 2성 | 8렙: 1~4코 2성 | 9~10렙: 전체 2성
   * [리롤덱 추가 규칙 (덮어쓰기)]
   * - 메인 기물 중 cost <= (현재 레벨 - 4) 이하(9~10렙은 모든 메인 기물)는 3성 */
  function applyStarRules(placed, comp, lv) {
    const level = Number(lv) || Number(comp.targetLevel) || 8;
    const isReroll = comp.style === '리롤' || /리롤/.test(comp.name || '');
    const carryNames = new Set((comp.carries || []).map((c) => championName(c.name) || c.name));

    const maxTwoStarCost = level >= 9 ? 99 : level === 4 ? 1 : level <= 6 ? 2 : level === 7 ? 3 : 4;
    const maxThreeStarCost = level >= 9 ? 99 : Math.max(0, level - 4);

    return placed.map((u) => {
      const cost = SET19.costs[u.name] || u.cost || 3;
      let stars = cost <= maxTwoStarCost ? 2 : 1;
      if (isReroll && carryNames.has(u.name) && maxThreeStarCost > 0 && cost <= maxThreeStarCost) {
        stars = 3;
      }
      return { ...u, stars };
    });
  }

  /* 그레이브즈·베인 고정 삼신기 및 캐리/탱커 3신기 누락 시 자동 보강 */
  function ensureCarryTankItems(placed, comp) {
    const out = placed.map((u) => ({ ...u, items: [...(u.items || [])] }));
    const hasOtherLW = out.some((u) => u.name !== '베인' && u.items.includes('최후의 속삭임'));

    out.forEach((u) => {
      if (u.name === '그레이브즈' && u.items.length > 0) {
        u.items = ['정의의 손길', '타격대의 철퇴', '스테락의 도전'];
      }
      if (u.name === '베인' && u.items.length > 0) {
        u.items = ['구인수의 격노검', '크라켄의 분노', hasOtherLW ? '거인 학살자' : '최후의 속삭임'];
      }
    });

    /* 메인 캐리·메인 탱커에 3신기가 부족하면 역할에 맞는 정석 아이템 자동 보강 */
    const defaultByBucket = (name) => {
      const info = INFO[name] || {};
      const m = (info.main || '') + ' ' + (info.role || '');
      if (/탱커/.test(m)) return ['가고일 돌갑옷', '정령의 형상', '워모그의 갑옷'];
      if (/브루저/.test(m)) return ['피바라기', '거인의 결의', '스테락의 도전'];
      if (/AP|마법/.test(m)) return ['쇼진의 창', '보석 건틀릿', '공허의 지팡이'];
      return ['구인수의 격노검', '무한의 대검', '최후의 속삭임'];
    };

    const carryNames = new Set((comp.carries || []).map((c) => championName(c.name) || c.name));
    /* 캐리/탱커가 아이템을 1~2개만 갖고 있으면 3개로 보강 */
    out.forEach((u) => {
      if (carryNames.has(u.name) && u.items.length > 0 && u.items.length < 3) {
        const pool = defaultByBucket(u.name);
        for (const it of pool) {
          if (u.items.length >= 3) break;
          if (!u.items.includes(it)) u.items.push(it);
        }
      }
    });

    /* 보드에 메인 탱커가 있는데 아무 탱커도 3신기가 없으면 가장 높은 코스트 탱커에게 3신기 부여 */
    const tanks = out.filter((u) => roleBucket(u.name) === 'tank');
    if (tanks.length && !tanks.some((u) => u.items.length >= 3)) {
      const mainTank = tanks.sort((a, b) => b.items.length - a.items.length || (b.cost || 0) - (a.cost || 0))[0];
      if (mainTank) {
        const pool = ['가고일 돌갑옷', '정령의 형상', '워모그의 갑옷'];
        for (const it of pool) {
          if (mainTank.items.length >= 3) break;
          if (!mainTank.items.includes(it)) mainTank.items.push(it);
        }
      }
    }
    return out;
  }

  function buildLevelBoards(comp) {
    const { carries, pool } = buildCompRoster(comp);
    const carryMap = {};
    carries.forEach((c) => { carryMap[c.name] = c; });

    /* 레벨별 등장 가능 최대 코스트 규칙:
     * 4렙: 1~2코스트 | 5~6렙: 1~3코스트 | 7렙: 4코스트 추가 | 8렙: 5코스트 | 9~10렙: 7코스트 */
    const maxCostByLevel = { 4: 2, 5: 3, 6: 3, 7: 4, 8: 5, 9: 7, 10: 7 };
    const lv9Only = new Set(['스미치', '소나', '라칸', '내셔 남작']);

    /* 큐레이션된 정확한 배치(units) 및 각 기물별 아이템 보존 */
    const unitItemMap = {};
    const curatedUnits = Array.isArray(comp.units) && comp.units.length
      ? comp.units
          .map((u) => {
            const cn = championName(u.name);
            if (!cn) return null;
            const cInfo = carryMap[cn];
            const cost = SET19.costs[cn] || u.cost || 3;
            const uItems = Array.isArray(u.items) && u.items.length
              ? u.items.map(itemName).filter(Boolean).slice(0, 3)
              : (cInfo ? cInfo.items : []);
            if (uItems.length) unitItemMap[cn] = uItems;
            return {
              name: cn,
              cost,
              row: Number(u.row) || 0,
              col: Number(u.col) || 0,
              stars: 2,
              items: uItems,
              isCarry: Boolean(cInfo || uItems.length),
            };
          })
          .filter(Boolean)
      : null;

    const basePool = curatedUnits ? curatedUnits.map((u) => u.name) : pool;
    const curatedPosMap = {};
    if (curatedUnits) curatedUnits.forEach((u) => { curatedPosMap[u.name] = u; });

    const targetLv = Number(comp.targetLevel) || (curatedUnits ? Math.min(9, Math.max(6, curatedUnits.length)) : 8);

    /* 타겟 레벨 이상: 원본 사진 배치를 그대로 보존하고, 추가된 기물만 역할에 맞는 빈칸에 배치 */
    const placeWithCurated = (names) => {
      if (!curatedUnits) return placeUnitsOnHex(names, carries, unitItemMap);
      const usedKeys = new Set();
      const placed = [];
      const leftovers = [];
      names.forEach((n) => {
        const p = curatedPosMap[n];
        if (p && !usedKeys.has(`${p.row}_${p.col}`)) {
          usedKeys.add(`${p.row}_${p.col}`);
          placed.push({ ...p });
        } else {
          leftovers.push(n);
        }
      });
      if (leftovers.length) {
        const roleRowOrder = {
          tank: [0, 1, 2, 3],
          bruiser: [1, 2, 0, 3],
          dealer: [3, 2, 1, 0],
        };
        const colOrder = [3, 2, 4, 1, 5, 0, 6];
        const cornerCols = [0, 6, 1, 5, 2, 4, 3];
        leftovers.forEach((n) => {
          const b = roleBucket(n);
          const rows = roleRowOrder[b] || [0, 1, 2, 3];
          const cols = b === 'dealer' ? cornerCols : colOrder;
          let pickedSlot = null;
          for (const r of rows) {
            for (const c of cols) {
              if (!usedKeys.has(`${r}_${c}`)) { pickedSlot = [r, c]; break; }
            }
            if (pickedSlot) break;
          }
          if (pickedSlot) {
            usedKeys.add(`${pickedSlot[0]}_${pickedSlot[1]}`);
            const cInfo = carryMap[n];
            const cost = SET19.costs[n] || 3;
            const items = unitItemMap[n] || (cInfo ? cInfo.items : []);
            placed.push({
              name: n,
              cost,
              row: pickedSlot[0],
              col: pickedSlot[1],
              stars: 2,
              items,
              isCarry: Boolean(cInfo || items.length),
            });
          }
        });
      }
      return placed;
    };

    const levels = {};
    for (let lv = 4; lv <= 10; lv++) {
      const maxC = maxCostByLevel[lv];
      if (curatedUnits && lv === targetLv && curatedUnits.length <= lv) {
        const names = curatedUnits.map((u) => u.name);
        while (names.length < lv) {
          const next = pickBestSynergyFiller(names, maxC, lv);
          if (!next) break;
          names.push(next);
        }
        levels[lv] = applyStarRules(ensureCarryTankItems(placeWithCurated(names.slice(0, lv)), comp), comp, lv);
        continue;
      }

      /* 기본 덱 기물 중 해당 레벨에서 현실적으로 등장 가능한 기물 우선 선택 */
      let allowed = basePool.filter((n) => {
        const c = SET19.costs[n] || 3;
        if (c > maxC) return false;
        if (lv <= 8 && lv9Only.has(n)) return false;
        if (lv === 9 && n === '소나') return false;
        return true;
      });

      /* 저레벨(lv < targetLv)에서 allowed가 lv보다 많으면 핵심 캐리·앞라인 균형 우선순위로 절삭 */
      if (allowed.length > lv) {
        const carrySet = new Set(carries.map((c) => c.name));
        const prio = [...allowed].sort((a, b) => {
          const aC = carrySet.has(a) ? 0 : 1;
          const bC = carrySet.has(b) ? 0 : 1;
          if (aC !== bC) return aC - bC;
          return (SET19.costs[a] || 3) - (SET19.costs[b] || 3);
        });
        /* 앞라인 최소 1~2명 보장 */
        const chosenCut = [];
        const fronts = prio.filter(isFrontline);
        const backs = prio.filter((n) => !isFrontline(n));
        if (fronts[0]) chosenCut.push(fronts[0]);
        if (lv >= 5 && fronts[1]) chosenCut.push(fronts[1]);
        for (const n of prio) {
          if (chosenCut.length >= lv) break;
          if (!chosenCut.includes(n)) chosenCut.push(n);
        }
        allowed = chosenCut.slice(0, lv);
      }

      const chosen = [...allowed];
      while (chosen.length < lv) {
        const next = pickBestSynergyFiller(chosen, maxC, lv);
        if (!next) break;
        chosen.push(next);
      }

      /* 타겟 레벨 이상은 사진 배치 유지, 타겟 미만(4~7렙 빌드업)은 역할별 일반화 배치(1열 탱커, 2~3열 브루저, 4열 딜러) */
      const rawBoard = lv >= targetLv
        ? placeWithCurated(chosen.slice(0, lv))
        : placeUnitsOnHex(chosen.slice(0, lv), carries, unitItemMap);
      levels[lv] = applyStarRules(ensureCarryTankItems(rawBoard, comp), comp, lv);
    }
    return { carries, levels };
  }

  /* 보드 위 3성 챔피언 수에 따른 세라핀 진화 단계 계산 (0: 인디 / 1~3: 떠오르는 별 / 4+: 슈퍼스타) */
  function getSeraphineForm(placedUnits) {
    const FORMS = window.TFT_SERAPHINE_FORMS || {};
    const uniqueThreeStars = new Set();
    (placedUnits || []).forEach((u) => {
      if (Number(u.stars) >= 3 && u.name) uniqueThreeStars.add(u.name);
    });
    const threeStarCount = uniqueThreeStars.size;
    const base = threeStarCount >= 4
      ? FORMS.superstar
      : threeStarCount >= 1
        ? FORMS.rising
        : FORMS.indie;
    if (!base) {
      return {
        key: threeStarCount >= 4 ? 'superstar' : threeStarCount >= 1 ? 'rising' : 'indie',
        traitName: threeStarCount >= 4 ? '슈퍼스타' : threeStarCount >= 1 ? '떠오르는 별' : '인디',
        label: threeStarCount >= 4 ? '슈퍼스타' : threeStarCount >= 1 ? '떠오르는 별' : '인디',
        threeStarCount,
      };
    }
    return { ...base, threeStarCount };
  }

  /* 보드 위 아군 밴드 구성에 따른 소나 프로듀서 밴드(5종 중 1개) 자동 감지 */
  const SONA_BANDS = ['HEARTSTEEL', 'Ionic Spark', 'K/DA', '펜타킬', 'True Damage'];
  function getSonaBandForm(placedUnits) {
    const FORMS = window.TFT_SONA_FORMS || {};
    const others = (placedUnits || []).filter((u) => u.name && u.name !== '소나');
    let bestBand = '';
    let bestCount = 0;
    SONA_BANDS.forEach((bName) => {
      const tr = (SET19.traits || []).find((t) => t.name === bName);
      if (!tr) return;
      const cnt = others.filter((u) => tr.champions.includes(u.name)).length;
      if (cnt > bestCount) {
        bestCount = cnt;
        bestBand = bName;
      }
    });
    if (bestBand && FORMS[bestBand]) return { ...FORMS[bestBand], matchedCount: bestCount };
    return {
      band: '',
      label: '기본 (DJ 소나)',
      img: (FORMS.base && FORMS.base.img) || PORTRAITS['소나'] || '',
      matchedCount: 0,
    };
  }

  function calcBoardTraits(placedUnits) {
    const uniqueByName = new Map();
    placedUnits.forEach((u) => {
      const prev = uniqueByName.get(u.name);
      if (!prev || (u.stars || 2) > (prev.stars || 2)) {
        uniqueByName.set(u.name, u);
      }
    });
    const names = [...uniqueByName.keys()];
    const ICONS_MAP = window.TFT_TRAIT_ICONS || {};
    const seraForm = names.includes('세라핀') ? getSeraphineForm(placedUnits) : null;
    const sonaForm = names.includes('소나') ? getSonaBandForm(placedUnits) : null;
    const list = [];
    (SET19.traits || []).forEach((t) => {
      const matchedNames = names.filter((n) => t.champions.includes(n));
      /* 소나 프로듀서로 선택된 밴드(5종 중 1개) 자동 합산 */
      const sonaJoins = Boolean(sonaForm && sonaForm.band === t.name && !matchedNames.includes('소나'));
      if (sonaJoins) matchedNames.push('소나');
      /* 장착된 상징(예: '신동 상징', 'K/DA 상징')도 해당 시너지 카운트에 자동 합산 */
      const emblemName = `${t.name} 상징`;
      const emblemHolders = [...uniqueByName.values()].filter(
        (u) => !matchedNames.includes(u.name) && (u.items || []).some((it) => itemName(it) === emblemName)
      );
      if (!matchedNames.length && !emblemHolders.length) return;
      /* K/DA 시너지는 덱 안의 K/DA 기물(+K/DA 상징 보유 기물) 별 레벨 합계로 계산 */
      const count = t.name === 'K/DA'
        ? matchedNames.reduce((sum, n) => sum + (Number(uniqueByName.get(n)?.stars) || 2), 0) +
          emblemHolders.reduce((sum, u) => sum + (Number(u.stars) || 2), 0)
        : matchedNames.length + emblemHolders.length;
      const bps = t.breakpoints || [1];
      let activeIdx = -1;
      for (let i = 0; i < bps.length; i++) {
        if (count >= bps[i]) activeIdx = i;
      }
      let tierStyle = 'inactive';
      let rankWeight = 0;
      if (activeIdx >= 0) {
        if (bps.length === 1 && bps[0] === 1) {
          tierStyle = 'unique';
          rankWeight = 4.5;
        } else if (t.prismatic && count >= (typeof t.prismatic === 'number' ? t.prismatic : bps[bps.length - 1])) {
          tierStyle = 'prismatic';
          rankWeight = 5;
        } else if (bps.length === 2) {
          tierStyle = activeIdx === 0 ? 'bronze' : 'gold';
          rankWeight = activeIdx === 0 ? 1 : 3;
        } else if (bps.length === 3) {
          tierStyle = ['bronze', 'silver', 'gold'][activeIdx] || 'gold';
          rankWeight = activeIdx + 1;
        } else {
          tierStyle = ['bronze', 'silver', 'gold', 'prismatic'][Math.min(3, activeIdx)] || 'prismatic';
          rankWeight = activeIdx + 1;
        }
      }
      const isSeraphineUnique = t.name === '인디 / 떠오르는 별 / 슈퍼스타' && seraForm;
      const displayName = isSeraphineUnique ? seraForm.traitName : t.name;
      const displayIcon = isSeraphineUnique
        ? (seraForm.icon || ICONS_MAP[seraForm.traitName] || ICONS_MAP[t.name] || '')
        : (ICONS_MAP[t.name] || '');
      list.push({
        name: displayName,
        rawName: t.name,
        kind: t.kind,
        count,
        breakpoints: bps,
        active: activeIdx >= 0,
        tierLevel: activeIdx + 1,
        tierStyle,
        rankWeight,
        icon: displayIcon,
        seraphineForm: isSeraphineUnique ? seraForm : null,
      });
    });
    list.sort((a, b) => Number(b.active) - Number(a.active) || b.rankWeight - a.rankWeight || b.count - a.count || a.name.localeCompare(b.name, 'ko'));
    return list;
  }

  function calcTotalComponents(carries) {
    const counts = {};
    (carries || []).forEach((u) => {
      (u.items || []).forEach((itName) => {
        const obj = itemObj(itName);
        if (obj && Array.isArray(obj.recipe) && obj.recipe.length === 2) {
          obj.recipe.forEach((part) => {
            counts[part] = (counts[part] || 0) + 1;
          });
        }
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko'))
      .map(([name, count]) => ({
        name,
        count,
        icon: itemObj(name)?.icon || '',
      }));
  }

  function normalizeComp(comp) {
    const { carries, levels } = buildLevelBoards(comp);
    const targetLv = Number(comp.targetLevel) || 8;
    const mainBoard = levels[targetLv] || levels[8] || [];
    const activeTraits = calcBoardTraits(mainBoard).filter((t) => t.active).map((t) => t.name);

    /* 조합 이름이 raw API 코드(Garen19_UniqueTrait, DA_Jazz19 등)를 포함하면 깔끔한 한국어 조합명으로 자동 변환 */
    let cleanName = String(comp.name || '').trim();
    if (/UniqueTrait|DA_|TFT\d+|19\b|[A-Za-z]{4,}19/i.test(cleanName) || !cleanName) {
      const topTrait = activeTraits[0] || (comp.traits || []).map(traitName).find(Boolean) || '밸류';
      const topCarry = carries[0]?.name || mainBoard[0]?.name || '조합';
      cleanName = `${topTrait} ${topCarry}`;
    }

    const cleanStyle = (comp.style === 'Fast 8' || comp.style === 'Fast 9') ? '운영' : (comp.style || '운영');

    return {
      ...comp,
      name: cleanName,
      style: cleanStyle,
      targetLevel: targetLv,
      carries,
      traits: activeTraits.length ? activeTraits.slice(0, 6) : (comp.traits || []).map(traitName).filter(Boolean),
      levelBoards: levels,
      board: mainBoard,
    };
  }

  /* 19개 정석 메타덱에 Riot API 실시간 수집 통계를 핵심 기물 매칭으로 자동 결합 */
  function mergeLiveStatsIntoCurated(curatedList, liveComps) {
    const normalizedCurated = (curatedList || []).map(normalizeComp);
    if (!Array.isArray(liveComps) || !liveComps.length) return normalizedCurated;

    const liveNorm = liveComps.map((lc) => ({
      ...lc,
      carryNames: (lc.carries || []).map((u) => championName(u.name)).filter(Boolean),
    }));

    return normalizedCurated.map((deck) => {
      const deckUnits = new Set((deck.units || []).map((u) => championName(u.name)).filter(Boolean));
      const deckMainCarry = deck.carries?.[0]?.name || '';
      const mergedByTier = {};
      let matchedTotal = 0;

      liveNorm.forEach((lc) => {
        const hitCarries = lc.carryNames.filter((n) => deckUnits.has(n));
        const mainHit = deckMainCarry && lc.carryNames.includes(deckMainCarry);
        if (hitCarries.length >= 2 || (mainHit && hitCarries.length >= 1)) {
          Object.entries(lc.byTier || {}).forEach(([t, st]) => {
            if (!st || !st.games) return;
            if (!mergedByTier[t]) mergedByTier[t] = { games: 0, sumPlace: 0, top4Count: 0, winCount: 0 };
            mergedByTier[t].games += Number(st.games) || 0;
            mergedByTier[t].sumPlace += Number(st.sumPlace) || 0;
            mergedByTier[t].top4Count += Number(st.top4Count) || 0;
            mergedByTier[t].winCount += Number(st.winCount) || 0;
            matchedTotal += Number(st.games) || 0;
          });
        }
      });

      if (matchedTotal > 0) {
        return { ...deck, byTier: mergedByTier, liveMatchedGames: matchedTotal };
      }
      return deck;
    });
  }

  /* 5. 다중 검색어(한국어 줄임말·영문·별칭·효과 키워드) 통합 검색 헬퍼 */
  const SEARCH_SYNONYMS = {
    /* 시너지 */
    'Ionic Spark': ['아이오닉 스파크', '아이오닉스파크', '아이오닉', '이오닉', '이오닉스파크', '아스'],
    'HEARTSTEEL': ['하트스틸', '하스', '하트'],
    'K/DA': ['케이디에이', '케다', 'kda'],
    'True Damage': ['트루 대미지', '트루대미지', '트루 데미지', '트루데미지', '트댐', 'td'],
    'R&B': ['알앤비', '알엔비', 'rnb'],
    'EDM': ['이디엠'],
    '비치 팝': ['비치팝', '비팝', 'beachpop'],
    '일류 비트': ['일류비트', '일비트', 'illbeats'],
    '비전 마법사': ['비마', '비전마법사', '마법사', 'arcanist'],
    '스타 제조기': ['스타제조기', '스제', 'hitmaker'],
    '신속타격대': ['신속', '신타', '공속'],
    '전쟁기계': ['전쟁', '저거넛', 'juggernaut'],
    '무법자': ['무법', 'renegade'],
    '경호대': ['경호', 'bodyguard'],
    '안무가': ['안무', 'choreographer'],
    '재주꾼': ['재주', 'trickshot'],
    '프론트맨': ['프론트', 'frontman'],
    '학살자': ['학살', 'slayer'],
    '하이퍼팝': ['하팝', 'hyperpop'],
    '펜타킬': ['펜타', 'pentakill'],
    '클래식': ['classical'],
    '재즈': ['jazz'],
    /* 아이템 (인게임 줄임말·효과·영문 별칭) */
    '공허의 지팡이': ['공지', '보이드', '마깎', '파쇄', '스태틱', 'void'],
    '정령의 형상': ['비사지', '형상', '구원', '정령', 'spiritvisage'],
    '구인수의 격노검': ['구인수', '격노검', '구인', 'guinsoo'],
    '무한의 대검': ['인피', '무대', '무한', 'ie'],
    '밤의 끝자락': ['밤끝', '밤의끝자락', '가엔', 'eon'],
    '보석 건틀릿': ['보건', '보석건틀릿', '주얼', 'jg'],
    '쇼진의 창': ['쇼진', 'shojin'],
    '푸른 파수꾼': ['블루', '푸파', '파수꾼', 'blue'],
    '크라켄의 분노': ['크라켄', '루난', 'kraken'],
    '타격대의 철퇴': ['방패파괴자', '방파', '타격대', '철퇴', '타철', '가드브레이커'],
    '최후의 속삭임': ['라위', '최속', '방깎', '파열', 'lw'],
    '거인 학살자': ['거학', '거인학살자', 'gs'],
    '피바라기': ['피바', '블써', 'bt'],
    '정의의 손길': ['정손', '정의의손길', '호즈', 'hoj'],
    '거인의 결의': ['거결', '거인의결의', '타이탄'],
    '스테락의 도전': ['스테락', '스락', 'sterak'],
    '수은': ['qss', '면역'],
    '마법공학 총검': ['총검', '마총', '건블', 'gunblade'],
    '내셔의 이빨': ['내셔', 'nashor'],
    '라바돈의 죽음모자': ['라바돈', '데캡', '죽모', '모자'],
    '대천사의 지팡이': ['대천사', '아크', 'archangel'],
    '모렐로노미콘': ['모렐로', '모렐', '치감', '화상'],
    '붉은 덩굴정령': ['레드', '레드버프', '붉덩', '치감', '화상'],
    '태양불꽃 망토': ['태불망', '썬파', '치감', '화상'],
    '가고일 돌갑옷': ['가고일', '돌갑옷', '가돌'],
    '워모그의 갑옷': ['워모그', '체력'],
    '수호자의 맹세': ['수맹', '수호자', '맹세', '얼심'],
    '굳건한 심장': ['굳심', '굳건한심장', '심장'],
    '저녁갑주': ['저갑', '방깎', '파열'],
    '이온 충격기': ['이온', '마깎', '파쇄'],
    '용의 발톱': ['용발', '마저'],
    '덤불 조끼': ['덤불', '덤조', '브램블', '방어'],
    '크라운가드': ['크가', '크라운'],
    '적응형 투구': ['적투', '적응형'],
    '도적의 장갑': ['도장', '도적', 'tg'],
    '죽음의 검': ['죽검', '데블', 'db'],
    '황금 징수의 총': ['징총', '징수의총', '황징총', '황금수집가'],
    '도박꾼의 칼날': ['도칼', '도박꾼'],
    '거대한 히드라': ['거드라', '히드라'],
    '역병의 보석': ['역보', '역병', '마깎', '파쇄'],
    /* 챔피언 줄임말 */
    '트위스티드 페이트': ['트페', 'tf'],
    '그레이브즈': ['그브'],
    '드레이븐': ['드븐'],
    '모데카이저': ['모데'],
    '블라디미르': ['블라디'],
    '미스 포츈': ['미포', 'mf'],
    '누누와 윌럼프': ['누누'],
    '문도 박사': ['문도'],
    '레나타 글라스크': ['레나타'],
    '내셔 남작': ['바론', '내셔'],
    '트리스타나': ['트타'],
    '이즈리얼': ['이즈'],
    '카타리나': ['카타'],
    '그라가스': ['그라'],
    '알리스타': ['알리'],
    '아펠리오스': ['아펠'],
  };

  const compactStr = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');

  function expandAliases(text) {
    const raw = String(text || '');
    const comp = compactStr(raw);
    const extras = [];
    Object.entries(SEARCH_SYNONYMS).forEach(([canon, aliases]) => {
      const cNorm = compactStr(canon);
      if (comp.includes(cNorm)) {
        aliases.forEach((a) => extras.push(a));
      }
    });
    return extras.length ? `${raw} ${extras.join(' ')}` : raw;
  }

  function matchesQuery(fields, rawQuery) {
    const q = String(rawQuery || '').trim();
    if (!q) return true;
    const arr = Array.isArray(fields) ? fields : [fields];
    const joinedRaw = arr.filter(Boolean).join(' ');
    const haystack = compactStr(expandAliases(joinedRaw));
    const tokens = q.split(/\s+/).filter(Boolean);
    return tokens.every((tok) => {
      const tComp = compactStr(tok);
      if (!tComp) return true;
      if (haystack.includes(tComp)) return true;
      /* 사용자가 줄임말로 검색한 경우 정식 명칭으로도 역매칭 */
      for (const [canon, aliases] of Object.entries(SEARCH_SYNONYMS)) {
        if (aliases.some((a) => compactStr(a) === tComp || compactStr(a).includes(tComp))) {
          if (haystack.includes(compactStr(canon))) return true;
        }
      }
      return false;
    });
  }

  /* 6. 특수 말판 기물/소환물 자동 계산 (비치팝 악기 · 지옥의 우상 · 라칸 분신) */
  function computeSpecialHexes(placedUnits, comp, useCuratedPos = true, lv = null) {
    const used = new Set((placedUnits || []).map((u) => `${u.row}_${u.col}`));
    const result = [];
    const traits = calcBoardTraits(placedUnits || []);
    const activeCount = (tName) => {
      const found = traits.find((t) => t.name === tName && t.active);
      return found ? found.count : 0;
    };

    const pickFree = (prefs) => {
      for (const [r, c] of prefs) {
        if (r >= 0 && r < 4 && c >= 0 && c < 7 && !used.has(`${r}_${c}`)) {
          used.add(`${r}_${c}`);
          return [r, c];
        }
      }
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 7; c++) {
          if (!used.has(`${r}_${c}`)) { used.add(`${r}_${c}`); return [r, c]; }
        }
      }
      return null;
    };

    /* 인접 아군이 가장 많은 빈칸 찾기 (비치팝 악기 최적 위치) */
    const pickBestAdjacent = () => {
      let best = null;
      let bestScore = -1;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 7; c++) {
          if (used.has(`${r}_${c}`)) continue;
          let adj = 0;
          (placedUnits || []).forEach((u) => {
            if (Math.abs(u.row - r) <= 1 && Math.abs(u.col - c) <= 1) adj += 1;
          });
          if (adj > bestScore) { bestScore = adj; best = [r, c]; }
        }
      }
      if (best) used.add(`${best[0]}_${best[1]}`);
      return best;
    };

    const levelCustom = lv != null && comp?.customSpecialHexes && Array.isArray(comp.customSpecialHexes[lv])
      ? comp.customSpecialHexes[lv]
      : null;
    const curated = levelCustom || (useCuratedPos && Array.isArray(comp?.specialHexes) ? comp.specialHexes : []);
    const takenCuratedIdx = new Set();
    const takeCurated = (type) => {
      const idx = curated.findIndex((s, i) => !takenCuratedIdx.has(i) && s.type === type && !used.has(`${s.row}_${s.col}`));
      if (idx >= 0) {
        takenCuratedIdx.add(idx);
        const s = curated[idx];
        used.add(`${s.row}_${s.col}`);
        return [s.row, s.col];
      }
      return null;
    };

    /* 1) 비치 팝 악기 (3비치팝: 1개, 5+비치팝: 2개) */
    const beachCnt = activeCount('비치 팝');
    const instTotal = beachCnt >= 5 ? 2 : beachCnt >= 3 ? 1 : 0;
    for (let i = 0; i < instTotal; i++) {
      const pos = takeCurated('beach_inst') || pickBestAdjacent();
      if (pos) {
        result.push({
          type: 'beach_inst',
          label: '비치팝 악기',
          row: pos[0],
          col: pos[1],
          tip: '비치 팝 악기 · 인접 아군 체력 재생 및 공속·마나 회복 강화',
        });
      }
    }

    /* 2) 지옥의 우상 (3+ 락 활성 시 1개 소환) */
    if (activeCount('락') >= 3) {
      const pos = takeCurated('rock_idol') || pickFree([[3, 1], [3, 2], [3, 4], [2, 1], [2, 5], [1, 3], [0, 3]]);
      if (pos) {
        result.push({
          type: 'rock_idol',
          label: '지옥의 우상',
          row: pos[0],
          col: pos[1],
          tip: '지옥의 우상 (락) · 아군 락 챔피언 별 레벨에 따라 강해지는 소환물',
        });
      }
    }

    /* 3) 라칸 분신 (보이 밴드: 라칸이 보드에 있으면 분신 2개 자동 배치) */
    const rakan = (placedUnits || []).find((u) => u.name === '라칸');
    if (rakan) {
      const near = [
        [rakan.row, rakan.col - 1], [rakan.row, rakan.col + 1],
        [Math.max(0, rakan.row - 1), rakan.col], [Math.min(3, rakan.row + 1), rakan.col],
        [0, 2], [0, 4], [1, 2], [1, 4], [0, 1], [0, 5],
      ];
      for (let i = 0; i < 2; i++) {
        const pos = takeCurated('rakan_clone') || pickFree(near);
        if (pos) {
          result.push({
            type: 'rakan_clone',
            label: '라칸',
            row: pos[0],
            col: pos[1],
            tip: '보이 밴드 분신 · 라칸의 완성·찬란한 아이템과 상징을 복제',
          });
        }
      }
    }

    return result;
  }

  return {
    championName,
    traitName,
    itemName,
    itemObj,
    normalizeComp,
    mergeLiveStatsIntoCurated,
    buildLevelBoards,
    calcBoardTraits,
    getSeraphineForm,
    getSonaBandForm,
    calcTotalComponents,
    matchesQuery,
    computeSpecialHexes,
  };
})();
