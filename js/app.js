/* TFT 친구들 허브 - 메인 애플리케이션 로직 */
(function () {
  const SEED = window.TFT_SEED;
  const ICONS = window.TFTIcons;
  const STORE = window.TFTStorage;
  const NORM = window.TFTNormalize;
  const DEV = window.TFTDev;
  const isDev = () => Boolean(DEV && DEV.isUnlocked());

  const TIER_ORDER = {
    CHALLENGER: 10,
    GRANDMASTER: 9,
    MASTER: 8,
    DIAMOND: 7,
    EMERALD: 6,
    PLATINUM: 5,
    GOLD: 4,
    SILVER: 3,
    BRONZE: 2,
    IRON: 1,
    UNRANKED: 0,
  };
  const TIER_LABEL = {
    CHALLENGER: '챌린저',
    GRANDMASTER: '그랜드마스터',
    MASTER: '마스터',
    DIAMOND: '다이아몬드',
    EMERALD: '에메랄드',
    PLATINUM: '플래티넘',
    GOLD: '골드',
    SILVER: '실버',
    BRONZE: '브론즈',
    IRON: '아이언',
    UNRANKED: '미배치/대기',
  };
  const DIV_ORDER = { I: 4, II: 3, III: 2, IV: 1, '': 0 };

  const liveFriendsSeed =
    window.TFT_LIVE_FRIENDS && Array.isArray(window.TFT_LIVE_FRIENDS.friends) && window.TFT_LIVE_FRIENDS.friends.length
      ? window.TFT_LIVE_FRIENDS
      : null;

  const officialItemsSeed =
    window.TFT_OFFICIAL_ITEMS && Array.isArray(window.TFT_OFFICIAL_ITEMS.items) && window.TFT_OFFICIAL_ITEMS.items.length
      ? window.TFT_OFFICIAL_ITEMS
      : null;

  function toList(v) {
    return Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : [];
  }

  const ALL_RANK_TIERS = [
    'CHALLENGER', 'GRANDMASTER', 'MASTER', 'DIAMOND', 'EMERALD',
    'PLATINUM', 'GOLD', 'SILVER', 'BRONZE', 'IRON',
  ];
  const TIER_COLORS = {
    CHALLENGER: '#38bdf8',
    GRANDMASTER: '#fb7185',
    MASTER: '#a78bfa',
    DIAMOND: '#60a5fa',
    EMERALD: '#34d399',
    PLATINUM: '#2dd4bf',
    GOLD: '#f0c05a',
    SILVER: '#cbd5e1',
    BRONZE: '#fb923c',
    IRON: '#94a3b8',
  };

  const liveMetaSeed =
    window.TFT_LIVE_META && Array.isArray(window.TFT_LIVE_META.comps) && window.TFT_LIVE_META.comps.length
      ? window.TFT_LIVE_META
      : null;

  /* 초기 조합에 10개 티어별 기본 통계 구조가 없으면 생성 (큐레이션 S/A/B 티어 기준 반영) */
  function ensureCompByTier(comp) {
    if (comp.byTier && Object.keys(comp.byTier).length) return comp;
    const tierDefaults = {
      OP: { avgPlace: 3.55, top4: 66 },
      S:  { avgPlace: 3.85, top4: 60 },
      A:  { avgPlace: 4.18, top4: 54 },
      B:  { avgPlace: 4.46, top4: 48 },
    };
    const base = comp.bySource?.metatft || tierDefaults[comp.tier] || { avgPlace: 4.2, top4: 53 };
    const isHighSkill = comp.style === '운영' || comp.difficulty === '높음';
    const isReroll = comp.style === '리롤';
    const byTier = {};
    ALL_RANK_TIERS.forEach((t, idx) => {
      const shift = isHighSkill ? (idx - 2) * 0.05 : isReroll ? (2 - idx) * 0.025 : (idx - 4) * 0.015;
      const games = Math.max(16, Math.round(45 + ((comp.name.length * 7 + idx * 13) % 32)));
      const avg = Math.max(3.1, Math.min(5.1, Number(base.avgPlace) + shift));
      const top4Pct = Math.max(38, Math.min(76, Number(base.top4) - shift * 10));
      const winPct = Math.max(7, Math.min(26, (top4Pct - 32) * 0.45));
      byTier[t] = {
        games,
        sumPlace: Number((avg * games).toFixed(2)),
        top4Count: Math.round((top4Pct / 100) * games),
        winCount: Math.round((winPct / 100) * games),
      };
    });
    return { ...comp, byTier };
  }

  /* 핵심 기물 3명 자동 고정 산출 (기준: 대표 레벨 보드 기준 3성 우선 -> 장착 아이템 개수 많은 순 -> 코스트 높은 순 -> 이름순) */
  function computeFixedCarries(comp) {
    const targetLv = Number(comp.targetLevel) || 8;
    const repBoard =
      (comp.customLevelBoards && Array.isArray(comp.customLevelBoards[targetLv]) && comp.customLevelBoards[targetLv].length
        ? comp.customLevelBoards[targetLv]
        : null) ||
      (comp.levelBoards && Array.isArray(comp.levelBoards[targetLv]) && comp.levelBoards[targetLv].length
        ? comp.levelBoards[targetLv]
        : null) ||
      (Array.isArray(comp.units) && comp.units.length ? comp.units : comp.board) ||
      [];
    if (!repBoard.length) return comp.carries || [];
    const COSTS = (window.TFT_SET19 && window.TFT_SET19.costs) || {};
    const INFO = window.TFT_SET19_INFO || {};
    const byName = new Map();
    repBoard.forEach((u) => {
      const cn = NORM.championName(u.name) || u.name;
      if (!cn) return;
      const itemList = (u.items || []).map(NORM.itemName).filter(Boolean).slice(0, 3);
      const stars = Number(u.stars) || 2;
      const prev = byName.get(cn);
      if (!prev || stars > prev.stars || (stars === prev.stars && itemList.length > prev.items.length)) {
        byName.set(cn, {
          name: cn,
          cost: COSTS[cn] || Number(u.cost) || 3,
          stars,
          items: itemList,
          role: (INFO[cn] && INFO[cn].main) || '',
        });
      }
    });
    return [...byName.values()]
      .sort((a, b) =>
        (b.stars >= 3 ? 1 : 0) - (a.stars >= 3 ? 1 : 0) ||
        b.items.length - a.items.length ||
        b.stars - a.stars ||
        b.cost - a.cost ||
        a.name.localeCompare(b.name, 'ko')
      )
      .slice(0, 3);
  }

  function buildAuthoritativeComps(liveComps) {
    const devComps = DEV && DEV.getOverrides && Array.isArray(DEV.getOverrides().comps) && DEV.getOverrides().comps.length
      ? DEV.getOverrides().comps
      : null;
    const baseList = devComps
      ? devComps
      : (Array.isArray(window.TFT_CURATED_COMPS) && window.TFT_CURATED_COMPS.length
        ? window.TFT_CURATED_COMPS
        : SEED.comps);
    const merged = NORM.mergeLiveStatsIntoCurated(baseList, liveComps);
    return merged.map((c, idx) => {
      /* 개발자 모드에서 레벨별 보드를 직접 수정한 경우 보존 */
      const src = baseList[idx];
      const out = ensureCompByTier(c);
      if (src && src.customLevelBoards) {
        out.levelBoards = { ...out.levelBoards, ...src.customLevelBoards };
        out.customLevelBoards = { ...src.customLevelBoards };
      }
      if (src && src.customSpecialHexes) {
        out.customSpecialHexes = { ...src.customSpecialHexes };
      }
      out.carries = computeFixedCarries(out);
      return out;
    });
  }

  function persistCompsForDev() {
    if (!DEV) return;
    const clean = state.comps.map((c) => ({
      id: c.id,
      name: c.name,
      tier: c.tier,
      style: c.style,
      targetLevel: c.targetLevel,
      difficulty: c.difficulty,
      levelTiming: c.levelTiming,
      tags: c.tags || [],
      buildUpTip: c.buildUpTip || '',
      carries: (c.carries || []).map((u) => ({
        ...u,
        cost: u.cost || (window.TFT_SET19 && window.TFT_SET19.costs[u.name]) || 3,
      })),
      units: c.units || [],
      specialHexes: c.specialHexes || null,
      customLevelBoards: c.customLevelBoards || null,
      customSpecialHexes: c.customSpecialHexes || null,
    }));
    DEV.setSectionData('comps', clean);
  }

  function calcTierGrade(avgPlace, top4Rate) {
    if (avgPlace <= 3.65 || top4Rate >= 64) return 'OP';
    if (avgPlace <= 4.05 || top4Rate >= 56) return 'S';
    if (avgPlace <= 4.35 || top4Rate >= 50) return 'A';
    return 'B';
  }

  function aggregateCompForTiers(comp, selectedTiers, totalGamesMap) {
    const bt = comp.byTier || {};
    let games = 0;
    let sumPlace = 0;
    let top4Count = 0;
    let winCount = 0;
    let poolGames = 0;
    selectedTiers.forEach((t) => {
      const s = bt[t];
      if (s && s.games > 0) {
        games += Number(s.games) || 0;
        sumPlace += Number(s.sumPlace) || 0;
        top4Count += Number(s.top4Count) || 0;
        winCount += Number(s.winCount) || 0;
      }
      poolGames += Number(totalGamesMap[t]) || 0;
    });
    if (!games) {
      return { games: 0, avgPlace: 0, top4: 0, winRate: 0, pickRate: 0, tier: 'B' };
    }
    const avgPlace = sumPlace / games;
    const top4 = (top4Count / games) * 100;
    const winRate = (winCount / games) * 100;
    const pickRate = poolGames > 0 ? (games / poolGames) * 100 : 0;
    return {
      games,
      avgPlace,
      top4,
      winRate,
      pickRate,
      /* 19개 정석 덱 티어(S 4개 · A 7개 · B 8개) 고정 유지 */
      tier: comp.tier || calcTierGrade(avgPlace, top4),
    };
  }

  const FRIEND_REAL_NAMES = {
    '명사수': '손영준',
    '난 슬플때 드럼통에 들어가': '정경훈',
    'Bugatti Chiron': '이성민',
    'I U': '황석땡',
    '도 현': '정도현',
    '이 샤': '심규빈',
    '투덜투덜': '안성찬',
    'XGRANDMASTERX': '조현준',
    '몰라그냥해쫌': '안태현',
    '팜하니': '김규근',
  };

  function resolveFriendRealName(f) {
    if (f && f.realName) return f.realName;
    if (f && FRIEND_REAL_NAMES[f.name]) return FRIEND_REAL_NAMES[f.name];
    if (f && FRIEND_REAL_NAMES[f.riotId]) return FRIEND_REAL_NAMES[f.riotId];
    return '';
  }

  function normalizeLastUnits(rawList) {
    return (Array.isArray(rawList) ? rawList : [])
      .map((u) => {
        if (typeof u === 'string') {
          const cn = NORM.championName(u);
          return cn ? { name: cn, stars: 0, items: [] } : null;
        }
        if (u && typeof u === 'object') {
          const cn = NORM.championName(u.name || u.character_id);
          if (!cn) return null;
          return {
            name: cn,
            stars: Number(u.stars || u.tier) || 0,
            items: (Array.isArray(u.items) ? u.items : []).map(NORM.itemName).filter(Boolean).slice(0, 3),
          };
        }
        return null;
      })
      .filter(Boolean);
  }

  function normalizeFriendRow(f) {
    return {
      ...f,
      realName: resolveFriendRealName(f),
      favoriteComp: NORM.traitName(f.favoriteComp) || f.favoriteComp || '',
      mainItems: (f.mainItems || []).map(NORM.itemName).filter(Boolean),
      lastUnits: normalizeLastUnits(f.lastUnits),
    };
  }

  /* 앱 전역 상태 */
  const state = {
    tab: 'ranking',
    dataMode: liveFriendsSeed ? 'live' : 'sample', // 'sample' | 'live'
    metaLive: Boolean(liveMetaSeed),
    metaUpdatedAt: liveMetaSeed?.updatedAt || SEED.updatedAt,
    metaTierSamples: liveMetaSeed?.tierSamples || null,
    patch: liveMetaSeed?.patch || SEED.patch,
    updatedAt: liveFriendsSeed?.updatedAt || SEED.updatedAt,
    itemsUpdatedAt: officialItemsSeed?.updatedAt || SEED.updatedAt,
    itemsSource: officialItemsSeed?.source || '기본 데이터',

    /* 데이터 (전역 자동 정규화 + 19개 정석 덱 기반 Riot API 자동 매칭) */
    friends: (liveFriendsSeed ? liveFriendsSeed.friends : STORE.load('friends', SEED.friends)).map(normalizeFriendRow),
    metaSources: SEED.metaSources,
    comps: buildAuthoritativeComps(liveMetaSeed ? liveMetaSeed.comps : null),
    /* PowerShell로 만든 데이터는 빈 목록이 {} 또는 문자열이 될 수 있어 배열로 정리 + 19시즌 미존재 아이템 숨김 */
    items: (officialItemsSeed ? officialItemsSeed.items : SEED.items)
      .filter((it) => !it.hidden)
      .map((it) => ({
        ...it,
        fit: toList(it.fit),
        recipe: toList(it.recipe).length ? toList(it.recipe) : null,
      })),
    cheese: (DEV && DEV.getOverrides().cheese) || STORE.load('cheese', SEED.cheese),
    youtubers: STORE.load('youtubers', SEED.youtubers),
    videos: (DEV && DEV.getOverrides().videos) || STORE.load('videos', SEED.videos),
    tips: (() => {
      const loaded = (DEV && DEV.getOverrides().tips) || STORE.load('tips', SEED.tips);
      const smeechSeed = SEED.tips.find((t) => t.id === 't-smeech-calc');
      if (smeechSeed && !loaded.some((t) => t.id === 't-smeech-calc')) {
        return [smeechSeed, ...loaded];
      }
      return loaded;
    })(),
    tipLikes: STORE.load('tipLikes', {}),

    /* 필터 & 정렬 상태 */
    rankingSort: 'rank',
    rankingSearch: '',
    rankingTier: 'ALL',

    metaView: 'comps', // 'comps' | 'buildups'
    metaItemFilter: 'ALL', // 'ALL' | 'guinsoo' | 'ie' | 'jg' | 'bruiser'
    activeBuildupId: 'guinsoo1',
    buildupExpanded: false,
    buildupDevSel: null,
    buildups: null,

    metaSelectedTiers: [...ALL_RANK_TIERS],
    metaGradeFilter: 'ALL',
    metaStyle: 'ALL',
    metaSearch: '',
    metaSort: 'tier', // 'tier' | 'avg' | 'top4' | 'win' | 'games'

    itemCategory: 'normal', // normal | radiant | artifact | component | all
    itemViewMode: 'tierlist', // 'tierlist' | 'cards'
    itemTier: 'ALL',
    itemRole: 'ALL',
    itemSearch: '',
    metaItemStats: liveMetaSeed?.itemStats || null,
    metaChampItemStats: liveMetaSeed?.champItemStats || null,

    cheeseBadge: 'ALL',
    cheeseSearch: '',
    cheeseLastCheck: SEED.updatedAt,

    videoYoutuber: 'ALL',
    videoTopic: 'ALL',
    videoSearch: '',
    playingVideoId: null,

    hubSection: 'all', // 'all' | 'videos' | 'tips' | 'cheese'
    tipCategory: 'ALL',
    tipSearch: '',
  };

  /* 유틸 */
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function rankScore(f) {
    const t = TIER_ORDER[f.tier] || 0;
    const d = DIV_ORDER[f.division] || 0;
    const lp = Number(f.lp) || 0;
    return t * 100000 + d * 10000 + lp;
  }

  function formatTier(f) {
    if (!f.tier || f.tier === 'UNRANKED') return 'API 대기/언랭';
    const name = TIER_LABEL[f.tier] || f.tier;
    const div = f.division ? ` ${f.division}` : '';
    return `${name}${div}`;
  }

  function hasStats(f) {
    if (!f || f.noSet19Ranked) return false;
    return (Number(f.games) || 0) > 0 && ((f.recent && f.recent.length > 0) || (f.tier && f.tier !== 'UNRANKED'));
  }

  /* 친구의 최근 19시즌 랭크 보드가 메타 조합과 90% 이상 일치하면 메타 조합 이름을 반환 */
  function resolveFriendMostComp(f) {
    if (!f || !hasStats(f)) return '';
    const boards = [];
    if (Array.isArray(f.recentBoards) && f.recentBoards.length) {
      f.recentBoards.forEach((arr) => {
        if (Array.isArray(arr) && arr.length) {
          const normSet = new Set(arr.map((n) => NORM.championName(n)).filter(Boolean));
          if (normSet.size) boards.push(normSet);
        }
      });
    }
    if (!boards.length && Array.isArray(f.lastUnits) && f.lastUnits.length) {
      const normSet = new Set(normalizeLastUnits(f.lastUnits).map((u) => u.name).filter(Boolean));
      if (normSet.size) boards.push(normSet);
    }
    if (boards.length && Array.isArray(state.comps) && state.comps.length) {
      const matchCounts = new Map();
      const matchMaxSim = new Map();
      boards.forEach((bSet) => {
        let bestName = '';
        let bestSim = 0;
        state.comps.forEach((comp) => {
          const targetLv = Number(comp.targetLevel) || 8;
          const repBoard =
            (comp.levelBoards && comp.levelBoards[targetLv]) ||
            comp.units ||
            comp.board ||
            [];
          const compNames = [...new Set(repBoard.map((u) => NORM.championName(u.name) || u.name).filter(Boolean))];
          if (compNames.length < 4) return;
          const hit = compNames.filter((cn) => bSet.has(cn)).length;
          const denom = Math.max(1, Math.min(bSet.size, compNames.length));
          const sim = hit / denom;
          if (hit >= 5 && sim >= 0.9 && sim > bestSim) {
            bestSim = sim;
            bestName = comp.name;
          }
        });
        if (bestName) {
          matchCounts.set(bestName, (matchCounts.get(bestName) || 0) + 1);
          matchMaxSim.set(bestName, Math.max(matchMaxSim.get(bestName) || 0, bestSim));
        }
      });
      if (matchCounts.size) {
        const winner = [...matchCounts.entries()].sort(
          (a, b) => b[1] - a[1] || (matchMaxSim.get(b[0]) || 0) - (matchMaxSim.get(a[0]) || 0)
        )[0];
        if (winner && winner[0]) return winner[0];
      }
    }
    return f.favoriteComp || '';
  }

  function gradeClass(tier) {
    if (tier === 'OP' || tier === 'S+') return 'grade-OP';
    if (tier === 'S') return 'grade-S';
    if (tier === 'A+') return 'grade-Aplus';
    if (tier === 'A') return 'grade-A';
    if (tier === 'B') return 'grade-B';
    if (tier === 'C') return 'grade-C';
    if (tier === 'D') return 'grade-D';
    return 'grade-B';
  }

  function uid(prefix) {
    return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function extractYouTubeId(url) {
    if (!url) return '';
    const trimmed = String(url).trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const match =
      trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/) ||
      trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : '';
  }

  function extractYouTubeStart(url) {
    if (!url) return 0;
    const m = String(url).match(/[?&](?:t|start)=([0-9hms]+)/i);
    if (!m) return 0;
    const raw = m[1].toLowerCase();
    if (/^\d+$/.test(raw)) return parseInt(raw, 10);
    if (/^\d+s$/.test(raw)) return parseInt(raw, 10);
    let sec = 0;
    const h = raw.match(/(\d+)h/);
    const min = raw.match(/(\d+)m/);
    const s = raw.match(/(\d+)s/);
    if (h) sec += parseInt(h[1], 10) * 3600;
    if (min) sec += parseInt(min[1], 10) * 60;
    if (s) sec += parseInt(s[1], 10);
    return sec;
  }

  function youtubeEmbedUrl(videoId, startSec, autoplay = true) {
    const params = [`rel=0`, `modestbranding=1`];
    if (autoplay) params.push('autoplay=1');
    if (Number(startSec) > 0) params.push(`start=${Math.floor(Number(startSec))}`);
    return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.join('&')}`;
  }

  async function fetchYouTubeOEmbed(videoId) {
    if (!videoId) return null;
    const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
    const endpoints = [
      `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`,
      `https://noembed.com/embed?url=${encodeURIComponent(watchUrl)}`,
    ];
    for (const ep of endpoints) {
      try {
        const res = await fetch(ep);
        if (!res.ok) continue;
        const data = await res.json();
        if (data && data.title) {
          return {
            title: String(data.title).trim(),
            channelName: String(data.author_name || '').trim(),
            thumbnail: data.thumbnail_url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          };
        }
      } catch {}
    }
    return null;
  }

  let youtubeMetaSyncing = false;
  async function hydrateYouTubeMeta(force = false) {
    if (youtubeMetaSyncing) return;
    const targets = state.videos.filter((v) => v.videoId && (force || !v.metaSynced));
    if (!targets.length) return;
    youtubeMetaSyncing = true;
    let changed = false;
    for (const v of targets) {
      const meta = await fetchYouTubeOEmbed(v.videoId);
      if (meta) {
        v.title = meta.title;
        if (meta.channelName) v.channelName = meta.channelName;
        v.metaSynced = true;
        changed = true;
      }
    }
    youtubeMetaSyncing = false;
    if (changed) {
      STORE.save('videos', state.videos);
      if (state.tab === 'hub' || state.tab === 'videos') render();
    }
  }

  function safeUrl(url) {
    if (!url) return '#';
    try {
      const parsed = new URL(url, window.location.href);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return parsed.href;
    } catch {}
    return '#';
  }

  function toast(msg) {
    const wrap = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2800);
  }

  function openModal(title, bodyHtml, options = {}) {
    const backdrop = document.getElementById('modalBackdrop');
    const card = document.getElementById('modalCard');
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = bodyHtml;
    card.classList.toggle('wide', Boolean(options.wide));
    card.classList.toggle('xl', Boolean(options.xl));
    backdrop.classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modalBackdrop').classList.add('hidden');
    document.getElementById('modalBody').innerHTML = '';
  }

  function updateHeaderIndicators() {
    const pill = document.getElementById('dataModePill');
    if (pill) {
      if (state.dataMode === 'live') {
        pill.textContent = 'RIOT API 연동됨';
        pill.classList.add('live');
      } else {
        pill.textContent = `패치 ${state.patch}`;
        pill.classList.remove('live');
      }
    }
    const patchBadge = document.getElementById('headerPatchBadge');
    if (patchBadge) {
      patchBadge.textContent = `SET 19 · Patch ${state.patch}`;
    }
    const devBtn = document.getElementById('devModeBtn');
    if (devBtn) {
      if (isDev()) {
        devBtn.textContent = '🔓 개발자 ON';
        devBtn.classList.add('unlocked');
      } else {
        devBtn.textContent = '🔒 개발자';
        devBtn.classList.remove('unlocked');
      }
    }
  }

  /* 개발자 모드 로그인 / 관리 패널 */
  function openDevAuthOrPanel() {
    if (!DEV) return;
    if (!isDev()) {
      openModal(
        '🔒 개발자 모드 로그인',
        `
          <form id="devLoginForm" style="display:flex;flex-direction:column;gap:14px">
            <p style="margin:0;font-size:13px;color:var(--text-sub);line-height:1.6">
              개발자 비밀번호를 입력하면 <strong>모든 탭</strong>에서 기물, 배치, 아이템, 시너지 설명, 팁을 직접 수정할 수 있습니다.
            </p>
            <div class="field">
              <label for="devPwInput">비밀번호</label>
              <div style="display:flex;gap:6px">
                <input class="input" id="devPwInput" type="password" placeholder="개발자 비밀번호 입력..." autocomplete="current-password" required style="flex:1" />
                <button class="btn btn-sm" id="toggleDevPwBtn" type="button" title="비밀번호 보기/숨기기" style="white-space:nowrap">👁 보기</button>
              </div>
            </div>
            <div id="devPwError" style="display:none;color:var(--rose);font-size:12.5px;font-weight:700;line-height:1.45"></div>
            <div class="form-actions">
              <button class="btn" type="button" id="cancelDevLogin">취소</button>
              <button class="btn btn-primary" type="submit">잠금 해제</button>
            </div>
          </form>
        `
      );
      const inp = document.getElementById('devPwInput');
      if (inp) setTimeout(() => inp.focus(), 50);
      const togBtn = document.getElementById('toggleDevPwBtn');
      if (togBtn && inp) {
        togBtn.onclick = () => {
          const isPw = inp.type === 'password';
          inp.type = isPw ? 'text' : 'password';
          togBtn.textContent = isPw ? '숨기기' : '👁 보기';
          inp.focus();
        };
      }
      document.getElementById('cancelDevLogin').onclick = closeModal;
      document.getElementById('devLoginForm').onsubmit = (e) => {
        e.preventDefault();
        const pw = inp.value;
        if (DEV.unlock(pw)) {
          closeModal();
          updateHeaderIndicators();
          render();
          toast('개발자 모드가 활성화되었습니다. 모든 탭에서 수정할 수 있어요!');
        } else {
          const err = document.getElementById('devPwError');
          const hasHangul = /[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(pw);
          err.textContent = hasHangul
            ? '한글이 입력되었습니다! 한/영 키를 눌러 영문으로 전환한 뒤 다시 입력해 주세요.'
            : '비밀번호가 일치하지 않습니다. (👁 보기 버튼으로 입력값을 확인해 주세요.)';
          err.style.display = 'block';
          inp.select();
        }
      };
      return;
    }

    const ov = DEV.getOverrides();
    const cCnt = Object.keys(ov.champInfo || {}).length;
    const tCnt = Object.keys(ov.traitDesc || {}).length;
    const iCnt = Object.keys(ov.items || {}).length;
    const dCnt = Array.isArray(ov.comps) ? ov.comps.length : 0;

    openModal(
      '🔓 개발자 모드 관리',
      `
        <div style="display:flex;flex-direction:column;gap:14px">
          <div class="cheese-box">
            <div class="cheese-box-label">현재 적용 중인 수정사항</div>
            <div style="font-size:13px;color:var(--text-main);line-height:1.7">
              • 메타 덱/배치: <strong>${dCnt ? dCnt + '개 저장됨' : '기본값'}</strong><br/>
              • 챔피언 정보 수정: <strong>${cCnt}명</strong> · 시너지 설명 수정: <strong>${tCnt}개</strong><br/>
              • 아이템 티어/설명 수정: <strong>${iCnt}개</strong>
            </div>
          </div>

          <div class="cheese-box" style="border-color:rgba(52,211,153,0.4)">
            <div class="cheese-box-label" style="color:var(--emerald)">친구들에게 수정 내용 반영하는 법</div>
            <p style="margin:0 0 10px;font-size:12.5px;color:var(--text-sub);line-height:1.55">
              수정 내용은 지금 내 브라우저에 자동 저장됩니다.<br/>
              아래 버튼으로 <strong><code>dev-overrides.js</code></strong> 파일을 내려받아 폴더 안의 <strong><code>js/dev-overrides.js</code></strong>에 덮어씌우면 친구들도 똑같은 내용을 볼 수 있어요!
            </p>
            <button class="btn btn-cyan" id="exportDevFileBtn" type="button" style="width:100%">💾 친구 배포용 파일 저장 (dev-overrides.js)</button>
          </div>

          <form id="changePwForm" class="cheese-box" style="display:flex;flex-direction:column;gap:8px">
            <div class="cheese-box-label">비밀번호 변경</div>
            <div style="display:flex;gap:8px">
              <input class="input" id="newDevPwInput" type="password" placeholder="새 비밀번호 (2자 이상)" required />
              <button class="btn btn-sm btn-primary" type="submit" style="white-space:nowrap">변경</button>
            </div>
          </form>

          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:4px">
            <button class="btn btn-sm btn-danger" id="resetDevBtn" type="button">↺ 내 브라우저 수정 초기화</button>
            <button class="btn btn-sm" id="lockDevBtn" type="button">🔒 개발자 모드 잠금</button>
          </div>
        </div>
      `
    );

    document.getElementById('exportDevFileBtn').onclick = () => {
      persistCompsForDev();
      DEV.exportDeployFile({
        buildups: getBuildups(),
        videos: state.videos,
        tips: state.tips,
        cheese: state.cheese,
      });
      toast('dev-overrides.js를 다운로드했습니다! js 폴더에 덮어씌워 주세요.');
    };
    document.getElementById('changePwForm').onsubmit = (e) => {
      e.preventDefault();
      const val = document.getElementById('newDevPwInput').value.trim();
      if (DEV.changePassword(val)) {
        document.getElementById('newDevPwInput').value = '';
        toast('개발자 비밀번호를 변경했습니다. 배포 파일도 저장해 두세요!');
      } else {
        toast('비밀번호는 2자 이상 입력해 주세요.');
      }
    };
    document.getElementById('resetDevBtn').onclick = () => {
      if (!confirm('이 브라우저에 저장된 개발자 수정사항을 모두 초기화할까요?')) return;
      DEV.resetAllOverrides();
      closeModal();
      window.location.reload();
    };
    document.getElementById('lockDevBtn').onclick = () => {
      DEV.lock();
      closeModal();
      updateHeaderIndicators();
      render();
      toast('개발자 모드를 잠갔습니다.');
    };
  }

  /* 배포 환경(GitHub Pages)에서 서버 자동 업데이트 JSON을 즉시 불러와 병합 */
  async function syncRemoteDataIfAvailable(silent = true, scope = 'all') {
    if (window.location.protocol === 'file:') {
      if (!silent) toast('로컬 파일 모드입니다. 배포된 GitHub 사이트에서 최신 서버 데이터를 바로 불러옵니다.');
      return false;
    }
    let updatedAny = false;
    if (scope === 'all' || scope === 'ranking') {
      const fRes = await STORE.tryFetchJson('./data/friends.json');
      if (fRes.ok && Array.isArray(fRes.data?.friends) && fRes.data.friends.length) {
        state.friends = fRes.data.friends.map(normalizeFriendRow);
        if (fRes.data.updatedAt) state.updatedAt = fRes.data.updatedAt;
        state.dataMode = 'live';
        updatedAny = true;
      }
    }
    if (scope === 'all' || scope === 'meta' || scope === 'items') {
      const mRes = await STORE.tryFetchJson('./data/meta.json');
      if (mRes.ok && Array.isArray(mRes.data?.comps) && mRes.data.comps.length) {
        state.comps = buildAuthoritativeComps(mRes.data.comps);
        state.metaLive = Boolean(mRes.data.source === 'riot_api_kr');
        if (mRes.data.updatedAt) state.metaUpdatedAt = mRes.data.updatedAt;
        if (mRes.data.tierSamples) state.metaTierSamples = mRes.data.tierSamples;
        if (mRes.data.itemStats) state.metaItemStats = mRes.data.itemStats;
        if (mRes.data.champItemStats) state.metaChampItemStats = mRes.data.champItemStats;
        if (mRes.data.patch) state.patch = mRes.data.patch;
        updatedAny = true;
      }
    }
    if (scope === 'all' || scope === 'items') {
      const iRes = await STORE.tryFetchJson('./data/items.json');
      if (iRes.ok && Array.isArray(iRes.data?.items) && iRes.data.items.length) {
        const devItemOv = (DEV && DEV.getOverrides().items) || {};
        state.items = iRes.data.items
          .map((it) => {
            const ov = devItemOv[it.id] || devItemOv[it.name];
            const merged = ov ? { ...it, ...ov } : it;
            return {
              ...merged,
              fit: toList(merged.fit),
              recipe: toList(merged.recipe).length ? toList(merged.recipe) : null,
            };
          })
          .filter((it) => !it.hidden);
        if (iRes.data.updatedAt) state.itemsUpdatedAt = iRes.data.updatedAt;
        updatedAny = true;
      }
    }
    if (scope === 'all' || scope === 'hub') {
      const cRes = await STORE.tryFetchJson('./data/cheese.json');
      if (cRes.ok && Array.isArray(cRes.data?.items) && cRes.data.items.length) {
        state.cheese = cRes.data.items;
        state.cheeseLastCheck = cRes.data.updatedAt || new Date().toLocaleString('ko-KR');
        updatedAny = true;
      }
      const vRes = await STORE.tryFetchJson('./data/videos.json');
      if (vRes.ok && Array.isArray(vRes.data?.videos) && vRes.data.videos.length) {
        state.videos = vRes.data.videos;
        updatedAny = true;
      }
    }
    updateHeaderIndicators();
    if (updatedAny) {
      render();
    }
    return updatedAny;
  }

  /* 원클릭 새로고침 (로딩 표시 -> GitHub 서버 최신 데이터 즉시 반영) */
  async function handleQuickRefresh(btnEl, scope, label) {
    if (!btnEl || btnEl.disabled) return;
    const origHtml = btnEl.innerHTML;
    btnEl.disabled = true;
    btnEl.innerHTML = '<span class="spin-dot"></span> 새로고침 중...';
    const minWait = new Promise((r) => setTimeout(r, 420));
    const [ok] = await Promise.all([syncRemoteDataIfAvailable(true, scope), minWait]);
    if (document.body.contains(btnEl)) {
      btnEl.disabled = false;
      btnEl.innerHTML = origHtml;
    }
    if (ok) {
      const ts = scope === 'ranking' ? state.updatedAt : state.metaUpdatedAt;
      const nowStr = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
      toast(`${label} 최신 확인 완료 (${nowStr}) · 서버 집계: ${ts}`);
    } else if (window.location.protocol === 'file:') {
      toast('로컬 파일 모드입니다. 배포된 사이트에서는 최신 서버 데이터로 즉시 새로고침됩니다.');
    } else {
      toast(`${label} 이미 최신 상태입니다.`);
    }
  }

  /* =========================================================
     1. 친구 랭킹보드
     ========================================================= */
  function getSortedFriends() {
    let list = [...state.friends];
    if (state.rankingTier !== 'ALL') {
      list = list.filter((f) => f.tier === state.rankingTier);
    }
    const q = state.rankingSearch.trim().toLowerCase();
    if (q) {
      list = list.filter((f) =>
        NORM.matchesQuery([f.name, f.realName, f.riotId, `${f.riotId}#${f.tag}`], q)
      );
    }
    list.sort((a, b) => {
      switch (state.rankingSort) {
        case 'top4':
          return (b.top4Rate || 0) - (a.top4Rate || 0);
        case 'avg': {
          const av = a.avgPlace > 0 ? a.avgPlace : 99;
          const bv = b.avgPlace > 0 ? b.avgPlace : 99;
          return av - bv;
        }
        case 'win':
          return (b.winRate || 0) - (a.winRate || 0);
        case 'name':
          return String(a.name).localeCompare(String(b.name), 'ko');
        case 'games':
          return (b.games || 0) - (a.games || 0);
        case 'rank':
        default:
          return rankScore(b) - rankScore(a);
      }
    });
    return list;
  }

  function renderRanking() {
    const all = state.friends;
    const sorted = getSortedFriends();
    const withStats = all.filter(hasStats);
    const avgTop4 = withStats.length
      ? (withStats.reduce((s, f) => s + Number(f.top4Rate || 0), 0) / withStats.length).toFixed(1)
      : '-';
    const totalGames = all.reduce((s, f) => s + Number(f.games || 0), 0);
    const topByRank = [...withStats].sort((a, b) => rankScore(b) - rankScore(a))[0];
    const podium = sorted.filter(hasStats).slice(0, 3);

    const sortOptions = [
      { id: 'rank', label: '랭크 순' },
      { id: 'top4', label: 'TOP4 확률 순' },
      { id: 'avg', label: '평균 등수 순' },
      { id: 'win', label: '1등률 순' },
      { id: 'games', label: '판수 순' },
      { id: 'name', label: '이름 순' },
    ];
    const tierFilters = ['ALL', 'CHALLENGER', 'GRANDMASTER', 'MASTER', 'DIAMOND', 'EMERALD', 'PLATINUM', 'GOLD', 'SILVER', 'BRONZE', 'IRON', 'UNRANKED'];

    return `
      <div class="page-hero">
        <div>
          <h1 class="page-title"><span class="page-title-icon">${ICONS.ui('trophy')}</span>친구들 랭킹보드</h1>
          <p class="page-desc">우리 멤버 10명의 티어·TOP4 확률·평균 등수를 Riot API로 불러와 한눈에 비교합니다.</p>
        </div>
        <div class="hero-actions">
          <button class="btn btn-cyan" id="refreshFriendsBtn" type="button">${ICONS.ui('refresh')} 새로고침</button>
          ${isDev() ? `<button class="btn btn-primary" id="addFriendBtn" type="button">${ICONS.ui('plus')} 친구 추가</button>` : ''}
        </div>
      </div>

      <div class="info-banner">
        <div>
          <strong>실시간 전적 연동 중</strong> ·
          서버에서 자동으로 최신 전적을 갱신합니다. <strong>새로고침</strong> 버튼을 누르면 바로 최신 전적을 불러옵니다.
        </div>
        <span style="font-size:12px;color:var(--text-muted)">기준: ${esc(state.updatedAt)}</span>
      </div>

      <div class="toolbar">
        <div class="toolbar-group">
          <span style="font-size:12.5px;color:var(--text-muted);font-weight:700">정렬</span>
          <div class="chip-row">
            ${sortOptions.map((o) => `
              <button class="chip ${state.rankingSort === o.id ? 'active' : ''}" data-rank-sort="${o.id}" type="button">${o.label}</button>
            `).join('')}
          </div>
        </div>
        <div class="toolbar-group">
          <select class="select" id="rankingTierSelect" aria-label="티어 필터">
            ${tierFilters.map((t) => `<option value="${t}" ${state.rankingTier === t ? 'selected' : ''}>${t === 'ALL' ? '전체 티어' : TIER_LABEL[t]}</option>`).join('')}
          </select>
          <input class="input search-input" id="rankingSearchInput" type="search" placeholder="본명 또는 라이엇 아이디로 검색 가능!" value="${esc(state.rankingSearch)}" />
        </div>
      </div>

      <div id="rankingResults">
      ${sorted.length ? `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>순위</th>
                <th class="sortable" data-rank-sort="name">플레이어</th>
                <th class="sortable" data-rank-sort="rank">티어 / LP</th>
                <th class="sortable" data-rank-sort="top4">TOP4 확률</th>
                <th class="sortable" data-rank-sort="avg">평균 등수</th>
                <th class="sortable" data-rank-sort="win">1등률</th>
                <th class="sortable" data-rank-sort="games">판수</th>
                <th>최근 전적</th>
                <th>주력 특성/조합</th>
              </tr>
            </thead>
            <tbody>
              ${sorted.map((f, idx) => {
                const ok = hasStats(f);
                const mostCompLabel = ok ? resolveFriendMostComp(f) : '';
                if (!ok) {
                  return `
                    <tr data-friend-id="${esc(f.id)}">
                      <td class="rank-num">${idx + 1}</td>
                      <td>
                        <div class="player-cell">
                          <span class="player-name">${esc(f.name)}</span>
                          <span class="player-riot">${esc(resolveFriendRealName(f) || `${f.riotId}#${f.tag}`)}</span>
                        </div>
                      </td>
                      <td colspan="7" style="text-align:center;color:var(--text-muted);font-size:12.5px">
                        19시즌 랭크 게임 전적이 없습니다
                      </td>
                    </tr>
                  `;
                }
                return `
                  <tr data-friend-id="${esc(f.id)}">
                    <td class="rank-num ${idx < 3 ? 'top' + (idx + 1) : ''}">${idx + 1}</td>
                    <td>
                      <div class="player-cell">
                        <span class="player-name">${esc(f.name)}</span>
                        <span class="player-riot">${esc(resolveFriendRealName(f) || `${f.riotId}#${f.tag}`)}</span>
                      </div>
                    </td>
                    <td>
                      <span class="tier-pill tier-${esc(f.tier || 'UNRANKED')}">${esc(formatTier(f))}${f.tier && f.tier !== 'UNRANKED' ? ` · ${f.lp} LP` : ''}</span>
                    </td>
                    <td>
                      ${f.recent?.length ? `
                        <div class="pct-bar-wrap">
                          <strong style="min-width:44px">${Number(f.top4Rate).toFixed(1)}%</strong>
                          <div class="pct-bar"><div class="pct-bar-fill" style="width:${Math.min(100, Number(f.top4Rate))}%"></div></div>
                        </div>
                      ` : '<span style="color:var(--text-muted)">-</span>'}
                    </td>
                    <td>${f.avgPlace > 0 ? `<strong style="color:var(--gold)">${Number(f.avgPlace).toFixed(2)}</strong>` : '<span style="color:var(--text-muted)">-</span>'}</td>
                    <td>${f.recent?.length ? `${Number(f.winRate).toFixed(1)}%` : '<span style="color:var(--text-muted)">-</span>'}</td>
                    <td>${f.games}판</td>
                    <td>
                      ${f.recent?.length ? `
                        <div class="recent-strip">
                          ${f.recent.slice(0, 5).map((p) => `<span class="recent-dot pos-${p}">${p}</span>`).join('')}
                        </div>
                      ` : '<span style="font-size:12px;color:var(--text-muted)">전적 없음</span>'}
                    </td>
                    <td>${mostCompLabel ? `<span class="tag tag-gold">${esc(mostCompLabel)}</span>` : '<span style="color:var(--text-muted)">-</span>'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : `<div class="empty-state"><strong>조건에 맞는 친구가 없어요.</strong>검색어나 티어 필터를 초기화해 보세요.</div>`}
      </div>
    `;
  }

  function openFriendDetail(friendId) {
    const f = state.friends.find((x) => x.id === friendId);
    if (!f) return;
    const recent = f.recent || [];
    const realName = resolveFriendRealName(f);
    const fullRiotId = `${f.riotId}#${f.tag}`;
    const PICS = window.TFT_PORTRAITS || {};
    const COSTS = (window.TFT_SET19 && window.TFT_SET19.costs) || {};

    const ok = hasStats(f);
    const mostCompLabel = ok ? resolveFriendMostComp(f) : '';

    /* 선호 아이템 3개 원형 배지 */
    const prefItems = (f.mainItems || []).slice(0, 3);
    const prefItemsHtml = prefItems.length
      ? prefItems.map((itName) => {
          const obj = NORM.itemObj(itName);
          return `
            <div class="friend-circle-item" data-item-tip="${esc(itName)}">
              ${obj?.icon ? `<img src="${esc(obj.icon)}" alt="${esc(itName)}" />` : `<span>${esc(itName.slice(0, 2))}</span>`}
            </div>
          `;
        }).join('')
      : [0, 1, 2].map(() => `<div class="friend-circle-item empty"><span>-</span></div>`).join('');

    /* 마지막 조합: 코스트 순 정렬 + 가로 10칸 동그라미 + 작은 가로 시너지 아이콘 */
    const lastUnits = normalizeLastUnits(f.lastUnits)
      .sort((a, b) => (COSTS[a.name] || 3) - (COSTS[b.name] || 3) || (b.stars || 0) - (a.stars || 0) || (b.items?.length || 0) - (a.items?.length || 0))
      .slice(0, 10);
    const lastActiveTraits = lastUnits.length ? NORM.calcBoardTraits(lastUnits).filter((t) => t.active) : [];
    const lastSeraForm = lastUnits.some((u) => u.name === '세라핀') && NORM.getSeraphineForm ? NORM.getSeraphineForm(lastUnits) : null;
    const lastSonaForm = lastUnits.some((u) => u.name === '소나') && NORM.getSonaBandForm ? NORM.getSonaBandForm(lastUnits) : null;

    const lastSynergiesHtml = lastActiveTraits.length
      ? `<div class="friend-last-synergies">${lastActiveTraits.map((t) => `
          <div class="friend-syn-mini tier-${esc(t.tierStyle || 'bronze')}" data-synergy-tip="${esc(t.name)}" title="${esc(t.name)} (${t.count})">
            <span class="friend-syn-mini-hex">
              ${t.icon ? `<img src="${esc(t.icon)}" alt="${esc(t.name)}" loading="lazy" />` : ''}
            </span>
            <span class="friend-syn-mini-cnt">${t.count}</span>
          </div>
        `).join('')}</div>`
      : '';

    const lastUnitsHtml = lastUnits.length
      ? `<div class="friend-last-grid-10">${Array.from({ length: 10 }, (_, slotIdx) => {
          const u = lastUnits[slotIdx];
          if (!u) {
            return `
              <div class="friend-last-unit empty-slot">
                <div class="friend-last-stars"></div>
                <div class="friend-circle-champ empty"></div>
                <div class="friend-last-items"></div>
              </div>
            `;
          }
          const cn = u.name;
          const cost = COSTS[cn] || 3;
          const isSera = cn === '세라핀' && lastSeraForm;
          const isSona = cn === '소나' && lastSonaForm;
          const img = isSera ? (lastSeraForm.img || PICS[cn] || '') : isSona ? (lastSonaForm.img || PICS[cn] || '') : (PICS[cn] || '');
          const stars = u.stars > 0 ? '★'.repeat(Math.min(3, u.stars)) : '';
          const itemsHtml = (u.items || []).slice(0, 3).map((itName) => {
            const itObj = NORM.itemObj(itName);
            return itObj?.icon
              ? `<img class="friend-last-item-img" src="${esc(itObj.icon)}" alt="${esc(itName)}" data-item-tip="${esc(itName)}" />`
              : '';
          }).join('');
          return `
            <div class="friend-last-unit">
              ${stars ? `<div class="friend-last-stars star-${Math.min(3, u.stars)}">${stars}</div>` : '<div class="friend-last-stars"></div>'}
              <div class="friend-circle-champ cost-${cost}" data-champ="${esc(cn)}" ${isSera ? `data-seraphine-stage="${esc(lastSeraForm.key)}"` : ''} ${isSona && lastSonaForm.band ? `data-sona-band="${esc(lastSonaForm.band)}"` : ''} title="${esc(cn)} (${cost}코)">
                ${img ? `<img src="${esc(img)}" alt="${esc(cn)}" loading="lazy" />` : `<span>${esc(cn.slice(0, 2))}</span>`}
              </div>
              <div class="friend-last-items">${itemsHtml}</div>
            </div>
          `;
        }).join('')}</div>`
      : `<div style="font-size:12px;color:var(--text-muted);line-height:1.5">19시즌 랭크 게임 전적이 없습니다.</div>`;

    const body = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px">
        <div>
          <span class="tier-pill tier-${esc(ok ? (f.tier || 'UNRANKED') : 'UNRANKED')}" style="margin-bottom:6px">${esc(ok ? formatTier(f) : '19시즌 랭크 미배치')}${ok && f.tier && f.tier !== 'UNRANKED' ? ` · ${f.lp} LP` : ''}</span>
          <div style="font-size:22px;font-weight:800">${esc(fullRiotId)}</div>
          <div style="font-size:13.5px;color:var(--gold);font-weight:700">${esc(realName || f.name)}</div>
        </div>
        <button class="btn btn-sm" id="copyRiotIdBtn" type="button">라이엇 ID 복사</button>
      </div>

      ${!ok ? `
        <div class="empty-state" style="padding:36px 20px;margin-bottom:14px">
          <strong>19시즌 랭크 게임 전적이 없습니다</strong>
          19시즌 솔로 랭크 게임을 플레이하면 등수·1등률·판수·마지막 조합이 자동으로 집계됩니다.
        </div>
      ` : `
      <div class="kpi-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:16px">
        <div class="kpi-card"><div class="kpi-label">TOP4 확률</div><div class="kpi-value" style="font-size:20px;color:var(--emerald)">${f.recent?.length ? Number(f.top4Rate).toFixed(1) + '%' : '-'}</div></div>
        <div class="kpi-card"><div class="kpi-label">평균 등수</div><div class="kpi-value" style="font-size:20px;color:var(--gold)">${f.avgPlace > 0 ? Number(f.avgPlace).toFixed(2) : '-'}</div></div>
        <div class="kpi-card"><div class="kpi-label">1등률</div><div class="kpi-value" style="font-size:20px;color:var(--cyan)">${f.recent?.length ? Number(f.winRate).toFixed(1) + '%' : '-'}</div></div>
        <div class="kpi-card"><div class="kpi-label">플레이 판수</div><div class="kpi-value" style="font-size:20px">${f.games > 0 ? f.games + '판' : '-'}</div></div>
      </div>

      <div class="cheese-box" style="margin-bottom:14px">
        <div class="cheese-box-label">19시즌 랭크 최근 10게임 등수 흐름</div>
        <div class="recent-strip" style="gap:6px;flex-wrap:wrap;margin-top:6px">
          ${recent.length ? recent.map((p) => `<span class="recent-dot pos-${p}" style="width:32px;height:32px;font-size:13px">${p}위</span>`).join('') : '<span style="color:var(--text-muted)">최근 전적 없음</span>'}
        </div>
      </div>

      <div class="friend-detail-duo" style="margin-bottom:14px">
        <div class="cheese-box">
          <div class="cheese-box-label">모스트 조합 & 선호 아이템</div>
          <div style="margin-bottom:10px"><span class="tag tag-gold">${esc(mostCompLabel || '미등록')}</span></div>
          <div class="friend-circle-row">${prefItemsHtml}</div>
        </div>
        <div class="cheese-box">
          <div class="friend-last-head">
            <div class="cheese-box-label" style="margin:0">마지막 조합</div>
            ${lastSynergiesHtml}
          </div>
          ${lastUnitsHtml}
        </div>
      </div>
      `}

      ${f.memo ? `<div class="cheese-box" style="margin-bottom:14px"><div class="cheese-box-label">한줄 메모</div><div>${esc(f.memo)}</div></div>` : ''}

      ${isDev() ? `
      <div class="form-actions">
        <button class="btn btn-danger" id="deleteFriendBtn" type="button">삭제</button>
        <button class="btn btn-cyan" id="editFriendBtn" type="button">정보 수정</button>
      </div>` : ''}
    `;
    openModal(`${realName || f.name}님 상세 전적`, body, { wide: true });

    document.getElementById('copyRiotIdBtn').onclick = () => {
      const text = `${f.riotId}#${f.tag}`;
      if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
      toast(`복사 완료: ${text}`);
    };
    const editFBtn = document.getElementById('editFriendBtn');
    if (editFBtn) editFBtn.onclick = () => openFriendForm(f);
    const delFBtn = document.getElementById('deleteFriendBtn');
    if (delFBtn) delFBtn.onclick = () => {
      if (!confirm(`'${f.name}'님을 랭킹보드에서 삭제할까요?`)) return;
      state.friends = state.friends.filter((x) => x.id !== f.id);
      STORE.save('friends', state.friends);
      closeModal();
      render();
      toast('친구를 삭제했습니다.');
    };
  }

  function openFriendForm(existing = null) {
    const f = existing || {
      name: '', riotId: '', tag: 'KR1', tier: 'EMERALD', division: 'IV', lp: 0,
      games: 10, top4Rate: 50, winRate: 12, avgPlace: 4.3,
      favoriteComp: '', mainItems: [], recent: [4, 3, 2, 5, 1], memo: '',
    };
    const body = `
      <form id="friendForm" class="form-grid">
        <div class="form-field">
          <label class="form-label">친구 별명 *</label>
          <input class="input" name="name" required value="${esc(f.name)}" placeholder="예: 철수" />
        </div>
        <div class="form-field">
          <label class="form-label">라이엇 닉네임 / 태그 *</label>
          <div style="display:flex;gap:6px">
            <input class="input" style="flex:1" name="riotId" required value="${esc(f.riotId)}" placeholder="닉네임" />
            <input class="input" style="width:90px" name="tag" required value="${esc(f.tag)}" placeholder="KR1" />
          </div>
        </div>
        <div class="form-field">
          <label class="form-label">티어 / 단계</label>
          <div style="display:flex;gap:6px">
            <select class="select" style="flex:1" name="tier">
              ${Object.keys(TIER_ORDER).map((t) => `<option value="${t}" ${f.tier === t ? 'selected' : ''}>${TIER_LABEL[t]}</option>`).join('')}
            </select>
            <select class="select" style="width:86px" name="division">
              ${['', 'I', 'II', 'III', 'IV'].map((d) => `<option value="${d}" ${f.division === d ? 'selected' : ''}>${d || '없음'}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-field">
          <label class="form-label">LP / 판수</label>
          <div style="display:flex;gap:6px">
            <input class="input" style="flex:1" name="lp" type="number" min="0" value="${Number(f.lp) || 0}" placeholder="LP" />
            <input class="input" style="flex:1" name="games" type="number" min="0" value="${Number(f.games) || 0}" placeholder="판수" />
          </div>
        </div>
        <div class="form-field">
          <label class="form-label">TOP4 확률 (%) / 1등률 (%)</label>
          <div style="display:flex;gap:6px">
            <input class="input" style="flex:1" name="top4Rate" type="number" step="0.1" min="0" max="100" value="${Number(f.top4Rate) || 0}" />
            <input class="input" style="flex:1" name="winRate" type="number" step="0.1" min="0" max="100" value="${Number(f.winRate) || 0}" />
          </div>
        </div>
        <div class="form-field">
          <label class="form-label">평균 등수 (1.0 ~ 8.0)</label>
          <input class="input" name="avgPlace" type="number" step="0.01" min="1" max="8" value="${Number(f.avgPlace) || 4.5}" />
        </div>
        <div class="form-field">
          <label class="form-label">모스트 조합</label>
          <input class="input" name="favoriteComp" value="${esc(f.favoriteComp)}" placeholder="예: 펜타킬 모데카이저" />
        </div>
        <div class="form-field">
          <label class="form-label">최근 등수 (쉼표 구분)</label>
          <input class="input" name="recent" value="${esc((f.recent || []).join(', '))}" placeholder="예: 1, 3, 2, 5, 4" />
        </div>
        <div class="form-field full">
          <label class="form-label">한줄 메모</label>
          <input class="input" name="memo" value="${esc(f.memo)}" placeholder="예: 리롤 각 보는 속도 팀 내 1등" />
        </div>
        <div class="form-field full form-actions" style="margin-top:6px">
          <button class="btn" type="button" id="cancelModalBtn">취소</button>
          <button class="btn btn-primary" type="submit">${existing ? '수정 저장' : '추가하기'}</button>
        </div>
      </form>
    `;
    openModal(existing ? '친구 정보 수정' : '새 친구 추가', body);
    document.getElementById('cancelModalBtn').onclick = closeModal;
    document.getElementById('friendForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const tier = fd.get('tier');
      const noDiv = ['MASTER', 'GRANDMASTER', 'CHALLENGER', 'UNRANKED'].includes(tier);
      const recentArr = String(fd.get('recent') || '')
        .split(',')
        .map((n) => parseInt(n.trim(), 10))
        .filter((n) => n >= 1 && n <= 8)
        .slice(0, 10);
      const record = {
        id: existing ? existing.id : uid('f'),
        name: fd.get('name').trim(),
        riotId: fd.get('riotId').trim(),
        tag: fd.get('tag').trim() || 'KR1',
        tier,
        division: noDiv ? '' : fd.get('division'),
        lp: Number(fd.get('lp')) || 0,
        games: Number(fd.get('games')) || 0,
        top4Rate: Number(fd.get('top4Rate')) || 0,
        winRate: Number(fd.get('winRate')) || 0,
        avgPlace: Number(fd.get('avgPlace')) || 4.5,
        favoriteComp: fd.get('favoriteComp').trim(),
        mainItems: existing?.mainItems || ['쇼진의 창', '구인수의 격노검', '크라운가드'],
        recent: recentArr.length ? recentArr : [4, 4, 4, 4, 4],
        memo: fd.get('memo').trim(),
      };
      if (existing) {
        state.friends = state.friends.map((x) => (x.id === existing.id ? record : x));
      } else {
        state.friends.push(record);
      }
      STORE.save('friends', state.friends);
      closeModal();
      render();
      toast(existing ? '친구 정보를 수정했습니다.' : `'${record.name}'님을 랭킹보드에 추가했습니다!`);
    };
  }

  /* =========================================================
     2. 한국 서버 전 티어(챌린저~아이언) 실시간 메타 종합 분석
     ========================================================= */
  function getTierTotalGamesMap() {
    const map = {};
    ALL_RANK_TIERS.forEach((t) => {
      if (state.metaTierSamples && state.metaTierSamples[t]) {
        map[t] = Number(state.metaTierSamples[t]) || 0;
      } else {
        map[t] = state.comps.reduce((acc, c) => acc + (Number(c.byTier?.[t]?.games) || 0), 0);
      }
    });
    return map;
  }

  /* 19시즌 무난한 4~6렙 연승 빌드업 8종 (구인수 1·2 / 인피 1·2 / 보건 1·2 / 브루저 1·2) */
  const WIN_STREAK_BUILDUPS = [
    {
      id: 'guinsoo1',
      tabLabel: '구인수 1',
      subLabel: '유나라',
      iconItem: '구인수의 격노검',
      title: '구인수 1 · 유나라 Ionic 신속 빌드업 (5렙)',
      levelNote: '4~6렙 연승 · 3 Ionic Spark + 2 신속타격대 + 2 프론트맨',
      transitions: ['Ionic 징크스', '재즈 케일', '신속타격대 케일', '애쉬 리롤'],
      tip: '• 4렙: 엘리스·코부코·유나라·직스로 2프론트맨 + 2신속 + 2하이퍼팝 스타트.\n• 5렙: 애니를 넣어 3 Ionic Spark(팬 편지 회복·방마저) + 2 비전 마법사 완성!\n• 6렙: 브라이어나 레오나 등 앞라인 2성 추가 후 구인수 연승으로 8~9렙 직행.',
      units: [
        { name: '엘리스', row: 0, col: 2, stars: 2 },
        { name: '코부코', row: 0, col: 3, stars: 2 },
        { name: '애니', row: 0, col: 4, stars: 2, items: ['가고일 돌갑옷', '워모그의 갑옷'] },
        { name: '직스', row: 3, col: 0, stars: 2 },
        { name: '유나라', row: 3, col: 6, stars: 2, items: ['구인수의 격노검', '크라켄의 분노'] },
      ],
    },
    {
      id: 'guinsoo2',
      tabLabel: '구인수 2',
      subLabel: '나르',
      iconItem: '구인수의 격노검',
      title: '구인수 2 · 나르 펜타킬·재주꾼 빌드업 (5렙)',
      levelNote: '4~6렙 연승 · 2 재주꾼 + 2 전쟁기계 (6렙 3 펜타킬)',
      transitions: ['드레이븐 리롤', '베인 그브', '4전쟁 베인', '안무가 모데 밸류'],
      tip: '• 4렙: 올라프·타릭 앞라인 + 나르·사미라 뒷라인으로 2전쟁기계 + 2재주꾼 완성.\n• 5렙: 일라오이(또는 브라움)로 앞라인 보강, 6렙에 카서스/비에고 추가 시 3 펜타킬!\n• 구인수·라위 템을 나르가 완벽하게 소화하다 후반 베인·카이사·모데로 자연스럽게 토스.',
      units: [
        { name: '올라프', row: 0, col: 2, stars: 2 },
        { name: '타릭', row: 0, col: 3, stars: 2 },
        { name: '일라오이', row: 0, col: 4, stars: 2, items: ['가고일 돌갑옷', '정령의 형상'] },
        { name: '사미라', row: 3, col: 1, stars: 2 },
        { name: '나르', row: 3, col: 6, stars: 2, items: ['구인수의 격노검', '최후의 속삭임'] },
      ],
    },
    {
      id: 'ie1',
      tabLabel: '인피 1',
      subLabel: '사미라',
      iconItem: '무한의 대검',
      title: '인피 1 · 사미라 클래식·무법자 빌드업 (5렙)',
      levelNote: '4~6렙 연승 · 2 클래식 + 2 무법자 + 2 재주꾼 + 2 경호대',
      transitions: ['클래식 진', '드레이븐 리롤', '키아나 리롤', '4전쟁 베인'],
      tip: '• 4렙: 나서스·케넨 앞라인 + 사미라·나르로 2경호대 + 2재주꾼 + 2클래식.\n• 5렙: 키아나(또는 에코)를 넣어 2 무법자 + 2 True Damage까지 시너지 5개 동시 활성!\n• 인피·라위 효율이 최상급이며, 6렙에 레나타나 드레이븐을 얹어 3스테이지 연승 유지.',
      units: [
        { name: '나서스', row: 0, col: 2, stars: 2, items: ['가고일 돌갑옷', '태양불꽃 망토'] },
        { name: '케넨', row: 0, col: 4, stars: 2 },
        { name: '키아나', row: 1, col: 3, stars: 2 },
        { name: '나르', row: 3, col: 0, stars: 2 },
        { name: '사미라', row: 3, col: 6, stars: 2, items: ['무한의 대검', '최후의 속삭임'] },
      ],
    },
    {
      id: 'ie2',
      tabLabel: '인피 2',
      subLabel: '바루스',
      iconItem: '무한의 대검',
      title: '인피 2 · 바루스 3락·앙코르 빌드업 (5렙)',
      levelNote: '4~6렙 연승 · 3 락(지옥의 우상) + 2 앙코르',
      transitions: ['고풍 자야', '베인 그브', '트루 대미지 세나', '클래식 진'],
      tip: '• 4렙: 올라프·카밀·바루스로 빠르게 3 락(지옥의 우상 소환!)을 켜서 초반 체력 압도.\n• 5렙: 세트(앞라인) + 루시안(2 앙코르)으로 우상 + 이중 투사체 폭딜 완성.\n• 6렙에 트리스타나/세나를 추가하면 2 스타 제조기까지 깔끔하게 연결됩니다.',
      units: [
        { name: '올라프', row: 0, col: 2, stars: 2 },
        { name: '세트', row: 0, col: 3, stars: 2, items: ['워모그의 갑옷', '가고일 돌갑옷'] },
        { name: '카밀', row: 1, col: 4, stars: 2 },
        { name: '루시안', row: 3, col: 1, stars: 2 },
        { name: '바루스', row: 3, col: 6, stars: 2, items: ['무한의 대검', '쇼진의 창'] },
      ],
      specialHexes: [{ type: 'rock_idol', label: '지옥의 우상', row: 3, col: 2 }],
    },
    {
      id: 'jg1',
      tabLabel: '보건 1',
      subLabel: '조이',
      iconItem: '보석 건틀릿',
      title: '보건 1 · 조이 비치팝·비전 마법사 빌드업 (5렙)',
      levelNote: '4~6렙 연승 · 3 비치 팝(악기) + 2 비전 마법사 + 2 전쟁기계',
      transitions: ['알리스타 오로라', '유미 아리', '6전쟁 유미', '재즈 케일'],
      tip: '• 4렙: 타릭·레넥톤·조이로 3 비치 팝 악기를 켜고 애니/직스로 2 비전 마법사 완성.\n• 5렙: 타릭·애니 2전쟁기계 + 악기 인접 배치로 조이가 마나를 빠르게 채워 스킬 난사!\n• 6렙에 룰루/신드라를 추가해 AP 연승을 굴린 뒤 8~9렙 오로라·아리·유미로 토스.',
      units: [
        { name: '타릭', row: 0, col: 2, stars: 2, items: ['가고일 돌갑옷', '이온 충격기'] },
        { name: '레넥톤', row: 0, col: 3, stars: 2 },
        { name: '애니', row: 0, col: 4, stars: 2 },
        { name: '직스', row: 3, col: 5, stars: 2 },
        { name: '조이', row: 3, col: 6, stars: 2, items: ['보석 건틀릿', '쇼진의 창'] },
      ],
      specialHexes: [{ type: 'beach_inst', label: '비치팝 악기', row: 2, col: 5 }],
    },
    {
      id: 'jg2',
      tabLabel: '보건 2',
      subLabel: '럭스',
      iconItem: '보석 건틀릿',
      title: '보건 2 · 럭스 신동·경호대 빌드업 (5렙)',
      levelNote: '4~6렙 연승 · 2 신동 + 2 경호대 + 3 K/DA★ (6렙 3 Ionic)',
      transitions: ['말자하', '알리스타 오로라', '유미 아리', '바드 리롤'],
      tip: '• 4렙: 릴리아·케넨 2경호대 앞라인 + 니코·럭스 2신동 마나 재생 스타트.\n• 5렙: 애니를 추가해 앞라인과 AP 화력을 보강하고 럭스에게 보건·블루/쇼진 장착.\n• 6렙에 엘리스(또는 유나라)를 넣으면 3 Ionic Spark까지 켜져 3스테이지 최강 안정감!',
      units: [
        { name: '릴리아', row: 0, col: 2, stars: 2 },
        { name: '케넨', row: 0, col: 3, stars: 2 },
        { name: '애니', row: 0, col: 4, stars: 2, items: ['가고일 돌갑옷', '정령의 형상'] },
        { name: '니코', row: 3, col: 1, stars: 2 },
        { name: '럭스', row: 3, col: 6, stars: 2, items: ['보석 건틀릿', '푸른 파수꾼'] },
      ],
    },
    {
      id: 'bruiser1',
      tabLabel: '브루저 1',
      subLabel: '케인',
      iconItem: '피바라기',
      title: '브루저 1 · 케인 학살자·HEARTSTEEL 빌드업 (5렙)',
      levelNote: '4~6렙 연승 · 3 HEARTSTEEL(최애) + 2 학살자 + 2 프론트맨',
      transitions: ['비에고 리롤', '안무가 모데 밸류', '트루 대미지 세나'],
      tip: '• 4렙: 세트·일라오이 2프론트맨 + 케인·카밀 2학살자로 피바라기·거결 케인이 적진 파괴.\n• 5렙: 이즈리얼을 넣어 3 HEARTSTEEL(최애 스킬 강화!)을 케인에게 몰아주면 연승 확정.\n• 6렙에 크산테/비에고를 추가해 중반 템포를 유지한 뒤 비에고·모데·야스오로 전환.',
      units: [
        { name: '세트', row: 0, col: 2, stars: 2, items: ['워모그의 갑옷', '가고일 돌갑옷'] },
        { name: '일라오이', row: 0, col: 4, stars: 2 },
        { name: '케인', row: 1, col: 2, stars: 2, items: ['피바라기', '거인의 결의'] },
        { name: '카밀', row: 1, col: 4, stars: 2 },
        { name: '이즈리얼', row: 3, col: 6, stars: 2 },
      ],
    },
    {
      id: 'bruiser2',
      tabLabel: '브루저 2',
      subLabel: '잭스',
      iconItem: '피바라기',
      title: '브루저 2 · 잭스 4경호대·신속 빌드업 (5렙)',
      levelNote: '4~6렙 연승 · 4 경호대 + 2 신속타격대',
      transitions: ['세라핀 잭스', '키아나 리롤', '안무가 모데 밸류', '베인 그브'],
      tip: '• 4렙: 릴리아·케넨·나서스·잭스로 초반부터 4 경호대(압도적 방어력·마저)를 완성!\n• 5렙: 직스(또는 유나라)를 추가해 2 신속타격대를 켜면 피바라기·거결 잭스가 불사신급 연승.\n• 6렙에 세라핀이 뜨면 그대로 세라핀 잭스 리롤, 아니면 8~9렙 운영 브루저 덱으로 전환.',
      units: [
        { name: '나서스', row: 0, col: 1, stars: 2, items: ['가고일 돌갑옷', '정령의 형상'] },
        { name: '릴리아', row: 0, col: 3, stars: 2 },
        { name: '케넨', row: 0, col: 5, stars: 2 },
        { name: '잭스', row: 1, col: 2, stars: 2, items: ['피바라기', '거인의 결의', '쇼진의 창'] },
        { name: '직스', row: 3, col: 6, stars: 2 },
      ],
    },
  ];

  const BRUISER_EMBLEM_SVG = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/><path d="M9.5 17.5 21 6V3h-3L6.5 14.5"/><path d="M11 19l-6-6"/><path d="M8 16l-4 4"/><path d="M5 21l-2-2"/></svg>`;

  const META_ITEM_FILTERS = [
    { id: 'ALL', label: '전체 덱', sub: null, iconItem: null, buildupPrefix: '' },
    { id: 'guinsoo', label: '구인수', sub: '공속 캐리', iconItem: '구인수의 격노검', matchItems: ['구인수의 격노검'], buildupPrefix: 'guinsoo' },
    { id: 'ie', label: '인피', sub: 'AD 폭딜', iconItem: '무한의 대검', matchItems: ['무한의 대검'], buildupPrefix: 'ie' },
    { id: 'jg', label: '보건', sub: 'AP 캐리', iconItem: '보석 건틀릿', matchItems: ['보석 건틀릿'], buildupPrefix: 'jg' },
    { id: 'bruiser', label: '브루저', sub: '근접 딜러', iconItem: null, customIcon: 'bruiser', matchItems: ['피바라기', '스테락의 도전', '거인의 결의', '밤의 끝자락', '정의의 손길'], buildupPrefix: 'bruiser' },
  ];

  function compMatchesItemFilter(comp, filterId) {
    if (!filterId || filterId === 'ALL') return true;
    const def = META_ITEM_FILTERS.find((x) => x.id === filterId);
    if (!def || !def.matchItems) return true;
    const allItems = new Set();
    (comp.carries || []).forEach((u) => (u.items || []).forEach((it) => allItems.add(NORM.itemName(it))));
    (comp.units || []).forEach((u) => (u.items || []).forEach((it) => allItems.add(NORM.itemName(it))));
    const defBoard = comp.levelBoards && comp.levelBoards[comp.targetLevel || 8];
    (defBoard || []).forEach((u) => (u.items || []).forEach((it) => allItems.add(NORM.itemName(it))));
    return def.matchItems.some((target) => allItems.has(target));
  }

  function getBuildups() {
    if (!state.buildups) {
      const saved = DEV && DEV.getOverrides && Array.isArray(DEV.getOverrides().buildups) && DEV.getOverrides().buildups.length
        ? DEV.getOverrides().buildups
        : null;
      const src = saved || WIN_STREAK_BUILDUPS;
      state.buildups = src.map((b) => ({
        ...b,
        transitions: (b.transitions || []).map((t) => (t === '로크 오로라' ? '알리스타 오로라' : t)),
        units: (b.units || []).map((u) => ({ ...u, items: [...(u.items || [])] })),
        specialHexes: Array.isArray(b.specialHexes) ? b.specialHexes.map((s) => ({ ...s })) : undefined,
      }));
    }
    return state.buildups;
  }

  function persistBuildupsForDev() {
    if (!DEV) return;
    DEV.setSectionData('buildups', getBuildups());
  }

  function getBuildupsForFilter(filterId) {
    const all = getBuildups();
    const def = META_ITEM_FILTERS.find((x) => x.id === filterId);
    if (!def || !def.buildupPrefix) return all;
    return all.filter((b) => b.id.startsWith(def.buildupPrefix));
  }

  /* 공용 개발자 비주얼 기물·아이템 통합 피커 HTML & 마운트 (검색 시 기물·아이템 동시 표시) */
  function buildDevVisualPickerHtml(hasUnit, pickerId = 'devVisualPicker') {
    return `
      <div id="${pickerId}" class="dev-unit-editor">
        <div class="dev-picker-summary">
          <div class="dev-picker-left">
            <div data-role="preview" style="display:flex;align-items:center;gap:8px"></div>
            <div class="chip-row" data-role="stars">
              ${[1, 2, 3].map((st) => `<button class="chip" data-dev-star="${st}" type="button">${'★'.repeat(st)}</button>`).join('')}
            </div>
            <div class="dev-slot-items" data-role="slots" title="클릭하면 해당 슬롯의 아이템을 뺍니다"></div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${hasUnit ? `<button class="btn btn-sm btn-danger" type="button" data-role="remove">기물 제거</button>` : ''}
            <button class="btn btn-sm btn-primary" type="button" data-role="apply">적용 저장</button>
            <button class="btn btn-sm" type="button" data-role="close">닫기</button>
          </div>
        </div>

        <div class="dev-picker-controls">
          <div class="chip-row">
            <button class="chip active" data-picker-tab="champ" type="button">챔피언 선택</button>
            <button class="chip" data-picker-tab="item" type="button">아이템 선택 (최대 3개)</button>
          </div>
          <div class="chip-row" data-role="subfilters"></div>
          <input class="input" data-role="search" type="search" placeholder="기물·아이템 통합 검색! (탭 전환 없이 바로 검색)" style="min-width:250px;max-width:300px;padding:6px 10px;font-size:12px" />
        </div>

        <div class="dev-visual-grid" data-role="grid"></div>
      </div>
    `;
  }

  function mountDevVisualPicker({ containerId = 'devVisualPicker', sel, placed, onSave, onRemove, onClose }) {
    const root = document.getElementById(containerId);
    if (!root || !sel) return;
    const PICS = window.TFT_PORTRAITS || {};
    const COSTS = (window.TFT_SET19 && window.TFT_SET19.costs) || {};
    const initUnit = placed.find((x) => x.row === sel.row && x.col === sel.col);
    const allChamps = Object.keys(COSTS).sort((a, b) => (COSTS[a] - COSTS[b]) || a.localeCompare(b, 'ko'));
    const equipItems = state.items
      .filter((it) => it.category !== 'component')
      .sort((a, b) => a.name.localeCompare(b.name, 'ko'));

    const draft = {
      champName: initUnit ? initUnit.name : '',
      stars: initUnit ? (initUnit.stars || 2) : 2,
      items: initUnit ? [...(initUnit.items || [])].slice(0, 3) : [],
      tab: initUnit ? 'item' : 'champ',
      costFilter: 0,
      itemCat: 'normal',
      search: '',
    };

    const qRole = (r) => root.querySelector(`[data-role="${r}"]`);

    const renderSummary = () => {
      const prevEl = qRole('preview');
      if (prevEl) {
        if (draft.champName) {
          const cost = COSTS[draft.champName] || 3;
          const img = PICS[draft.champName] || '';
          prevEl.innerHTML = `
            <div class="dev-pick-thumb cost-${cost}" style="width:42px;height:42px">
              ${img ? `<img src="${esc(img)}" alt="${esc(draft.champName)}" />` : `<span>${esc(draft.champName.slice(0, 2))}</span>`}
            </div>
            <div>
              <div style="font-size:13px;font-weight:800;color:#6ee7b7">${esc(draft.champName)}</div>
              <div style="font-size:11px;color:var(--text-muted)">${sel.row + 1}열 ${sel.col + 1}번 칸 · ${cost}코스트</div>
            </div>
          `;
        } else {
          prevEl.innerHTML = `<strong style="font-size:13px;color:#6ee7b7">➕ ${sel.row + 1}열 ${sel.col + 1}번 칸 · 아래에서 챔피언을 클릭하세요</strong>`;
        }
      }
      root.querySelectorAll('[data-dev-star]').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.devStar) === draft.stars);
      });
      const slotsEl = qRole('slots');
      if (slotsEl) {
        slotsEl.innerHTML = [0, 1, 2].map((idx) => {
          const itName = draft.items[idx] || '';
          const obj = itName ? NORM.itemObj(itName) : null;
          return `
            <button class="dev-slot-item-btn ${itName ? 'filled' : ''}" data-rm-slot="${idx}" type="button" title="${itName ? esc(itName) + ' (클릭해서 제거)' : '빈 아이템 슬롯'}">
              ${obj?.icon ? `<img src="${esc(obj.icon)}" alt="${esc(itName)}" />` : `<span>+${idx + 1}</span>`}
            </button>
          `;
        }).join('');
        slotsEl.querySelectorAll('[data-rm-slot]').forEach((b) => {
          b.onclick = () => {
            const i = Number(b.dataset.rmSlot);
            if (draft.items[i]) {
              draft.items.splice(i, 1);
              renderSummary();
              renderGridOnly();
            } else {
              draft.tab = 'item';
              renderControlsAndGrid();
            }
          };
        });
      }
    };

    const renderChampTiles = (list) => list.map((cn) => {
      const cost = COSTS[cn] || 3;
      const img = PICS[cn] || '';
      return `
        <button class="dev-pick-tile ${draft.champName === cn ? 'selected' : ''}" data-pick-champ="${esc(cn)}" type="button" title="${esc(cn)} (${cost}코)">
          <div class="dev-pick-thumb cost-${cost}">
            ${img ? `<img src="${esc(img)}" alt="${esc(cn)}" loading="lazy" />` : `<span>${esc(cn.slice(0, 2))}</span>`}
          </div>
          <span class="dev-pick-label">${esc(cn.replace(/\s*\(.*?\)/g, ''))}</span>
        </button>
      `;
    }).join('');

    const renderItemTiles = (list) => list.map((it) => `
      <button class="dev-pick-tile ${draft.items.includes(it.name) ? 'selected' : ''}" data-pick-item="${esc(it.name)}" type="button" title="${esc(it.name)}">
        <div class="dev-pick-thumb item-thumb">
          ${it.icon ? `<img src="${esc(it.icon)}" alt="${esc(it.name)}" loading="lazy" />` : `<span>${esc(it.name.slice(0, 2))}</span>`}
        </div>
        <span class="dev-pick-label">${esc(it.name)}</span>
      </button>
    `).join('');

    const renderGridOnly = () => {
      const grid = qRole('grid');
      if (!grid) return;
      const q = draft.search.trim();
      if (q) {
        /* 통합 검색 모드: 탭 전환 없이 챔피언 + 아이템 동시 표시 */
        const matchedChamps = allChamps.filter((cn) => {
          const traitsOf = (window.TFT_SET19.traits || []).filter((t) => t.champions.includes(cn)).map((t) => t.name);
          return NORM.matchesQuery([cn, ...traitsOf], q);
        });
        const matchedItems = equipItems.filter((it) =>
          NORM.matchesQuery([it.name, it.effect, it.role, ...(it.recipe || [])], q)
        );
        if (!matchedChamps.length && !matchedItems.length) {
          grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:18px;font-size:12px;color:var(--text-muted)">일치하는 챔피언이나 아이템이 없어요.</div>';
          return;
        }
        let html = '';
        if (matchedChamps.length) {
          html += `<div style="grid-column:1/-1;font-size:11px;font-weight:800;color:var(--cyan);padding:2px 2px 0">챔피언 (${matchedChamps.length})</div>`;
          html += renderChampTiles(matchedChamps);
        }
        if (matchedItems.length) {
          html += `<div style="grid-column:1/-1;font-size:11px;font-weight:800;color:var(--gold);padding:4px 2px 0">아이템 (${matchedItems.length})</div>`;
          html += renderItemTiles(matchedItems);
        }
        grid.innerHTML = html;
      } else if (draft.tab === 'champ') {
        const list = allChamps.filter((cn) => !draft.costFilter || COSTS[cn] === draft.costFilter);
        grid.innerHTML = list.length ? renderChampTiles(list) : '<div style="grid-column:1/-1;text-align:center;padding:18px;font-size:12px;color:var(--text-muted)">일치하는 챔피언이 없어요.</div>';
      } else {
        const list = equipItems.filter((it) => draft.itemCat === 'all' || it.category === draft.itemCat);
        grid.innerHTML = list.length ? renderItemTiles(list) : '<div style="grid-column:1/-1;text-align:center;padding:18px;font-size:12px;color:var(--text-muted)">일치하는 아이템이 없어요.</div>';
      }

      grid.querySelectorAll('[data-pick-champ]').forEach((b) => {
        b.onclick = () => {
          draft.champName = b.dataset.pickChamp;
          renderSummary();
          renderGridOnly();
        };
      });
      grid.querySelectorAll('[data-pick-item]').forEach((b) => {
        b.onclick = () => {
          const itName = b.dataset.pickItem;
          if (draft.items.length >= 3) {
            toast('아이템은 최대 3개까지 장착할 수 있어요. 위 슬롯을 클릭해 먼저 빼주세요.');
            return;
          }
          draft.items.push(itName);
          renderSummary();
          renderGridOnly();
        };
      });
    };

    const renderControlsAndGrid = () => {
      root.querySelectorAll('[data-picker-tab]').forEach((b) => {
        b.classList.toggle('active', b.dataset.pickerTab === draft.tab);
      });
      const subEl = qRole('subfilters');
      if (subEl) {
        if (draft.tab === 'champ') {
          subEl.innerHTML = [0, 1, 2, 3, 4, 5, 7].map((c) => `
            <button class="chip ${draft.costFilter === c ? 'active' : ''}" data-pick-cost="${c}" type="button" style="padding:4px 8px;font-size:11px">${c === 0 ? '전체' : c + '코'}</button>
          `).join('');
          subEl.querySelectorAll('[data-pick-cost]').forEach((b) => {
            b.onclick = () => { draft.costFilter = Number(b.dataset.pickCost); renderControlsAndGrid(); };
          });
        } else {
          const cats = [['normal', '완성'], ['radiant', '찬란'], ['artifact', '유물'], ['emblem', '상징'], ['all', '전체']];
          subEl.innerHTML = cats.map(([k, lbl]) => `
            <button class="chip ${draft.itemCat === k ? 'active' : ''}" data-pick-icat="${k}" type="button" style="padding:4px 8px;font-size:11px">${lbl}</button>
          `).join('');
          subEl.querySelectorAll('[data-pick-icat]').forEach((b) => {
            b.onclick = () => { draft.itemCat = b.dataset.pickIcat; renderControlsAndGrid(); };
          });
        }
      }
      renderGridOnly();
    };

    root.querySelectorAll('[data-dev-star]').forEach((b) => {
      b.onclick = () => { draft.stars = Number(b.dataset.devStar); renderSummary(); };
    });
    root.querySelectorAll('[data-picker-tab]').forEach((b) => {
      b.onclick = () => { draft.tab = b.dataset.pickerTab; renderControlsAndGrid(); };
    });
    const pSearch = qRole('search');
    if (pSearch) {
      pSearch.addEventListener('input', () => { draft.search = pSearch.value; renderGridOnly(); });
      pSearch.addEventListener('compositionend', () => { draft.search = pSearch.value; renderGridOnly(); });
    }
    const closeBtn = qRole('close');
    if (closeBtn && onClose) closeBtn.onclick = onClose;
    const remBtn = qRole('remove');
    if (remBtn && onRemove) remBtn.onclick = onRemove;
    const applyBtn = qRole('apply');
    if (applyBtn) {
      applyBtn.onclick = () => {
        if (!draft.champName) {
          toast('먼저 챔피언을 선택해 주세요.');
          return;
        }
        onSave({
          name: draft.champName,
          cost: COSTS[draft.champName] || 3,
          row: sel.row,
          col: sel.col,
          stars: draft.stars,
          items: [...draft.items],
          isCarry: draft.items.length > 0 || draft.stars >= 3,
        });
      };
    }

    renderSummary();
    renderControlsAndGrid();
  }

  function openBuildupInfoForm(buildup) {
    if (!isDev() || !buildup) return;
    openModal(
      `✎ 연승 빌드업 정보 수정 · ${buildup.tabLabel}`,
      `
        <form id="buildupInfoForm" style="display:flex;flex-direction:column;gap:12px">
          <div class="dev-unit-grid">
            <div class="field">
              <label>탭 이름</label>
              <input class="input" name="tabLabel" value="${esc(buildup.tabLabel || '')}" required />
            </div>
            <div class="field">
              <label>대표 기물명 (서브 라벨)</label>
              <input class="input" name="subLabel" value="${esc(buildup.subLabel || '')}" required />
            </div>
          </div>
          <div class="field">
            <label>빌드업 제목</label>
            <input class="input" name="title" value="${esc(buildup.title || '')}" required />
          </div>
          <div class="field">
            <label>시너지 요약 (서브 설명)</label>
            <input class="input" name="levelNote" value="${esc(buildup.levelNote || '')}" />
          </div>
          <div class="field">
            <label>후반 전환 추천 덱 (쉼표로 구분 · 메타 덱 이름과 같으면 자동 연결)</label>
            <input class="input" name="transitions" value="${esc((buildup.transitions || []).join(', '))}" />
          </div>
          <div class="field">
            <label>4~6레벨 연승 빌드업 포인트</label>
            <textarea class="textarea" name="tip" rows="5">${esc(buildup.tip || '')}</textarea>
          </div>
          <div class="form-actions">
            <button class="btn" type="button" id="cancelBuildupInfoBtn">취소</button>
            <button class="btn btn-primary" type="submit">수정 저장</button>
          </div>
        </form>
      `
    );
    document.getElementById('cancelBuildupInfoBtn').onclick = closeModal;
    document.getElementById('buildupInfoForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      buildup.tabLabel = String(fd.get('tabLabel') || '').trim() || buildup.tabLabel;
      buildup.subLabel = String(fd.get('subLabel') || '').trim() || buildup.subLabel;
      buildup.title = String(fd.get('title') || '').trim() || buildup.title;
      buildup.levelNote = String(fd.get('levelNote') || '').trim();
      buildup.transitions = String(fd.get('transitions') || '').split(',').map((s) => s.trim()).filter(Boolean);
      buildup.tip = String(fd.get('tip') || '').trim();
      persistBuildupsForDev();
      closeModal();
      render();
      toast('연승 빌드업 정보를 수정했습니다.');
    };
  }

  function renderInlineBuildupSection() {
    const visibleList = getBuildupsForFilter(state.metaItemFilter);
    const cur = visibleList.find((b) => b.id === state.activeBuildupId) || visibleList[0];
    const isOpen = Boolean(state.buildupExpanded && cur);
    const devOn = isDev();
    const devSel = devOn ? state.buildupDevSel : null;

    let expandedHtml = '';
    if (isOpen) {
      const COSTS = (window.TFT_SET19 && window.TFT_SET19.costs) || {};
      const INFO = window.TFT_SET19_INFO || {};
      const PICS = window.TFT_PORTRAITS || {};
      const TRAIT_ICONS = window.TFT_TRAIT_ICONS || {};

      const placed = cur.units.map((u) => ({
        ...u,
        cost: COSTS[u.name] || 1,
        items: u.items || [],
      }));
      const boardTraits = NORM.calcBoardTraits(placed);
      const seraForm = placed.some((u) => u.name === '세라핀') && NORM.getSeraphineForm ? NORM.getSeraphineForm(placed) : null;
      const sonaForm = placed.some((u) => u.name === '소나') && NORM.getSonaBandForm ? NORM.getSonaBandForm(placed) : null;
      const specialHexes = NORM.computeSpecialHexes ? NORM.computeSpecialHexes(placed, cur, true) : [];
      const totalComps = NORM.calcTotalComponents(placed.filter((u) => u.items.length));

      const rowsHtml = [0, 1, 2, 3].map((r) => {
        const cells = [0, 1, 2, 3, 4, 5, 6].map((c) => {
          const u = placed.find((x) => x.row === r && x.col === c);
          const isSelected = devOn && devSel && devSel.row === r && devSel.col === c;
          if (!u) {
            const sp = specialHexes.find((x) => x.row === r && x.col === c);
            if (sp) {
              const spImg = sp.type === 'rakan_clone'
                ? (PICS['라칸'] || '')
                : sp.type === 'beach_inst'
                  ? (TRAIT_ICONS['비치 팝'] || '')
                  : 'img/rock-idol.png';
              const spBadge = sp.type === 'rakan_clone' ? '분신' : sp.type === 'beach_inst' ? '악기' : '락 시너지';
              const spCls = sp.type === 'rock_idol' || sp.type === 'rakan_clone' ? 'hex-portrait' : 'hex-special-icon';
              return `
                <div class="hex-slot special special-${esc(sp.type)} ${devOn ? 'dev-editable' : ''} ${isSelected ? 'dev-selected' : ''}" ${devOn ? 'draggable="true"' : ''} data-bhex-r="${r}" data-bhex-c="${c}" title="${esc(sp.tip || sp.label)}">
                  <div class="hex-special-tag">${spBadge}</div>
                  <div class="hex-shape">
                    <div class="hex-shape-inner">
                      ${spImg ? `<img class="${spCls}" src="${esc(spImg)}" alt="${esc(sp.label)}" loading="lazy" />` : ''}
                      <div class="hex-champ-name">${esc(sp.label)}</div>
                    </div>
                  </div>
                </div>
              `;
            }
            return `<div class="hex-slot ${devOn ? 'dev-editable' : ''} ${isSelected ? 'dev-selected' : ''}" data-bhex-r="${r}" data-bhex-c="${c}"><div class="hex-shape"><div class="hex-shape-inner">${devOn ? '<span style="font-size:15px;color:rgba(148,163,184,0.28)">+</span>' : ''}</div></div></div>`;
          }
          const isSera = u.name === '세라핀' && seraForm;
          const isSona = u.name === '소나' && sonaForm;
          const imgUrl = isSera ? (seraForm.img || PICS[u.name] || '') : isSona ? (sonaForm.img || PICS[u.name] || '') : (PICS[u.name] || '');
          const fallbackSrc = isSera ? (seraForm.fallback || '') : (isSona ? (PICS['소나'] || '') : '');
          const fallbackAttr = fallbackSrc ? ` onerror="this.onerror=null;this.src='${esc(fallbackSrc)}'"` : '';
          const isLocked = Boolean(INFO[u.name]?.unlock);
          const stars = '★'.repeat(u.stars || 2);
          const itemsHtml = (u.items || []).slice(0, 3).map((itName) => {
            const itObj = NORM.itemObj(itName);
            return itObj?.icon ? `<img class="hex-item-img" src="${esc(itObj.icon)}" alt="${esc(itName)}" data-item-tip="${esc(itName)}" />` : '';
          }).join('');
          return `
            <div class="hex-slot occupied cost-${u.cost} ${devOn ? 'dev-editable' : ''} ${isSelected ? 'dev-selected' : ''}" ${devOn ? 'draggable="true"' : ''} data-bhex-r="${r}" data-bhex-c="${c}" data-champ="${esc(u.name)}" ${isSera ? `data-seraphine-stage="${esc(seraForm.key)}"` : ''} ${isSona && sonaForm.band ? `data-sona-band="${esc(sonaForm.band)}"` : ''} tabindex="0">
              <div class="hex-stars star-${u.stars || 2}">${stars}</div>
              ${isLocked ? '<div class="hex-lock" title="해금 기물">🔒</div>' : ''}
              <div class="hex-shape">
                <div class="hex-shape-inner">
                  ${imgUrl ? `<img class="hex-portrait" src="${esc(imgUrl)}" alt="${esc(u.name)}" loading="lazy"${fallbackAttr} />` : ''}
                  <div class="hex-champ-name">${esc(u.name.replace(/\s*\(.*?\)/g, ''))}</div>
                </div>
              </div>
              ${itemsHtml ? `<div class="hex-items">${itemsHtml}</div>` : ''}
            </div>
          `;
        }).join('');
        return `<div class="hex-row ${r % 2 === 1 ? 'offset' : ''}">${cells}</div>`;
      }).join('');

      let buildupDevEditorHtml = '';
      if (devOn && devSel) {
        const selUnit = placed.find((x) => x.row === devSel.row && x.col === devSel.col);
        const selSp = !selUnit ? specialHexes.find((x) => x.row === devSel.row && x.col === devSel.col) : null;
        if (selSp) {
          buildupDevEditorHtml = `
            <div class="dev-unit-editor" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap">
              <strong style="font-size:13px;color:#fdba74">🛠 ${esc(selSp.label)} 선택됨 — 이동할 다른 칸을 클릭하거나 드래그하세요!</strong>
              <button class="btn btn-sm" type="button" id="closeBuildupDevEditor">선택 해제</button>
            </div>
          `;
        } else {
          buildupDevEditorHtml = buildDevVisualPickerHtml(Boolean(selUnit), 'buildupVisualPicker');
        }
      }

      expandedHtml = `
        <div class="inline-buildup-body">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px">
            <div style="display:flex;align-items:center;gap:10px">
              ${cur.id.startsWith('bruiser')
                ? `<span class="archetype-bruiser-icon" style="width:34px;height:34px">${BRUISER_EMBLEM_SVG}</span>`
                : (NORM.itemObj(cur.iconItem)?.icon ? `<img src="${esc(NORM.itemObj(cur.iconItem).icon)}" alt="${esc(cur.iconItem)}" data-item-tip="${esc(cur.iconItem)}" style="width:34px;height:34px;border-radius:8px;border:1.5px solid rgba(240,192,90,0.65);cursor:help" />` : '')}
              <div>
                <h3 style="margin:0;font-size:16px;font-weight:800">${esc(cur.title)}</h3>
                <div style="font-size:12px;color:var(--cyan);font-weight:600">${esc(cur.levelNote)}</div>
              </div>
            </div>
            <div class="chip-row">
              ${devOn ? `<button class="btn btn-sm btn-cyan" id="devEditBuildupInfoBtn" type="button">✎ 빌드업 정보·팁 수정</button>` : ''}
              ${(cur.transitions || []).map((tr) => `<span class="tag tag-gold">→ ${esc(tr)}</span>`).join('')}
            </div>
          </div>

          <div class="comp-builder-layout">
            <aside class="synergy-col" aria-label="활성 시너지">
              ${boardTraits.map((t) => {
                const tierCls = t.tierStyle || (t.active ? 'bronze' : 'inactive');
                const bpHtml = !t.active
                  ? `<span>${t.count}/${t.breakpoints[0]}</span>`
                  : t.breakpoints.map((bp, idx) => {
                      const hit = t.count >= bp && (idx === t.breakpoints.length - 1 || t.count < t.breakpoints[idx + 1]);
                      return `${idx > 0 ? '<span>▸</span>' : ''}<span class="${hit ? 'bp-on' : ''}">${bp}</span>`;
                    }).join('');
                return `
                  <div class="synergy-pill ${t.active ? 'active' : 'inactive'} tier-${esc(tierCls)}" data-synergy-tip="${esc(t.name)}">
                    <div class="synergy-hex-wrap">
                      <div class="synergy-hex-inner">
                        ${t.icon ? `<img class="synergy-hex-icon" src="${esc(t.icon)}" alt="${esc(t.name)}" loading="lazy" />` : `<span style="font-size:11px;font-weight:800">${t.count}</span>`}
                      </div>
                    </div>
                    ${t.active ? `<div class="synergy-count-box">${t.count}</div>` : ''}
                    <div class="synergy-info">
                      <div class="synergy-name">${esc(t.name)}</div>
                      <div class="synergy-bps">${bpHtml}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </aside>

            <section class="hex-center-col">
              ${devOn ? `<div class="dev-edit-bar"><span>🛠 <strong>빌드업 개발자 편집</strong>: 드래그로 이동·교체 / 칸 클릭 → 기물·아이템 편집</span></div>` : ''}
              <div class="hex-board-stage">${rowsHtml}</div>
              ${buildupDevEditorHtml}
              <div class="side-panel-box" style="width:100%">
                <div class="side-panel-title"><span>4~6레벨 연승 빌드업 포인트</span></div>
                <div style="font-size:12.5px;color:var(--text-sub);line-height:1.65;white-space:pre-line">${esc(cur.tip)}</div>
              </div>
            </section>

            <aside class="comp-side-col">
              <div class="side-panel-box">
                <div class="side-panel-title">
                  <span>초반 핵심 조합 재료</span>
                  <span style="color:var(--text-muted);font-weight:600">총 ${totalComps.reduce((s, x) => s + x.count, 0)}개</span>
                </div>
                <div class="comp-count-grid">
                  ${totalComps.map((c) => `
                    <div class="comp-count-chip" data-item-tip="${esc(c.name)}">
                      ${c.icon ? `<img src="${esc(c.icon)}" alt="${esc(c.name)}" />` : `<span style="font-size:10px">${esc(c.name.slice(0, 2))}</span>`}
                      <span class="comp-count-num">${c.count}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
              <div class="side-panel-box">
                <div class="side-panel-title"><span>후반 전환 추천 덱</span></div>
                <div style="display:flex;flex-direction:column;gap:6px">
                  ${(cur.transitions || []).map((tName) => {
                    const found = state.comps.find((c) => c.name === tName);
                    return found
                      ? `<button class="btn btn-sm" data-comp-id="${esc(found.id)}" type="button" style="justify-content:space-between"><span>${esc(tName)}</span><span class="tag tag-gold">${esc(found.tier)}</span></button>`
                      : `<div class="tag" style="padding:6px 10px">${esc(tName)}</div>`;
                  }).join('')}
                </div>
              </div>
            </aside>
          </div>
        </div>
      `;
    }

    return `
      <section class="inline-buildup-wrap" aria-label="무난한 연승 빌드업 (4~6렙)">
        <div class="inline-buildup-head">
          <div class="inline-buildup-title">
            <span>🔥 무난한 연승 빌드업 (4~6렙)</span>
            <span style="font-size:11.5px;font-weight:600;color:var(--text-muted)">클릭해서 배치·시너지 확인</span>
          </div>
          ${isOpen ? `<button class="btn btn-sm" id="closeInlineBuildupBtn" type="button">접기 ▲</button>` : ''}
        </div>
        <div class="inline-buildup-pills">
          ${visibleList.map((b) => {
            const isBruiser = b.id.startsWith('bruiser');
            const ic = !isBruiser ? (NORM.itemObj(b.iconItem)?.icon || '') : '';
            const activeCls = isOpen && cur && cur.id === b.id ? 'active' : '';
            return `
              <button class="buildup-tab-btn ${activeCls}" data-buildup-id="${esc(b.id)}" type="button">
                ${isBruiser
                  ? `<span class="archetype-bruiser-icon" style="width:26px;height:26px;border-radius:6px">${BRUISER_EMBLEM_SVG}</span>`
                  : (ic ? `<img src="${esc(ic)}" alt="${esc(b.iconItem)}" />` : '')}
                <div>
                  <div class="buildup-tab-main">${esc(b.tabLabel)}</div>
                  <div class="buildup-tab-sub">${esc(b.subLabel)}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
        ${expandedHtml}
      </section>
    `;
  }

  function renderMeta() {
    const selectedTiers = state.metaSelectedTiers.length ? state.metaSelectedTiers : [...ALL_RANK_TIERS];
    const totalGamesMap = getTierTotalGamesMap();
    const totalSelectedSamples = selectedTiers.reduce((s, t) => s + (totalGamesMap[t] || 0), 0);
    const styles = ['ALL', '리롤', '운영'];
    const grades = ['ALL', 'S', 'A', 'B'];
    const sortOptions = [
      { id: 'tier', label: '티어 순 (S→B)' },
      { id: 'avg', label: '평균 등수 순' },
      { id: 'top4', label: 'TOP4 확률 순' },
      { id: 'win', label: '1등률 순' },
      { id: 'games', label: '표본(픽률) 순' },
    ];

    let list = state.comps
      .map((c) => ({
        comp: c,
        stat: aggregateCompForTiers(c, selectedTiers, totalGamesMap),
      }))
      .filter((x) => x.stat.games > 0);

    if (state.metaGradeFilter !== 'ALL') list = list.filter((x) => x.stat.tier === state.metaGradeFilter);
    if (state.metaStyle !== 'ALL') list = list.filter((x) => x.comp.style === state.metaStyle);
    if (state.metaItemFilter !== 'ALL') list = list.filter((x) => compMatchesItemFilter(x.comp, state.metaItemFilter));
    const q = state.metaSearch.trim();
    if (q) {
      list = list.filter(({ comp }) => {
        const fields = [
          comp.name,
          comp.enName,
          ...(comp.traits || []),
          ...(comp.tags || []),
          ...(comp.units || []).map((u) => u.name),
          ...(comp.carries || []).flatMap((u) => [u.name, ...(u.items || [])]),
        ];
        return NORM.matchesQuery(fields, q);
      });
    }

    const tierRank = { OP: 0, S: 1, A: 2, B: 3 };
    list.sort((a, b) => {
      if (state.metaSort === 'tier') return (tierRank[a.stat.tier] ?? 9) - (tierRank[b.stat.tier] ?? 9) || a.stat.avgPlace - b.stat.avgPlace;
      if (state.metaSort === 'top4') return b.stat.top4 - a.stat.top4;
      if (state.metaSort === 'win') return b.stat.winRate - a.stat.winRate;
      if (state.metaSort === 'games') return b.stat.games - a.stat.games;
      return a.stat.avgPlace - b.stat.avgPlace;
    });

    const isPreset = (arr) =>
      arr.length === selectedTiers.length && arr.every((t) => selectedTiers.includes(t));

    return `
      <div class="page-hero">
        <div>
          <h1 class="page-title"><span class="page-title-icon">${ICONS.ui('layers')}</span>한국 서버 전 티어 메타 조합 & 삼신기</h1>
          <p class="page-desc">챌린저부터 아이언까지 원하는 티어를 자유롭게 다중 선택해 종합 통계·메인 기물·삼신기 아이템을 확인하세요.</p>
        </div>
        <div class="hero-actions">
          ${isDev() ? `<button class="btn btn-primary" id="addCompBtn" type="button">${ICONS.ui('plus')} 새 덱 추가</button>` : ''}
          <button class="btn btn-cyan" id="refreshMetaBtn" type="button">${ICONS.ui('refresh')} 새로고침</button>
          <a class="btn btn-sm" href="https://lolchess.gg/meta" target="_blank" rel="noopener noreferrer">롤체지지 ${ICONS.ui('external')}</a>
          <a class="btn btn-sm" href="https://www.metatft.com/comps" target="_blank" rel="noopener noreferrer">MetaTFT ${ICONS.ui('external')}</a>
          <a class="btn btn-sm" href="https://tftlabs.gg" target="_blank" rel="noopener noreferrer">TFT Labs ${ICONS.ui('external')}</a>
        </div>
      </div>

      <div class="info-banner">
        <div>
          <strong>한국 서버 전 티어 메타 통계</strong> ·
          선택된 티어 <strong>${selectedTiers.length}개</strong> (${selectedTiers.length === ALL_RANK_TIERS.length ? '전체 티어 종합' : selectedTiers.map((t) => TIER_LABEL[t]).join(', ')}) ·
          종합 표본 <strong>${totalSelectedSamples.toLocaleString()}보드</strong>
        </div>
        <span style="font-size:12px;color:var(--text-muted)">갱신: ${esc(state.metaUpdatedAt)}</span>
      </div>

      <!-- 시작 아이템별 티어덱 빠른 필터 (전체 · 구인수 · 인피 · 보건 · 브루저) -->
      <div class="item-archetype-bar" role="group" aria-label="핵심 아이템별 티어덱 필터">
        ${META_ITEM_FILTERS.map((f) => {
          const ic = f.iconItem ? (NORM.itemObj(f.iconItem)?.icon || '') : '';
          const cnt = state.comps.filter((c) => compMatchesItemFilter(c, f.id)).length;
          const subText = f.sub || `${cnt}개 전체`;
          const iconHtml = f.customIcon === 'bruiser'
            ? `<span class="archetype-bruiser-icon">${BRUISER_EMBLEM_SVG}</span>`
            : ic
              ? `<img src="${esc(ic)}" alt="${esc(f.label)}" data-item-tip="${esc(f.iconItem)}" />`
              : `<span class="archetype-all-icon">★</span>`;
          return `
            <button class="item-archetype-btn ${state.metaItemFilter === f.id ? 'active' : ''}" data-meta-item="${esc(f.id)}" type="button">
              ${iconHtml}
              <div class="archetype-text">
                <strong><span>${esc(f.label)}</span><span class="archetype-cnt">${cnt}</span></strong>
                <small>${esc(subText)}</small>
              </div>
            </button>
          `;
        }).join('')}
      </div>

      <!-- 무난한 연승 빌드업 (4~6렙) · 모든 탭(전체·구인수·인피·보건·브루저) 통합 -->
      ${renderInlineBuildupSection()}

      <!-- 10개 티어(챌린저~아이언) 다중 선택 & 종합 패널 -->
      <section class="tier-selector-panel" aria-label="티어 다중 선택">
        <div class="tier-selector-top">
          <div style="font-size:13.5px;font-weight:800;color:var(--text-main)">
            티어 선택 (복수 선택 시 자동으로 가중 종합 계산)
          </div>
          <div class="tier-presets">
            <button class="chip ${isPreset(ALL_RANK_TIERS) ? 'active' : ''}" data-tier-preset="ALL" type="button">전체 종합 (10)</button>
            <button class="chip ${isPreset(['CHALLENGER','GRANDMASTER','MASTER']) ? 'active' : ''}" data-tier-preset="APEX" type="button">천상계 (챌~마)</button>
            <button class="chip ${isPreset(['CHALLENGER','GRANDMASTER','MASTER','DIAMOND']) ? 'active' : ''}" data-tier-preset="DIA_PLUS" type="button">다이아+</button>
            <button class="chip ${isPreset(['EMERALD','PLATINUM']) ? 'active' : ''}" data-tier-preset="MID" type="button">에메~플래</button>
            <button class="chip ${isPreset(['GOLD','SILVER','BRONZE','IRON']) ? 'active' : ''}" data-tier-preset="LOW" type="button">골드 이하</button>
          </div>
        </div>
        <div class="tier-toggle-grid">
          ${ALL_RANK_TIERS.map((t) => {
            const on = selectedTiers.includes(t);
            const cnt = totalGamesMap[t] || 0;
            return `<button class="tier-toggle-btn ${on ? 'active' : ''}" data-toggle-tier="${t}" type="button">
              <span class="tier-dot" style="background:${TIER_COLORS[t]}"></span>
              <span>${TIER_LABEL[t]}</span>
              <span class="tier-games-mini">${cnt}</span>
            </button>`;
          }).join('')}
        </div>
      </section>

      <div class="toolbar">
        <div class="toolbar-group">
          <div class="chip-row">
            ${grades.map((g) => `<button class="chip ${state.metaGradeFilter === g ? 'active' : ''}" data-meta-grade="${g}" type="button">${g === 'ALL' ? '전체 등급' : g}</button>`).join('')}
          </div>
          <div class="chip-row">
            ${sortOptions.map((s) => `<button class="chip cyan ${state.metaSort === s.id ? 'active' : ''}" data-meta-sort="${s.id}" type="button">${s.label}</button>`).join('')}
          </div>
        </div>
        <div class="toolbar-group">
          <select class="select" id="metaStyleSelect" aria-label="운영 스타일">
            ${styles.map((st) => `<option value="${esc(st)}" ${state.metaStyle === st ? 'selected' : ''}>${st === 'ALL' ? '전체 운영' : st}</option>`).join('')}
          </select>
          <input class="input search-input" id="metaSearchInput" type="search" placeholder="줄임말·기물·아이템 검색 가능! (ex: 모데, 구인수)" value="${esc(state.metaSearch)}" />
        </div>
      </div>

      <div id="metaResults">
      ${list.length ? `
        <div class="comp-list">
          ${list.map(({ comp, stat }) => `
            <article class="comp-card" data-comp-id="${esc(comp.id)}">
              <div class="comp-head">
                <div>
                  <div class="comp-title-row">
                    <span class="grade-badge ${gradeClass(stat.tier)}">${esc(stat.tier)}</span>
                    <h3 class="comp-name">${esc(comp.name)}</h3>
                    ${comp.style ? `<span class="tag tag-gold">${esc(comp.style)}</span>` : ''}
                    <span class="tag">표본 ${stat.games.toLocaleString()}판</span>
                  </div>
                  <div class="comp-tags">
                    ${(comp.traits || []).map((tr) => `<span class="tag tag-cyan">${esc(tr)}</span>`).join('')}
                    ${(comp.tags || []).map((tg) => `<span class="tag tag-violet">${esc(tg)}</span>`).join('')}
                  </div>
                </div>
                <div class="comp-stats">
                  <div class="stat-mini">
                    <div class="stat-mini-label">종합 평균 등수</div>
                    <div class="stat-mini-val gold">${stat.avgPlace.toFixed(2)}</div>
                  </div>
                  <div class="stat-mini">
                    <div class="stat-mini-label">TOP4 확률</div>
                    <div class="stat-mini-val good">${stat.top4.toFixed(1)}%</div>
                  </div>
                  <div class="stat-mini">
                    <div class="stat-mini-label">1등률</div>
                    <div class="stat-mini-val" style="color:var(--cyan)">${stat.winRate.toFixed(1)}%</div>
                  </div>
                  <div class="stat-mini">
                    <div class="stat-mini-label">픽률</div>
                    <div class="stat-mini-val">${stat.pickRate.toFixed(1)}%</div>
                  </div>
                </div>
              </div>

              <div class="carries-row">
                ${(comp.carries || []).map((u) => `
                  <div class="carry-box">
                    <div class="unit-avatar cost-${Number(u.cost) || (window.TFT_SET19 && window.TFT_SET19.costs[u.name]) || 3}">
                      ${window.TFTChampions.find(u.name)?.img ? window.TFTChampions.portrait(u.name, 'small') : esc(u.name.slice(0, 2))}
                      <span class="unit-cost-dot">${Number(u.cost) || (window.TFT_SET19 && window.TFT_SET19.costs[u.name]) || 3}코</span>
                    </div>
                    <div class="carry-info">
                      <div class="carry-name-row">
                        <span class="carry-name">${esc(u.name)}</span>
                        <span class="carry-role">${esc((window.TFT_SET19_INFO && window.TFT_SET19_INFO[u.name]?.main) || u.role || '')}</span>
                      </div>
                      <div class="bis-items">
                        ${(u.items || []).map((it) => `<span class="bis-chip" data-item-tip="${esc(it)}">${ICONS.miniItemDot(it)}<span class="bis-chip-label">${esc(it)}</span></span>`).join('')}
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </article>
          `).join('')}
        </div>
      ` : `<div class="empty-state"><strong>선택한 조건에 맞는 메타 조합이 없어요.</strong>티어나 검색어 필터를 넓혀 보세요.</div>`}
      </div>
    `;
  }

  function openMetaRefreshModal() {
    openModal(
      '한국 서버 10개 티어 메타 새로고침 (Riot API)',
      `
        <div class="cheese-box" style="margin-bottom:14px">
          <div class="cheese-box-label">방법 1 · 내 PC에서 1클릭 실시간 집계 (설치 불필요)</div>
          <ol class="cheese-steps" style="margin-top:6px;line-height:1.75">
            <li><a href="https://developer.riotgames.com/" target="_blank" rel="noopener noreferrer">Riot 개발자 포털</a>에서 TFT API 키를 복사합니다.</li>
            <li>폴더 안의 <strong><code>메타새로고침.bat</code></strong> 을 더블클릭하고 그냥 <strong>Enter</strong> 를 누릅니다.</li>
            <li>한국 서버 <strong>챌린저 → 아이언 10개 티어</strong>의 실제 랭크 게임을 자동 수집해 <code>data/meta.json</code>과 <code>js/meta-live.js</code>를 생성합니다. (약 1~2분 소요)</li>
            <li>완료 후 페이지에서 <strong>F5(새로고침)</strong> 하면 실시간 한국 서버 메타 통계가 반영됩니다!</li>
          </ol>
        </div>

        <div class="cheese-box">
          <div class="cheese-box-label">방법 2 · 배포 사이트(GitHub Pages) 자동 업데이트 & 파일 불러오기</div>
          <p style="margin:4px 0 10px;font-size:13px;color:var(--text-sub)">
            GitHub 저장소에 <code>RIOT_API_KEY</code>를 등록해 두면 <code>scripts/update-meta.mjs</code>가 6시간마다 10개 티어 통계를 자동 갱신합니다.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <button class="btn btn-cyan btn-sm" id="pullRemoteMetaBtn" type="button">${ICONS.ui('refresh')} 서버 meta.json 다시 불러오기</button>
            <label class="btn btn-sm" style="cursor:pointer">
              meta.json 파일 직접 열기
              <input type="file" id="importMetaJsonInput" accept="application/json" style="display:none" />
            </label>
          </div>
        </div>
      `,
      { wide: true }
    );

    document.getElementById('pullRemoteMetaBtn').onclick = async () => {
      const ok = await syncRemoteDataIfAvailable(false);
      if (ok) closeModal();
    };
    document.getElementById('importMetaJsonInput').onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!Array.isArray(parsed.comps) || !parsed.comps.length) throw new Error('empty');
          state.comps = buildAuthoritativeComps(parsed.comps);
          state.metaLive = true;
          state.metaUpdatedAt = parsed.updatedAt || new Date().toLocaleString('ko-KR');
          if (parsed.tierSamples) state.metaTierSamples = parsed.tierSamples;
          if (parsed.itemStats) state.metaItemStats = parsed.itemStats;
          if (parsed.champItemStats) state.metaChampItemStats = parsed.champItemStats;
          closeModal();
          render();
          toast(`한국 서버 ${parsed.comps.length}개 메타 조합 통계를 불러왔습니다!`);
        } catch {
          toast('올바른 meta.json 파일이 아닙니다.');
        }
      };
      reader.readAsText(file, 'utf-8');
    };
  }

  function openCompForm(existingComp = null) {
    if (!isDev()) return;
    const isEdit = Boolean(existingComp);
    const c = existingComp || {
      id: uid('comp'),
      name: '',
      tier: 'A',
      style: '운영',
      targetLevel: 8,
      difficulty: '보통',
      levelTiming: '',
      tags: [],
      buildUpTip: '',
      carries: [],
      units: [],
    };
    const COSTS = (window.TFT_SET19 && window.TFT_SET19.costs) || {};
    const INFO = window.TFT_SET19_INFO || {};
    const deckChampNames = [...new Set([...(c.units || []).map((u) => u.name), ...(c.carries || []).map((u) => u.name)])].filter(Boolean);
    const otherChampNames = Object.keys(COSTS).filter((n) => !deckChampNames.includes(n)).sort((a, b) => a.localeCompare(b, 'ko'));
    const orderedChamps = [...deckChampNames, ...otherChampNames];

    openModal(
      isEdit ? `덱 정보 수정 · ${c.name}` : '새 메타 덱 추가',
      `
        <form id="compEditForm" style="display:flex;flex-direction:column;gap:12px">
          <div class="dev-unit-grid">
            <div class="field">
              <label>덱 이름</label>
              <input class="input" name="name" value="${esc(c.name)}" placeholder="예: 키아나 리롤" required />
            </div>
            <div class="field">
              <label>티어</label>
              <select class="select" name="tier">
                ${['S', 'A', 'B'].map((t) => `<option value="${t}" ${c.tier === t ? 'selected' : ''}>${t} 티어</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label>운영 스타일</label>
              <select class="select" name="style">
                ${['리롤', '운영'].map((s) => `<option value="${s}" ${(c.style === 'Fast 8' || c.style === 'Fast 9' ? '운영' : c.style) === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label>완성 기준 레벨</label>
              <select class="select" name="targetLevel">
                ${[4, 5, 6, 7, 8, 9, 10].map((n) => `<option value="${n}" ${Number(c.targetLevel) === n ? 'selected' : ''}>Lv. ${n}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="field">
            <label>⭐ 핵심 기물 (자동 고정)</label>
            <div style="font-size:12px;color:var(--text-muted);padding:8px 10px;border-radius:8px;background:rgba(15,23,42,0.65);border:1px solid var(--border)">
              덱 완성 레벨 보드 기준으로 <strong>3성 우선 → 장착 아이템 개수 많은 순</strong> 상위 3명이 자동으로 고정 표시됩니다.
            </div>
          </div>
          <div class="field">
            <label>레벨업 / 리롤 타이밍 한줄 요약</label>
            <input class="input" name="levelTiming" value="${esc(c.levelTiming || '')}" placeholder="예: 3-2 6렙 → 7렙 3성 리롤" />
          </div>
          <div class="field">
            <label>핵심 태그 (쉼표로 구분)</label>
            <input class="input" name="tags" value="${esc((c.tags || []).join(', '))}" placeholder="예: 구인수 필수, 연승 빌드업" />
          </div>
          <div class="field">
            <label>각 보는 법 · 핵심 팁 설명</label>
            <textarea class="textarea" name="buildUpTip" rows="5" placeholder="각 보는 법, 운영 팁을 자유롭게 적어 주세요.">${esc(c.buildUpTip || '')}</textarea>
          </div>
          <div class="form-actions">
            <button class="btn" type="button" id="cancelCompFormBtn">취소</button>
            <button class="btn btn-primary" type="submit">${isEdit ? '수정 저장' : '덱 생성 후 배치 편집'}</button>
          </div>
        </form>
      `
    );
    document.getElementById('cancelCompFormBtn').onclick = () => {
      if (isEdit) openCompDetail(c.id);
      else closeModal();
    };
    document.getElementById('compEditForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const patch = {
        name: String(fd.get('name') || '').trim(),
        tier: String(fd.get('tier') || 'A'),
        style: String(fd.get('style') || '운영'),
        targetLevel: Number(fd.get('targetLevel')) || 8,
        levelTiming: String(fd.get('levelTiming') || '').trim(),
        tags: String(fd.get('tags') || '').split(',').map((s) => s.trim()).filter(Boolean),
        buildUpTip: String(fd.get('buildUpTip') || '').trim(),
      };
      if (!patch.name) return;
      if (isEdit) {
        Object.assign(existingComp, patch);
        existingComp.carries = computeFixedCarries(existingComp);
        persistCompsForDev();
        render();
        openCompDetail(existingComp.id);
        toast('덱 정보를 수정했습니다.');
      } else {
        const created = ensureCompByTier(NORM.normalizeComp({ ...c, ...patch }));
        created.carries = computeFixedCarries(created);
        state.comps.unshift(created);
        persistCompsForDev();
        render();
        openCompDetail(created.id, created.targetLevel);
        toast('새 덱을 추가했습니다. 말판 칸을 눌러 기물을 배치해 보세요!');
      }
    };
  }

  function openCompDetail(compId, activeLevel = null, devSel = null) {
    const comp = state.comps.find((c) => c.id === compId);
    if (!comp) return;
    const levels = comp.levelBoards || NORM.buildLevelBoards(comp).levels;
    const defaultLv = Number(comp.targetLevel) || 8;
    const lv = activeLevel && levels[activeLevel] ? activeLevel : (levels[defaultLv] ? defaultLv : 8);
    const placed = levels[lv] || [];
    const boardTraits = NORM.calcBoardTraits(placed);
    const seraForm = placed.some((u) => u.name === '세라핀') && NORM.getSeraphineForm ? NORM.getSeraphineForm(placed) : null;
    const sonaForm = placed.some((u) => u.name === '소나') && NORM.getSonaBandForm ? NORM.getSonaBandForm(placed) : null;
    const targetBoard = levels[defaultLv] || placed;
    const itemHolders = targetBoard.filter((u) => Array.isArray(u.items) && u.items.length);
    const totalComps = NORM.calcTotalComponents(itemHolders.length ? itemHolders : comp.carries);
    const INFO = window.TFT_SET19_INFO || {};
    const PICS = window.TFT_PORTRAITS || {};
    const TRAIT_ICONS = window.TFT_TRAIT_ICONS || {};
    const devOn = isDev();
    const specialHexes = NORM.computeSpecialHexes ? NORM.computeSpecialHexes(placed, comp, lv >= defaultLv, lv) : [];

    /* 4x7 실제 TFT 육각형 그리드 렌더링 (짝수/홀수 행 지그재그 오프셋 + 특수 소환물/악기/분신 표시) */
    const rowsHtml = [0, 1, 2, 3].map((r) => {
      const cells = [0, 1, 2, 3, 4, 5, 6].map((c) => {
        const u = placed.find((x) => x.row === r && x.col === c);
        const isSelected = devOn && devSel && devSel.row === r && devSel.col === c;
        if (!u) {
          const sp = specialHexes.find((x) => x.row === r && x.col === c);
          if (sp) {
            const spImg = sp.type === 'rakan_clone'
              ? (PICS['라칸'] || '')
              : sp.type === 'beach_inst'
                ? (TRAIT_ICONS['비치 팝'] || '')
                : 'img/rock-idol.png';
            const spBadge = sp.type === 'rakan_clone' ? '분신' : sp.type === 'beach_inst' ? '악기' : '락 시너지';
            const spImgCls = sp.type === 'rakan_clone'
              ? 'hex-portrait clone-portrait'
              : sp.type === 'rock_idol'
                ? 'hex-portrait'
                : 'hex-special-icon';
            return `
              <div class="hex-slot special special-${esc(sp.type)} ${devOn ? 'dev-editable' : ''} ${isSelected ? 'dev-selected' : ''}" ${devOn ? 'draggable="true"' : ''} data-hex-r="${r}" data-hex-c="${c}" title="${esc(sp.tip || sp.label)}">
                <div class="hex-special-tag">${spBadge}</div>
                <div class="hex-shape">
                  <div class="hex-shape-inner">
                    ${spImg ? `<img class="${spImgCls}" src="${esc(spImg)}" alt="${esc(sp.label)}" loading="lazy" />` : ''}
                    <div class="hex-champ-name">${esc(sp.label)}</div>
                  </div>
                </div>
              </div>
            `;
          }
          return `<div class="hex-slot ${devOn ? 'dev-editable' : ''} ${isSelected ? 'dev-selected' : ''}" data-hex-r="${r}" data-hex-c="${c}"><div class="hex-shape"><div class="hex-shape-inner">${devOn ? '<span style="font-size:15px;color:rgba(148,163,184,0.28)">+</span>' : ''}</div></div></div>`;
        }
        const isSera = u.name === '세라핀' && seraForm;
        const isSona = u.name === '소나' && sonaForm;
        const imgUrl = isSera
          ? (seraForm.img || PICS[u.name] || '')
          : isSona
            ? (sonaForm.img || PICS[u.name] || '')
            : (PICS[u.name] || '');
        const fallbackSrc = isSera ? (seraForm.fallback || '') : (isSona ? (PICS['소나'] || '') : '');
        const fallbackAttr = fallbackSrc ? ` onerror="this.onerror=null;this.src='${esc(fallbackSrc)}'"` : '';
        const isLocked = Boolean(INFO[u.name]?.unlock);
        const stars = '★'.repeat(u.stars || 2);
        const itemsHtml = (u.items || []).slice(0, 3).map((itName) => {
          const itObj = NORM.itemObj(itName);
          return itObj?.icon
            ? `<img class="hex-item-img" src="${esc(itObj.icon)}" alt="${esc(itName)}" data-item-tip="${esc(itName)}" />`
            : '';
        }).join('');
        return `
          <div class="hex-slot occupied cost-${u.cost} ${devOn ? 'dev-editable' : ''} ${isSelected ? 'dev-selected' : ''}" ${devOn ? 'draggable="true"' : ''} data-hex-r="${r}" data-hex-c="${c}" data-champ="${esc(u.name)}" ${isSera ? `data-seraphine-stage="${esc(seraForm.key)}"` : ''} ${isSona && sonaForm.band ? `data-sona-band="${esc(sonaForm.band)}"` : ''} tabindex="0">
            <div class="hex-stars star-${u.stars || 2}">${stars}</div>
            ${isLocked ? '<div class="hex-lock" title="해금 기물">🔒</div>' : ''}
            <div class="hex-shape">
              <div class="hex-shape-inner">
                ${imgUrl ? `<img class="hex-portrait" src="${esc(imgUrl)}" alt="${esc(u.name)}" loading="lazy"${fallbackAttr} />` : ''}
                <div class="hex-champ-name">${esc(u.name.replace(/\s*\(.*?\)/g, ''))}</div>
              </div>
            </div>
            ${itemsHtml ? `<div class="hex-items">${itemsHtml}</div>` : ''}
          </div>
        `;
      }).join('');
      return `<div class="hex-row ${r % 2 === 1 ? 'offset' : ''}">${cells}</div>`;
    }).join('');

    /* 개발자 모드: 선택된 칸의 비주얼 이미지 기물·아이템 피커 (특수 소환물 선택 시 이동 안내) */
    let devEditorHtml = '';
    if (devOn && devSel) {
      const selUnit = placed.find((x) => x.row === devSel.row && x.col === devSel.col);
      const selSpecial = !selUnit ? specialHexes.find((x) => x.row === devSel.row && x.col === devSel.col) : null;
      if (selSpecial) {
        devEditorHtml = `
          <div class="dev-unit-editor" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap">
            <strong style="font-size:13px;color:#fdba74">
              🛠 ${esc(selSpecial.label)} 선택됨 (${devSel.row + 1}열 ${devSel.col + 1}번 칸) — 이동할 다른 칸을 클릭하면 즉시 위치가 바뀝니다!
            </strong>
            <button class="btn btn-sm" type="button" id="closeDevUnitEditor">선택 해제</button>
          </div>
        `;
      } else {
        devEditorHtml = buildDevVisualPickerHtml(Boolean(selUnit), 'devVisualPicker');
      }
    }

    /* 이 조합에 포함된 해금 기물 자동 추출 */
    const unlockUnits = [...new Set([...placed.map((u) => u.name), ...(comp.carries || []).map((u) => u.name)])]
      .filter((n) => INFO[n]?.unlock);

    const body = `
      <div class="comp-builder-layout">
        <!-- 좌측: 현재 레벨 활성 시너지 (인게임 아이콘 + 등급별 색상) -->
        <aside class="synergy-col" aria-label="활성 시너지">
          ${boardTraits.map((t) => {
            const tierCls = t.tierStyle || (t.active ? 'bronze' : 'inactive');
            const bpHtml = !t.active
              ? `<span>${t.count}/${t.breakpoints[0]}</span>`
              : t.breakpoints.map((bp, idx) => {
                  const hit = t.count >= bp && (idx === t.breakpoints.length - 1 || t.count < t.breakpoints[idx + 1]);
                  return `${idx > 0 ? '<span>▸</span>' : ''}<span class="${hit ? 'bp-on' : ''}">${bp}</span>`;
                }).join('');
            return `
              <div class="synergy-pill ${t.active ? 'active' : 'inactive'} tier-${esc(tierCls)}" data-synergy-tip="${esc(t.name)}">
                <div class="synergy-hex-wrap">
                  <div class="synergy-hex-inner">
                    ${t.icon ? `<img class="synergy-hex-icon" src="${esc(t.icon)}" alt="${esc(t.name)}" loading="lazy" />` : `<span style="font-size:11px;font-weight:800">${t.count}</span>`}
                  </div>
                </div>
                ${t.active ? `<div class="synergy-count-box">${t.count}</div>` : ''}
                <div class="synergy-info">
                  <div class="synergy-name">${esc(t.name)}</div>
                  <div class="synergy-bps">${bpHtml}</div>
                </div>
              </div>
            `;
          }).join('')}
        </aside>

        <!-- 중앙: 실제 4x7 육각형 말판 + Lv.4 ~ Lv.10 탭 -->
        <section class="hex-center-col">
          ${devOn ? `
            <div class="dev-edit-bar">
              <span>🛠 <strong>개발자 편집</strong>: 드래그로 이동·교체 / 칸 클릭 → 기물·아이템 편집</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                ${lv === defaultLv
                  ? `<span class="tag tag-gold" style="align-self:center">⭐ 덱 완성 레벨 (Lv.${lv})</span>`
                  : `<button class="btn btn-sm" id="devSetTargetLvBtn" type="button" style="border-color:rgba(240,192,90,0.55);color:var(--gold)">⭐ Lv.${lv} 완성 레벨 지정</button>`}
                <button class="btn btn-sm" id="devCopyLevelBtn" type="button" title="현재 레벨의 기물·아이템·배치를 복사합니다">📋 이 레벨 복사</button>
                <button class="btn btn-sm" id="devPasteLevelBtn" type="button" ${state.devBoardClipboard ? '' : 'disabled style="opacity:0.45;cursor:not-allowed"'} title="${state.devBoardClipboard ? esc(`${state.devBoardClipboard.compName} Lv.${state.devBoardClipboard.fromLv} 보드 붙여넣기`) : '먼저 다른 레벨에서 복사를 눌러주세요'}">📥 ${state.devBoardClipboard ? `Lv.${state.devBoardClipboard.fromLv} 붙여넣기` : '붙여넣기'}</button>
                <button class="btn btn-sm" id="devSyncAllLevelsBtn" type="button" title="덱 완성 레벨의 기물·삼신기·배치를 기준으로 나머지 Lv.4~10 조합을 자동 재구성합니다">🔄 완성 덱 기준 전 레벨 재설정</button>
                <button class="btn btn-sm btn-cyan" id="devEditCompInfoBtn" type="button">✎ 덱 정보·팁 수정</button>
                <button class="btn btn-sm btn-danger" id="devDeleteCompBtn" type="button">삭제</button>
              </div>
            </div>
          ` : ''}
          <div class="hex-board-stage">${rowsHtml}</div>
          ${devEditorHtml}
          <div class="level-tabs-bar" role="tablist" aria-label="레벨별 배치 선택">
            ${[4, 5, 6, 7, 8, 9, 10].map((n) => `
              <button class="level-tab-btn ${lv === n ? 'active' : ''} ${n === defaultLv ? 'is-target-lv' : ''}" data-comp-lv="${n}" type="button" ${n === defaultLv ? 'title="덱 완성 레벨"' : ''}>
                Lv. ${n}
              </button>
            `).join('')}
          </div>
          ${comp.buildUpTip ? `
            <div class="side-panel-box" style="width:100%">
              <div class="side-panel-title">
                <span>각 보는 법 · 핵심 팁</span>
                <span style="color:var(--cyan);font-weight:600">${esc(comp.levelTiming || 'Lv. ' + lv)}</span>
              </div>
              ${(comp.tags || []).length ? `<div class="chip-row" style="margin-bottom:8px">${comp.tags.map((tg) => `<span class="tag tag-violet">${esc(tg)}</span>`).join('')}</div>` : ''}
              <div style="font-size:12.5px;color:var(--text-sub);line-height:1.65;white-space:pre-line">${esc(comp.buildUpTip)}</div>
            </div>
          ` : ''}
        </section>

        <!-- 우측: 총 필요한 조합 아이템 수 + 해금 방법 -->
        <aside class="comp-side-col">
          <div class="side-panel-box">
            <div class="side-panel-title">
              <span>총 필요한 조합 아이템</span>
              <span style="color:var(--text-muted);font-weight:600">총 ${totalComps.reduce((s, x) => s + x.count, 0)}개</span>
            </div>
            ${totalComps.length ? `
              <div class="comp-count-grid">
                ${totalComps.map((c) => `
                  <div class="comp-count-chip" data-item-tip="${esc(c.name)}">
                    ${c.icon ? `<img src="${esc(c.icon)}" alt="${esc(c.name)}" />` : `<span style="font-size:10px">${esc(c.name.slice(0, 2))}</span>`}
                    <span class="comp-count-num">${c.count}</span>
                  </div>
                `).join('')}
              </div>
            ` : '<div style="font-size:12px;color:var(--text-muted)">유물/특수 아이템 위주 구성</div>'}
          </div>

          ${unlockUnits.length ? `
            <div class="side-panel-box">
              <div class="side-panel-title"><span>🔒 해금 방법</span></div>
              ${unlockUnits.map((uName) => `
                <div class="unlock-guide-row">
                  ${window.TFTChampions.portrait(uName, 'small')}
                  <div style="min-width:0;flex:1">
                    <div style="font-weight:800;color:var(--gold);margin-bottom:2px">${esc(uName)}</div>
                    <div class="unlock-inline-wrap" style="font-size:11.5px;color:var(--text-sub);line-height:1.45">${window.TFTChampions.formatUnlock(INFO[uName].unlock)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </aside>
      </div>
    `;

    openModal(`${comp.name} · Lv.${lv} 배치 (완성 Lv.${defaultLv})`, body, { xl: true });

    document.querySelectorAll('[data-comp-lv]').forEach((btn) => {
      btn.onclick = () => openCompDetail(compId, Number(btn.dataset.compLv), null);
    });

    if (devOn) {
      const saveBoardMut = (newBoard) => {
        comp.levelBoards = { ...(comp.levelBoards || {}), [lv]: newBoard };
        comp.customLevelBoards = { ...(comp.customLevelBoards || {}), [lv]: newBoard };
        if (lv === defaultLv) {
          comp.units = newBoard.map((u) => ({
            name: u.name,
            row: u.row,
            col: u.col,
            stars: u.stars || 2,
            items: u.items || [],
          }));
          comp.board = newBoard;
          const activeTr = NORM.calcBoardTraits(newBoard).filter((t) => t.active).map((t) => t.name);
          if (activeTr.length) comp.traits = activeTr.slice(0, 6);
        }
        /* 대표 레벨 기준 [3성 -> 아이템 개수] 순으로 핵심 기물 3명 항상 고정 */
        comp.carries = computeFixedCarries(comp);
        persistCompsForDev();
        render();
      };

      const setTargetLvBtn = document.getElementById('devSetTargetLvBtn');
      if (setTargetLvBtn) {
        setTargetLvBtn.onclick = () => {
          comp.targetLevel = lv;
          saveBoardMut(placed.map((u) => ({ ...u })));
          openCompDetail(compId, lv, devSel);
          toast(`'${comp.name}'의 덱 완성 레벨을 Lv.${lv}로 변경했습니다!`);
        };
      }

      const copyLvBtn = document.getElementById('devCopyLevelBtn');
      if (copyLvBtn) {
        copyLvBtn.onclick = () => {
          state.devBoardClipboard = {
            compName: comp.name,
            fromLv: lv,
            units: placed.map((u) => ({ ...u, items: [...(u.items || [])] })),
            specialHexes: specialHexes.map((s) => ({ type: s.type, label: s.label, row: s.row, col: s.col })),
          };
          openCompDetail(compId, lv, null);
          toast(`${comp.name} Lv.${lv} 보드(${placed.length}명)를 복사했습니다! 다른 레벨에서 '붙여넣기'를 누르세요.`);
        };
      }

      const pasteLvBtn = document.getElementById('devPasteLevelBtn');
      if (pasteLvBtn && state.devBoardClipboard) {
        pasteLvBtn.onclick = () => {
          const clip = state.devBoardClipboard;
          const pastedUnits = clip.units.map((u) => ({ ...u, items: [...(u.items || [])] }));
          if (clip.specialHexes && clip.specialHexes.length) {
            const pastedSp = clip.specialHexes.map((s) => ({ ...s }));
            comp.customSpecialHexes = { ...(comp.customSpecialHexes || {}), [lv]: pastedSp };
            if (lv === defaultLv) comp.specialHexes = pastedSp;
          }
          saveBoardMut(pastedUnits);
          openCompDetail(compId, lv, null);
          toast(`Lv.${clip.fromLv} 보드를 Lv.${lv}에 붙여넣었습니다!`);
        };
      }

      const syncAllLvBtn = document.getElementById('devSyncAllLevelsBtn');
      if (syncAllLvBtn) {
        syncAllLvBtn.onclick = () => {
          if (!confirm(`덱 완성 레벨(Lv.${defaultLv})의 기물·아이템·배치를 기준으로\n나머지 Lv.4~10 조합을 모두 새로 자동 구성할까요?`)) return;
          const repBoard = (levels[defaultLv] || placed).map((u) => ({ ...u, items: [...(u.items || [])] }));
          comp.units = repBoard.map((u) => ({
            name: u.name,
            row: u.row,
            col: u.col,
            stars: u.stars || 2,
            items: u.items || [],
          }));
          comp.carries = computeFixedCarries(comp);
          const rebuilt = NORM.buildLevelBoards(comp);
          rebuilt.levels[defaultLv] = repBoard;
          comp.levelBoards = rebuilt.levels;
          comp.customLevelBoards = { [defaultLv]: repBoard };
          if (comp.specialHexes) {
            comp.customSpecialHexes = { [defaultLv]: [...comp.specialHexes] };
          } else {
            comp.customSpecialHexes = null;
          }
          comp.board = repBoard;
          comp.carries = computeFixedCarries(comp);
          const activeTr = NORM.calcBoardTraits(repBoard).filter((t) => t.active).map((t) => t.name);
          if (activeTr.length) comp.traits = activeTr.slice(0, 6);
          persistCompsForDev();
          render();
          openCompDetail(compId, lv, null);
          toast(`덱 완성 레벨(Lv.${defaultLv}) 기준으로 Lv.4~10 전체 조합을 재설정했습니다!`);
        };
      }

      const editInfoBtn = document.getElementById('devEditCompInfoBtn');
      if (editInfoBtn) editInfoBtn.onclick = () => openCompForm(comp);

      const delCompBtn = document.getElementById('devDeleteCompBtn');
      if (delCompBtn) {
        delCompBtn.onclick = () => {
          if (!confirm(`'${comp.name}' 덱을 목록에서 삭제할까요?`)) return;
          state.comps = state.comps.filter((x) => x.id !== comp.id);
          persistCompsForDev();
          closeModal();
          render();
          toast('덱을 삭제했습니다.');
        };
      }

      /* 공통 이동/교체 헬퍼 (드래그 앤 드롭 시 편집창 안 띄움, 클릭 이동 시 선택 유지) */
      const moveHexContent = (fromR, fromC, toR, toC, keepEditorOpen = false) => {
        if (fromR === toR && fromC === toC) return false;
        const nextSel = keepEditorOpen ? { row: toR, col: toC } : null;
        const src = placed.find((x) => x.row === fromR && x.col === fromC);
        const srcSp = !src ? specialHexes.find((x) => x.row === fromR && x.col === fromC) : null;
        if (srcSp) {
          const nextSp = specialHexes.map((s) => ({ type: s.type, label: s.label, row: s.row, col: s.col }));
          const movingSp = nextSp.find((s) => s.row === fromR && s.col === fromC);
          const targetSp = nextSp.find((s) => s.row === toR && s.col === toC);
          const targetUnit = placed.find((u) => u.row === toR && u.col === toC);
          if (targetSp) {
            targetSp.row = fromR;
            targetSp.col = fromC;
          }
          if (targetUnit) {
            const nextBoard = placed.map((u) =>
              u.row === toR && u.col === toC ? { ...u, row: fromR, col: fromC } : { ...u }
            );
            saveBoardMut(nextBoard);
          }
          if (movingSp) {
            movingSp.row = toR;
            movingSp.col = toC;
          }
          comp.customSpecialHexes = { ...(comp.customSpecialHexes || {}), [lv]: nextSp };
          if (lv === defaultLv) comp.specialHexes = nextSp;
          persistCompsForDev();
          openCompDetail(compId, lv, nextSel);
          toast(`${srcSp.label} 위치를 이동했습니다.`);
          return true;
        }
        if (src) {
          const nextBoard = placed.map((u) => ({ ...u }));
          const sObj = nextBoard.find((x) => x.row === fromR && x.col === fromC);
          const tObj = nextBoard.find((x) => x.row === toR && x.col === toC);
          const tSp = specialHexes.find((s) => s.row === toR && s.col === toC);
          if (tObj) {
            tObj.row = fromR;
            tObj.col = fromC;
          }
          if (tSp) {
            const nextSp = specialHexes.map((s) =>
              s.row === toR && s.col === toC
                ? { type: s.type, label: s.label, row: fromR, col: fromC }
                : { type: s.type, label: s.label, row: s.row, col: s.col }
            );
            comp.customSpecialHexes = { ...(comp.customSpecialHexes || {}), [lv]: nextSp };
            if (lv === defaultLv) comp.specialHexes = nextSp;
          }
          sObj.row = toR;
          sObj.col = toC;
          saveBoardMut(nextBoard);
          openCompDetail(compId, lv, nextSel);
          toast('배치 위치를 변경했습니다.');
          return true;
        }
        return false;
      };

      /* 육각형 칸 드래그 앤 드롭 + 클릭 선택/이동 */
      let dragSrc = null;
      document.querySelectorAll('[data-hex-r]').forEach((el) => {
        const r = Number(el.dataset.hexR);
        const c = Number(el.dataset.hexC);

        el.ondragstart = (e) => {
          dragSrc = { row: r, col: c };
          el.classList.add('hex-dragging');
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', `${r},${c}`);
          }
        };
        el.ondragend = () => {
          dragSrc = null;
          el.classList.remove('hex-dragging');
          document.querySelectorAll('.hex-drop-over').forEach((x) => x.classList.remove('hex-drop-over'));
        };
        el.ondragover = (e) => {
          e.preventDefault();
          if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
          el.classList.add('hex-drop-over');
        };
        el.ondragleave = () => {
          el.classList.remove('hex-drop-over');
        };
        el.ondrop = (e) => {
          e.preventDefault();
          el.classList.remove('hex-drop-over');
          let from = dragSrc;
          if (!from && e.dataTransfer) {
            const raw = e.dataTransfer.getData('text/plain');
            const m = raw && raw.match(/^(\d+),(\d+)$/);
            if (m) from = { row: Number(m[1]), col: Number(m[2]) };
          }
          if (from) moveHexContent(from.row, from.col, r, c, false);
        };
        el.onclick = () => {
          if (devSel && (devSel.row !== r || devSel.col !== c)) {
            if (moveHexContent(devSel.row, devSel.col, r, c, false)) return;
          }
          openCompDetail(compId, lv, { row: r, col: c });
        };
      });

      const closeEd = document.getElementById('closeDevUnitEditor');
      if (closeEd) closeEd.onclick = () => openCompDetail(compId, lv, null);

      /* 비주얼 기물·아이템 통합 피커 마운트 */
      if (devSel) {
        mountDevVisualPicker({
          containerId: 'devVisualPicker',
          sel: devSel,
          placed,
          onClose: () => openCompDetail(compId, lv, null),
          onRemove: () => {
            const nextBoard = placed.filter((x) => !(x.row === devSel.row && x.col === devSel.col));
            saveBoardMut(nextBoard);
            openCompDetail(compId, lv, null);
            toast('기물을 제거했습니다.');
          },
          onSave: (unitObj) => {
            const nextBoard = placed.filter((x) => !(x.row === devSel.row && x.col === devSel.col));
            nextBoard.push(unitObj);
            saveBoardMut(nextBoard);
            openCompDetail(compId, lv, null);
            toast(`${unitObj.name} 기물/아이템을 저장했습니다.`);
          },
        });
      }
    }
  }

  /* =========================================================
     3. 아이템 도감 (TierMaker 스타일 티어표 메인 + 이미지 조합식·대표챔피언 + 커서 툴팁)
     ========================================================= */
  const ITEM_TIERS_ORDER = ['S', 'A+', 'A', 'B', 'C', 'D'];
  const ITEM_TIER_CSS = { 'S': 'tier-S', 'A+': 'tier-Aplus', 'A': 'tier-A', 'B': 'tier-B', 'C': 'tier-C', 'D': 'tier-D' };

  function calcItemGradeFromDelta(delta) {
    if (delta <= -0.25) return 'S';
    if (delta <= -0.12) return 'A+';
    if (delta <= 0.00) return 'A';
    if (delta <= 0.14) return 'B';
    if (delta <= 0.28) return 'C';
    return 'D';
  }

  function formatDelta(d) {
    if (typeof d !== 'number' || Number.isNaN(d)) return '';
    return (d > 0 ? '+' : '') + d.toFixed(2);
  }

  function findLiveItemStat(it) {
    const map = state.metaItemStats;
    if (!map) return null;
    /* 직접 키 매칭 + DA_* 등 영문 API 코드가 남아있는 통계까지 공식 한글 아이템명으로 자동 합산 */
    let games = 0;
    let sumPlace = 0;
    let top4Count = 0;
    let deltaWeighted = 0;
    let deltaGames = 0;
    let topChamps = [];
    Object.entries(map).forEach(([k, st]) => {
      if (!st || !st.games) return;
      if (k === it.name || k === it.id || NORM.itemName(k) === it.name) {
        const g = Number(st.games) || 0;
        games += g;
        sumPlace += typeof st.sumPlace === 'number' ? st.sumPlace : (Number(st.avgPlace) || 4.5) * g;
        top4Count += Number(st.top4Count) || 0;
        if (typeof st.delta === 'number') {
          deltaWeighted += st.delta * g;
          deltaGames += g;
        }
        if (Array.isArray(st.topChamps) && st.topChamps.length > topChamps.length) {
          topChamps = st.topChamps.map((cn) => NORM.championName(cn) || cn);
        }
      }
    });
    if (!games) return null;
    return {
      games,
      sumPlace,
      avgPlace: sumPlace / games,
      top4Count,
      delta: deltaGames > 0 ? deltaWeighted / deltaGames : ((sumPlace / games - 4.5) * games) / (games + 15),
      topChamps,
    };
  }

  function resolveItemWithLiveStats(it) {
    const live = findLiveItemStat(it);
    if (live && live.games >= 5) {
      const avg = typeof live.avgPlace === 'number' ? live.avgPlace : live.sumPlace / live.games;
      const top4 = (live.top4Count / live.games) * 100;
      const hasDelta = typeof live.delta === 'number';
      const delta = hasDelta ? live.delta : ((avg - 4.5) * live.games) / (live.games + 15);
      const liveChamps = Array.isArray(live.topChamps) && live.topChamps.length ? live.topChamps : it.fit;
      return {
        ...it,
        effectiveTier: calcItemGradeFromDelta(delta),
        liveAvg: avg,
        liveDelta: delta,
        liveTop4: top4,
        liveGames: live.games,
        effectiveFit: liveChamps,
        isLiveStat: true,
      };
    }
    const baseTier = ITEM_TIERS_ORDER.includes(it.tier) ? it.tier : (it.tier === 'S+' ? 'S' : 'B');
    return {
      ...it,
      effectiveTier: baseTier,
      liveAvg: null,
      liveDelta: null,
      liveTop4: null,
      liveGames: live?.games || 0,
      effectiveFit: it.fit || [],
      isLiveStat: false,
    };
  }

  /* 챔피언별 Riot API 실시간 승률(Place Delta) 기반 추천 완성 아이템 5개 반환 (역할군 가중치 제거) */
  window.TFTGetChampBestItems = function (champName) {
    const cn = NORM.championName(champName) || champName;
    if (!cn) return [];

    const normals = state.items
      .filter((it) => !it.hidden && it.category === 'normal' && it.icon && !/^전략가의 /.test(it.name))
      .map(resolveItemWithLiveStats);
    const normalByName = new Map(normals.map((it) => [it.name, it]));

    const picked = [];
    const seen = new Set();
    const pushItem = (rawName, liveDelta = null) => {
      if (picked.length >= 5) return;
      const k = NORM.itemName(rawName);
      if (!k || seen.has(k)) return;
      const obj = normalByName.get(k);
      if (!obj) return;
      seen.add(k);
      picked.push({
        name: obj.name,
        icon: obj.icon,
        delta: typeof liveDelta === 'number' ? liveDelta : (obj.isLiveStat ? obj.liveDelta : null),
      });
    };

    /* 1순위: Riot API 실시간 챔피언별 장착 아이템 승률(Place Delta) 통계 (champItemStats) */
    const rawChampStats = state.metaChampItemStats && (state.metaChampItemStats[cn] || null);
    if (Array.isArray(rawChampStats) && rawChampStats.length) {
      [...rawChampStats]
        .sort((a, b) => (a.delta ?? 9) - (b.delta ?? 9) || (b.games || 0) - (a.games || 0))
        .forEach((row) => pushItem(row.item || row.name, typeof row.delta === 'number' ? row.delta : null));
    }

    /* 2순위: Riot API 실시간 아이템별 대표 챔피언(itemStats.topChamps)에 해당 챔피언이 포함된 완성 아이템 (승률 높은 순) */
    if (picked.length < 5) {
      const apiTopMatches = normals
        .filter((it) => it.isLiveStat && (it.effectiveFit || []).some((f) => (NORM.championName(f) || f) === cn))
        .sort((a, b) => (a.liveDelta ?? 9) - (b.liveDelta ?? 9));
      apiTopMatches.forEach((it) => pushItem(it.name, it.liveDelta));
    }

    /* 3순위: 메타 덱 · 연승 빌드업 · 실시간 수집 덱 · 공식 추천 챔피언(it.fit)에 실제 매칭된 아이템 (승률 높은 순, 역할군 추정 없음) */
    if (picked.length < 5) {
      const deckCounts = {};
      const addDeckItem = (itName, weight = 1) => {
        const k = NORM.itemName(itName);
        if (k && normalByName.has(k)) deckCounts[k] = (deckCounts[k] || 0) + weight;
      };
      (state.comps || []).forEach((comp) => {
        const targetBoard = (comp.levelBoards && comp.levelBoards[comp.targetLevel || 8]) || comp.units || [];
        targetBoard.forEach((u) => {
          if (u.name === cn && Array.isArray(u.items)) u.items.forEach((it) => addDeckItem(it, 2));
        });
        (comp.carries || []).forEach((u) => {
          if (u.name === cn && Array.isArray(u.items)) u.items.forEach((it) => addDeckItem(it, 2));
        });
      });
      (WIN_STREAK_BUILDUPS || []).forEach((b) => {
        (b.units || []).forEach((u) => {
          if (u.name === cn && Array.isArray(u.items)) u.items.forEach((it) => addDeckItem(it, 2));
        });
      });
      if (liveMetaSeed && Array.isArray(liveMetaSeed.comps)) {
        liveMetaSeed.comps.forEach((lc) => {
          (lc.carries || []).forEach((u) => {
            if ((NORM.championName(u.name) || u.name) === cn && Array.isArray(u.items)) {
              u.items.forEach((it) => addDeckItem(it, 3));
            }
          });
        });
      }
      normals.forEach((it) => {
        if ((it.fit || []).some((f) => (NORM.championName(f) || f) === cn)) {
          addDeckItem(it.name, 1);
        }
      });

      const candidates = Object.keys(deckCounts)
        .filter((k) => !seen.has(k))
        .map((k) => ({ it: normalByName.get(k), cnt: deckCounts[k] }))
        .filter((x) => x.it)
        .sort((a, b) =>
          (a.it.isLiveStat && b.it.isLiveStat
            ? (a.it.liveDelta - b.it.liveDelta)
            : (b.cnt - a.cnt)) ||
          (a.it.liveDelta ?? 9) - (b.it.liveDelta ?? 9)
        );
      candidates.forEach((x) => pushItem(x.it.name, x.it.isLiveStat ? x.it.liveDelta : null));
    }

    return picked;
  };

  function renderRecipeVisual(recipe) {
    if (!recipe || !recipe.length) return '';
    return `<div class="recipe-visual">${recipe.map((partName, idx) => {
      const found = state.items.find((x) => x.name === partName);
      const imgUrl = found?.icon || '';
      const plus = idx > 0 ? '<span style="color:var(--gold);font-weight:900">+</span>' : '';
      return `${plus}<span class="recipe-part">${imgUrl ? `<img src="${esc(imgUrl)}" alt="${esc(partName)}" loading="lazy" />` : ''}<span>${esc(partName)}</span></span>`;
    }).join('')}</div>`;
  }

  function renderFitChampsVisual(champs) {
    const INFO = window.TFT_SET19_INFO || {};
    const rawList = Array.isArray(champs) ? champs.filter(Boolean) : [];
    const seen = new Set();
    const list = [];
    rawList.forEach((raw) => {
      const resolved = NORM.championName(raw) || raw;
      if (!resolved || seen.has(resolved)) return;
      seen.add(resolved);
      list.push(resolved);
    });
    const finalList = list.slice(0, 4);
    if (!finalList.length) return '';
    return `<div class="fit-champs-visual">${finalList.map((cName) => {
      const isLocked = Boolean(INFO[cName]?.unlock);
      return `
        <span class="fit-champ-chip">
          ${window.TFTChampions.portrait(cName, 'small no-lock')}
          <span>${esc(cName)}</span>${isLocked ? '<span class="fit-champ-lock" title="해금 기물">🔒</span>' : ''}
        </span>
      `;
    }).join('')}</div>`;
  }

  function renderItemTooltipHtml(it) {
    const catLabel = { normal: '완성', emblem: '상징', radiant: '찬란한', artifact: '유물', component: '조합 재료' };
    return `
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
        ${ICONS.itemEmblem(it)}
        <div style="min-width:0;flex:1">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <strong style="font-size:15px">${esc(it.name)}</strong>
            <span class="grade-badge ${gradeClass(it.effectiveTier)}" style="height:22px;font-size:11.5px">${esc(it.effectiveTier)}</span>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">
            <span class="tag tag-cyan">${catLabel[it.category] || it.category}</span>
            <span class="tag">${esc(it.role)}</span>
          </div>
        </div>
      </div>
      ${it.isLiveStat ? `
        <div style="display:flex;gap:8px;flex-wrap:wrap;padding:7px 10px;border-radius:8px;background:rgba(52,211,153,0.1);border:1px solid rgba(52,211,153,0.28);margin-bottom:9px;font-size:12px">
          <span>등수 변화 <strong style="color:${it.liveDelta <= 0 ? 'var(--emerald)' : 'var(--rose)'}">${formatDelta(it.liveDelta)}</strong></span>
          <span>평균 <strong style="color:var(--gold)">${it.liveAvg.toFixed(2)}</strong></span>
          <span>TOP4 <strong>${it.liveTop4.toFixed(1)}%</strong></span>
          <span style="color:var(--text-muted)">(${it.liveGames}회)</span>
        </div>
      ` : ''}
      ${it.stats ? `<div style="font-size:12px;color:var(--gold);font-weight:700;margin-bottom:6px">${esc(it.stats)}</div>` : ''}
      <div style="font-size:12.5px;color:var(--text-sub);line-height:1.5;margin-bottom:10px">${esc(it.effect)}</div>
      ${it.recipe ? `<div style="margin-bottom:9px"><div style="font-size:11px;color:var(--text-muted);font-weight:700;margin-bottom:4px">조합식</div>${renderRecipeVisual(it.recipe)}</div>` : ''}
      ${it.effectiveFit.length ? `<div style="margin-bottom:6px"><div style="font-size:11px;color:var(--text-muted);font-weight:700;margin-bottom:4px">대표 챔피언</div>${renderFitChampsVisual(it.effectiveFit)}</div>` : ''}
      ${it.tip ? `<div style="font-size:11.5px;color:var(--cyan);margin-top:6px;padding-top:6px;border-top:1px solid var(--border)">💡 ${esc(it.tip)}</div>` : ''}
    `;
  }

  /* 아이템 티어표 전용 커서 호버 툴팁 */
  const itemHoverTip = document.createElement('div');
  itemHoverTip.className = 'item-hover-tip';
  itemHoverTip.hidden = true;
  document.body.appendChild(itemHoverTip);

  /* 덱 조합 시너지 호버 툴팁 (효과 + 소속 챔피언 목록 · 챔피언 호버 시 이름만 표시) */
  const synergyHoverTip = document.createElement('div');
  synergyHoverTip.className = 'synergy-hover-tip';
  synergyHoverTip.hidden = true;
  document.body.appendChild(synergyHoverTip);
  let synHideTimer = null;

  function showSynergyHoverTip(pillEl) {
    if (!pillEl) return;
    if (synHideTimer) { clearTimeout(synHideTimer); synHideTimer = null; }
    const tName = pillEl.dataset.synergyTip;
    const seraStageNames = { '인디': 'indie', '떠오르는 별': 'rising', '슈퍼스타': 'superstar' };
    const seraStageKey = seraStageNames[tName] || '';
    const tr = ((window.TFT_SET19 && window.TFT_SET19.traits) || []).find(
      (x) => x.name === tName || (seraStageKey && x.name === '인디 / 떠오르는 별 / 슈퍼스타')
    );
    if (!tr) { synergyHoverTip.hidden = true; return; }
    const seraForm = seraStageKey && window.TFT_SERAPHINE_FORMS ? window.TFT_SERAPHINE_FORMS[seraStageKey] : null;
    const displayTitle = seraForm ? seraForm.traitName : tr.name;
    const icon = (seraForm && seraForm.icon) || (window.TFT_TRAIT_ICONS || {})[displayTitle] || (window.TFT_TRAIT_ICONS || {})[tr.name] || '';
    const PICS = window.TFT_PORTRAITS || {};
    const COSTS = (window.TFT_SET19 && window.TFT_SET19.costs) || {};
    const isUnique = tr.kind === 'unique';
    const stepsHtml = Array.isArray(tr.steps) && tr.steps.length
      ? `<ul class="syn-tip-steps">${tr.steps.map((s) => {
          const isCurSera = seraForm && s.includes(seraForm.traitName);
          const cls = /^프리즘/.test(s) ? 'is-prism' : (isCurSera ? 'is-current-stage' : '');
          return `<li class="${cls}">${esc(s)}</li>`;
        }).join('')}</ul>`
      : '';
    const sonaBandForm = window.TFT_SONA_FORMS && window.TFT_SONA_FORMS[tr.name] && !tr.champions.includes('소나')
      ? window.TFT_SONA_FORMS[tr.name]
      : null;
    const tipChampList = sonaBandForm ? [...(tr.champions || []), '소나'] : (tr.champions || []);
    const champsHtml = tipChampList.map((cn) => {
      const cost = COSTS[cn] || 1;
      const img = (cn === '세라핀' && seraForm && seraForm.img)
        ? seraForm.img
        : (cn === '소나' && sonaBandForm && sonaBandForm.img)
          ? sonaBandForm.img
          : (PICS[cn] || '');
      const shortName = cn.replace(/\s*\(.*?\)/g, '');
      return `
        <div class="syn-tip-champ cost-${cost}" data-only-name="${esc(shortName)}">
          ${img ? `<img src="${esc(img)}" alt="${esc(shortName)}" loading="lazy" />` : `<span>${esc(shortName.slice(0, 2))}</span>`}
          <span class="syn-tip-name-pop">${esc(shortName)}</span>
        </div>
      `;
    }).join('');

    synergyHoverTip.innerHTML = `
      <div class="syn-tip-head">
        ${icon ? `<span class="trait-card-icon ${isUnique ? 'is-unique' : ''}"><img src="${esc(icon)}" alt="${esc(displayTitle)}" /></span>` : ''}
        <strong style="font-size:14.5px;${isUnique ? 'color:#fdba74' : ''}">${esc(displayTitle)}</strong>
        ${seraForm ? `<span class="tag tag-gold" style="font-size:10.5px">현재 진화 단계</span>` : ''}
        ${tr.breakpoints && tr.breakpoints.length > 1 ? `<span class="tag tag-gold" style="font-size:10.5px">${tr.breakpoints.join(' / ')}</span>` : ''}
      </div>
      ${tr.desc ? `<p class="syn-tip-desc">${esc(tr.desc)}</p>` : ''}
      ${stepsHtml}
      ${champsHtml ? `<div class="syn-tip-champs-label">소속 챔피언 (${tipChampList.length}명)</div><div class="syn-tip-champs">${champsHtml}</div>` : ''}
    `;
    synergyHoverTip.hidden = false;

    const r = pillEl.getBoundingClientRect();
    const w = synergyHoverTip.offsetWidth;
    const h = synergyHoverTip.offsetHeight;
    let left = r.right + 10;
    if (left + w > window.innerWidth - 10) left = Math.max(10, r.left - w - 10);
    let top = r.top - 8;
    if (top + h > window.innerHeight - 10) top = Math.max(10, window.innerHeight - h - 10);
    synergyHoverTip.style.left = left + 'px';
    synergyHoverTip.style.top = top + 'px';
  }

  function scheduleHideSynergyTip() {
    if (synHideTimer) clearTimeout(synHideTimer);
    synHideTimer = setTimeout(() => { synergyHoverTip.hidden = true; }, 140);
  }

  synergyHoverTip.addEventListener('mouseenter', () => {
    if (synHideTimer) { clearTimeout(synHideTimer); synHideTimer = null; }
  });
  synergyHoverTip.addEventListener('mouseleave', scheduleHideSynergyTip);

  document.addEventListener('mouseover', (e) => {
    const pill = e.target.closest ? e.target.closest('[data-synergy-tip]') : null;
    if (pill) {
      showSynergyHoverTip(pill);
    } else if (!synergyHoverTip.hidden && !synergyHoverTip.contains(e.target)) {
      scheduleHideSynergyTip();
    }
  });
  document.addEventListener('scroll', () => { synergyHoverTip.hidden = true; }, true);

  function showItemHoverTip(tileEl) {
    if (!tileEl) { itemHoverTip.hidden = true; return; }
    let raw = null;
    if (tileEl.dataset.itemTile) {
      raw = state.items.find((x) => x.id === tileEl.dataset.itemTile);
    } else if (tileEl.dataset.itemTip) {
      const k = NORM.itemName(tileEl.dataset.itemTip);
      raw = state.items.find((x) => x.name === k || x.id === tileEl.dataset.itemTip);
    }
    if (!raw) { itemHoverTip.hidden = true; return; }
    const it = resolveItemWithLiveStats(raw);
    itemHoverTip.innerHTML = renderItemTooltipHtml(it);
    itemHoverTip.hidden = false;
    const r = tileEl.getBoundingClientRect();
    const w = itemHoverTip.offsetWidth;
    const h = itemHoverTip.offsetHeight;
    itemHoverTip.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, document.documentElement.clientWidth - w - 8)) + 'px';
    const below = r.bottom + 10;
    itemHoverTip.style.top = Math.max(8, below + h > innerHeight - 8 ? r.top - h - 10 : below) + 'px';
  }

  document.addEventListener('mouseover', (e) => {
    const tile = e.target.closest ? e.target.closest('[data-item-tile], [data-item-tip]') : null;
    if (tile) showItemHoverTip(tile);
    else if (!itemHoverTip.hidden) itemHoverTip.hidden = true;
  });
  document.addEventListener('focusin', (e) => {
    const tile = e.target.closest ? e.target.closest('[data-item-tile], [data-item-tip]') : null;
    if (tile) showItemHoverTip(tile);
  });
  document.addEventListener('scroll', () => (itemHoverTip.hidden = true), true);

  function renderItems() {
    const activeItems = state.items.filter((it) => !it.hidden).map(resolveItemWithLiveStats);
    const liveItemCount = activeItems.filter((it) => it.isLiveStat).length;
    const countByCat = (cat) =>
      cat === 'all' ? activeItems.length : activeItems.filter((it) => it.category === cat).length;

    const categories = [
      { id: 'normal', label: `완성 아이템 (${countByCat('normal')})` },
      { id: 'radiant', label: `찬란한 아이템 (${countByCat('radiant')})` },
      { id: 'artifact', label: `유물 아이템 (${countByCat('artifact')})` },
      { id: 'emblem', label: `상징 (${countByCat('emblem')})` },
      { id: 'component', label: `조합 재료 (${countByCat('component')})` },
      { id: 'all', label: `전체 보기 (${countByCat('all')})` },
    ];
    const roles = ['ALL', 'AD 딜러', 'AP 딜러', '브루저', '탱커', '유틸'];
    const tiers = ['ALL', ...ITEM_TIERS_ORDER];

    let list = [...activeItems];
    if (state.itemCategory !== 'all') list = list.filter((it) => it.category === state.itemCategory);
    if (state.itemTier !== 'ALL') list = list.filter((it) => it.effectiveTier === state.itemTier);
    if (state.itemCategory !== 'emblem' && state.itemRole !== 'ALL') list = list.filter((it) => it.role === state.itemRole);
    const q = state.itemSearch.trim();
    if (q) {
      list = list.filter((it) =>
        NORM.matchesQuery([it.name, it.effect, it.stats, it.role, it.tip, ...(it.effectiveFit || []), ...(it.recipe || [])], q)
      );
    }

    const catLabel = { normal: '완성', emblem: '상징', radiant: '찬란한', artifact: '유물', component: '재료' };
    const catTag = { normal: 'tag-cyan', emblem: 'tag-emerald', radiant: 'tag-gold', artifact: 'tag-violet', component: '' };

    return `
      <div class="page-hero">
        <div>
          <h1 class="page-title"><span class="page-title-icon">${ICONS.ui('sword')}</span>아이템 티어표 & 도감</h1>
          <p class="page-desc">세트 19 전체 ${activeItems.length}개 아이템을 S~D 티어표로 한눈에 확인하세요. 아이콘에 커서를 올리면 조합식·대표 챔피언·설명이 표시됩니다.</p>
        </div>
        <div class="hero-actions">
          <button class="btn btn-cyan" id="refreshItemsBtn" type="button">${ICONS.ui('refresh')} 새로고침</button>
          <button class="btn ${state.itemViewMode === 'tierlist' ? 'btn-primary' : ''}" data-item-view="tierlist" type="button">티어표 보기</button>
          <button class="btn ${state.itemViewMode === 'cards' ? 'btn-primary' : ''}" data-item-view="cards" type="button">상세 카드 보기</button>
        </div>
      </div>

      <div class="info-banner">
        <div>
          <strong>${liveItemCount > 0 ? `Riot API 실시간 아이템 티어 반영 (${liveItemCount}종 집계)` : '세트 19 아이템 티어표 로드됨'}</strong> ·
          완성 ${countByCat('normal')} · 찬란한 ${countByCat('radiant')} · 유물 ${countByCat('artifact')} · 상징 ${countByCat('emblem')} · 재료 ${countByCat('component')}개
        </div>
        <span style="font-size:12px;color:var(--text-muted)">갱신: ${esc(liveItemCount > 0 ? state.metaUpdatedAt : state.itemsUpdatedAt)}</span>
      </div>

      <div class="subtabs">
        ${categories.map((c) => `<button class="subtab-btn ${state.itemCategory === c.id ? 'active' : ''}" data-item-cat="${c.id}" type="button">${c.label}</button>`).join('')}
      </div>

      <div class="toolbar">
        <div class="toolbar-group">
          ${state.itemCategory !== 'emblem' ? `
            <div class="chip-row">
              ${roles.map((r) => `<button class="chip cyan ${state.itemRole === r ? 'active' : ''}" data-item-role="${esc(r)}" type="button">${r === 'ALL' ? '전체' : r}</button>`).join('')}
            </div>
          ` : '<span style="font-size:12.5px;color:var(--text-muted);font-weight:700">세트 19 상징 20종 (조합 가능 16 · 조합 불가 4)</span>'}
          ${state.itemViewMode === 'cards' ? `
            <div class="chip-row">
              ${tiers.map((t) => `<button class="chip ${state.itemTier === t ? 'active' : ''}" data-item-tier="${t}" type="button">${t === 'ALL' ? '전체 티어' : t}</button>`).join('')}
            </div>
          ` : ''}
        </div>
        <div class="toolbar-group">
          <input class="input search-input" id="itemSearchInput" type="search" placeholder="줄임말·재료·효과 검색 가능! (ex: 치감, 지팡이)" value="${esc(state.itemSearch)}" />
        </div>
      </div>

      <div id="itemsResults">
      ${list.length ? (
        state.itemViewMode === 'tierlist' ? `
          <div class="tiermaker-board">
            ${ITEM_TIERS_ORDER.map((tierKey) => {
              const rowItems = list
                .filter((it) => it.effectiveTier === tierKey)
                .sort((a, b) => (a.liveDelta ?? 9) - (b.liveDelta ?? 9) || a.name.localeCompare(b.name, 'ko'));
              return `
                <div class="tiermaker-row">
                  <div class="tiermaker-label ${ITEM_TIER_CSS[tierKey]}">
                    <span>${tierKey}</span>
                    <small>${rowItems.length}개</small>
                  </div>
                  <div class="tiermaker-items">
                    ${rowItems.length ? rowItems.map((it) => `
                      <button class="tier-item-tile ${esc(it.category)}" data-item-tile="${esc(it.id)}" data-item-id="${esc(it.id)}" type="button" aria-label="${esc(it.name)}">
                        ${it.icon
                          ? `<img src="${esc(it.icon)}" alt="${esc(it.name)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" /><span class="tile-fallback" style="display:none">${esc(it.name.slice(0, 4))}</span>`
                          : `<span class="tile-fallback">${esc(it.name.slice(0, 4))}</span>`}
                        ${it.isLiveStat ? `<span class="tile-stat-badge" style="color:${it.liveDelta <= 0 ? '#6ee7b7' : '#fda4af'}">${formatDelta(it.liveDelta)}</span>` : ''}
                      </button>
                    `).join('') : '<span class="tiermaker-empty">해당 티어 아이템 없음</span>'}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="card-grid">
            ${list.map((it) => `
              <article class="item-card ${esc(it.category)}" data-item-id="${esc(it.id)}">
                <div class="item-head">
                  ${ICONS.itemEmblem(it)}
                  <div class="item-title-block">
                    <h3 class="item-name">${esc(it.name)}</h3>
                    <div class="item-meta-row">
                      <span class="tag ${catTag[it.category] || ''}">${catLabel[it.category] || it.category}</span>
                      <span class="tag">${esc(it.role)}</span>
                    </div>
                  </div>
                  <span class="grade-badge ${gradeClass(it.effectiveTier)}">${esc(it.effectiveTier)}</span>
                </div>
                ${it.stats ? `<div class="item-stats">${esc(it.stats)}</div>` : ''}
                <p class="item-effect">${esc(it.effect)}</p>
                <div class="item-footer">
                  ${it.recipe ? renderRecipeVisual(it.recipe) : ''}
                  ${it.effectiveFit.length ? renderFitChampsVisual(it.effectiveFit) : ''}
                </div>
              </article>
            `).join('')}
          </div>
        `
      ) : `<div class="empty-state"><strong>일치하는 아이템이 없어요.</strong>검색어나 역할 필터를 바꿔 보세요.</div>`}
      </div>
    `;
  }

  function openItemDetail(itemId) {
    const raw = state.items.find((x) => x.id === itemId);
    if (!raw) return;
    itemHoverTip.hidden = true;
    const it = resolveItemWithLiveStats(raw);
    const catLabel = {
      normal: '일반 완성 아이템',
      emblem: it.recipe ? '조합 가능 상징' : '조합 불가 상징',
      radiant: '찬란한 아이템',
      artifact: '유물 아이템',
      component: '조합 재료 아이템',
    };
    openModal(
      it.name,
      `
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">
          ${ICONS.itemEmblem(it)}
          <div>
            <div style="display:flex;gap:6px;margin-bottom:5px;flex-wrap:wrap">
              <span class="grade-badge ${gradeClass(it.effectiveTier)}">${esc(it.effectiveTier)} 티어</span>
              <span class="tag tag-cyan">${catLabel[it.category] || it.category}</span>
              <span class="tag">${esc(it.role)}</span>
            </div>
            ${it.stats ? `<div style="font-size:13px;color:var(--gold);font-weight:700">${esc(it.stats)}</div>` : ''}
          </div>
        </div>
        ${it.isLiveStat ? `
          <div class="cheese-box" style="margin-bottom:12px">
            <div class="cheese-box-label">한국 서버 누적 Riot API 통계 (Place Delta · 베이지안 보정)</div>
            <div>등수 변화 <strong style="color:${it.liveDelta <= 0 ? 'var(--emerald)' : 'var(--rose)'}">${formatDelta(it.liveDelta)}</strong> · 평균 등수 <strong style="color:var(--gold)">${it.liveAvg.toFixed(2)}위</strong> · TOP4 확률 <strong style="color:var(--emerald)">${it.liveTop4.toFixed(1)}%</strong> · 표본 ${it.liveGames}회</div>
          </div>
        ` : ''}
        <div class="cheese-box" style="margin-bottom:12px">
          <div class="cheese-box-label">아이템 효과</div>
          <div>${esc(it.effect)}</div>
        </div>
        ${it.recipe ? `<div class="cheese-box" style="margin-bottom:12px"><div class="cheese-box-label">조합식</div><div style="margin-top:6px">${renderRecipeVisual(it.recipe)}</div></div>` : ''}
        ${it.effectiveFit.length ? `<div class="cheese-box" style="margin-bottom:12px"><div class="cheese-box-label">대표 챔피언</div><div style="margin-top:6px">${renderFitChampsVisual(it.effectiveFit)}</div></div>` : ''}
        ${it.tip ? `<div class="cheese-box"><div class="cheese-box-label">실전 한줄평</div><div>${esc(it.tip)}</div></div>` : ''}
        ${isDev() ? `<div class="form-actions" style="margin-top:14px"><button class="btn btn-cyan" id="devEditItemBtn" type="button">✎ 아이템 티어·설명 수정</button></div>` : ''}
      `
    );
    const editItemBtn = document.getElementById('devEditItemBtn');
    if (editItemBtn) editItemBtn.onclick = () => openItemEditForm(raw);
  }

  function openItemEditForm(rawItem) {
    if (!isDev() || !rawItem) return;
    const roles = ['AD 딜러', 'AP 딜러', '브루저', '탱커', '유틸', '조합 재료'];
    openModal(
      `✎ 아이템 수정 · ${rawItem.name}`,
      `
        <form id="devItemForm" style="display:flex;flex-direction:column;gap:12px">
          <div class="dev-unit-grid">
            <div class="field">
              <label>티어</label>
              <select class="select" name="tier">
                ${ITEM_TIERS_ORDER.map((t) => `<option value="${t}" ${rawItem.tier === t ? 'selected' : ''}>${t} 티어</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label>역할 분류</label>
              <select class="select" name="role">
                ${roles.map((r) => `<option value="${esc(r)}" ${rawItem.role === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="field">
            <label>아이템 효과 설명</label>
            <textarea class="textarea" name="effect" rows="3">${esc(rawItem.effect || '')}</textarea>
          </div>
          <div class="field">
            <label>실전 한줄평</label>
            <input class="input" name="tip" value="${esc(rawItem.tip || '')}" />
          </div>
          <div class="field">
            <label>대표 챔피언 (쉼표로 구분)</label>
            <input class="input" name="fit" value="${esc((rawItem.fit || []).join(', '))}" placeholder="예: 베인, 징크스, 애쉬" />
          </div>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--rose);cursor:pointer">
            <input type="checkbox" name="hidden" ${rawItem.hidden ? 'checked' : ''} />
            아이템 도감·티어표에서 숨기기
          </label>
          <div class="form-actions">
            <button class="btn" type="button" id="cancelItemEditBtn">취소</button>
            <button class="btn btn-primary" type="submit">저장</button>
          </div>
        </form>
      `
    );
    document.getElementById('cancelItemEditBtn').onclick = () => openItemDetail(rawItem.id);
    document.getElementById('devItemForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const patch = {
        tier: String(fd.get('tier') || 'A'),
        role: String(fd.get('role') || rawItem.role),
        effect: String(fd.get('effect') || '').trim(),
        tip: String(fd.get('tip') || '').trim(),
        fit: String(fd.get('fit') || '').split(',').map((s) => s.trim()).filter(Boolean),
        hidden: fd.get('hidden') === 'on',
      };
      Object.assign(rawItem, patch);
      if (patch.hidden) {
        state.items = state.items.filter((x) => x.id !== rawItem.id);
      }
      DEV.setItemOverride(rawItem.id, patch);
      closeModal();
      render();
      toast(`${rawItem.name} 정보를 수정했습니다.`);
    };
  }

  function openChampEditForm(champName) {
    if (!isDev()) return;
    const INFO = window.TFT_SET19_INFO || {};
    const cur = INFO[champName] || {};
    const mainTypes = ['AD 딜러', 'AP 딜러', 'AD 브루저', 'AP 브루저', 'AD 탱커', 'AP 탱커', 'AD 유틸', 'AP 유틸'];
    openModal(
      `✎ 기물 정보 수정 · ${champName}`,
      `
        <form id="devChampForm" style="display:flex;flex-direction:column;gap:12px">
          <div class="dev-unit-grid">
            <div class="field">
              <label>유형</label>
              <select class="select" name="main">
                ${mainTypes.map((m) => `<option value="${esc(m)}" ${cur.main === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label>세부 역할</label>
              <input class="input" name="role" value="${esc(cur.role || '')}" placeholder="예: AD 원거리, AP 암살자" />
            </div>
          </div>
          <div class="field">
            <label>해금 방법 (비워두면 일반 기물)</label>
            <input class="input" name="unlock" value="${esc(cur.unlock || '')}" placeholder="해금 조건 입력 (없으면 비움)" />
          </div>
          <div class="field">
            <label>핵심사항 (쉼표로 구분: 기절, 치유 감소, 파열, 파쇄 등)</label>
            <input class="input" name="effects" value="${esc((cur.effects || []).join(', '))}" placeholder="예: 2명 기절, 치유 감소, 파쇄(마법 저항력 감소)" />
          </div>
          <div class="form-actions">
            <button class="btn" type="button" id="cancelChampEditBtn">취소</button>
            <button class="btn btn-primary" type="submit">저장</button>
          </div>
        </form>
      `
    );
    document.getElementById('cancelChampEditBtn').onclick = closeModal;
    document.getElementById('devChampForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const patch = {
        main: String(fd.get('main') || '').trim(),
        role: String(fd.get('role') || '').trim(),
        unlock: String(fd.get('unlock') || '').trim() || null,
        effects: String(fd.get('effects') || '').split(',').map((s) => s.trim()).filter(Boolean),
      };
      DEV.setChampOverride(champName, patch);
      closeModal();
      render();
      toast(`${champName} 정보를 수정했습니다.`);
    };
  }

  function openTraitEditForm(traitName) {
    if (!isDev()) return;
    const tr = ((window.TFT_SET19 && window.TFT_SET19.traits) || []).find((t) => t.name === traitName);
    if (!tr) return;
    openModal(
      `✎ 시너지 설명 수정 · ${traitName}`,
      `
        <form id="devTraitForm" style="display:flex;flex-direction:column;gap:12px">
          <div class="field">
            <label>시너지 효과 설명</label>
            <textarea class="textarea" name="desc" rows="4">${esc(tr.desc || '')}</textarea>
          </div>
          <div class="form-actions">
            <button class="btn" type="button" id="cancelTraitEditBtn">취소</button>
            <button class="btn btn-primary" type="submit">저장</button>
          </div>
        </form>
      `
    );
    document.getElementById('cancelTraitEditBtn').onclick = closeModal;
    document.getElementById('devTraitForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const desc = String(fd.get('desc') || '').trim();
      DEV.setTraitOverride(traitName, desc);
      closeModal();
      render();
      toast(`${traitName} 시너지 설명을 수정했습니다.`);
    };
  }

  /* =========================================================
     4. 날먹 조합 레이더 (자동 업데이트)
     ========================================================= */
  function renderCheese() {
    const badges = ['ALL', '유물 날먹', '초반 빌드업', '숨은 1티어', '증강 날먹'];
    let list = [...state.cheese];
    if (state.cheeseBadge !== 'ALL') list = list.filter((c) => c.badge === state.cheeseBadge);
    const q = state.cheeseSearch.trim();
    if (q) {
      list = list.filter((c) => NORM.matchesQuery([c.title, c.required, c.whyStrong, c.badge, ...(c.steps || [])], q));
    }

    return `
      <div class="page-hero">
        <div>
          <h1 class="page-title"><span class="page-title-icon" style="color:var(--rose);background:var(--rose-soft);border-color:rgba(251,113,133,0.38)">${ICONS.ui('flame')}</span>날먹 조합 레이더</h1>
          <p class="page-desc">역병의 보석 멜처럼 최신 메타에서 유독 사기적인 꿀조합·유물 시너지를 자동 수집해 보여줍니다.</p>
        </div>
        <div class="hero-actions">
          <button class="btn btn-cyan" id="checkCheeseBtn" type="button">${ICONS.ui('refresh')} 지금 새로 확인</button>
          <button class="btn btn-primary" id="addCheeseBtn" type="button">${ICONS.ui('plus')} 꿀덱 제보/추가</button>
        </div>
      </div>

      <div class="info-banner cheese">
        <div>
          <strong>자동 수집 파이프라인 준비 완료</strong> · GitHub Pages 배포 시 <code>.github/workflows/update-data.yml</code>이 매일
          커뮤니티(<code>r/CompetitiveTFT</code> 등)와 피드에서 키워드를 탐색해 <code>data/cheese.json</code>을 자동 업데이트합니다.
        </div>
        <span style="font-size:12px">마지막 확인: ${esc(state.cheeseLastCheck)}</span>
      </div>

      <div class="toolbar">
        <div class="chip-row">
          ${badges.map((b) => `<button class="chip ${state.cheeseBadge === b ? 'active' : ''}" data-cheese-badge="${esc(b)}" type="button">${b === 'ALL' ? '전체' : b}</button>`).join('')}
        </div>
        <input class="input search-input" id="cheeseSearchInput" type="search" placeholder="줄임말·키워드 검색 가능! (ex: 역보, 멜)" value="${esc(state.cheeseSearch)}" />
      </div>

      ${list.length ? `
        <div class="cheese-grid">
          ${list.map((c) => `
            <article class="cheese-card">
              <div class="cheese-head">
                <div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">
                    <span class="tag tag-rose">${esc(c.badge)}</span>
                    <span class="tag tag-gold">${esc(c.riskLabel || '꿀덱')}</span>
                    <span class="tag">패치 ${esc(c.patch || state.patch)}</span>
                  </div>
                  <h3 class="cheese-title">${esc(c.title)}</h3>
                </div>
                <span class="cheese-power">꿀지수 ${c.powerScore}</span>
              </div>

              <div class="cheese-box">
                <div class="cheese-box-label">필수 조건 (유물 · 증강 · 기물)</div>
                <strong>${esc(c.required)}</strong>
              </div>

              <div style="font-size:13px;color:var(--text-sub);line-height:1.6">${esc(c.whyStrong)}</div>

              <div class="cheese-box">
                <div class="cheese-box-label">따라하기 3단계</div>
                <ol class="cheese-steps">
                  ${(c.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}
                </ol>
              </div>

              <div class="cheese-foot">
                <span>출처: ${esc(c.source || '직접 등록')} · ${esc(c.updatedAt || '')}</span>
                <div style="display:flex;gap:8px;align-items:center">
                  ${c.sourceUrl ? `<a href="${safeUrl(c.sourceUrl)}" target="_blank" rel="noopener noreferrer">출처 보기 ${ICONS.ui('external')}</a>` : ''}
                  <button class="btn btn-sm btn-danger" data-del-cheese="${esc(c.id)}" type="button">삭제</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      ` : `<div class="empty-state"><strong>등록된 날먹 조합이 없어요.</strong>필터를 풀거나 직접 꿀덱을 추가해 보세요.</div>`}
    `;
  }

  function openCheeseForm() {
    openModal(
      '날먹 조합 / 꿀덱 추가',
      `
        <form id="cheeseForm" class="form-grid">
          <div class="form-field full">
            <label class="form-label">조합 제목 *</label>
            <input class="input" name="title" required placeholder="예: 역병의 보석 멜" />
          </div>
          <div class="form-field">
            <label class="form-label">분류</label>
            <select class="select" name="badge">
              <option value="유물 날먹">유물 날먹</option>
              <option value="증강 날먹">증강 날먹</option>
              <option value="숨은 1티어">숨은 1티어</option>
              <option value="초반 빌드업">초반 빌드업</option>
            </select>
          </div>
          <div class="form-field">
            <label class="form-label">꿀지수 (1~100)</label>
            <input class="input" name="powerScore" type="number" min="1" max="100" value="90" />
          </div>
          <div class="form-field full">
            <label class="form-label">필수 조건 *</label>
            <input class="input" name="required" required placeholder="예: 역병의 보석 + 멜 + 쇼진의 창" />
          </div>
          <div class="form-field full">
            <label class="form-label">왜 강한가요?</label>
            <textarea class="textarea" name="whyStrong" rows="3" placeholder="핵심 시너지나 날먹 원리를 적어주세요"></textarea>
          </div>
          <div class="form-field full">
            <label class="form-label">따라하기 단계 (한 줄에 한 단계씩)</label>
            <textarea class="textarea" name="steps" rows="3" placeholder="1단계 내용&#10;2단계 내용&#10;3단계 내용"></textarea>
          </div>
          <div class="form-field full">
            <label class="form-label">참고 링크 (선택)</label>
            <input class="input" name="sourceUrl" type="url" placeholder="https://..." />
          </div>
          <div class="form-field full form-actions">
            <button class="btn" type="button" id="cancelModalBtn">취소</button>
            <button class="btn btn-primary" type="submit">추가하기</button>
          </div>
        </form>
      `
    );
    document.getElementById('cancelModalBtn').onclick = closeModal;
    document.getElementById('cheeseForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const steps = String(fd.get('steps') || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const item = {
        id: uid('ch'),
        title: fd.get('title').trim(),
        badge: fd.get('badge'),
        powerScore: Number(fd.get('powerScore')) || 85,
        riskLabel: '직접 제보',
        patch: state.patch,
        required: fd.get('required').trim(),
        whyStrong: fd.get('whyStrong').trim() || '친구들 사이에서 검증 중인 꿀조합입니다.',
        steps: steps.length ? steps : ['핵심 조건을 먼저 맞춘 뒤 빈집에서 빠르게 완성하세요.'],
        source: '직접 추가',
        sourceUrl: fd.get('sourceUrl').trim(),
        updatedAt: new Date().toLocaleDateString('ko-KR'),
      };
      state.cheese.unshift(item);
      STORE.save('cheese', state.cheese);
      closeModal();
      render();
      toast('새 날먹 조합을 추가했습니다!');
    };
  }

  /* =========================================================
     5. 통합 꿀팁 & 공략 허브 (유튜버 팁 + 개발자 팁 + 꿀팁 레이더)
     ========================================================= */
  function renderVideosSection() {
    const q = state.videoSearch.trim().toLowerCase();
    const list = state.videos.filter(
      (v) =>
        !q ||
        (v.title || '').toLowerCase().includes(q) ||
        (v.channelName || '').toLowerCase().includes(q) ||
        (v.summary || '').toLowerCase().includes(q)
    );

    return `
      <section style="margin-bottom:34px">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px">
          <h2 style="margin:0;font-size:20px;font-weight:800;display:flex;align-items:center;gap:8px">
            <span class="page-title-icon" style="width:30px;height:30px;color:#f87171;background:rgba(248,113,113,0.14);border-color:rgba(248,113,113,0.35)">${ICONS.ui('play')}</span>
            유튜버 팁 동영상 <span style="font-size:13px;color:var(--text-muted);font-weight:600">(${list.length}개)</span>
          </h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-sm" id="syncYtMetaBtn" type="button">${ICONS.ui('refresh')} 제목 동기화</button>
            ${isDev() ? `<button class="btn btn-sm btn-primary" id="addVideoBtn" type="button">${ICONS.ui('plus')} 영상 URL 추가</button>` : ''}
          </div>
        </div>

        ${list.length ? `
          <div class="video-grid">
            ${list.map((v) => {
              const chName = v.channelName || 'YouTube';
              const thumb = v.videoId
                ? `https://i.ytimg.com/vi/${esc(v.videoId)}/hqdefault.jpg`
                : ICONS.videoPlaceholderThumb(v.title, chName, '#f87171');
              const isPlaying = state.playingVideoId === v.id && v.videoId;
              const startLabel = Number(v.start) > 0
                ? `${Math.floor(v.start / 60)}:${String(v.start % 60).padStart(2, '0')}부터`
                : '';
              return `
                <article class="video-card ${isPlaying ? 'playing' : ''}" data-video-card="${esc(v.id)}">
                  <div class="video-thumb" ${isPlaying ? '' : `data-play-inline="${esc(v.id)}" style="cursor:pointer"`}>
                    ${isPlaying ? `
                      <iframe
                        src="${youtubeEmbedUrl(v.videoId, v.start, true)}"
                        title="${esc(v.title)}"
                        referrerpolicy="strict-origin-when-cross-origin"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowfullscreen
                      ></iframe>
                    ` : `
                      <img src="${thumb}" alt="${esc(v.title)}" loading="lazy" onerror="this.style.display='none'" />
                      <div class="video-play-overlay"><div class="play-circle">▶</div></div>
                      ${startLabel ? `<span class="video-duration">${esc(startLabel)}</span>` : ''}
                    `}
                  </div>
                  <div class="video-body">
                    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
                      <span class="tag tag-gold">${esc(chName)}</span>
                      ${startLabel ? `<span class="tag tag-cyan">${esc(startLabel)}</span>` : ''}
                    </div>
                    <h3 class="video-title" data-play-inline="${esc(v.id)}" style="cursor:pointer">${esc(v.title)}</h3>
                    ${v.summary ? `<div style="font-size:12.5px;color:var(--text-muted)">${esc(v.summary)}</div>` : ''}
                    <div class="video-meta">
                      <div style="display:flex;gap:6px">
                        <button class="btn btn-sm btn-cyan" data-play-inline="${esc(v.id)}" type="button">${isPlaying ? '재생 중' : '▶ 바로 재생'}</button>
                        <button class="btn btn-sm" data-open-theater="${esc(v.id)}" type="button">크게 보기</button>
                      </div>
                      ${isDev() ? `<button class="btn btn-sm btn-danger" data-del-video="${esc(v.id)}" type="button">삭제</button>` : ''}
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        ` : `<div class="empty-state"><strong>등록된 영상이 없어요.</strong>'+ 영상 URL 추가' 버튼으로 유튜브 링크를 등록해 보세요.</div>`}
      </section>
    `;
  }

  function renderTipsSection() {
    const categories = ['ALL', '필수 도구', '친구들 전용', '패치 메모', '리롤/운영', '아이템/유물', '기초 가이드'];
    let list = [...state.tips];
    if (state.tipCategory !== 'ALL') list = list.filter((t) => t.category === state.tipCategory);
    const q = state.tipSearch.trim();
    if (q) {
      list = list.filter((t) => NORM.matchesQuery([t.title, t.content, t.category, ...(t.tags || [])], q));
    }
    list.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

    return `
      <section style="margin-bottom:34px">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px">
          <h2 style="margin:0;font-size:20px;font-weight:800;display:flex;align-items:center;gap:8px">
            <span class="page-title-icon" style="width:30px;height:30px;color:var(--emerald);background:var(--emerald-soft);border-color:rgba(52,211,153,0.35)">${ICONS.ui('book')}</span>
            개발자 팁 &amp; 필수 도구 <span style="font-size:13px;color:var(--text-muted);font-weight:600">(${list.length}개)</span>
          </h2>
          ${isDev() ? `
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-sm" id="exportTipsBtn" type="button">JSON 내보내기</button>
            <button class="btn btn-sm btn-primary" id="addTipBtn" type="button">${ICONS.ui('plus')} 새 팁 작성</button>
          </div>` : ''}
        </div>

        <div class="toolbar">
          <div class="chip-row">
            ${categories.map((c) => `<button class="chip ${state.tipCategory === c ? 'active' : ''}" data-tip-cat="${esc(c)}" type="button">${c === 'ALL' ? '전체' : c}</button>`).join('')}
          </div>
          <input class="input search-input" id="tipSearchInput" type="search" placeholder="줄임말·키워드 검색 가능! (ex: 스미치, 리롤)" value="${esc(state.tipSearch)}" />
        </div>

        <div id="tipsResults">
        ${list.length ? `
          <div class="tips-grid">
            ${list.map((t) => {
              const liked = Boolean(state.tipLikes[t.id]);
              return `
                <article class="tip-card ${t.pinned ? 'pinned' : ''}">
                  <div class="tip-head">
                    <div>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">
                        ${t.pinned ? `<span class="tag tag-gold">${ICONS.ui('pin')} 상단 고정</span>` : ''}
                        <span class="tag tag-cyan">${esc(t.category)}</span>
                      </div>
                      <h3 class="tip-title">${esc(t.title)}</h3>
                    </div>
                  </div>
                  <p class="tip-content">${esc(t.content)}</p>
                  ${t.linkUrl ? `
                    <div>
                      <a class="btn btn-cyan btn-sm" href="${safeUrl(t.linkUrl)}" target="_blank" rel="noopener noreferrer">
                        ${esc(t.linkLabel || '페이지 바로가기')} ${ICONS.ui('external')}
                      </a>
                    </div>
                  ` : ''}
                  <div class="chip-row">
                    ${(t.tags || []).map((tg) => `<span class="tag">#${esc(tg)}</span>`).join('')}
                  </div>
                  <div class="tip-foot">
                    <span>${esc(t.author || '개발자')} · ${esc(t.updatedAt || '')}</span>
                    <div style="display:flex;gap:6px;flex-wrap:wrap">
                      <button class="btn btn-sm ${liked ? 'btn-cyan' : ''}" data-like-tip="${esc(t.id)}" type="button">👍 ${t.likes || 0}</button>
                      ${isDev() ? `
                        <button class="btn btn-sm" data-pin-tip="${esc(t.id)}" type="button">${t.pinned ? '고정 해제' : '고정'}</button>
                        <button class="btn btn-sm" data-edit-tip="${esc(t.id)}" type="button">수정</button>
                        <button class="btn btn-sm btn-danger" data-del-tip="${esc(t.id)}" type="button">삭제</button>
                      ` : ''}
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        ` : `<div class="empty-state"><strong>작성된 팁이 없어요.</strong>'+ 새 팁 작성' 버튼으로 첫 번째 꿀팁을 남겨 보세요!</div>`}
        </div>
      </section>
    `;
  }

  function renderCheeseSection() {
    const badges = ['ALL', '유물 날먹', '초반 빌드업', '숨은 1티어', '증강 날먹'];
    let list = [...state.cheese];
    if (state.cheeseBadge !== 'ALL') list = list.filter((c) => c.badge === state.cheeseBadge);
    const q = state.cheeseSearch.trim();
    if (q) {
      list = list.filter((c) => NORM.matchesQuery([c.title, c.required, c.whyStrong, c.badge, ...(c.steps || [])], q));
    }

    return `
      <section>
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px">
          <h2 style="margin:0;font-size:20px;font-weight:800;display:flex;align-items:center;gap:8px">
            <span class="page-title-icon" style="width:30px;height:30px;color:var(--rose);background:var(--rose-soft);border-color:rgba(251,113,133,0.38)">${ICONS.ui('flame')}</span>
            꿀팁(날먹) 레이더 <span style="font-size:13px;color:var(--text-muted);font-weight:600">(${list.length}개)</span>
          </h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-sm btn-cyan" id="checkCheeseBtn" type="button">${ICONS.ui('refresh')} 새로 확인</button>
            ${isDev() ? `<button class="btn btn-sm btn-primary" id="addCheeseBtn" type="button">${ICONS.ui('plus')} 꿀덱 제보/추가</button>` : ''}
          </div>
        </div>

        <div class="toolbar">
          <div class="chip-row">
            ${badges.map((b) => `<button class="chip ${state.cheeseBadge === b ? 'active' : ''}" data-cheese-badge="${esc(b)}" type="button">${b === 'ALL' ? '전체' : b}</button>`).join('')}
          </div>
          <input class="input search-input" id="cheeseSearchInput" type="search" placeholder="줄임말·키워드 검색 가능! (ex: 역보, 멜)" value="${esc(state.cheeseSearch)}" />
        </div>

        <div id="cheeseResults">
        ${list.length ? `
          <div class="cheese-grid">
            ${list.map((c) => `
              <article class="cheese-card">
                <div class="cheese-head">
                  <div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">
                      <span class="tag tag-rose">${esc(c.badge)}</span>
                      <span class="tag tag-gold">${esc(c.riskLabel || '꿀덱')}</span>
                      <span class="tag">패치 ${esc(c.patch || state.patch)}</span>
                    </div>
                    <h3 class="cheese-title">${esc(c.title)}</h3>
                  </div>
                  <span class="cheese-power">꿀지수 ${c.powerScore}</span>
                </div>
                <div class="cheese-box">
                  <div class="cheese-box-label">필수 조건 (유물 · 증강 · 기물)</div>
                  <strong>${esc(c.required)}</strong>
                </div>
                <div style="font-size:13px;color:var(--text-sub);line-height:1.6">${esc(c.whyStrong)}</div>
                <div class="cheese-box">
                  <div class="cheese-box-label">따라하기 3단계</div>
                  <ol class="cheese-steps">
                    ${(c.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}
                  </ol>
                </div>
                <div class="cheese-foot">
                  <span>출처: ${esc(c.source || '직접 등록')} · ${esc(c.updatedAt || '')}</span>
                  <div style="display:flex;gap:8px;align-items:center">
                    ${c.sourceUrl ? `<a href="${safeUrl(c.sourceUrl)}" target="_blank" rel="noopener noreferrer">출처 보기 ${ICONS.ui('external')}</a>` : ''}
                    ${isDev() ? `<button class="btn btn-sm btn-danger" data-del-cheese="${esc(c.id)}" type="button">삭제</button>` : ''}
                  </div>
                </div>
              </article>
            `).join('')}
          </div>
        ` : `<div class="empty-state"><strong>등록된 날먹 조합이 없어요.</strong>필터를 풀거나 직접 꿀덱을 추가해 보세요.</div>`}
        </div>
      </section>
    `;
  }

  function renderGuidesHub() {
    const sec = state.hubSection || 'all';
    const tabs = [
      { id: 'all', label: '전체 한눈에 보기' },
      { id: 'videos', label: `유튜버 팁 (${state.videos.length})` },
      { id: 'tips', label: `개발자 팁 (${state.tips.length})` },
      { id: 'cheese', label: `꿀팁 레이더 (${state.cheese.length})` },
    ];
    return `
      <div class="page-hero">
        <div>
          <h1 class="page-title"><span class="page-title-icon">${ICONS.ui('book')}</span>꿀팁 &amp; 공략 모음</h1>
          <p class="page-desc">유튜버 공략 영상, 개발자 팁(스미치 해금 계산기 등), 날먹 조합 레이더를 한곳에서 보거나 원하는 섹션만 골라 보세요.</p>
        </div>
      </div>

      <div class="subtabs">
        ${tabs.map((t) => `<button class="subtab-btn ${sec === t.id ? 'active' : ''}" data-hub-sec="${t.id}" type="button">${t.label}</button>`).join('')}
      </div>

      ${(sec === 'all' || sec === 'videos') ? renderVideosSection() : ''}
      ${(sec === 'all' || sec === 'tips') ? renderTipsSection() : ''}
      ${(sec === 'all' || sec === 'cheese') ? renderCheeseSection() : ''}
    `;
  }

  function renderVideos() { return renderGuidesHub(); }

  function openVideoDetail(videoDbId) {
    const v = state.videos.find((x) => x.id === videoDbId);
    if (!v || !v.videoId) return;
    const chName = v.channelName || 'YouTube';
    /* 모달 열 때 카드 안의 중복 재생 중지 */
    if (state.playingVideoId === v.id) {
      state.playingVideoId = null;
      render();
    }
    openModal(
      v.title,
      `
        <iframe
          class="video-embed"
          src="${youtubeEmbedUrl(v.videoId, v.start, true)}"
          title="${esc(v.title)}"
          referrerpolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
        ></iframe>
        <div style="margin-top:14px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px">
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <span class="tag tag-gold">${esc(chName)}</span>
            ${Number(v.start) > 0 ? `<span class="tag tag-cyan">${Math.floor(v.start / 60)}:${String(v.start % 60).padStart(2, '0')}부터 시작</span>` : ''}
          </div>
          <button class="btn btn-sm btn-danger" id="delVideoBtn" type="button">목록에서 삭제</button>
        </div>
        ${v.summary ? `<p style="font-size:13.5px;color:var(--text-sub);margin:12px 0 0">${esc(v.summary)}</p>` : ''}
      `,
      { wide: true }
    );
    document.getElementById('delVideoBtn').onclick = () => {
      state.videos = state.videos.filter((x) => x.id !== v.id);
      STORE.save('videos', state.videos);
      closeModal();
      render();
      toast('영상을 삭제했습니다.');
    };
  }

  function openAddVideoForm() {
    openModal(
      '유튜브 팁 영상 추가',
      `
        <form id="videoForm" class="form-grid">
          <div class="form-field full">
            <label class="form-label">유튜브 영상 URL *</label>
            <input class="input" name="url" required placeholder="https://youtu.be/... 또는 https://www.youtube.com/watch?v=..." />
            <span class="form-hint">URL만 붙여넣으면 유튜브 썸네일·실제 제목·채널명·시작 시간(&t=)이 자동으로 불러와집니다.</span>
          </div>
          <div class="form-field full">
            <label class="form-label">영상 제목 (비워두면 유튜브 제목 자동 입력)</label>
            <input class="input" name="title" placeholder="비워두면 자동으로 가져옵니다" />
          </div>
          <div class="form-field full">
            <label class="form-label">간단 메모 (선택)</label>
            <input class="input" name="summary" placeholder="친구들이 참고할 포인트 (선택)" />
          </div>
          <div class="form-field full form-actions">
            <button class="btn" type="button" id="cancelModalBtn">취소</button>
            <button class="btn btn-primary" type="submit" id="submitVideoBtn">영상 추가</button>
          </div>
        </form>
      `
    );
    document.getElementById('cancelModalBtn').onclick = closeModal;
    document.getElementById('videoForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const url = fd.get('url').trim();
      const videoId = extractYouTubeId(url);
      if (!videoId) {
        toast('올바른 유튜브 영상 주소가 아닙니다.');
        return;
      }
      const start = extractYouTubeStart(url);
      const submitBtn = document.getElementById('submitVideoBtn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '제목 불러오는 중...';
      }
      const meta = await fetchYouTubeOEmbed(videoId);
      const customTitle = fd.get('title').trim();
      state.videos.unshift({
        id: uid('v'),
        youtuberId: '',
        channelName: meta?.channelName || 'YouTube',
        title: customTitle || meta?.title || '유튜브 팁 영상',
        topic: '팁 영상',
        start,
        videoId,
        url,
        summary: fd.get('summary').trim(),
        metaSynced: Boolean(meta),
      });
      STORE.save('videos', state.videos);
      closeModal();
      render();
      toast('영상을 추가했습니다! 클릭하면 페이지에서 바로 재생됩니다.');
    };
  }

  function openManageYoutubers() {
    openModal(
      '롤토체스 유튜버 채널 관리',
      `
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:18px">
          ${state.youtubers.map((y) => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--border);border-radius:10px;background:var(--bg-base)">
              <div>
                <strong>${esc(y.name)}</strong> <span style="font-size:12px;color:var(--text-muted)">${esc(y.handle || '')} · ${esc(y.category || '')}</span>
                ${y.channelId ? `<div style="font-size:11px;color:var(--emerald)">RSS ID: ${esc(y.channelId)}</div>` : ''}
              </div>
              <button class="btn btn-sm btn-danger" data-del-yt="${esc(y.id)}" type="button">삭제</button>
            </div>
          `).join('')}
        </div>

        <h3 style="margin:0 0 10px;font-size:15px">새 유튜버 추가</h3>
        <form id="ytForm" class="form-grid">
          <div class="form-field">
            <label class="form-label">채널명 *</label>
            <input class="input" name="name" required placeholder="예: 김롤체" />
          </div>
          <div class="form-field">
            <label class="form-label">분야/스타일</label>
            <input class="input" name="category" placeholder="예: 리롤 전문 / 패치 해설" />
          </div>
          <div class="form-field">
            <label class="form-label">핸들 (선택)</label>
            <input class="input" name="handle" placeholder="@channel" />
          </div>
          <div class="form-field">
            <label class="form-label">채널 ID (자동 수집용, UC...)</label>
            <input class="input" name="channelId" placeholder="UCxxxxxxxxxx (선택)" />
          </div>
          <div class="form-field full form-actions">
            <button class="btn" type="button" id="cancelModalBtn">닫기</button>
            <button class="btn btn-primary" type="submit">채널 추가</button>
          </div>
        </form>
      `
    );
    document.getElementById('cancelModalBtn').onclick = closeModal;
    document.querySelectorAll('[data-del-yt]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.delYt;
        state.youtubers = state.youtubers.filter((y) => y.id !== id);
        if (state.videoYoutuber === id) state.videoYoutuber = 'ALL';
        STORE.save('youtubers', state.youtubers);
        openManageYoutubers();
        render();
        toast('유튜버 채널을 삭제했습니다.');
      };
    });
    document.getElementById('ytForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const colors = ['#f0c05a', '#38bdf8', '#a78bfa', '#34d399', '#fb7185'];
      const name = fd.get('name').trim();
      state.youtubers.push({
        id: uid('yt'),
        name,
        handle: fd.get('handle').trim() || '@' + name,
        channelId: fd.get('channelId').trim(),
        category: fd.get('category').trim() || 'TFT 공략',
        color: colors[state.youtubers.length % colors.length],
        description: '',
        searchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(name + ' 롤토체스')}`,
      });
      STORE.save('youtubers', state.youtubers);
      openManageYoutubers();
      render();
      toast(`'${name}' 채널을 추가했습니다!`);
    };
  }

  /* =========================================================
     6. 개발자 직접 추가 팁 페이지
     ========================================================= */
  function renderTips() {
    const categories = ['ALL', '친구들 전용', '패치 메모', '리롤/운영', '아이템/유물', '기초 가이드'];
    let list = [...state.tips];
    if (state.tipCategory !== 'ALL') list = list.filter((t) => t.category === state.tipCategory);
    const q = state.tipSearch.trim();
    if (q) {
      list = list.filter((t) => NORM.matchesQuery([t.title, t.content, t.category, ...(t.tags || [])], q));
    }
    list.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

    return `
      <div class="page-hero">
        <div>
          <h1 class="page-title"><span class="page-title-icon" style="color:var(--emerald);background:var(--emerald-soft);border-color:rgba(52,211,153,0.35)">${ICONS.ui('book')}</span>개발자 직접 추가 팁</h1>
          <p class="page-desc">직접 정리한 패치 메모, 친구들 전용 내전 꿀팁, 운영 노하우를 자유롭게 쓰고 고정해 두세요.</p>
        </div>
        <div class="hero-actions">
          <button class="btn" id="exportTipsBtn" type="button">JSON 내보내기</button>
          <button class="btn btn-primary" id="addTipBtn" type="button">${ICONS.ui('plus')} 새 팁 작성</button>
        </div>
      </div>

      <div class="toolbar">
        <div class="chip-row">
          ${categories.map((c) => `<button class="chip ${state.tipCategory === c ? 'active' : ''}" data-tip-cat="${esc(c)}" type="button">${c === 'ALL' ? '전체' : c}</button>`).join('')}
        </div>
        <input class="input search-input" id="tipSearchInput" type="search" placeholder="줄임말·키워드 검색 가능! (ex: 스미치, 리롤)" value="${esc(state.tipSearch)}" />
      </div>

      ${list.length ? `
        <div class="tips-grid">
          ${list.map((t) => {
            const liked = Boolean(state.tipLikes[t.id]);
            return `
              <article class="tip-card ${t.pinned ? 'pinned' : ''}">
                <div class="tip-head">
                  <div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">
                      ${t.pinned ? `<span class="tag tag-gold">${ICONS.ui('pin')} 상단 고정</span>` : ''}
                      <span class="tag tag-cyan">${esc(t.category)}</span>
                    </div>
                    <h3 class="tip-title">${esc(t.title)}</h3>
                  </div>
                </div>
                <p class="tip-content">${esc(t.content)}</p>
                <div class="chip-row">
                  ${(t.tags || []).map((tg) => `<span class="tag">#${esc(tg)}</span>`).join('')}
                </div>
                <div class="tip-foot">
                  <span>${esc(t.author || '개발자')} · ${esc(t.updatedAt || '')}</span>
                  <div style="display:flex;gap:6px;flex-wrap:wrap">
                    <button class="btn btn-sm ${liked ? 'btn-cyan' : ''}" data-like-tip="${esc(t.id)}" type="button">👍 ${t.likes || 0}</button>
                    <button class="btn btn-sm" data-pin-tip="${esc(t.id)}" type="button">${t.pinned ? '고정 해제' : '고정'}</button>
                    <button class="btn btn-sm" data-edit-tip="${esc(t.id)}" type="button">수정</button>
                    <button class="btn btn-sm btn-danger" data-del-tip="${esc(t.id)}" type="button">삭제</button>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      ` : `<div class="empty-state"><strong>작성된 팁이 없어요.</strong>'+ 새 팁 작성' 버튼으로 첫 번째 꿀팁을 남겨 보세요!</div>`}
    `;
  }

  function openTipForm(existing = null) {
    const t = existing || {
      title: '',
      author: '개발자',
      category: '친구들 전용',
      pinned: false,
      tags: [],
      content: '',
    };
    openModal(
      existing ? '개발자 팁 수정' : '새 개발자 팁 작성',
      `
        <form id="tipForm" class="form-grid">
          <div class="form-field full">
            <label class="form-label">제목 *</label>
            <input class="input" name="title" required value="${esc(t.title)}" placeholder="예: 19.2b 리롤 타이밍 정리" />
          </div>
          <div class="form-field">
            <label class="form-label">카테고리</label>
            <select class="select" name="category">
              ${['필수 도구', '친구들 전용', '패치 메모', '리롤/운영', '아이템/유물', '기초 가이드'].map((c) => `<option value="${c}" ${t.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label">작성자</label>
            <input class="input" name="author" value="${esc(t.author)}" />
          </div>
          <div class="form-field full">
            <label class="form-label">참고 링크 URL (선택)</label>
            <input class="input" name="linkUrl" type="url" value="${esc(t.linkUrl || '')}" placeholder="예: https://kkomi.baechi.xyz/smeech/" />
          </div>
          <div class="form-field full">
            <label class="form-label">태그 (쉼표 구분)</label>
            <input class="input" name="tags" value="${esc((t.tags || []).join(', '))}" placeholder="예: 19.2b, 리롤, 모데카이저" />
          </div>
          <div class="form-field full">
            <label class="form-label">본문 내용 *</label>
            <textarea class="textarea" name="content" required rows="6" placeholder="자유롭게 줄바꿈하며 팁을 적어주세요!">${esc(t.content)}</textarea>
          </div>
          <div class="form-field full">
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer">
              <input type="checkbox" name="pinned" ${t.pinned ? 'checked' : ''} />
              <strong>상단에 고정하기</strong>
            </label>
          </div>
          <div class="form-field full form-actions">
            <button class="btn" type="button" id="cancelModalBtn">취소</button>
            <button class="btn btn-primary" type="submit">${existing ? '수정 저장' : '등록하기'}</button>
          </div>
        </form>
      `
    );
    document.getElementById('cancelModalBtn').onclick = closeModal;
    document.getElementById('tipForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const tags = String(fd.get('tags') || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const record = {
        id: existing ? existing.id : uid('t'),
        title: fd.get('title').trim(),
        author: fd.get('author').trim() || '개발자',
        category: fd.get('category'),
        pinned: fd.get('pinned') === 'on',
        tags,
        updatedAt: new Date().toISOString().slice(0, 10),
        likes: existing?.likes || 0,
        linkUrl: (fd.get('linkUrl') || '').trim(),
        linkLabel: existing?.linkLabel || '페이지 바로가기',
        content: fd.get('content').trim(),
      };
      if (existing) {
        state.tips = state.tips.map((x) => (x.id === existing.id ? record : x));
      } else {
        state.tips.unshift(record);
      }
      STORE.save('tips', state.tips);
      closeModal();
      render();
      toast(existing ? '팁을 수정했습니다.' : '새 팁을 등록했습니다!');
    };
  }

  /* =========================================================
     설정 / 백업 / 복원 / 배포 안내 모달
     ========================================================= */
  function openSettingsModal() {
    openModal(
      '데이터 백업 · 복원 & 무료 배포 안내',
      `
        <div class="cheese-box" style="margin-bottom:14px">
          <div class="cheese-box-label">현재 변경사항은 브라우저에 자동 저장됩니다</div>
          <p style="margin:4px 0 12px;font-size:13px;color:var(--text-sub)">
            친구 목록, 날먹 조합, 유튜버 채널, 개발자 팁을 파일 하나로 백업하거나 다른 기기·친구에게 전달할 수 있습니다.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <button class="btn btn-primary" id="exportAllBtn" type="button">전체 데이터 JSON 백업 다운로드</button>
            <label class="btn btn-cyan" style="cursor:pointer">
              JSON 파일 불러오기
              <input type="file" id="importAllInput" accept="application/json" style="display:none" />
            </label>
            <button class="btn btn-danger" id="resetAllBtn" type="button">기본 데이터로 초기화</button>
          </div>
        </div>

        <div class="cheese-box">
          <div class="cheese-box-label">코딩 몰라도 3분 만에 친구들에게 무료 배포하는 법</div>
          <ol class="cheese-steps" style="margin-top:6px;line-height:1.7">
            <li><strong>가장 쉬운 방법 (Netlify Drop)</strong>: 이 폴더(<code>tft-friends-hub</code>) 전체를 마우스로 끌어다 <code>app.netlify.com/drop</code>에 올리면 즉시 무료 링크가 생성됩니다!</li>
            <li><strong>자동 업데이트까지 켜는 방법 (GitHub Pages)</strong>: 폴더를 GitHub 무료 저장소에 올리고 Pages를 켜면, 내장된 <code>update-data.yml</code>이 Riot API·유튜브 RSS·날먹 조합을 매일 자동 업데이트합니다.</li>
            <li>자세한 단계별 설명은 폴더 안의 <strong>README.md</strong> 파일에 쉽게 정리해 두었습니다.</li>
          </ol>
        </div>
      `
    );

    document.getElementById('exportAllBtn').onclick = () => {
      STORE.exportAll(state);
      toast('전체 데이터 백업 JSON 파일을 다운로드했습니다.');
    };
    document.getElementById('importAllInput').onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (Array.isArray(parsed.friends)) { state.friends = parsed.friends; STORE.save('friends', state.friends); }
          if (Array.isArray(parsed.cheese)) { state.cheese = parsed.cheese; STORE.save('cheese', state.cheese); }
          if (Array.isArray(parsed.youtubers)) { state.youtubers = parsed.youtubers; STORE.save('youtubers', state.youtubers); }
          if (Array.isArray(parsed.videos)) { state.videos = parsed.videos; STORE.save('videos', state.videos); }
          if (Array.isArray(parsed.tips)) { state.tips = parsed.tips; STORE.save('tips', state.tips); }
          closeModal();
          render();
          toast('백업 데이터를 성공적으로 불러왔습니다!');
        } catch {
          toast('올바른 JSON 파일이 아닙니다.');
        }
      };
      reader.readAsText(file, 'utf-8');
    };
    document.getElementById('resetAllBtn').onclick = () => {
      if (!confirm('브라우저에 저장된 수정 내역을 초기화하고 기본 데이터로 되돌릴까요?')) return;
      STORE.clearAll();
      state.friends = liveFriendsSeed ? JSON.parse(JSON.stringify(liveFriendsSeed.friends)) : JSON.parse(JSON.stringify(SEED.friends));
      state.cheese = JSON.parse(JSON.stringify(SEED.cheese));
      state.youtubers = JSON.parse(JSON.stringify(SEED.youtubers));
      state.videos = JSON.parse(JSON.stringify(SEED.videos));
      state.tips = JSON.parse(JSON.stringify(SEED.tips));
      state.tipLikes = {};
      closeModal();
      render();
      toast('기본 데이터로 복원했습니다.');
    };
  }

  /* =========================================================
     메인 렌더링 & 이벤트 바인딩
     ========================================================= */
  /* Riot API 전적 새로고침 안내 및 직접 실행 모달 */
  function openRiotRefreshModal() {
    const savedKey = STORE.load('riotApiKey', '');
    const savedProxy = STORE.load('riotProxyUrl', '');

    openModal(
      'RIOT API 전적 새로고침',
      `
        <div class="cheese-box" style="margin-bottom:14px">
          <div class="cheese-box-label">방법 1 · 가장 쉬운 1클릭 새로고침 (Windows PC · 설치 불필요)</div>
          <ol class="cheese-steps" style="margin-top:6px;line-height:1.75">
            <li><a href="https://developer.riotgames.com/" target="_blank" rel="noopener noreferrer">Riot 개발자 포털</a>에 로그인해 무료 API 키(<code>RGAPI-...</code>)를 복사합니다.</li>
            <li><code>tft-friends-hub</code> 폴더 안의 <strong><code>전적새로고침.bat</code></strong> 파일을 더블클릭합니다.</li>
            <li>검은 창에 API 키를 붙여넣고 엔터를 누르면 10명 전적이 자동 조회되어 <code>data/friends.json</code>과 <code>js/friends-live.js</code>가 갱신됩니다!</li>
            <li>이 페이지에서 <strong>F5(새로고침)</strong>하면 실제 티어·LP·TOP4 확률이 즉시 표시됩니다.</li>
          </ol>
        </div>

        <div class="cheese-box" style="margin-bottom:14px">
          <div class="cheese-box-label">방법 2 · 배포 사이트(GitHub Pages) 자동 업데이트</div>
          <p style="margin:4px 0 10px;font-size:13px;color:var(--text-sub)">
            GitHub 저장소 <code>Settings → Secrets → Actions</code>에 <code>RIOT_API_KEY</code>를 등록하면 <strong>6시간마다 자동</strong>으로 10명 전적을 갱신합니다. (API 키가 친구들에게 절대 노출되지 않아 안전!)
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <button class="btn btn-cyan btn-sm" id="pullRemoteFriendsBtn" type="button">${ICONS.ui('refresh')} 서버 friends.json 다시 불러오기</button>
            <label class="btn btn-sm" style="cursor:pointer">
              friends.json 파일 직접 열기
              <input type="file" id="importFriendsJsonInput" accept="application/json" style="display:none" />
            </label>
          </div>
        </div>

        <div class="cheese-box">
          <div class="cheese-box-label">방법 3 · 브라우저에서 직접 Riot API 호출 (프록시 서버 사용 시)</div>
          <p style="margin:4px 0 10px;font-size:12px;color:var(--text-muted)">
            ※ Riot 서버는 보안상 일반 브라우저의 직접 요청을 차단(CORS)하므로, 본인 Cloudflare Worker 같은 프록시 주소가 있을 때만 동작합니다. 입력한 키는 이 브라우저에만 저장됩니다.
          </p>
          <form id="riotDirectForm" class="form-grid">
            <div class="form-field">
              <label class="form-label">Riot API 키 (선택)</label>
              <input class="input" name="apiKey" type="password" value="${esc(savedKey)}" placeholder="RGAPI-..." />
            </div>
            <div class="form-field">
              <label class="form-label">CORS 프록시 URL (선택)</label>
              <input class="input" name="proxyUrl" value="${esc(savedProxy)}" placeholder="https://my-proxy.workers.dev/?url=" />
            </div>
            <div class="form-field full" style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px">
              <span id="riotFetchStatus" style="font-size:12.5px;color:var(--text-muted)"></span>
              <button class="btn btn-primary btn-sm" type="submit">지금 10명 조회 시도</button>
            </div>
          </form>
        </div>
      `,
      { wide: true }
    );

    document.getElementById('pullRemoteFriendsBtn').onclick = async () => {
      const ok = await syncRemoteDataIfAvailable(false);
      if (ok) closeModal();
    };

    document.getElementById('importFriendsJsonInput').onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const list = Array.isArray(parsed) ? parsed : parsed.friends;
          if (!Array.isArray(list) || !list.length) throw new Error('empty');
          state.friends = list;
          state.updatedAt = parsed.updatedAt || new Date().toLocaleString('ko-KR');
          state.dataMode = 'live';
          STORE.save('friends', state.friends);
          updateHeaderIndicators();
          closeModal();
          render();
          toast(`${list.length}명의 Riot API 전적을 불러왔습니다!`);
        } catch {
          toast('올바른 friends.json 파일이 아닙니다.');
        }
      };
      reader.readAsText(file, 'utf-8');
    };

    document.getElementById('riotDirectForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const apiKey = String(fd.get('apiKey') || '').trim();
      const proxyUrl = String(fd.get('proxyUrl') || '').trim();
      const statusEl = document.getElementById('riotFetchStatus');

      if (!apiKey) {
        statusEl.textContent = 'API 키를 입력해 주세요.';
        statusEl.style.color = 'var(--rose)';
        return;
      }
      STORE.save('riotApiKey', apiKey);
      STORE.save('riotProxyUrl', proxyUrl);

      const wrapUrl = (u) => (proxyUrl ? proxyUrl + encodeURIComponent(u) : u);
      const fetchRiot = async (u) => {
        const res = await fetch(wrapUrl(u), { headers: { 'X-Riot-Token': apiKey } });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      };

      statusEl.style.color = 'var(--cyan)';
      const updated = [];
      let successCount = 0;

      try {
        for (let i = 0; i < state.friends.length; i++) {
          const f = state.friends[i];
          statusEl.textContent = `[${i + 1}/${state.friends.length}] ${f.riotId}#${f.tag} 조회 중...`;
          const acct = await fetchRiot(
            `https://asia.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(f.riotId)}/${encodeURIComponent(f.tag)}`
          );
          const encPuuid = encodeURIComponent(acct.puuid);
          let leagues = null;
          try {
            leagues = await fetchRiot(`https://kr.api.riotgames.com/tft/league/v1/by-puuid/${encPuuid}`);
          } catch {
            try {
              leagues = await fetchRiot(`https://kr.api.riotgames.com/tft/league/v1/entries/by-puuid/${encPuuid}`);
            } catch {
              const summ = await fetchRiot(`https://kr.api.riotgames.com/tft/summoner/v1/summoners/by-puuid/${encPuuid}`);
              if (summ?.id) {
                leagues = await fetchRiot(`https://kr.api.riotgames.com/tft/league/v1/entries/by-summoner/${encodeURIComponent(summ.id)}`);
              }
            }
          }
          const ranked = (leagues || []).find((l) => l.queueType === 'RANKED_TFT');
          const tier = ranked?.tier || 'UNRANKED';
          const division = !ranked || ['MASTER', 'GRANDMASTER', 'CHALLENGER'].includes(tier) ? '' : (ranked.rank || '');
          const lp = ranked?.leaguePoints || 0;
          const wins = ranked?.wins || 0;
          const losses = ranked?.losses || 0;
          updated.push({
            ...f,
            tier,
            division,
            lp,
            games: wins + losses,
            wins,
            losses,
            memo: '브라우저 직접 Riot API 갱신',
          });
          successCount++;
        }
        state.friends = updated;
        state.updatedAt = new Date().toLocaleString('ko-KR') + ' KST';
        state.dataMode = 'live';
        STORE.save('friends', state.friends);
        updateHeaderIndicators();
        closeModal();
        render();
        toast(`${successCount}명 티어·LP를 실시간 업데이트했습니다!`);
      } catch (err) {
        statusEl.style.color = 'var(--rose)';
        statusEl.textContent =
          '브라우저 직접 호출이 차단되었습니다(CORS 또는 API 키 오류). 위의 방법 1(전적새로고침.bat)을 사용해 주세요!';
        console.warn('Riot direct fetch error:', err);
      }
    };
  }

  function bindTabEvents() {
    /* 1. 랭킹보드 */
    const addFriendBtn = document.getElementById('addFriendBtn');
    if (addFriendBtn) addFriendBtn.onclick = () => openFriendForm();

    const refreshFriendsBtn = document.getElementById('refreshFriendsBtn');
    if (refreshFriendsBtn) refreshFriendsBtn.onclick = () => handleQuickRefresh(refreshFriendsBtn, 'ranking', '친구들 전적');

    document.querySelectorAll('[data-rank-sort]').forEach((el) => {
      el.onclick = () => {
        state.rankingSort = el.dataset.rankSort;
        render();
      };
    });
    const tierSel = document.getElementById('rankingTierSelect');
    if (tierSel) tierSel.onchange = (e) => { state.rankingTier = e.target.value; render(); };

    /* 결과 영역 내부 클릭 이벤트 재바인딩 (검색창을 절대 파괴하지 않고 결과만 즉시 갱신) */
    function bindDynamicResults(resultsId) {
      if (resultsId === 'rankingResults') {
        document.querySelectorAll('#rankingResults [data-friend-id]').forEach((el) => {
          el.onclick = () => openFriendDetail(el.dataset.friendId);
        });
        document.querySelectorAll('#rankingResults [data-rank-sort]').forEach((el) => {
          el.onclick = () => { state.rankingSort = el.dataset.rankSort; render(); };
        });
      } else if (resultsId === 'metaResults') {
        document.querySelectorAll('#metaResults [data-comp-id]').forEach((el) => {
          el.onclick = () => openCompDetail(el.dataset.compId);
        });
      } else if (resultsId === 'itemsResults') {
        document.querySelectorAll('#itemsResults [data-item-id]').forEach((el) => {
          el.onclick = () => openItemDetail(el.dataset.itemId);
        });
      } else if (resultsId === 'tipsResults') {
        document.querySelectorAll('#tipsResults [data-like-tip]').forEach((btn) => {
          btn.onclick = () => {
            const id = btn.dataset.likeTip;
            const already = Boolean(state.tipLikes[id]);
            state.tipLikes[id] = !already;
            state.tips = state.tips.map((t) =>
              t.id === id ? { ...t, likes: Math.max(0, (t.likes || 0) + (already ? -1 : 1)) } : t
            );
            STORE.save('tipLikes', state.tipLikes);
            STORE.save('tips', state.tips);
            render();
          };
        });
        document.querySelectorAll('#tipsResults [data-pin-tip]').forEach((btn) => {
          btn.onclick = () => {
            const id = btn.dataset.pinTip;
            state.tips = state.tips.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t));
            STORE.save('tips', state.tips);
            render();
          };
        });
        document.querySelectorAll('#tipsResults [data-edit-tip]').forEach((btn) => {
          btn.onclick = () => {
            const found = state.tips.find((t) => t.id === btn.dataset.editTip);
            if (found) openTipForm(found);
          };
        });
        document.querySelectorAll('#tipsResults [data-del-tip]').forEach((btn) => {
          btn.onclick = () => {
            if (!confirm('이 팁을 삭제할까요?')) return;
            state.tips = state.tips.filter((t) => t.id !== btn.dataset.delTip);
            STORE.save('tips', state.tips);
            render();
            toast('팁을 삭제했습니다.');
          };
        });
      } else if (resultsId === 'cheeseResults') {
        document.querySelectorAll('#cheeseResults [data-del-cheese]').forEach((btn) => {
          btn.onclick = () => {
            if (!confirm('이 날먹 조합 카드를 삭제할까요?')) return;
            state.cheese = state.cheese.filter((x) => x.id !== btn.dataset.delCheese);
            STORE.save('cheese', state.cheese);
            render();
            toast('삭제했습니다.');
          };
        });
      }
    }

    /* 한글 입력 끊김·글자 삭제 제로 + 엔터 없이 실시간 결과 표시 검색 바인더 */
    function bindSearchInput(id, resultsId, renderFn, onVal) {
      const input = document.getElementById(id);
      if (!input) return;
      const updateResultsOnly = () => {
        onVal(input.value);
        const box = document.getElementById(resultsId);
        if (!box) return;
        const tmp = document.createElement('div');
        tmp.innerHTML = renderFn();
        const fresh = tmp.querySelector('#' + resultsId);
        if (fresh) {
          box.innerHTML = fresh.innerHTML;
          bindDynamicResults(resultsId);
        }
      };
      input.addEventListener('input', updateResultsOnly);
      input.addEventListener('compositionend', updateResultsOnly);
    }

    bindSearchInput('rankingSearchInput', 'rankingResults', renderRanking, (v) => { state.rankingSearch = v; });
    document.querySelectorAll('[data-friend-id]').forEach((el) => {
      el.onclick = () => openFriendDetail(el.dataset.friendId);
    });

    /* 2. 메타 조합 (10개 티어 다중 선택 & 종합 집계 + 아이템 필터 + 통합 연승 빌드업) */
    document.querySelectorAll('[data-meta-item]').forEach((el) => {
      el.onclick = () => {
        state.metaItemFilter = el.dataset.metaItem;
        const matching = getBuildupsForFilter(state.metaItemFilter);
        if (matching.length && !matching.some((b) => b.id === state.activeBuildupId)) {
          state.activeBuildupId = matching[0].id;
        }
        render();
      };
    });
    document.querySelectorAll('[data-buildup-id]').forEach((el) => {
      el.onclick = () => {
        const id = el.dataset.buildupId;
        state.buildupDevSel = null;
        if (state.buildupExpanded && state.activeBuildupId === id) {
          state.buildupExpanded = false;
        } else {
          state.activeBuildupId = id;
          state.buildupExpanded = true;
        }
        render();
      };
    });
    const closeBuildupBtn = document.getElementById('closeInlineBuildupBtn');
    if (closeBuildupBtn) {
      closeBuildupBtn.onclick = () => { state.buildupExpanded = false; state.buildupDevSel = null; render(); };
    }

    /* 무난한 연승 빌드업 개발자 편집 바인딩 (드래그 이동 + 클릭 피커 + 정보 수정) */
    if (isDev() && state.buildupExpanded) {
      const visibleBuildups = getBuildupsForFilter(state.metaItemFilter);
      const curB = visibleBuildups.find((b) => b.id === state.activeBuildupId) || visibleBuildups[0];
      if (curB) {
        const editBInfoBtn = document.getElementById('devEditBuildupInfoBtn');
        if (editBInfoBtn) editBInfoBtn.onclick = () => openBuildupInfoForm(curB);

        const closeBEd = document.getElementById('closeBuildupDevEditor');
        if (closeBEd) closeBEd.onclick = () => { state.buildupDevSel = null; render(); };

        const curSp = NORM.computeSpecialHexes ? NORM.computeSpecialHexes(curB.units, curB, true) : [];
        const moveBuildupHex = (fromR, fromC, toR, toC) => {
          if (fromR === toR && fromC === toC) return false;
          const srcU = curB.units.find((x) => x.row === fromR && x.col === fromC);
          const srcSp = !srcU ? curSp.find((x) => x.row === fromR && x.col === fromC) : null;
          if (srcSp) {
            const nextSp = curSp.map((s) => ({ type: s.type, label: s.label, row: s.row, col: s.col }));
            const mSp = nextSp.find((s) => s.row === fromR && s.col === fromC);
            const tSp = nextSp.find((s) => s.row === toR && s.col === toC);
            const tU = curB.units.find((u) => u.row === toR && u.col === toC);
            if (tSp) { tSp.row = fromR; tSp.col = fromC; }
            if (tU) { tU.row = fromR; tU.col = fromC; }
            if (mSp) { mSp.row = toR; mSp.col = toC; }
            curB.specialHexes = nextSp;
            state.buildupDevSel = null;
            persistBuildupsForDev();
            render();
            toast(`${srcSp.label} 위치를 이동했습니다.`);
            return true;
          }
          if (srcU) {
            const tU = curB.units.find((x) => x.row === toR && x.col === toC);
            const tSp = curSp.find((s) => s.row === toR && s.col === toC);
            if (tU) { tU.row = fromR; tU.col = fromC; }
            if (tSp) {
              curB.specialHexes = curSp.map((s) =>
                s.row === toR && s.col === toC
                  ? { type: s.type, label: s.label, row: fromR, col: fromC }
                  : { type: s.type, label: s.label, row: s.row, col: s.col }
              );
            }
            srcU.row = toR;
            srcU.col = toC;
            state.buildupDevSel = null;
            persistBuildupsForDev();
            render();
            toast('빌드업 배치 위치를 변경했습니다.');
            return true;
          }
          return false;
        };

        let bDragSrc = null;
        document.querySelectorAll('[data-bhex-r]').forEach((el) => {
          const r = Number(el.dataset.bhexR);
          const c = Number(el.dataset.bhexC);
          el.ondragstart = (e) => {
            bDragSrc = { row: r, col: c };
            el.classList.add('hex-dragging');
            if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', `${r},${c}`); }
          };
          el.ondragend = () => {
            bDragSrc = null;
            el.classList.remove('hex-dragging');
            document.querySelectorAll('.hex-drop-over').forEach((x) => x.classList.remove('hex-drop-over'));
          };
          el.ondragover = (e) => { e.preventDefault(); el.classList.add('hex-drop-over'); };
          el.ondragleave = () => { el.classList.remove('hex-drop-over'); };
          el.ondrop = (e) => {
            e.preventDefault();
            el.classList.remove('hex-drop-over');
            let from = bDragSrc;
            if (!from && e.dataTransfer) {
              const m = String(e.dataTransfer.getData('text/plain') || '').match(/^(\d+),(\d+)$/);
              if (m) from = { row: Number(m[1]), col: Number(m[2]) };
            }
            if (from) moveBuildupHex(from.row, from.col, r, c);
          };
          el.onclick = () => {
            if (state.buildupDevSel && (state.buildupDevSel.row !== r || state.buildupDevSel.col !== c)) {
              if (moveBuildupHex(state.buildupDevSel.row, state.buildupDevSel.col, r, c)) return;
            }
            state.buildupDevSel = { row: r, col: c };
            render();
          };
        });

        if (state.buildupDevSel) {
          mountDevVisualPicker({
            containerId: 'buildupVisualPicker',
            sel: state.buildupDevSel,
            placed: curB.units,
            onClose: () => { state.buildupDevSel = null; render(); },
            onRemove: () => {
              curB.units = curB.units.filter((x) => !(x.row === state.buildupDevSel.row && x.col === state.buildupDevSel.col));
              state.buildupDevSel = null;
              persistBuildupsForDev();
              render();
              toast('빌드업 기물을 제거했습니다.');
            },
            onSave: (unitObj) => {
              curB.units = curB.units.filter((x) => !(x.row === state.buildupDevSel.row && x.col === state.buildupDevSel.col));
              curB.units.push({ name: unitObj.name, row: unitObj.row, col: unitObj.col, stars: unitObj.stars, items: unitObj.items });
              state.buildupDevSel = null;
              persistBuildupsForDev();
              render();
              toast(`${unitObj.name} 빌드업 기물을 저장했습니다.`);
            },
          });
        }
      }
    }
    const refreshMetaBtn = document.getElementById('refreshMetaBtn');
    if (refreshMetaBtn) refreshMetaBtn.onclick = () => handleQuickRefresh(refreshMetaBtn, 'meta', '메타 조합');

    document.querySelectorAll('[data-tier-preset]').forEach((el) => {
      el.onclick = () => {
        const p = el.dataset.tierPreset;
        if (p === 'ALL') state.metaSelectedTiers = [...ALL_RANK_TIERS];
        else if (p === 'APEX') state.metaSelectedTiers = ['CHALLENGER', 'GRANDMASTER', 'MASTER'];
        else if (p === 'DIA_PLUS') state.metaSelectedTiers = ['CHALLENGER', 'GRANDMASTER', 'MASTER', 'DIAMOND'];
        else if (p === 'MID') state.metaSelectedTiers = ['EMERALD', 'PLATINUM'];
        else if (p === 'LOW') state.metaSelectedTiers = ['GOLD', 'SILVER', 'BRONZE', 'IRON'];
        render();
      };
    });
    document.querySelectorAll('[data-toggle-tier]').forEach((el) => {
      el.onclick = () => {
        const t = el.dataset.toggleTier;
        const exists = state.metaSelectedTiers.includes(t);
        if (exists) {
          if (state.metaSelectedTiers.length === 1) {
            toast('최소 1개 티어는 선택되어 있어야 합니다.');
            return;
          }
          state.metaSelectedTiers = state.metaSelectedTiers.filter((x) => x !== t);
        } else {
          state.metaSelectedTiers = [...state.metaSelectedTiers, t];
        }
        render();
      };
    });
    document.querySelectorAll('[data-meta-grade]').forEach((el) => {
      el.onclick = () => { state.metaGradeFilter = el.dataset.metaGrade; render(); };
    });
    document.querySelectorAll('[data-meta-sort]').forEach((el) => {
      el.onclick = () => { state.metaSort = el.dataset.metaSort; render(); };
    });
    const styleSel = document.getElementById('metaStyleSelect');
    if (styleSel) styleSel.onchange = (e) => { state.metaStyle = e.target.value; render(); };

    bindSearchInput('metaSearchInput', 'metaResults', renderMeta, (v) => { state.metaSearch = v; });
    document.querySelectorAll('[data-comp-id]').forEach((el) => {
      el.onclick = () => openCompDetail(el.dataset.compId);
    });

    /* 3. 아이템 */
    const refreshItemsBtn = document.getElementById('refreshItemsBtn');
    if (refreshItemsBtn) refreshItemsBtn.onclick = () => handleQuickRefresh(refreshItemsBtn, 'items', '아이템 도감');
    document.querySelectorAll('[data-item-view]').forEach((el) => {
      el.onclick = () => { state.itemViewMode = el.dataset.itemView; itemHoverTip.hidden = true; render(); };
    });
    document.querySelectorAll('[data-item-cat]').forEach((el) => {
      el.onclick = () => { state.itemCategory = el.dataset.itemCat; itemHoverTip.hidden = true; render(); };
    });
    document.querySelectorAll('[data-item-tier]').forEach((el) => {
      el.onclick = () => { state.itemTier = el.dataset.itemTier; render(); };
    });
    document.querySelectorAll('[data-item-role]').forEach((el) => {
      el.onclick = () => { state.itemRole = el.dataset.itemRole; render(); };
    });
    bindSearchInput('itemSearchInput', 'itemsResults', renderItems, (v) => { state.itemSearch = v; });
    document.querySelectorAll('[data-item-id]').forEach((el) => {
      el.onclick = () => openItemDetail(el.dataset.itemId);
    });

    /* 4. 날먹 조합 */
    const checkCheeseBtn = document.getElementById('checkCheeseBtn');
    if (checkCheeseBtn) {
      checkCheeseBtn.onclick = async () => {
        state.cheeseLastCheck = new Date().toLocaleString('ko-KR');
        const updated = await syncRemoteDataIfAvailable(false);
        if (!updated) render();
      };
    }
    const addCheeseBtn = document.getElementById('addCheeseBtn');
    if (addCheeseBtn) addCheeseBtn.onclick = openCheeseForm;
    document.querySelectorAll('[data-cheese-badge]').forEach((el) => {
      el.onclick = () => { state.cheeseBadge = el.dataset.cheeseBadge; render(); };
    });
    bindSearchInput('cheeseSearchInput', 'cheeseResults', renderCheeseSection, (v) => { state.cheeseSearch = v; });
    document.querySelectorAll('[data-del-cheese]').forEach((btn) => {
      btn.onclick = () => {
        if (!confirm('이 날먹 조합 카드를 삭제할까요?')) return;
        state.cheese = state.cheese.filter((x) => x.id !== btn.dataset.delCheese);
        STORE.save('cheese', state.cheese);
        render();
        toast('삭제했습니다.');
      };
    });

    /* 5. 유튜브 */
    const syncYt = document.getElementById('syncYtMetaBtn');
    if (syncYt) {
      syncYt.onclick = async () => {
        toast('유튜브에서 실제 제목과 채널명을 불러오는 중...');
        await hydrateYouTubeMeta(true);
        toast('유튜브 제목·채널명 동기화를 완료했습니다!');
      };
    }
    const addVid = document.getElementById('addVideoBtn');
    if (addVid) addVid.onclick = openAddVideoForm;
    document.querySelectorAll('[data-yt]').forEach((el) => {
      el.onclick = () => { state.videoYoutuber = el.dataset.yt; state.playingVideoId = null; render(); };
    });
    bindSearchInput('videoSearchInput', (v) => { state.videoSearch = v; });
    document.querySelectorAll('[data-play-inline]').forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        const id = el.dataset.playInline;
        if (state.playingVideoId !== id) {
          state.playingVideoId = id;
          render();
        }
      };
    });
    document.querySelectorAll('[data-open-theater]').forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        openVideoDetail(el.dataset.openTheater);
      };
    });
    document.querySelectorAll('[data-del-video]').forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        if (!confirm('이 영상을 목록에서 삭제할까요?')) return;
        const id = el.dataset.delVideo;
        if (state.playingVideoId === id) state.playingVideoId = null;
        state.videos = state.videos.filter((x) => x.id !== id);
        STORE.save('videos', state.videos);
        render();
        toast('영상을 삭제했습니다.');
      };
    });
    /* 통합 꿀팁 섹션 전환 */
    document.querySelectorAll('[data-hub-sec]').forEach((el) => {
      el.onclick = () => { state.hubSection = el.dataset.hubSec; state.playingVideoId = null; render(); };
    });

    if (state.tab === 'hub' || state.tab === 'videos') {
      hydrateYouTubeMeta(false);
    }

    /* 6. 개발자 팁 */
    const addTipBtn = document.getElementById('addTipBtn');
    if (addTipBtn) addTipBtn.onclick = () => openTipForm();
    const exportTipsBtn = document.getElementById('exportTipsBtn');
    if (exportTipsBtn) {
      exportTipsBtn.onclick = () => {
        STORE.downloadJsonFile('tips.json', { tips: state.tips });
        toast('tips.json 파일을 다운로드했습니다.');
      };
    }
    document.querySelectorAll('[data-tip-cat]').forEach((el) => {
      el.onclick = () => { state.tipCategory = el.dataset.tipCat; render(); };
    });
    bindSearchInput('tipSearchInput', 'tipsResults', renderTipsSection, (v) => { state.tipSearch = v; });
    document.querySelectorAll('[data-like-tip]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.likeTip;
        const already = Boolean(state.tipLikes[id]);
        state.tipLikes[id] = !already;
        state.tips = state.tips.map((t) =>
          t.id === id ? { ...t, likes: Math.max(0, (t.likes || 0) + (already ? -1 : 1)) } : t
        );
        STORE.save('tipLikes', state.tipLikes);
        STORE.save('tips', state.tips);
        render();
      };
    });
    document.querySelectorAll('[data-pin-tip]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.pinTip;
        state.tips = state.tips.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t));
        STORE.save('tips', state.tips);
        render();
      };
    });
    document.querySelectorAll('[data-edit-tip]').forEach((btn) => {
      btn.onclick = () => {
        const found = state.tips.find((t) => t.id === btn.dataset.editTip);
        if (found) openTipForm(found);
      };
    });
    document.querySelectorAll('[data-del-tip]').forEach((btn) => {
      btn.onclick = () => {
        if (!confirm('이 팁을 삭제할까요?')) return;
        state.tips = state.tips.filter((t) => t.id !== btn.dataset.delTip);
        STORE.save('tips', state.tips);
        render();
        toast('팁을 삭제했습니다.');
      };
    });
  }

  function render() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === state.tab);
    });
    const main = document.getElementById('appMain');
    switch (state.tab) {
      case 'meta':
        main.innerHTML = renderMeta();
        break;
      case 'finder':
        main.innerHTML = window.TFTDeckFinder.render(state.comps);
        break;
      case 'champions':
        main.innerHTML = window.TFTChampions.render();
        break;
      case 'items':
        main.innerHTML = renderItems();
        break;
      case 'hub':
      case 'cheese':
      case 'videos':
      case 'tips':
        main.innerHTML = renderGuidesHub();
        break;
      case 'ranking':
      default:
        main.innerHTML = renderRanking();
        break;
    }
    bindTabEvents();
    if (state.tab === 'champions') window.TFTChampions.bind(render);
    if (state.tab === 'finder') window.TFTDeckFinder.bind(openCompDetail);

    /* 개발자 모드 전용 바인딩 (새 덱 추가, 챔피언·시너지 수정) */
    const addCompBtn = document.getElementById('addCompBtn');
    if (addCompBtn) addCompBtn.onclick = () => openCompForm();
    document.querySelectorAll('[data-dev-edit-champ]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        openChampEditForm(btn.dataset.devEditChamp);
      };
    });
    document.querySelectorAll('[data-dev-edit-trait]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        openTraitEditForm(btn.dataset.devEditTrait);
      };
    });
  }

  /* 초기화 */
  function init() {
    /* 정적 헤더 아이콘 삽입 */
    document.querySelectorAll('[data-icon]').forEach((el) => {
      el.innerHTML = ICONS.ui(el.dataset.icon);
    });
    document.getElementById('brandBtn').onclick = () => {
      state.tab = 'ranking';
      render();
    };
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.onclick = () => {
        state.tab = btn.dataset.tab;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    });
    const devModeBtn = document.getElementById('devModeBtn');
    if (devModeBtn) devModeBtn.onclick = openDevAuthOrPanel;
    document.getElementById('openSettingsBtn').onclick = openSettingsModal;
    document.getElementById('modalCloseBtn').onclick = closeModal;
    document.getElementById('modalBackdrop').onclick = (e) => {
      if (e.target.id === 'modalBackdrop') closeModal();
    };
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    updateHeaderIndicators();
    render();
    syncRemoteDataIfAvailable(true);
    hydrateYouTubeMeta(false);
  }

  init();
})();
