/* Reddit r/CompetitiveTFT 공개 JSON 피드에서 최신 날먹/OP/유물 시너지 글을 자동 수집하는 스크립트
 * 별도의 API 키 없이 무료로 동작합니다.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const KEYWORDS = ['broken', 'blighting', 'artifact', 'op', 'free lp', 'tech', 'exodia', 'hotfix', 'hidden', 'cheese', 'mel', 'manazane'];

try {
  const res = await fetch('https://www.reddit.com/r/CompetitiveTFT/hot.json?limit=40', {
    headers: { 'User-Agent': 'tft-friends-hub/1.0' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const posts = json?.data?.children || [];

  const matched = posts
    .map((c) => c.data)
    .filter((p) => {
      const text = `${p.title || ''} ${p.selftext || ''}`.toLowerCase();
      return (p.ups || 0) >= 20 && KEYWORDS.some((kw) => text.includes(kw));
    })
    .slice(0, 6)
    .map((p) => ({
      id: `ch_reddit_${p.id}`,
      title: p.title,
      badge: '숨은 1티어',
      powerScore: Math.min(99, 75 + Math.floor((p.ups || 0) / 15)),
      riskLabel: `추천 ${p.ups || 0}`,
      patch: '19.2b',
      required: '원문 게시글에서 핵심 유물/증강/기물 조건 확인',
      whyStrong: (p.selftext || '').slice(0, 220) || 'r/CompetitiveTFT 인기 게시글에서 자동 수집된 메타 정보입니다.',
      steps: [
        '아래 출처 보기 링크를 눌러 원문 조합/증강 조건을 확인하세요.',
        '게임 중 해당 유물이나 증강이 떴을 때만 각을 보는 것을 추천합니다.',
        '패치/핫픽스 직후 성능이 변동될 수 있습니다.',
      ],
      source: 'r/CompetitiveTFT 자동 수집',
      sourceUrl: `https://www.reddit.com${p.permalink}`,
      updatedAt: new Date().toLocaleDateString('ko-KR'),
    }));

  if (matched.length > 0) {
    const outPath = path.join(process.cwd(), 'data', 'cheese.json');
    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(
      outPath,
      JSON.stringify(
        {
          updatedAt: new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) + ' KST',
          items: matched,
        },
        null,
        2
      ),
      'utf-8'
    );
    console.log(`날먹 조합 자동 수집 완료: ${matched.length}건`);
  } else {
    console.log('조건에 맞는 신규 글이 없습니다.');
  }
} catch (err) {
  console.warn('날먹 조합 수집 건너뜀:', err.message);
}
