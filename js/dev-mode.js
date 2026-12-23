/* 개발자 모드 인증 + 전 탭 수정사항(기물·배치·아이템·설명·팁) 통합 저장/배포 모듈 */
window.TFTDev = (function () {
  const LS_KEY = 'tft_dev_overrides_v1';
  const SS_AUTH = 'tft_dev_unlocked_v1';
  const DEFAULT_PW = 'jjonto19';

  /* 간단한 동기 해시 (file:// 환경에서도 crypto.subtle 없이 100% 동작) */
  function hashPw(pw) {
    const s = 'jjonto_salt_19::' + String(pw || '');
    let h1 = 0xdeadbeef ^ s.length;
    let h2 = 0x41c6ce57 ^ s.length;
    for (let i = 0; i < s.length; i++) {
      const ch = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function deepMergeOverrides(base, local) {
    /* 배포된 dev-overrides.js의 exportedAt이 브라우저 localStorage보다 최신이면 배포 파일을 우선 적용 */
    const baseTs = base && base.exportedAt ? Date.parse(base.exportedAt) : 0;
    const localTs = local && (local.updatedAt || local.exportedAt) ? Date.parse(local.updatedAt || local.exportedAt) : 0;
    const useBaseFirst = Boolean(baseTs && (!localTs || baseTs > localTs));
    const pri = useBaseFirst ? (base || {}) : (local || {});
    const sec = useBaseFirst ? (local || {}) : (base || {});

    return {
      updatedAt: pri.updatedAt || pri.exportedAt || sec.updatedAt || sec.exportedAt || null,
      exportedAt: (base && base.exportedAt) || null,
      pwHash: pri.pwHash || sec.pwHash || hashPw(DEFAULT_PW),
      champInfo: { ...(sec.champInfo || {}), ...(pri.champInfo || {}) },
      traitDesc: { ...(sec.traitDesc || {}), ...(pri.traitDesc || {}) },
      items: { ...(sec.items || {}), ...(pri.items || {}) },
      comps: pri.comps || sec.comps || null,
      buildups: pri.buildups || sec.buildups || null,
      videos: pri.videos || sec.videos || null,
      tips: pri.tips || sec.tips || null,
      cheese: pri.cheese || sec.cheese || null,
      friends: pri.friends || sec.friends || null,
    };
  }

  let overrides = deepMergeOverrides(window.TFT_DEV_OVERRIDES || {}, loadLocal());

  function saveLocal() {
    try {
      overrides.updatedAt = new Date().toISOString();
      localStorage.setItem(LS_KEY, JSON.stringify(overrides));
    } catch (e) {
      console.warn('dev overrides save failed', e);
    }
  }

  /* 페이지 로드 시 챔피언·시너지·아이템 전역 데이터에 수정사항 즉시 반영 */
  function applyGlobalOverrides() {
    const INFO = window.TFT_SET19_INFO || {};
    Object.entries(overrides.champInfo || {}).forEach(([name, patch]) => {
      INFO[name] = { ...(INFO[name] || {}), ...patch };
    });

    const TRAITS = (window.TFT_SET19 && window.TFT_SET19.traits) || [];
    Object.entries(overrides.traitDesc || {}).forEach(([tName, desc]) => {
      const tr = TRAITS.find((t) => t.name === tName);
      if (tr) tr.desc = desc;
    });

    const ITEMS = (window.TFT_OFFICIAL_ITEMS && window.TFT_OFFICIAL_ITEMS.items) || [];
    Object.entries(overrides.items || {}).forEach(([idOrName, patch]) => {
      const it = ITEMS.find((x) => x.id === idOrName || x.name === idOrName);
      if (it) Object.assign(it, patch);
    });
  }
  applyGlobalOverrides();

  let unlocked = false;
  try {
    unlocked = sessionStorage.getItem(SS_AUTH) === '1';
  } catch {
    unlocked = false;
  }

  function isUnlocked() {
    return unlocked;
  }

  function unlock(pw) {
    const clean = String(pw || '').trim();
    const expected = overrides.pwHash || hashPw(DEFAULT_PW);
    if (hashPw(clean) === expected || (overrides.pwHash === hashPw(DEFAULT_PW) && clean === DEFAULT_PW)) {
      unlocked = true;
      try { sessionStorage.setItem(SS_AUTH, '1'); } catch {}
      return true;
    }
    return false;
  }

  function lock() {
    unlocked = false;
    try { sessionStorage.removeItem(SS_AUTH); } catch {}
  }

  function changePassword(newPw) {
    if (!newPw || String(newPw).trim().length < 2) return false;
    overrides.pwHash = hashPw(String(newPw).trim());
    saveLocal();
    return true;
  }

  function getOverrides() {
    return overrides;
  }

  function setChampOverride(champName, patch) {
    if (!overrides.champInfo) overrides.champInfo = {};
    overrides.champInfo[champName] = { ...(overrides.champInfo[champName] || {}), ...patch };
    if (window.TFT_SET19_INFO) {
      window.TFT_SET19_INFO[champName] = { ...(window.TFT_SET19_INFO[champName] || {}), ...patch };
    }
    saveLocal();
  }

  function setTraitOverride(traitName, desc) {
    if (!overrides.traitDesc) overrides.traitDesc = {};
    overrides.traitDesc[traitName] = desc;
    const TRAITS = (window.TFT_SET19 && window.TFT_SET19.traits) || [];
    const tr = TRAITS.find((t) => t.name === traitName);
    if (tr) tr.desc = desc;
    saveLocal();
  }

  function setItemOverride(itemId, patch) {
    if (!overrides.items) overrides.items = {};
    overrides.items[itemId] = { ...(overrides.items[itemId] || {}), ...patch };
    const ITEMS = (window.TFT_OFFICIAL_ITEMS && window.TFT_OFFICIAL_ITEMS.items) || [];
    const it = ITEMS.find((x) => x.id === itemId || x.name === itemId);
    if (it) Object.assign(it, patch);
    saveLocal();
  }

  function setSectionData(key, value) {
    overrides[key] = value;
    saveLocal();
  }

  function resetAllOverrides() {
    const keepPwHash = overrides.pwHash;
    try { localStorage.removeItem(LS_KEY); } catch {}
    overrides = deepMergeOverrides(window.TFT_DEV_OVERRIDES || {}, {});
    if (keepPwHash) {
      overrides.pwHash = keepPwHash;
      saveLocal();
    }
  }

  function exportDeployFile(liveSnapshot) {
    const payload = {
      ...overrides,
      ...(liveSnapshot || {}),
      exportedAt: new Date().toISOString(),
    };
    const content =
      '/* 쫀토체스 개발자 모드 배포용 데이터 (이 파일을 js/dev-overrides.js 에 덮어씌우세요) */\n' +
      'window.TFT_DEV_OVERRIDES = ' +
      JSON.stringify(payload, null, 2) +
      ';\n';
    const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dev-overrides.js';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {
    isUnlocked,
    unlock,
    lock,
    changePassword,
    getOverrides,
    setChampOverride,
    setTraitOverride,
    setItemOverride,
    setSectionData,
    resetAllOverrides,
    exportDeployFile,
    applyGlobalOverrides,
  };
})();
