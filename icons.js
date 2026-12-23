/* 깔끔한 인라인 SVG 아이콘 및 아이템 엠블럼 생성기 (외부 이미지 차단/오프라인에서도 100% 정상 표시) */
window.TFTIcons = (function () {
  const UI_ICONS = {
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    sword: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="3"/><polygon points="10 9 15 12 10 15 10 9" fill="currentColor"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    compare: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>',
  };

  function ui(name) {
    return UI_ICONS[name] || '';
  }

  /* 공식 아이템 이름 -> PNG 아이콘 URL 매핑 (별칭 포함) */
  const ICON_BY_NAME = {};
  const NAME_ALIASES = {
    '방패파괴자': '타격대의 철퇴',
    '황금 수집가': '황금 징수의 총',
    '삼위일체': '무한한 삼위일체',
    '빛의 방패 왕관': '라이트실드 문장',
    '불굴의 의지': '불굴',
    '구원': '정령의 형상',
  };
  if (window.TFT_OFFICIAL_ITEMS && Array.isArray(window.TFT_OFFICIAL_ITEMS.items)) {
    window.TFT_OFFICIAL_ITEMS.items.forEach((it) => {
      if (it.name && it.icon && !ICON_BY_NAME[it.name]) {
        ICON_BY_NAME[it.name] = it.icon;
      }
    });
  }
  function findIconUrl(name) {
    if (!name) return '';
    const clean = String(name).replace(/\(.*?\)/g, '').trim();
    if (ICON_BY_NAME[clean]) return ICON_BY_NAME[clean];
    const alias = NAME_ALIASES[clean];
    if (alias && ICON_BY_NAME[alias]) return ICON_BY_NAME[alias];
    return '';
  }

  /* 아이템 역할/종류에 맞춘 엠블럼 SVG + 실제 공식 PNG 아이콘 우선 표시 */
  function itemEmblem(item) {
    const category = item.category || 'normal';
    const role = item.role || '유틸';
    let color = '#38bdf8';
    let bg = 'rgba(56,189,248,0.16)';

    if (category === 'radiant') {
      color = '#fcd34d';
      bg = 'rgba(240,192,90,0.22)';
    } else if (category === 'artifact') {
      color = '#c4b5fd';
      bg = 'rgba(167,139,250,0.22)';
    } else if (category === 'support') {
      color = '#34d399';
      bg = 'rgba(52,211,153,0.18)';
    } else if (category === 'component') {
      color = '#cbd5e1';
      bg = 'rgba(148,163,184,0.18)';
    } else if (role.includes('AD')) {
      color = '#fb923c';
      bg = 'rgba(251,146,60,0.18)';
    } else if (role.includes('AP') || role.includes('마나')) {
      color = '#38bdf8';
      bg = 'rgba(56,189,248,0.18)';
    } else if (role.includes('탱커')) {
      color = '#34d399';
      bg = 'rgba(52,211,153,0.18)';
    }

    let glyph = '';
    if (category === 'artifact') {
      glyph = `<path d="M12 3l6 4.5v9L12 21l-6-4.5v-9L12 3z" stroke="${color}" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="3.2" fill="${color}"/>`;
    } else if (role.includes('AD')) {
      glyph = `<path d="M19 5L9 15M15 4h5v5M5 19l4-4M7 13l4 4" stroke="${color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    } else if (role.includes('AP') || role.includes('마나')) {
      glyph = `<path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z" stroke="${color}" stroke-width="1.9" fill="${color}" fill-opacity="0.22"/>`;
    } else if (role.includes('탱커')) {
      glyph = `<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z" stroke="${color}" stroke-width="2" fill="${color}" fill-opacity="0.2"/>`;
    } else {
      glyph = `<circle cx="12" cy="12" r="7" stroke="${color}" stroke-width="2" fill="${color}" fill-opacity="0.16"/><path d="M12 8v8M8 12h8" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`;
    }

    const imgUrl = item.icon || findIconUrl(item.name);
    if (imgUrl) {
      const safeAlt = String(item.name || '').replace(/[<>&"]/g, '');
      return `<div class="item-emblem" style="background:${bg};border-color:${color}88"><img src="${imgUrl}" alt="${safeAlt}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='block'" /><svg viewBox="0 0 24 24" style="display:none">${glyph}</svg></div>`;
    }
    return `<div class="item-emblem" style="background:${bg};border-color:${color}66"><svg viewBox="0 0 24 24">${glyph}</svg></div>`;
  }

  function miniItemDot(name) {
    let color = '#f0c05a';
    if (name.includes('역병') || name.includes('마나자네') || name.includes('존야') || name.includes('저격수') || name.includes('거물') || name.includes('은빛') || name.includes('황금')) {
      color = '#a78bfa';
    } else if (name.includes('쇼진') || name.includes('푸른') || name.includes('공허') || name.includes('모렐로') || name.includes('보석') || name.includes('라바돈') || name.includes('대천사') || name.includes('내셔')) {
      color = '#38bdf8';
    } else if (name.includes('워모그') || name.includes('가고일') || name.includes('크라운') || name.includes('수호자') || name.includes('저녁갑주') || name.includes('이온') || name.includes('태양')) {
      color = '#34d399';
    }
    const imgUrl = findIconUrl(name);
    if (imgUrl) {
      const safeAlt = String(name || '').replace(/[<>&"]/g, '');
      return `<span class="bis-icon"><img src="${imgUrl}" alt="${safeAlt}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='inline'" /><svg viewBox="0 0 16 16" style="display:none"><rect x="2" y="2" width="12" height="12" rx="3" fill="${color}33" stroke="${color}" stroke-width="1.5"/><circle cx="8" cy="8" r="2.5" fill="${color}"/></svg></span>`;
    }
    return `<span class="bis-icon"><svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" rx="3" fill="${color}33" stroke="${color}" stroke-width="1.5"/><circle cx="8" cy="8" r="2.5" fill="${color}"/></svg></span>`;
  }

  function videoPlaceholderThumb(title, channelName, colorHex) {
    const safeTitle = String(title || '').replace(/[<>&"]/g, '').slice(0, 26);
    const safeChannel = String(channelName || 'TFT').replace(/[<>&"]/g, '');
    const c = colorHex || '#38bdf8';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="60%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="${c}55"/>
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#g)"/>
      <circle cx="520" cy="70" r="140" fill="${c}" fill-opacity="0.12"/>
      <text x="42" y="96" fill="${c}" font-family="Noto Sans KR, sans-serif" font-size="24" font-weight="800">${safeChannel}</text>
      <text x="42" y="170" fill="#f8fafc" font-family="Noto Sans KR, sans-serif" font-size="30" font-weight="800">${safeTitle}</text>
      <text x="42" y="220" fill="#94a3b8" font-family="Noto Sans KR, sans-serif" font-size="20">클릭하여 유튜브에서 최신 영상 검색 / 재생</text>
      <rect x="42" y="268" width="160" height="40" rx="20" fill="${c}" fill-opacity="0.22" stroke="${c}" stroke-width="1.5"/>
      <text x="122" y="295" text-anchor="middle" fill="#f8fafc" font-family="Noto Sans KR, sans-serif" font-size="18" font-weight="700">SET 19 · 19.2b</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  return { ui, itemEmblem, miniItemDot, videoPlaceholderThumb };
})();
