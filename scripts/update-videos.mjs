/* API 키 없이 완전 무료로 유튜브 채널 RSS 피드에서 최신 영상을 가져오는 스크립트
 * 아래 CHANNELS 목록에 원하는 롤토체스 유튜버의 채널 ID(UC로 시작)를 입력하면 됩니다.
 * (유튜브 채널 페이지 소스 보기에서 "externalId":"UC..." 를 검색하면 쉽게 찾을 수 있습니다.)
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const CHANNELS = [
  // { youtuberId: 'yt-gururu', name: '구루루', channelId: 'UCxxxxxxxxxxxxxxxxxxxxxx' },
];

if (CHANNELS.length === 0) {
  console.log('설정된 채널 ID가 없어 유튜브 자동 업데이트를 건너뜁니다.');
  process.exit(0);
}

function parseEntries(xml, youtuberId) {
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, 6);
  return entries.map((match) => {
    const block = match[1];
    const videoId = (block.match(/<yt:videoId>(.*?)<\/yt:videoId>/) || [])[1] || '';
    const title = ((block.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '')
      .replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
    const published = ((block.match(/<published>(.*?)<\/published>/) || [])[1] || '').slice(0, 10);
    return {
      id: `v_${videoId}`,
      youtuberId,
      title,
      topic: '덱 공략',
      duration: '',
      publishedAt: published,
      videoId,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      summary: 'YouTube RSS 자동 업데이트',
    };
  });
}

const allVideos = [];
for (const ch of CHANNELS) {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${ch.channelId}`);
    if (!res.ok) continue;
    const xml = await res.text();
    allVideos.push(...parseEntries(xml, ch.youtuberId));
  } catch (err) {
    console.warn(`RSS 수집 실패 (${ch.name}):`, err.message);
  }
}

if (allVideos.length > 0) {
  allVideos.sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
  const outPath = path.join(process.cwd(), 'data', 'videos.json');
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(
    outPath,
    JSON.stringify(
      {
        updatedAt: new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) + ' KST',
        videos: allVideos.slice(0, 30),
      },
      null,
      2
    ),
    'utf-8'
  );
  console.log(`유튜브 영상 업데이트 완료: ${allVideos.length}개`);
}
