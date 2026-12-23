/* 덱 찾기 계산 검사. 저장소 맨 위 폴더에서: node scripts/check-deck-finder.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const store = { getItem: () => null, setItem() {}, removeItem() {} };
const w = { localStorage: store, sessionStorage: store, console, location: { protocol: 'https:' }, document: { addEventListener() {} } };
w.window = w;
vm.createContext(w);
for (const f of ['items-official', 'icons', 'set19-data', 'set19-info', 'trait-icons', 'dev-overrides', 'dev-mode', 'champion-portraits', 'set19-meta-decks', 'normalize', 'deck-finder']) {
  vm.runInContext(fs.readFileSync(`js/${f}.js`, 'utf8'), w, { filename: f });
}
const F = w.TFTDeckFinder;
const need = (item, a, b) => ({ item, unit: '가', recipe: [a, b] });

/* 재료 하나를 두 번 쓰지 않는다 */
assert.equal(F.bestCrafts([need('A', '활', '활')], { 활: 1 }).made.length, 0);
/* 앞의 것을 먼저 만들면 1개뿐이지만, 최선은 2개 */
assert.equal(F.bestCrafts([need('A', '활', '검'), need('B', '활', '봉'), need('C', '검', '물')], { 활: 1, 검: 1, 봉: 1, 물: 1 }).made.length, 2);

const comps = (w.TFT_DEV_OVERRIDES?.comps || w.TFT_CURATED_COMPS).map(w.TFTNormalize.normalizeComp);
assert.ok(comps.length > 0);
const hand = (part = {}, item = {}, champs = []) => ({ part, item, champ: Object.fromEntries(champs.map((n) => [n, 1])) });
assert.equal(F.rank(comps, hand()).length, 0);

/* 모든 덱: 그 덱의 재료(또는 완성 아이템)와 기물을 다 가지면 결과 3개 안에 나와야 한다 */
for (const c of comps) {
  const count = (names) => names.reduce((o, n) => ({ ...o, [n]: (o[n] || 0) + 1 }), {});
  const needs = F.neededItems(c);
  const units = c.board.map((u) => u.name);
  for (const h of [hand(count(needs.flatMap((n) => n.recipe)), {}, units), hand({}, count(needs.map((n) => n.item)), units)]) {
    assert.ok(F.rank(comps, h).some((r) => r.comp.id === c.id), `${c.name}이(가) 결과에 없음`);
  }
}

/* 완성 아이템은 가진 개수만큼만 쓴다 */
const one = F.rank(comps, hand({}, { '가고일 돌갑옷': 1 }));
assert.ok(one.length && one.every((r) => r.have.length === 1));

/* 빠른 입력 */
const catalog = F.catalogOf(comps);
const read = (text) => { const p = F.parse(text, catalog); return [p.found.map((x) => x.name).join('/'), p.level, p.unclear.map((x) => x.word).join('/')]; };
assert.deepEqual(read('대검 장갑 인피 애쉬 6'), ['B.F. 대검/연습용 장갑/무한의 대검/애쉬', 6, '']);
assert.deepEqual(read('무한의 대검, 그브 활 활'), ['무한의 대검/그레이브즈/곡궁/곡궁', null, '']);
assert.deepEqual(read('치감 없는말 진'), ['진', null, '치감/없는말']);
console.log(`덱 찾기 검사 통과: 덱 ${comps.length}개`);
