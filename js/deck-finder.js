/* 덱 찾기: 가진 아이템·기물을 넣으면 갈 만한 덱 3개를 이유와 함께 보여준다.
 * 게임 화면을 읽지 않고, 사용자가 직접 넣은 값만 쓴다. */
window.TFTDeckFinder = (function () {
  const NORM = window.TFTNormalize;
  const PICS = window.TFT_PORTRAITS || {};
  const COSTS = (window.TFT_SET19 && window.TFT_SET19.costs) || {};
  const LEVELS = [4, 5, 6, 7, 8, 9];
  const MAX = { part: 9, item: 3, champ: 1 };
  const RESULT_COUNT = 3;
  const SAVE_KEY = 'tft_deck_finder_v1';

  /* 점수표: 추천 순서가 이상하면 여기 숫자만 바꾸면 된다 */
  const POINT = {
    have: 2.5,      // 이미 완성한 아이템을 이 덱이 그대로 씀 (되돌릴 수 없어서 가장 크게 본다)
    craft: 2,       // 지금 재료로 완성할 수 있는 아이템 1개
    almost: 0.5,    // 재료 하나만 더 있으면 되는 아이템 1개
    holder: 1.5,    // 아이템을 드는 핵심 기물 보유
    unit: 1,        // 최종 배치에 들어가는 나머지 기물 보유
    early: 0.4,     // 4~6레벨 빌드업에만 쓰는 기물 보유
    tier: { OP: 0.6, S: 0.6, A: 0.3 }, // 비슷할 때만 순서를 가르는 정도
  };

  /* 재료 줄임말. 완성 아이템과 기물 줄임말은 normalize.js의 사전을 쓴다 */
  const PART_WORDS = {
    'B.F. 대검': ['대검', '검', 'bf'],
    '거인의 허리띠': ['허리띠', '벨트'],
    '곡궁': ['활'],
    '쇠사슬 조끼': ['조끼', '쇠사슬', '갑바'],
    '쓸데없이 큰 지팡이': ['지팡이', '봉', '쓸큰지'],
    '여신의 눈물': ['눈물', '여눈'],
    '연습용 장갑': ['장갑'],
    '음전자 망토': ['망토', '음전자'],
    '프라이팬': ['팬', '후라이팬'],
  };

  const emptyHand = () => ({ part: {}, item: {}, champ: {} });
  const ui = { hand: emptyHand(), level: 5, showHigh: false, pin: null };
  try {
    const saved = JSON.parse(sessionStorage.getItem(SAVE_KEY));
    if (saved) Object.assign(ui, saved, { hand: { ...emptyHand(), ...saved.hand } });
  } catch { /* 저장값이 깨졌으면 새로 시작 */ }
  const save = () => { try { sessionStorage.setItem(SAVE_KEY, JSON.stringify(ui)); } catch { /* 저장 못 해도 계속 쓸 수 있다 */ } };

  let comps = [];
  let root = null;    // 덱 찾기 화면
  let pip = null;     // 작은 창
  let holder = null;  // 작은 창을 쓰는 동안 원래 자리에 남는 안내

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const compact = (s) => String(s).toLowerCase().replace(/[\s.]+/g, '');
  const shortName = (n) => String(n).replace(/\s*\(.*?\)/g, '');
  const iconOf = (name) => (NORM.itemObj(name) || {}).icon || '';
  const itemImg = (name) => (iconOf(name) ? `<img src="${esc(iconOf(name))}" alt="" />` : '');
  const byKo = (a, b) => a.localeCompare(b, 'ko');

  /* 덱에서 필요한 아이템을 { 아이템, 드는 기물, 재료 2개 } 목록으로 편다 */
  function neededItems(comp) {
    return (comp.carries || []).flatMap((u) => (u.items || []).map((item) => ({
      item, unit: u.name, recipe: (NORM.itemObj(item) || {}).recipe,
    }))).filter((x) => Array.isArray(x.recipe) && x.recipe.length === 2);
  }

  /* 재료를 겹쳐 쓰지 않고 가장 많이 완성하는 조합을 찾는다 (덱당 아이템 9개 안팎이라 전부 비교) */
  function bestCrafts(needs, have) {
    let best = { made: [], left: { ...have } };
    (function walk(i, left, made) {
      if (made.length + needs.length - i <= best.made.length) return;
      if (i === needs.length) { best = { made, left }; return; }
      const [a, b] = needs[i].recipe;
      const next = { ...left };
      next[a] = (next[a] || 0) - 1;
      next[b] = (next[b] || 0) - 1;
      if (next[a] >= 0 && next[b] >= 0) walk(i + 1, next, made.concat(needs[i]));
      walk(i + 1, left, made);
    })(0, { ...have }, []);
    return best;
  }

  /* 남은 재료로 반쯤 된 아이템: 무엇이 하나 더 필요한지 */
  function almostCrafts(needs, made, left) {
    const pool = { ...left };
    return needs.filter((n) => !made.includes(n)).reduce((out, n) => {
      const have = n.recipe.find((p) => pool[p] > 0);
      if (!have) return out;
      pool[have] -= 1;
      const missing = n.recipe[0] === have ? n.recipe[1] : n.recipe[0];
      return out.concat({ ...n, missing });
    }, []);
  }

  function evaluate(comp, hand) {
    /* 완성 아이템부터 제자리에 놓고, 남은 자리를 재료로 채운다 */
    const bag = { ...hand.item };
    const have = [];
    const needs = neededItems(comp).filter((n) => {
      if (!(bag[n.item] > 0)) return true;
      bag[n.item] -= 1;
      have.push(n);
      return false;
    });
    const { made, left } = bestCrafts(needs, hand.part);
    const almost = almostCrafts(needs, made, left);
    const finalUnits = [...new Set((comp.board || []).map((u) => u.name))];
    const holders = (comp.carries || []).map((u) => u.name);
    const early = new Set([4, 5, 6].flatMap((lv) => ((comp.levelBoards || {})[lv] || []).map((u) => u.name)));

    const own = finalUnits.filter((n) => hand.champ[n]);
    const ownEarly = [...early].filter((n) => hand.champ[n] && !finalUnits.includes(n));
    const fit = have.length * POINT.have
      + made.length * POINT.craft
      + almost.length * POINT.almost
      + own.reduce((s, n) => s + (holders.includes(n) ? POINT.holder : POINT.unit), 0)
      + ownEarly.length * POINT.early;
    return {
      comp, have, made, almost, own, ownEarly, fit,
      total: finalUnits.length,
      missing: holders.filter((n) => !hand.champ[n]),
      score: fit + (POINT.tier[comp.tier] || 0),
    };
  }

  function rank(list, hand) {
    return list.map((c) => evaluate(c, hand))
      .filter((r) => r.fit > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, RESULT_COUNT);
  }

  /* 덱 자료에서 실제로 쓰는 것만 고르게 한다 */
  function catalogOf(list) {
    const needs = list.flatMap(neededItems);
    const champs = new Set(list.flatMap((c) => Object.values(c.levelBoards || {}).flat().map((u) => u.name)));
    return {
      part: [...new Set(needs.flatMap((n) => n.recipe))].sort(byKo),
      item: [...new Set(needs.map((n) => n.item))].sort(byKo),
      champ: [...champs].sort((a, b) => (COSTS[a] || 1) - (COSTS[b] || 1) || byKo(a, b)),
    };
  }

  /* ---------- 빠른 입력: "대검 장갑 애쉬 6" ---------- */
  function lookup(word, catalog) {
    const q = compact(word);
    const all = ['part', 'item', 'champ'].flatMap((kind) => catalog[kind].map((name) => ({ kind, name })));
    const exact = all.find((x) => compact(x.name) === q || (x.kind === 'part' && (PART_WORDS[x.name] || []).includes(q)));
    if (exact) return [exact];
    const near = all.filter((x) => NORM.matchesQuery(x.name, q));
    for (const narrow of [(x) => compact(x.name).startsWith(q), (x) => x.kind === 'item']) {
      if (near.filter(narrow).length === 1) return near.filter(narrow);
    }
    return near;
  }

  /* 띄어 쓴 이름("무한의 대검")도 알아듣도록 긴 묶음부터 맞춰 본다 */
  function parse(text, catalog) {
    const words = String(text).split(/[\s,]+/).filter(Boolean);
    const out = { found: [], level: null, unclear: [] };
    for (let i = 0; i < words.length;) {
      if (LEVELS.includes(Number(words[i]))) { out.level = Number(words[i]); i += 1; continue; }
      let used = 1;
      let hits = [];
      for (const size of [3, 2, 1]) {
        if (i + size > words.length) continue;
        const joined = words.slice(i, i + size).join('');
        hits = lookup(joined, catalog);
        /* 여러 단어 묶음은 이름 전체가 같을 때만 인정한다 */
        if (size > 1 && !(hits.length === 1 && compact(hits[0].name) === compact(joined))) continue;
        used = size;
        break;
      }
      if (hits.length === 1) out.found.push(hits[0]);
      else out.unclear.push({ word: words[i], names: hits.map((h) => h.name) });
      i += used;
    }
    return out;
  }

  /* ---------- 화면 ---------- */
  function pickButton(kind, name) {
    const n = ui.hand[kind][name] || 0;
    const img = kind === 'champ'
      ? (PICS[name] ? `<img src="${esc(PICS[name])}" alt="" loading="lazy" onerror="this.remove()" />` : '')
      : itemImg(name);
    const cost = kind === 'champ' ? ` cost-${COSTS[name] || 1}` : '';
    return `<button class="df-pick-btn df-${kind}${cost}" type="button" data-df-kind="${kind}" data-df-name="${esc(name)}" aria-pressed="${n > 0}">
      ${img}<span>${esc(shortName(name))}</span><b>${n > 1 ? n : ''}</b>
    </button>`;
  }

  function champsHtml(catalog) {
    const costs = [...new Set(catalog.champ.map((n) => COSTS[n] || 1))].filter((cost) => ui.showHigh || cost <= 3);
    return costs.map((cost) => `
      <h3>${cost}코스트</h3>
      <div class="df-grid">${catalog.champ.filter((n) => (COSTS[n] || 1) === cost).map((n) => pickButton('champ', n)).join('')}</div>`).join('');
  }

  function handHtml() {
    const chips = ['part', 'item', 'champ'].flatMap((kind) => Object.entries(ui.hand[kind]).filter(([, n]) => n > 0)
      .map(([name, n]) => `<button type="button" data-df-drop="${kind}" data-df-name="${esc(name)}" aria-label="${esc(name)} 하나 빼기">${esc(shortName(name))}${n > 1 ? ` ${n}개` : ''}<i aria-hidden="true">×</i></button>`));
    return chips.join('') || '<span>고른 것이 여기에 모입니다. 여기서 누르면 빠집니다.</span>';
  }

  function boardHtml(comp) {
    const placed = (comp.levelBoards || {})[ui.level] || [];
    if (!placed.length) return `<p class="df-note">${ui.level}레벨 배치 자료가 없습니다.</p>`;
    const rows = [0, 1, 2, 3].map((r) => `<div class="hex-row ${r % 2 ? 'offset' : ''}">${[0, 1, 2, 3, 4, 5, 6].map((c) => {
      const u = placed.find((x) => x.row === r && x.col === c);
      if (!u) return '<div class="hex-slot"><div class="hex-shape"><div class="hex-shape-inner"></div></div></div>';
      const items = (u.items || []).slice(0, 3).filter(iconOf)
        .map((i) => `<img class="hex-item-img" src="${esc(iconOf(i))}" alt="${esc(i)}" title="${esc(i)}" />`).join('');
      return `<div class="hex-slot occupied cost-${esc(u.cost)} ${ui.hand.champ[u.name] ? 'df-own' : ''}">
        <div class="hex-shape"><div class="hex-shape-inner">
          ${PICS[u.name] ? `<img class="hex-portrait" src="${esc(PICS[u.name])}" alt="" />` : ''}
          <div class="hex-champ-name">${esc(shortName(u.name))}</div>
        </div></div>${items ? `<div class="hex-items">${items}</div>` : ''}</div>`;
    }).join('')}</div>`).join('');
    return `<div class="hex-board-stage">${rows}</div>`;
  }

  function whyHtml(r) {
    const line = (label, body) => (body ? `<div><dt>${label}</dt><dd>${body}</dd></div>` : '');
    const items = (list) => list.map((m) => `<span class="df-tagitem">${itemImg(m.item)}${esc(m.item)}<small>${esc(shortName(m.unit))}</small></span>`).join('');
    const names = (list) => list.map((n) => esc(shortName(n))).join(', ');
    return `<dl class="df-why">
      ${line('가진 아이템', items(r.have))}
      ${line('지금 완성', items(r.made))}
      ${line('재료 하나 더', r.almost.slice(0, 2).map((m) => `${esc(m.missing)} 추가 시 ${esc(m.item)}`).join('<br />'))}
      ${line('가진 기물', names(r.own.concat(r.ownEarly)))}
      ${line('찾을 핵심', names(r.missing))}
    </dl>`;
  }

  const factsHtml = (r) => `<span>${esc(r.comp.tier)}티어 ${esc(r.comp.style)}, 최종 기물 ${r.own.length}/${r.total} 보유</span>`;

  function pinnedHtml(comp) {
    const r = evaluate(comp, ui.hand);
    const plan = comp.levelTiming || comp.buildUpTip;
    return `<div class="df-result">
      <div class="df-result-head"><h2>${esc(comp.name)}</h2>${factsHtml(r)}</div>
      <div class="df-levels" role="group" aria-label="내 레벨">${LEVELS.map((lv) => `<button type="button" data-df-level="${lv}" aria-pressed="${ui.level === lv}">${lv}<span>레벨</span></button>`).join('')}</div>
      ${boardHtml(comp)}
      ${plan ? `<p class="df-plan">${esc(plan)}</p>` : ''}
      ${whyHtml(r)}
      <div class="df-actions">
        <button class="btn btn-sm" type="button" data-df-unpin>다른 덱 보기</button>
        <button class="btn btn-sm" type="button" data-df-guide="${esc(comp.id)}">전체 공략 보기</button>
      </div>
    </div>`;
  }

  const pinned = () => comps.find((c) => c.id === ui.pin);

  function resultsHtml() {
    if (pinned()) return pinnedHtml(pinned());
    const list = rank(comps, ui.hand);
    if (!list.length) {
      return '<h2>갈 만한 덱</h2><p class="df-note">첫 아이템 두세 개만 넣어도 덱이 최대 3개 나옵니다. 하나로 정하면 그 덱의 레벨별 배치만 남습니다.</p>';
    }
    return `<h2>갈 만한 덱</h2><ol class="df-results">${list.map((r) => `<li class="df-result">
      <div class="df-result-head"><h3>${esc(r.comp.name)}</h3>${factsHtml(r)}</div>
      ${whyHtml(r)}
      <button class="btn btn-sm" type="button" data-df-pin="${esc(r.comp.id)}">이 덱으로 가기</button>
    </li>`).join('')}</ol>`;
  }

  function jumpHtml() {
    const top = !pinned() && rank(comps, ui.hand)[0];
    return top ? `<span>${esc(top.comp.name)}</span><button class="btn btn-sm btn-primary" type="button" data-df-jump>결과 보기</button>` : '';
  }

  function render(list) {
    comps = list || [];
    if (pip) {
      return `<section class="df" id="deckFinder"><h1 class="page-title">덱 찾기</h1>
        <p class="df-lead">작은 창에서 쓰는 중입니다. 작은 창을 닫으면 여기로 돌아옵니다.</p></section>`;
    }
    const catalog = catalogOf(comps);
    return `<section class="df ${pinned() ? 'df-pinned' : ''}" id="deckFinder">
      <div class="df-top">
        <div class="df-title">
          <h1 class="page-title">덱 찾기</h1>
          <p class="df-lead">처음 받은 아이템부터 넣고, 덱을 정한 뒤에는 배치만 보세요.</p>
        </div>
        <div class="df-actions">
          ${'documentPictureInPicture' in window ? '<button class="btn btn-sm" type="button" data-df-pop>작은 창으로 띄우기</button>' : ''}
          <button class="btn btn-sm" type="button" data-df-reset>새 게임</button>
        </div>
      </div>
      <form class="df-quick">
        <label for="dfQuick">한 번에 입력</label>
        <input class="input" id="dfQuick" aria-label="아이템, 기물, 레벨 한 번에 입력" autocomplete="off" placeholder="대검 장갑 인피 애쉬 6" />
        <button class="btn" type="submit">넣기</button>
      </form>
      <p class="df-msg" id="dfMsg" role="status"></p>
      <div class="df-hand" id="dfHand">${handHtml()}</div>
      <div class="df-layout">
        <div class="df-pick">
          <h2>재료 아이템</h2>
          <div class="df-parts">${catalog.part.map((n) => pickButton('part', n)).join('')}</div>
          <h2>완성 아이템</h2>
          <div class="df-grid">${catalog.item.map((n) => pickButton('item', n)).join('')}</div>
          <h2>가진 기물</h2>
          <div id="dfChamps">${champsHtml(catalog)}</div>
          <button class="btn btn-sm" type="button" data-df-high aria-expanded="${ui.showHigh}">${ui.showHigh ? '4코스트 이상 접기' : '4코스트 이상 보기'}</button>
        </div>
        <div class="df-out" id="dfOut" tabindex="-1">${resultsHtml()}</div>
      </div>
      <div class="df-jump" id="dfJump">${jumpHtml()}</div>
    </section>`;
  }

  /* 고르는 버튼은 새로 만들지 않고 값만 바꿔야 빠르게 눌러도 끊기지 않는다 */
  function refresh() {
    root.querySelectorAll('[data-df-kind]').forEach((b) => {
      const n = ui.hand[b.dataset.dfKind][b.dataset.dfName] || 0;
      b.setAttribute('aria-pressed', n > 0);
      b.querySelector('b').textContent = n > 1 ? n : '';
    });
    root.classList.toggle('df-pinned', Boolean(pinned()));
    root.querySelector('#dfHand').innerHTML = handHtml();
    root.querySelector('#dfOut').innerHTML = resultsHtml();
    root.querySelector('#dfJump').innerHTML = jumpHtml();
    save();
  }

  function change(kind, name, diff) {
    const box = ui.hand[kind];
    box[name] = Math.max(0, Math.min(MAX[kind], (box[name] || 0) + diff));
    if (!box[name]) delete box[name];
  }

  function showOut() {
    const out = root.querySelector('#dfOut');
    out.scrollTop = 0;
    out.scrollIntoView({ block: 'nearest' });
    out.focus({ preventScroll: true });
  }

  function submitQuick() {
    const input = root.querySelector('#dfQuick');
    const { found, level, unclear } = parse(input.value, catalogOf(comps));
    found.forEach((x) => change(x.kind, x.name, 1));
    if (level) ui.level = level;
    /* 못 알아들은 말만 남겨 바로 고칠 수 있게 한다 */
    input.value = unclear.map((x) => x.word).join(' ');
    root.querySelector('#dfMsg').textContent = unclear.map((x) => (x.names.length
      ? `${x.word}: ${x.names.slice(0, 4).join(', ')} 중 무엇인지 더 적어 주세요.`
      : `${x.word}: 덱 자료에 없는 이름입니다.`)).join(' ');
    refresh();
  }

  /* 게임 위에 떠 있는 작은 창 (PC의 크롬·엣지) */
  async function popOut() {
    let win;
    try {
      win = await window.documentPictureInPicture.requestWindow({ width: 420, height: 760 });
    } catch {
      root.querySelector('#dfMsg').textContent = '브라우저가 작은 창을 막았습니다. 크롬이나 엣지에서 사이트를 직접 연 뒤 다시 눌러 주세요.';
      return;
    }
    pip = win;
    document.querySelectorAll('link[rel="stylesheet"], style').forEach((el) => {
      const copy = el.cloneNode(true);
      if (el.href) copy.href = el.href;
      win.document.head.append(copy);
    });
    win.document.documentElement.lang = 'ko';
    win.document.title = '덱 찾기';
    win.document.body.classList.add('df-pip');
    holder = document.createElement('div');
    holder.innerHTML = render(comps);
    holder = holder.firstElementChild;
    root.replaceWith(holder);
    win.document.body.append(root);
    win.addEventListener('pagehide', () => {
      pip = null;
      if (holder.isConnected) holder.replaceWith(root);
    }, { once: true });
  }

  function onClick(e, openGuide) {
    const btn = e.target.closest('button');
    if (!btn || btn.type === 'submit') return;
    const d = btn.dataset;
    if (d.dfKind) change(d.dfKind, d.dfName, d.dfKind === 'champ' && ui.hand.champ[d.dfName] ? -1 : 1);
    else if (d.dfDrop) change(d.dfDrop, d.dfName, -1);
    else if (d.dfPin) { ui.pin = d.dfPin; refresh(); showOut(); return; }
    else if ('dfUnpin' in d) { ui.pin = null; refresh(); showOut(); return; }
    else if (d.dfLevel) {
      ui.level = Number(d.dfLevel);
      refresh();
      root.querySelector(`[data-df-level="${ui.level}"]`).focus();
      return;
    } else if (d.dfGuide) { openGuide(d.dfGuide); return; }
    else if ('dfJump' in d) { root.querySelector('#dfOut').scrollIntoView(); return; }
    else if ('dfPop' in d) { popOut(); return; }
    else if ('dfHigh' in d) {
      ui.showHigh = !ui.showHigh;
      root.querySelector('#dfChamps').innerHTML = champsHtml(catalogOf(comps));
      btn.textContent = ui.showHigh ? '4코스트 이상 접기' : '4코스트 이상 보기';
      btn.setAttribute('aria-expanded', ui.showHigh);
    } else if ('dfReset' in d) {
      ui.hand = emptyHand();
      ui.pin = null;
      ui.level = 5;
      root.querySelector('#dfQuick').value = '';
      root.querySelector('#dfMsg').textContent = '';
    }
    refresh();
  }

  /* openGuide: 기존 사이트의 덱 상세 창을 여는 함수 */
  function bind(openGuide) {
    const el = document.getElementById('deckFinder');
    if (!el) return;
    if (pip) { holder = el; return; }
    root = el;
    root.onclick = (e) => onClick(e, openGuide);
    root.querySelector('form').onsubmit = (e) => { e.preventDefault(); submitQuick(); };
    /* PC에서는 탭을 열자마자 바로 칠 수 있게 한다. 휴대폰은 자판이 화면을 가려서 제외 */
    if (window.matchMedia('(pointer: fine)').matches) root.querySelector('#dfQuick').focus({ preventScroll: true });
  }

  return { render, bind, rank, bestCrafts, neededItems, catalogOf, parse };
})();
