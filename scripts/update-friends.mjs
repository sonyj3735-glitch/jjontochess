/* Riot API로 친구 10명의 실시간 랭크 / TOP4 확률 / 최근 전적을 자동 갱신하는 스크립트
 * 사용법:
 *   1) GitHub 저장소 Settings > Secrets and variables > Actions 에 RIOT_API_KEY 등록
 *   2) data/friends-roster.json 의 친구 목록을 자동으로 읽어옵니다.
 *   3) GitHub Actions(.github/workflows/update-data.yml)가 주기적으로 실행되어
 *      data/friends.json 과 js/friends-live.js 를 모두 갱신합니다.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const API_KEY = process.env.RIOT_API_KEY;
if (!API_KEY) {
  console.log('RIOT_API_KEY가 설정되지 않아 업데이트를 건너뜁니다.');
  process.exit(0);
}

const REGION = 'asia'; // 계정/매치 라우팅 (한국은 asia)
const PLATFORM = 'kr'; // 랭크 라우팅 (한국은 kr)
const headers = { 'X-Riot-Token': API_KEY };
const matchCache = new Map();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url, maxRetry = 3) {
  for (let attempt = 1; attempt <= maxRetry; attempt++) {
    await sleep(120);
    const res = await fetch(url, { headers });
    if (res.status === 429) {
      const retryAfter = parseInt(res.headers.get('retry-after') || '10', 10);
      const waitMs = Math.max(2, Math.min(retryAfter + 1, 130)) * 1000;
      console.log(`429 제한 도달 -> ${waitMs / 1000}초 대기 후 재시도 (${attempt}/${maxRetry})`);
      await sleep(waitMs);
      continue;
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} - ${url}`);
    }
    return res.json();
  }
  throw new Error(`재시도 횟수 초과: ${url}`);
}

async function fetchFriendStats(friend) {
  const acct = await fetchJson(
    `https://${REGION}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(friend.riotId)}/${encodeURIComponent(friend.tag)}`
  );
  const puuid = acct.puuid;
  const encPuuid = encodeURIComponent(puuid);
  let leagues = null;
  try {
    leagues = await fetchJson(`https://${PLATFORM}.api.riotgames.com/tft/league/v1/by-puuid/${encPuuid}`);
  } catch {
    try {
      leagues = await fetchJson(`https://${PLATFORM}.api.riotgames.com/tft/league/v1/entries/by-puuid/${encPuuid}`);
    } catch {
      const summoner = await fetchJson(`https://${PLATFORM}.api.riotgames.com/tft/summoner/v1/summoners/by-puuid/${encPuuid}`);
      if (summoner?.id) {
        leagues = await fetchJson(`https://${PLATFORM}.api.riotgames.com/tft/league/v1/entries/by-summoner/${encodeURIComponent(summoner.id)}`);
      }
    }
  }
  const ranked = (leagues || []).find((l) => l.queueType === 'RANKED_TFT');

  const tier = ranked?.tier || 'UNRANKED';
  const division = !ranked || ['MASTER', 'GRANDMASTER', 'CHALLENGER'].includes(tier) ? '' : (ranked.rank || '');
  const lp = ranked?.leaguePoints || 0;
  const wins = ranked?.wins || 0;
  const losses = ranked?.losses || 0;

  const matchIds = await fetchJson(
    `https://${REGION}.api.riotgames.com/tft/match/v1/matches/by-puuid/${encodeURIComponent(puuid)}/ids?count=20`
  );

  const rankedRecent = [];
  const traitCounts = {};
  const itemCounts = {};
  const recentBoards = [];
  let lastUnits = [];

  for (const mid of matchIds || []) {
    if (rankedRecent.length >= 10) break;
    try {
      let m = matchCache.get(mid);
      if (!m) {
        m = await fetchJson(`https://${REGION}.api.riotgames.com/tft/match/v1/matches/${encodeURIComponent(mid)}`);
        matchCache.set(mid, m);
      }
      /* 19시즌 솔로 랭크 게임(queue_id 1100, tft_set_number 19)만 집계 */
      if (Number(m.info?.queue_id) !== 1100 || Number(m.info?.tft_set_number) !== 19) continue;
      const me = m.info?.participants?.find((p) => p.puuid === puuid);
      if (me?.placement) {
        rankedRecent.push(me.placement);
        for (const tr of me.traits || []) {
          if (tr.tier_current >= 1 && !/UniqueTrait/i.test(String(tr.name || ''))) {
            const clean = String(tr.name || '').replace(/^DA_19_|^DA_|^TFT\d+_|^Set\d+_/g, '').replace(/19$/, '');
            if (clean) traitCounts[clean] = (traitCounts[clean] || 0) + 1;
          }
        }
        if (Array.isArray(me.units) && me.units.length) {
          const boardNames = me.units.map((u) => String(u.character_id || '')).filter(Boolean);
          if (boardNames.length) recentBoards.push(boardNames);
          if (lastUnits.length === 0) {
            lastUnits = [...me.units]
              .sort((a, b) => (Number(a.rarity) || 0) - (Number(b.rarity) || 0))
              .filter((u) => u.character_id)
              .map((u) => ({
                name: String(u.character_id),
                stars: Number(u.tier) || 1,
                items: (u.itemNames || [])
                  .map(String)
                  .filter((k) => k && !/Tactician|Assist/i.test(k))
                  .slice(0, 3),
              }));
          }
          for (const u of me.units) {
            for (const itId of u.itemNames || []) {
              const k = String(itId || '');
              if (k && !/Emblem|Tactician|Assist/i.test(k)) {
                itemCounts[k] = (itemCounts[k] || 0) + 1;
              }
            }
          }
        }
      }
    } catch (err) {
      console.warn(`  매치 조회 생략 (${mid}): ${err.message}`);
    }
  }

  const hasSet19Ranked = rankedRecent.length > 0;
  if (!hasSet19Ranked) {
    return {
      id: friend.id || `f_${friend.riotId}_${friend.tag}`,
      name: friend.name || friend.riotId,
      riotId: friend.riotId,
      tag: friend.tag,
      tier: 'UNRANKED',
      division: '',
      lp: 0,
      games: 0,
      wins: 0,
      losses: 0,
      top4Rate: 0,
      winRate: 0,
      avgPlace: 0,
      favoriteComp: '',
      mainItems: [],
      lastUnits: [],
      recentBoards: [],
      recent: [],
      noSet19Ranked: true,
      memo: '19시즌 랭크 게임 전적이 없습니다',
      fetchedOk: true,
    };
  }

  const top4Count = rankedRecent.filter((p) => p <= 4).length;
  const winCount = rankedRecent.filter((p) => p === 1).length;
  const avgPlace = rankedRecent.reduce((a, b) => a + b, 0) / rankedRecent.length;
  const topTrait = Object.entries(traitCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
  const topItems = Object.entries(itemCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
  const totalGames = wins + losses;

  return {
    id: friend.id || `f_${friend.riotId}_${friend.tag}`,
    name: friend.name || friend.riotId,
    riotId: friend.riotId,
    tag: friend.tag,
    tier,
    division,
    lp,
    games: totalGames > 0 ? totalGames : rankedRecent.length,
    wins,
    losses,
    top4Rate: Number(((top4Count / rankedRecent.length) * 100).toFixed(1)),
    winRate: Number(((winCount / rankedRecent.length) * 100).toFixed(1)),
    avgPlace: Number(avgPlace.toFixed(2)),
    favoriteComp: topTrait,
    mainItems: topItems,
    lastUnits,
    recentBoards,
    recent: rankedRecent,
    noSet19Ranked: false,
    memo: `19시즌 랭크 게임 기준 (최근 ${rankedRecent.length}판 집계)`,
    fetchedOk: true,
  };
}

const rosterPath = path.join(process.cwd(), 'data', 'friends-roster.json');
const roster = JSON.parse(await fs.readFile(rosterPath, 'utf-8'));
const friendsList = roster.friends || [];

const results = [];
for (let i = 0; i < friendsList.length; i++) {
  const f = friendsList[i];
  console.log(`[${i + 1}/${friendsList.length}] ${f.riotId}#${f.tag} 조회 중...`);
  try {
    const row = await fetchFriendStats(f);
    results.push(row);
    console.log(`  완료: ${row.tier} ${row.division} ${row.lp}LP | TOP4 ${row.top4Rate}%`);
  } catch (err) {
    console.warn(`  실패 (${f.riotId}#${f.tag}):`, err.message);
    results.push({
      id: f.id || `f_${i + 1}`,
      name: f.name || f.riotId,
      riotId: f.riotId,
      tag: f.tag,
      tier: 'UNRANKED',
      division: '',
      lp: 0,
      games: 0,
      wins: 0,
      losses: 0,
      top4Rate: 0,
      winRate: 0,
      avgPlace: 0,
      favoriteComp: '',
      mainItems: [],
      recent: [],
      memo: '조회 실패: API 키 또는 닉네임을 확인하세요',
      fetchedOk: false,
    });
  }
}

const okCount = results.filter((r) => r.fetchedOk).length;
if (okCount === 0) {
  console.warn('성공한 조회가 0건이어서 기존 friends.json / friends-live.js를 덮어쓰지 않습니다.');
  process.exit(0);
}

const updatedAt = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) + ' KST';
const payload = { updatedAt, source: 'riot_api', friends: results };
const jsonText = JSON.stringify(payload, null, 2);

await fs.writeFile(path.join(process.cwd(), 'data', 'friends.json'), jsonText, 'utf-8');
await fs.writeFile(
  path.join(process.cwd(), 'js', 'friends-live.js'),
  `/* Riot API 자동 갱신 데이터 (${updatedAt}) */\nwindow.TFT_LIVE_FRIENDS = ${jsonText};\n`,
  'utf-8'
);
console.log(`업데이트 완료: ${okCount}/${friendsList.length}명 성공`);
