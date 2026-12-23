/* 챔피언·시너지 도감 (세트 19: Prismatic Tour) */
window.TFTChampions = (function () {
  const BASE = window.TFT_SET19 || { costs: {}, traits: [] };
  const INFO = window.TFT_SET19_INFO || {};
  const PICS = window.TFT_PORTRAITS || {};
  const ui = { view: 'champions', cost: 0, onlyUnlock: false, search: '' };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const strip = (n) => String(n).replace(/\s*\(.*?\)/g, '').trim();

  const champions = Object.entries(BASE.costs).map(([name, cost]) => ({
    name,
    cost,
    img: PICS[name] || '',
    traits: BASE.traits.filter((t) => t.champions.includes(name)).map((t) => t.name),
  }));
  const traits = BASE.traits;
  champions.sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name, 'ko'));

  const find = (name) => {
    const resolved = (window.TFTNormalize && window.TFTNormalize.championName(name)) || name;
    return champions.find((c) => c.name === resolved) || champions.find((c) => strip(c.name) === strip(resolved));
  };

  function portrait(name, cls, customImg = '', extraAttrs = '') {
    const c = find(name);
    const info = c ? (INFO[c.name] || {}) : {};
    const text = `<span>${esc(strip(name).slice(0, 2))}</span>`;
    const imgSrc = customImg || (c && c.img) || '';
    const fallbackSrc = customImg && c && c.img ? ` onerror="this.onerror=null;this.src='${esc(c.img)}'"` : ` onerror="this.remove()"`;
    const img = imgSrc ? `<img src="${esc(imgSrc)}" alt="${esc(c ? c.name : name)}" loading="lazy"${fallbackSrc}>` : '';
    const hideLock = String(cls || '').includes('no-lock');
    const lock = !hideLock && info.unlock ? `<span class="champ-face-lock" title="해금 기물">🔒</span>` : '';
    return `<div class="champ-face ${cls || ''} cost-${c ? c.cost : 1}"${c ? ` data-champ="${esc(c.name)}"` : ''}${extraAttrs ? ' ' + extraAttrs : ''}>${text}${img}${lock}</div>`;
  }

  function card(c) {
    const i = INFO[c.name] || {};
    const devOn = Boolean(window.TFTDev && window.TFTDev.isUnlocked());
    return `<article class="champ-card" tabindex="0" data-champ="${esc(c.name)}">${portrait(c.name)}
      <div class="champ-name">${esc(c.name)}</div>
      <div class="champ-cost">${esc(i.main || '')}</div>
      <div class="champ-traits">${c.traits.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      ${devOn ? `<button class="dev-mini-edit-btn" type="button" data-dev-edit-champ="${esc(c.name)}">✎ 기물 수정</button>` : ''}
    </article>`;
  }

  function effectBadge(ef) {
    let cls = 'tag';
    if (ef.includes('기절') || ef.includes('공중에 뜸') || ef.includes('매혹')) cls = 'tag tag-violet';
    else if (ef.includes('치유 감소') || ef.includes('화상')) cls = 'tag tag-rose';
    else if (ef.includes('파열') || ef.includes('파쇄')) cls = 'tag tag-cyan';
    else if (ef.includes('회복')) cls = 'tag tag-emerald';
    return `<span class="${cls}">${esc(ef)}</span>`;
  }

  function formatUnlock(text) {
    if (!text) return '';
    const raw = String(text).trim();
    /* '+ 7레벨' 등이 '+'만 윗줄에 남지 않도록 한 덩어리로 묶어 자연스럽게 줄바꿈 */
    return esc(raw).replace(/\s*\+\s*(\d+레벨)/g, ' <span style="white-space:nowrap">+ $1</span>');
  }

  function tipHtml(c, el) {
    const i = INFO[c.name] || {};
    const pick = (kind) => traits.filter((t) => t.kind === kind && c.traits.includes(t.name)).map((t) => t.name).join(', ');
    const bandText = c.name === '소나'
      ? 'HEARTSTEEL · Ionic Spark · K/DA · 펜타킬 · True Damage (택1)'
      : (pick('band') || '없음');
    const classText = pick('class') || '없음';
    const row = (k, htmlVal) => `<dt>${k}</dt><dd>${htmlVal}</dd>`;
    const unlockHtml = i.unlock
      ? `<span style="color:var(--gold);font-weight:700;word-break:keep-all">🔒 ${formatUnlock(i.unlock)}</span>`
      : `<span style="color:var(--text-muted)">기본 상점 등장</span>`;
    const typeText = i.main || '정보 없음';
    const effList = Array.isArray(i.effects) ? i.effects : [];
    const effHtml = effList.length
      ? `<div style="display:flex;flex-wrap:wrap;gap:4px">${effList.map(effectBadge).join('')}</div>`
      : `<span style="color:var(--text-muted)">없음</span>`;

    const bestItems = typeof window.TFTGetChampBestItems === 'function' ? window.TFTGetChampBestItems(c.name) : [];
    const bestItemsHtml = bestItems.length
      ? `<div class="champ-tip-items">${bestItems.map((it) => `<img class="champ-tip-item-img" src="${esc(it.icon)}" alt="${esc(it.name)}" title="${esc(it.name)}" />`).join('')}</div>`
      : '';

    let seraEvoHtml = '';
    let evoLabel = '진화 단계';
    if (c.name === '세라핀' && window.TFT_SERAPHINE_FORMS) {
      const activeStage = el?.dataset?.seraphineStage || '';
      const forms = [window.TFT_SERAPHINE_FORMS.indie, window.TFT_SERAPHINE_FORMS.rising, window.TFT_SERAPHINE_FORMS.superstar].filter(Boolean);
      const condMap = { indie: '3성 0', rising: '3성 1+', superstar: '3성 4+' };
      seraEvoHtml = `<div class="seraphine-forms-row">${forms.map((f) => `
        <div class="seraphine-form-chip ${activeStage === f.key ? 'is-active' : ''}" title="${esc(f.desc)}">
          <img src="${esc(f.img)}" alt="${esc(f.label)}" onerror="this.src='${esc(f.fallback || '')}'" />
          <div>
            <strong>${esc(f.label)}</strong>
            <small>${condMap[f.key] || ''}</small>
          </div>
        </div>
      `).join('')}</div>`;
    } else if (c.name === '소나' && window.TFT_SONA_FORMS) {
      evoLabel = '밴드 선택';
      const activeBand = el?.dataset?.sonaBand || '';
      const bandKeys = ['HEARTSTEEL', 'Ionic Spark', 'K/DA', '펜타킬', 'True Damage'];
      const baseFallback = (window.TFT_SONA_FORMS.base && window.TFT_SONA_FORMS.base.img) || '';
      seraEvoHtml = `<div class="seraphine-forms-row">${bandKeys.map((bk) => {
        const f = window.TFT_SONA_FORMS[bk];
        if (!f) return '';
        return `
          <div class="seraphine-form-chip ${activeBand === bk ? 'is-active' : ''}" title="프로듀서: ${esc(bk)} 밴드 선택 시">
            <img src="${esc(f.img)}" alt="${esc(bk)}" onerror="this.src='${esc(baseFallback)}'" />
            <div><strong>${esc(bk)}</strong></div>
          </div>
        `;
      }).join('')}</div>`;
    }

    return `<div class="champ-tip-head">
        <strong style="font-size:15px">${esc(c.name)}</strong>
        <span class="tag tag-gold">${c.cost}코스트</span>
        ${i.unlock ? '<span class="tag tag-rose">해금</span>' : ''}
      </div>
      <dl>
        ${row('직업', esc(classText))}
        ${row('밴드', esc(bandText))}
        ${row('해금 방법', unlockHtml)}
        ${row('유형', esc(typeText))}
        ${row('핵심사항', effHtml)}
        ${seraEvoHtml ? row(evoLabel, seraEvoHtml) : ''}
        ${bestItemsHtml ? row('추천 템', bestItemsHtml) : ''}
      </dl>`;
  }

  /* 마우스 올림·터치·키보드 포커스 설명 카드 */
  const tip = document.createElement('div');
  tip.className = 'champ-tip';
  tip.hidden = true;
  document.body.appendChild(tip);

  function show(el) {
    const c = el && find(el.dataset.champ);
    if (!c) { tip.hidden = true; return; }
    tip.innerHTML = tipHtml(c, el);
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, document.documentElement.clientWidth - w - 8)) + 'px';
    const below = r.bottom + 8;
    tip.style.top = Math.max(8, below + h > innerHeight - 8 ? r.top - h - 8 : below) + 'px';
  }
  const hit = (e) => {
    if (e.target.closest && e.target.closest('[data-item-tip]')) return null;
    return e.target.closest ? e.target.closest('[data-champ]') : null;
  };
  ['mouseover', 'focusin', 'click'].forEach((type) => document.addEventListener(type, (e) => show(hit(e))));
  document.addEventListener('scroll', () => (tip.hidden = true), true);

  function body() {
    const q = ui.search.trim().toLowerCase();
    const matchQ = (fields) =>
      window.TFTNormalize && window.TFTNormalize.matchesQuery
        ? window.TFTNormalize.matchesQuery(fields, ui.search)
        : fields.join(' ').toLowerCase().includes(q);

    if (ui.view === 'champions') {
      const shown = champions.filter((c) => {
        const i = INFO[c.name] || {};
        if (ui.cost && c.cost !== ui.cost) return false;
        if (ui.onlyUnlock && !i.unlock) return false;
        if (!q) return true;
        return matchQ([c.name, ...c.traits, i.main || '', i.role || '', i.unlock || '', ...(i.effects || [])]);
      });
      return shown.length
        ? [...new Set(shown.map((c) => c.cost))].map((n) => {
            const group = shown.filter((c) => c.cost === n);
            return `<h2 class="trait-group">${n}코스트 · ${group.length}명</h2><div class="champ-grid">${group.map(card).join('')}</div>`;
          }).join('')
        : '<div class="empty-state">일치하는 챔피언이 없어요.</div>';
    }
    const groups = [
      ['band', '계열 시너지'],
      ['class', '직업 시너지'],
      ['unique', '고유 시너지'],
    ];
    const html = groups.map(([kind, label]) => {
      const isUnique = kind === 'unique';
      const shown = traits.filter((t) => {
        if (t.kind !== kind) return false;
        if (!q) return true;
        const extraChamps = window.TFT_SONA_FORMS && window.TFT_SONA_FORMS[t.name] ? ['소나'] : [];
        return matchQ([t.name, t.desc || '', ...(t.steps || []), ...t.champions, ...extraChamps]);
      });
      if (!shown.length) return '';
      return `
        <h2 class="trait-group ${isUnique ? 'is-unique' : ''}">
          ${isUnique ? '<span class="unique-dot"></span>' : ''}${label}
          <span style="font-size:13px;color:var(--text-muted);font-weight:600">${shown.length}개</span>
        </h2>
        <div class="trait-grid">${shown.map((t) => {
          const tIcon = (window.TFT_TRAIT_ICONS || {})[t.name] || '';
          const devOn = Boolean(window.TFTDev && window.TFTDev.isUnlocked());
          const stepsHtml = Array.isArray(t.steps) && t.steps.length
            ? `<ul class="trait-steps">${t.steps.map((s) => `<li class="${/^프리즘/.test(s) ? 'is-prism' : ''}">${esc(s)}</li>`).join('')}</ul>`
            : '';
          return `
            <article class="trait-card ${isUnique ? 'is-unique' : ''}">
              <div class="trait-card-top">
                <h3>
                  ${tIcon ? `<span class="trait-card-icon ${isUnique ? 'is-unique' : ''}"><img src="${esc(tIcon)}" alt="${esc(t.name)}" loading="lazy" /></span>` : ''}
                  <span>${esc(t.name)}</span>
                </h3>
                ${devOn ? `<button class="btn btn-sm" type="button" data-dev-edit-trait="${esc(t.name)}" style="padding:3px 8px;font-size:11px;flex-shrink:0">✎ 설명 수정</button>` : ''}
              </div>
              <div class="trait-card-body">
                ${t.desc ? `<p class="trait-desc">${esc(t.desc)}</p>` : ''}
                ${stepsHtml}
              </div>
              <div class="trait-members">${t.champions.map((n) => `<div title="${esc(n)}">${portrait(n, 'small')}<small>${esc(strip(n))}</small></div>`).join('')}${window.TFT_SONA_FORMS && window.TFT_SONA_FORMS[t.name] && !t.champions.includes('소나') ? `<div title="소나 (${esc(t.name)} 프로듀서)">${portrait('소나', 'small', window.TFT_SONA_FORMS[t.name].img, `data-sona-band="${esc(t.name)}"`)}<small>소나</small></div>` : ''}</div>
            </article>`;
        }).join('')}</div>`;
    }).join('');
    return html || '<div class="empty-state">일치하는 시너지가 없어요.</div>';
  }

  function render() {
    const costs = [0, ...new Set(champions.map((c) => c.cost))];
    const locked = champions.filter((c) => (INFO[c.name] || {}).unlock).length;
    return `
      <div class="page-hero"><div>
        <h1 class="page-title">챔피언 · 시너지 도감</h1>
        <p class="page-desc">세트 19 프리즘 투어 · 챔피언 ${champions.length}명 · 특성 ${traits.length}개 · 🔒 해금 기물 ${locked}명. 챔피언에 커서를 올리면 직업·밴드·해금 방법·유형·핵심사항을 볼 수 있습니다.</p>
      </div></div>
      <div class="subtabs">
        <button class="subtab-btn ${ui.view === 'champions' ? 'active' : ''}" data-cd-view="champions" type="button">챔피언 (${champions.length})</button>
        <button class="subtab-btn ${ui.view === 'traits' ? 'active' : ''}" data-cd-view="traits" type="button">시너지 · 밴드 / 직업 (${traits.length})</button>
      </div>
      <div class="toolbar">
        <div class="toolbar-group">
          <div class="chip-row">
            ${ui.view === 'champions' ? costs.map((n) => `<button class="chip ${ui.cost === n ? 'active' : ''}" data-cd-cost="${n}" type="button">${n ? n + '코스트' : '전체'}</button>`).join('') : ''}
            ${ui.view === 'champions' ? `<button class="chip cyan ${ui.onlyUnlock ? 'active' : ''}" id="cdUnlockToggle" type="button">🔒 해금 기물만 (${locked})</button>` : ''}
          </div>
        </div>
        <input class="input search-input" id="cdSearch" type="search" placeholder="줄임말·효과·시너지 검색 가능! (ex: 파쇄, 기절)" value="${esc(ui.search)}">
      </div>
      <div id="cdBody">${body()}</div>`;
  }

  function bind(rerender) {
    document.querySelectorAll('[data-cd-view]').forEach((el) => (el.onclick = () => { ui.view = el.dataset.cdView; rerender(); }));
    document.querySelectorAll('[data-cd-cost]').forEach((el) => (el.onclick = () => { ui.cost = Number(el.dataset.cdCost); rerender(); }));
    const ul = document.getElementById('cdUnlockToggle');
    if (ul) ul.onclick = () => { ui.onlyUnlock = !ui.onlyUnlock; rerender(); };
    const s = document.getElementById('cdSearch');
    if (s) s.oninput = () => { ui.search = s.value; document.getElementById('cdBody').innerHTML = body(); };
  }

  /* 메타 조합의 챔피언 코스트를 공식 목록에 맞추고, 시너지 태그는 덱 챔피언 기준으로 다시 계산 */
  function fixComp(comp) {
    const fix = (u) => { const c = find(u.name); return c ? { ...u, cost: c.cost } : u; };
    const carries = list(comp.carries).map(fix);
    const board = list(comp.board).map(fix);
    const count = {};
    [...new Set([...carries, ...board].map((u) => u.name))].forEach((n) => {
      const c = find(n);
      if (c) c.traits.forEach((t) => (count[t] = (count[t] || 0) + 1));
    });
    const tags = Object.keys(count)
      .filter((t) => count[t] >= (traits.find((x) => x.name === t)?.breakpoints[0] || 1))
      .sort((a, b) => count[b] - count[a]);
    return { ...comp, carries, board, traits: tags };
  }

  return { render, bind, portrait, find, fixComp, formatUnlock };
})();
