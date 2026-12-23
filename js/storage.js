/* 브라우저 localStorage 저장·복원 및 정적 JSON 자동 연동(배포 시 GitHub Actions 결과 반영) */
window.TFTStorage = (function () {
  const KEYS = {
    friends: 'tft_hub_friends_v2',
    cheese: 'tft_hub_cheese_v1',
    youtubers: 'tft_hub_youtubers_v2',
    videos: 'tft_hub_videos_v2',
    tips: 'tft_hub_tips_v1',
    tipLikes: 'tft_hub_tip_likes_v1',
    riotApiKey: 'tft_hub_riot_api_key_v1',
    riotProxyUrl: 'tft_hub_riot_proxy_url_v1',
  };

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(KEYS[key] || key);
      if (raw === null) return JSON.parse(JSON.stringify(fallback));
      return safeParse(raw, JSON.parse(JSON.stringify(fallback)));
    } catch {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(KEYS[key] || key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function clearAll() {
    Object.values(KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {}
    });
  }

  /* HTTP 환경(배포 사이트)에서 data/*.json 파일이 있으면 자동 읽어 최신화
   * GitHub Pages(*.github.io/repo/)에서는 CDN 캐시 지연을 피하기 위해 raw.githubusercontent.com을 우선 조회 */
  async function tryFetchJson(relativePath) {
    if (window.location.protocol === 'file:') {
      return { ok: false, reason: 'file_protocol' };
    }
    const cleanPath = String(relativePath || '').replace(/^\.\//, '');
    const urls = [];
    const hostMatch = window.location.hostname.match(/^([^.]+)\.github\.io$/i);
    if (hostMatch) {
      const owner = hostMatch[1];
      const segs = window.location.pathname.split('/').filter(Boolean);
      const repo = segs[0] || `${owner}.github.io`;
      urls.push(`https://raw.githubusercontent.com/${owner}/${repo}/main/${cleanPath}?t=${Date.now()}`);
    }
    urls.push(`./${cleanPath}?t=${Date.now()}`);

    for (const url of urls) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) continue;
        const data = await res.json();
        return { ok: true, data };
      } catch {}
    }
    return { ok: false, reason: 'fetch_failed' };
  }

  function exportAll(state) {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: '1.0',
      friends: state.friends,
      cheese: state.cheese,
      youtubers: state.youtubers,
      videos: state.videos,
      tips: state.tips,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tft-friends-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function downloadJsonFile(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return { load, save, clearAll, tryFetchJson, exportAll, downloadJsonFile };
})();
