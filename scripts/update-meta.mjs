/* 한국 서버 10개 티어 누적 메타 & 아이템 Place Delta(등수 변화) 집계 스크립트 (GitHub Actions / Node 20+)
 * - data/meta-state.json 에 매 실행마다 신규 매치를 계속 누적 합산 (새 패치 감지 시 자동 리셋)
 * - 레벨별 기대 등수 대비 등수 변화(Place Delta) + 베이지안 보정(m=15)으로 MetaTFT 스타일 티어 산출
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const API_KEY = process.env.RIOT_API_KEY;
if (!API_KEY) {
  console.log('RIOT_API_KEY가 설정되지 않아 메타 누적 집계를 건너뜁니다.');
  process.exit(0);
}

const MATCHES_PER_TIER = Number(process.env.META_MATCHES_PER_TIER || 6);
const PRIOR_M = 15;
const headers = { 'X-Riot-Token': API_KEY };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const root = process.cwd();
const statePath = path.join(root, 'data', 'meta-state.json');

async function fetchRiot(url, maxRetry = 4) {
  for (let attempt = 1; attempt <= maxRetry; attempt++) {
    await sleep(130);
    const res = await fetch(url, { headers });
    if (res.status === 429) {
      const sec = Math.max(3, Math.min(parseInt(res.headers.get('retry-after') || '12', 10) + 1, 130));
      console.log(`429 제한 -> ${sec}초 대기 후 재시도 (${attempt}/${maxRetry})`);
      await sleep(sec * 1000);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} - ${url}`);
    return res.json();
  }
  throw new Error(`재시도 초과: ${url}`);
}

const itemNameById = new Map();
const itemNameByNorm = new Map();
try {
  const itemsJson = JSON.parse(await fs.readFile(path.join(root, 'data', 'items.json'), 'utf-8'));
  for (const it of itemsJson.items || []) {
    if (it.id && it.name) {
      itemNameById.set(it.id, it.name);
      const norm = String(it.id).replace(/^TFT\d*_Item_(Artifact_)?|^DA_/g, '').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
      if (norm && !itemNameByNorm.has(norm)) itemNameByNorm.set(norm, it.name);
    }
  }
} catch {}

const champNameByKey = new Map();
try {
  const portRaw = await fs.readFile(path.join(root, 'js', 'champion-portraits.js'), 'utf-8');
  const portObj = JSON.parse(portRaw.replace(/^[\s\S]*?window\.TFT_PORTRAITS\s*=\s*/, '').replace(/;\s*$/, ''));
  for (const [kor, url] of Object.entries(portObj)) {
    const m = String(url).match(/\/([^/]+)\.png$/);
    if (m) {
      champNameByKey.set(m[1].toLowerCase(), kor);
      const clean = m[1].replace(/^DA_|^TFT\d+_|^19_|19$|_19_/g, '').toLowerCase();
      if (clean) champNameByKey.set(clean, kor);
    }
  }
} catch {}

const TRAIT_KO = {
  '8bit': '8비트', beachpop: '비치 팝', classical: '클래식', hyperpop: '하이퍼팝',
  ionicspark: 'Ionic Spark', jazz: '재즈', kda: 'K/DA', pentakill: '펜타킬',
  truedamage: 'True Damage', heartsteel: 'HEARTSTEEL', rock: '락', indie: '인디',
  illbeats: '일비트', tango: '탱고', bodyguard: '경호대', juggernaut: '전쟁기계',
  frontman: '프론트맨', choreographer: '안무가', slayer: '학살자', renegade: '무법자',
  prodigy: '신동', starmaker: '스타 제조기', rapidfire: '신속타격대', trickshot: '재주꾼',
  marksman: '명사수', arcanist: '비전 마법사', spellweaver: '주문술사', bruiser: '난동꾼',
};

const resolveChamp = (id) => {
  if (!id) return '';
  const raw = String(id).toLowerCase();
  if (champNameByKey.has(raw)) return champNameByKey.get(raw);
  const clean = String(id).replace(/^DA_|^TFT\d+_|^19_|19$|_19_/g, '').toLowerCase();
  return champNameByKey.get(clean) || String(id).replace(/^DA_|^TFT\d+_|19$/g, '');
};
const resolveItem = (id) => {
  if (!id) return '';
  if (itemNameById.has(id)) return itemNameById.get(id);
  const norm = String(id).replace(/^TFT\d*_Item_(Artifact_)?|^DA_(Item_|Artifact_)?/g, '').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
  return itemNameByNorm.get(norm) || String(id).replace(/^TFT\d*_Item_(Artifact_)?|^DA_/g, '');
};
const resolveTrait = (raw) => {
  const clean = String(raw || '').replace(/^TFT\d+_|^DA_19_|^DA_|^Set\d+_/g, '').replace(/19$/, '');
  const key = clean.replace(/[^A-Za-z0-9]/g, '').toLowerCase();
  return TRAIT_KO[key] || clean;
};

/* 기존 누적 상태 로드 */
let gamePatch = '';
let seenMatches = new Set();
let tierSamples = {
  CHALLENGER: 0, GRANDMASTER: 0, MASTER: 0, DIAMOND: 0, EMERALD: 0,
  PLATINUM: 0, GOLD: 0, SILVER: 0, BRONZE: 0, IRON: 0,
};
let levelTotals = {};
let compBuckets = {};
let itemBuckets = {};

try {
  const saved = JSON.parse(await fs.readFile(statePath, 'utf-8'));
  gamePatch = saved.gamePatch || '';
  seenMatches = new Set(saved.seenMatchIds || []);
  if (saved.tierSamples) tierSamples = { ...tierSamples, ...saved.tierSamples };
  if (saved.levelTotals) levelTotals = saved.levelTotals;
  if (saved.compBuckets) compBuckets = saved.compBuckets;
  if (saved.itemBuckets) itemBuckets = saved.itemBuckets;
  console.log(`기존 누적 상태 로드: ${seenMatches.size}매치 (패치 ${gamePatch})`);
} catch {}

const TIERS = [
  { id: 'CHALLENGER',  apex: true,  url: 'https://kr.api.riotgames.com/tft/league/v1/challenger' },
  { id: 'GRANDMASTER', apex: true,  url: 'https://kr.api.riotgames.com/tft/league/v1/grandmaster' },
  { id: 'MASTER',      apex: true,  url: 'https://kr.api.riotgames.com/tft/league/v1/master' },
  { id: 'DIAMOND',     apex: false, url: 'https://kr.api.riotgames.com/tft/league/v1/entries/DIAMOND/I?queue=RANKED_TFT&page=1' },
  { id: 'EMERALD',     apex: false, url: 'https://kr.api.riotgames.com/tft/league/v1/entries/EMERALD/I?queue=RANKED_TFT&page=1' },
  { id: 'PLATINUM',    apex: false, url: 'https://kr.api.riotgames.com/tft/league/v1/entries/PLATINUM/I?queue=RANKED_TFT&page=1' },
  { id: 'GOLD',        apex: false, url: 'https://kr.api.riotgames.com/tft/league/v1/entries/GOLD/I?queue=RANKED_TFT&page=1' },
  { id: 'SILVER',      apex: false, url: 'https://kr.api.riotgames.com/tft/league/v1/entries/SILVER/I?queue=RANKED_TFT&page=1' },
  { id: 'BRONZE',      apex: false, url: 'https://kr.api.riotgames.com/tft/league/v1/entries/BRONZE/I?queue=RANKED_TFT&page=1' },
  { id: 'IRON',        apex: false, url: 'https://kr.api.riotgames.com/tft/league/v1/entries/IRON/I?queue=RANKED_TFT&page=1' },
];

let newMatches = 0;

for (const t of TIERS) {
  try {
    let res = await fetchRiot(t.url);
    let entries = t.apex ? (res?.entries || []) : (Array.isArray(res) ? res : []);
    if (!t.apex && entries.length === 0) {
      res = await fetchRiot(t.url.replace('queue=RANKED_TFT&', ''));
      entries = Array.isArray(res) ? res : [];
    }
    const pool = entries.slice(0, 80).sort(() => Math.random() - 0.5).slice(0, 4);
    const mids = [];

    for (const pl of pool) {
      if (mids.length >= MATCHES_PER_TIER) break;
      let puuid = pl.puuid || '';
      if (!puuid && pl.summonerId) {
        try {
          const summ = await fetchRiot(`https://kr.api.riotgames.com/tft/summoner/v1/summoners/${encodeURIComponent(pl.summonerId)}`);
          puuid = summ?.puuid || '';
        } catch {}
      }
      if (!puuid) continue;
      try {
        const list = await fetchRiot(`https://asia.api.riotgames.com/tft/match/v1/matches/by-puuid/${encodeURIComponent(puuid)}/ids?count=5`);
        for (const mid of list || []) {
          if (!seenMatches.has(mid) && mids.length < MATCHES_PER_TIER) {
            seenMatches.add(mid);
            mids.push(mid);
          }
        }
      } catch {}
    }

    let addedBoards = 0;
    for (const mid of mids) {
      try {
        const m = await fetchRiot(`https://asia.api.riotgames.com/tft/match/v1/matches/${encodeURIComponent(mid)}`);
        if (m?.info?.queue_id !== 1100) continue;

        const pm = String(m.info.game_version || '').match(/(\d+\.\d+)/);
        if (pm) {
          if (!gamePatch) gamePatch = pm[1];
          else if (pm[1] !== gamePatch && newMatches === 0) {
            console.log(`새 패치 감지 (${gamePatch} -> ${pm[1]}) -> 누적 초기화`);
            compBuckets = {}; itemBuckets = {}; levelTotals = {};
            Object.keys(tierSamples).forEach((k) => { tierSamples[k] = 0; });
            gamePatch = pm[1];
          }
        }

        newMatches++;
        for (const p of m.info.participants || []) {
          const pl = Number(p.placement);
          if (pl < 1 || pl > 8) continue;
          addedBoards++;

          const lvKey = `L${Math.max(6, Math.min(10, Number(p.level) || 8))}`;
          if (!levelTotals[lvKey]) levelTotals[lvKey] = { games: 0, sumPlace: 0 };
          levelTotals[lvKey].games++;
          levelTotals[lvKey].sumPlace += pl;

          for (const uAll of p.units || []) {
            const uChamp = resolveChamp(uAll.character_id);
            for (const inm of uAll.itemNames || []) {
              const kItem = resolveItem(inm);
              if (!kItem) continue;
              if (!itemBuckets[kItem]) {
                itemBuckets[kItem] = { games: 0, sumPlace: 0, top4Count: 0, winCount: 0, champs: {}, byLevel: {} };
              }
              const ib = itemBuckets[kItem];
              ib.games++;
              ib.sumPlace += pl;
              if (pl <= 4) ib.top4Count++;
              if (pl === 1) ib.winCount++;
              ib.byLevel[lvKey] = (ib.byLevel[lvKey] || 0) + 1;
              if (uChamp) ib.champs[uChamp] = (ib.champs[uChamp] || 0) + 1;
            }
          }

          const activeTraits = (p.traits || [])
            .filter((tr) => tr.tier_current >= 1 && !String(tr.name || '').includes('UniqueTrait'))
            .sort((a, b) => (b.style - a.style) || (b.num_units - a.num_units));
          const topTraits = activeTraits.slice(0, 2).map((tr) => resolveTrait(tr.name)).filter(Boolean);
          if (!topTraits.length) continue;

          const units = (p.units || []).sort(
            (a, b) => ((b.itemNames?.length || 0) - (a.itemNames?.length || 0)) || ((b.rarity || 0) - (a.rarity || 0))
          );
          if (!units.length) continue;
          const mainUnit = resolveChamp(units[0].character_id);
          if (!mainUnit) continue;

          const compKey = `${topTraits[0]} ${mainUnit}`;
          if (!compBuckets[compKey]) {
            compBuckets[compKey] = { name: compKey, traits: topTraits, byTier: {}, unitStats: {}, totalGames: 0 };
          }
          const b = compBuckets[compKey];
          b.totalGames++;
          if (!b.byTier[t.id]) b.byTier[t.id] = { games: 0, sumPlace: 0, top4Count: 0, winCount: 0 };
          b.byTier[t.id].games++;
          b.byTier[t.id].sumPlace += pl;
          if (pl <= 4) b.byTier[t.id].top4Count++;
          if (pl === 1) b.byTier[t.id].winCount++;

          for (const u of units.filter((x) => (x.itemNames?.length || 0) >= 1).slice(0, 3)) {
            const uName = resolveChamp(u.character_id);
            if (!uName) continue;
            if (!b.unitStats[uName]) b.unitStats[uName] = { count: 0, items: {} };
            b.unitStats[uName].count++;
            for (const inm of u.itemNames || []) {
              const kItem = resolveItem(inm);
              if (kItem) b.unitStats[uName].items[kItem] = (b.unitStats[uName].items[kItem] || 0) + 1;
            }
          }
        }
      } catch {}
    }
    tierSamples[t.id] = (tierSamples[t.id] || 0) + addedBoards;
    console.log(`[${t.id}] +${addedBoards} boards (total ${tierSamples[t.id]})`);
  } catch (err) {
    console.warn(`[${t.id}] skipped: ${err.message}`);
  }
}

/* 레벨별 실측 기대 등수 & 아이템 Place Delta(베이지안 보정) 산출 */
const levelAvg = {};
for (const [lk, lt] of Object.entries(levelTotals)) {
  levelAvg[lk] = lt.games > 0 ? lt.sumPlace / lt.games : 4.5;
}

const itemStats = {};
for (const [k, v] of Object.entries(itemBuckets)) {
  if (!v.games) continue;
  const itemAvg = v.sumPlace / v.games;
  let expSum = 0;
  let lvCnt = 0;
  for (const [lk, cnt] of Object.entries(v.byLevel || {})) {
    expSum += cnt * (levelAvg[lk] ?? 4.5);
    lvCnt += cnt;
  }
  const expectedPlace = lvCnt > 0 ? expSum / lvCnt : 4.5;
  const rawDelta = itemAvg - expectedPlace;
  const delta = (rawDelta * v.games) / (v.games + PRIOR_M);
  itemStats[k] = {
    games: v.games,
    sumPlace: Number(v.sumPlace.toFixed(2)),
    top4Count: v.top4Count,
    winCount: v.winCount,
    avgPlace: Number(itemAvg.toFixed(2)),
    expectedPlace: Number(expectedPlace.toFixed(2)),
    delta: Number(delta.toFixed(3)),
    rawDelta: Number(rawDelta.toFixed(3)),
    topChamps: Object.entries(v.champs || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([cn]) => cn),
  };
}

const comps = Object.values(compBuckets)
  .filter((b) => b.totalGames >= 3)
  .sort((a, b) => b.totalGames - a.totalGames)
  .slice(0, 24)
  .map((b, idx) => ({
    id: `kr_live_${idx + 1}`,
    name: b.name,
    enName: '',
    style: '실시간 집계',
    difficulty: '보통',
    traits: b.traits,
    levelTiming: '한국 서버 누적 통계 기반',
    augments: [],
    buildUpTip: `한국 서버 챌린저~아이언 누적 ${b.totalGames}보드에서 집계된 조합입니다.`,
    carries: Object.entries(b.unitStats || {})
      .sort((a, c) => c[1].count - a[1].count)
      .slice(0, 3)
      .map(([name, us], uIdx) => ({
        name,
        cost: 4,
        role: uIdx === 0 ? '메인 캐리' : '서브 핵심',
        items: Object.entries(us.items || {}).sort((a, c) => c[1] - a[1]).slice(0, 3).map(([it]) => it),
        alt: '',
      })),
    board: [],
    byTier: b.byTier,
  }));

const totalBoards = Object.values(tierSamples).reduce((a, b) => a + (Number(b) || 0), 0);
const seenArr = [...seenMatches].slice(-5000);
const updatedAt = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) + ' KST';

await fs.writeFile(
  statePath,
  JSON.stringify(
    { updatedAt, gamePatch, totalMatches: seenArr.length, totalBoards, seenMatchIds: seenArr, tierSamples, levelTotals, compBuckets, itemBuckets },
    null,
    2
  ),
  'utf-8'
);

if (comps.length > 0) {
  const payload = { updatedAt, source: 'riot_api_kr', patch: '19.2b', gamePatch, totalMatches: seenArr.length, totalBoards, tierSamples, itemStats, comps };
  const jsonText = JSON.stringify(payload, null, 2);
  await fs.writeFile(path.join(root, 'data', 'meta.json'), jsonText, 'utf-8');
  await fs.writeFile(
    path.join(root, 'js', 'meta-live.js'),
    `/* 한국 서버 누적 Riot API 메타 & 아이템 Delta (${updatedAt} · 총 ${totalBoards}보드) */\nwindow.TFT_LIVE_META = ${jsonText};\n`,
    'utf-8'
  );
  console.log(`누적 업데이트 완료: +${newMatches}매치 | 총 ${seenArr.length}매치 (${totalBoards}보드)`);
}
