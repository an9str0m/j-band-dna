// J-BAND DNA データ生成スクリプト
// 正本データセット (hidden_files/relations_dataset_v2.md, v3_1, v4_1, v5_1) を機械的にパースし、
// src/data/artists.json と src/data/relations.json を生成する。
// 使い方: node scripts/generate-data.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, '..', 'hidden_files');
const FILES = [
  'relations_dataset_v2.md',
  'relations_dataset_v3_1.md',
  'relations_dataset_v4_1.md',
  'relations_dataset_v5_1.md',
];

// ---- アーティストID対応表（名前 -> id） ----
const ID_MAP = {
  'King Gnu': 'king-gnu', 'Official髭男dism': 'official-higedan-dism', 'RADWIMPS': 'radwimps',
  'Mrs. GREEN APPLE': 'mrs-green-apple', 'back number': 'back-number', 'ONE OK ROCK': 'one-ok-rock',
  'サカナクション': 'sakanaction', 'ヨルシカ': 'yorushika', 'YOASOBI': 'yoasobi',
  'BUMP OF CHICKEN': 'bump-of-chicken', 'SEKAI NO OWARI': 'sekai-no-owari', '緑黄色社会': 'ryokuoushoku-shakai',
  '君島大空': 'kimishima-ohzora', 'kurayamisaka': 'kurayamisaka', '秋山黄色': 'akiyama-kiiro',
  'ひとひら': 'hitohira', 'PK shampoo': 'pk-shampoo', 'ハヌマーン': 'hanuman', 'the cabs': 'the-cabs',
  'KEYTALK': 'keytalk', 'ASIAN KUNG-FU GENERATION': 'asian-kung-fu-generation', 'NUMBER GIRL': 'number-girl',
  'cinema staff': 'cinema-staff', 'People In The Box': 'people-in-the-box', 'österreich': 'osterreich',
  'indigo la End': 'indigo-la-end', 'plenty': 'plenty', 'the band apart': 'the-band-apart',
  'バズマザーズ': 'buzz-mothers', '山田亮一とアフターソウル': 'yamada-ryoichi-to-aftersoul',
  'ガガガSP': 'gagaga-sp', 'THE BACK HORN': 'the-back-horn', 'CRYAMY': 'cryamy', 'KOTORI': 'kotori',
  'その感激と記録': 'sono-kangeki-to-kiroku', 'MONO NO AWARE': 'mono-no-aware', 'PEOPLE 1': 'people-1',
  '石若駿': 'ishiwaka-shun', 'きのこ帝国': 'kinoko-teikoku', 'ストレイテナー': 'straightener',
  'BLUE ENCOUNT': 'blue-encount', '04 Limited Sazabys': '04-limited-sazabys', 'サニアラズ': 'saniarazu',
  '忘れらんねえよ': 'wasureranneyo', 'Yogee New Waves': 'yogee-new-waves', 'a flood of circle': 'a-flood-of-circle',
  'ドミコ': 'domico', 'cetow': 'cetow', '雪国': 'yukiguni', 'CLAN QUEEN': 'clan-queen',
  'the bercedes menz': 'the-bercedes-menz', 'せだい': 'sedai', 'ウ山あまね': 'uyama-amane',
  '崎山蒼志': 'sakiyama-soushi', '柴田聡子': 'shibata-satoko', 'Srv.Vinci': 'srv-vinci', 'くるり': 'quruli',
  'millennium parade': 'millennium-parade', 'CRCK/LCKS': 'crck-lcks', 'Answer to Remember': 'answer-to-remember',
  'SMTK': 'smtk', 'Songbook PROJECT': 'songbook-project', '日野皓正': 'hino-terumasa', '星野源': 'hoshino-gen',
  'KID FRESINO': 'kid-fresino', '中村佳穂': 'nakamura-kaho', '米津玄師': 'yonezu-kenshi',
  '椎名林檎': 'sheena-ringo', '上原ひろみ': 'uehara-hiromi',
  '多次元制御機構よだか': 'tajigen-seigyo-kikou-yodaka', 'フィッシュライフ': 'fish-life',
  'さよならポエジー': 'sayonara-poetry', 'フジファブリック': 'fujifabric',
  'UNISON SQUARE GARDEN': 'unison-square-garden', '赤い公園': 'akai-kouen', '藍坊主': 'aobozu',
  'NEE': 'nee', 'ヒトリエ': 'hitorie', 'パスピエ': 'passepied', 'おいしくるメロンパン': 'oisicle-melonpan',
  '奥田民生': 'okuda-tamio', '浦上想起': 'urakami-souki', 'ゲスの極み乙女': 'gesu-no-kiwami-otome',
  'クリープハイプ': 'creep-hyp', '竹内電気': 'takeuchi-denki', 'ONIGAWARA': 'onigawara',
  'UNICORN': 'unicorn', 'サンフジンズ': 'sunfujins', 'LOSTAGE': 'lostage', 'bacho': 'bacho',
  'THE KEBABS': 'the-kebabs', 'tricot': 'tricot', 'Aooo': 'aooo', 'DADARAY': 'dadaray', 'ichikoro': 'ichikoro',
};

// ---- クラスタ定義（レイアウト用アンカー） ----
const CLUSTERS = {
  pop:    { label: '既存12組', anchor: [880, 560], members: ['King Gnu','Official髭男dism','RADWIMPS','Mrs. GREEN APPLE','back number','ONE OK ROCK','サカナクション','ヨルシカ','YOASOBI','BUMP OF CHICKEN','SEKAI NO OWARI','緑黄色社会'] },
  gnu:    { label: 'King Gnu周辺', anchor: [1120, 260], members: ['Srv.Vinci','millennium parade'] },
  jazz:   { label: '石若駿まわりのジャズ・セッション系', anchor: [1830, 330], members: ['石若駿','君島大空','CRCK/LCKS','Answer to Remember','SMTK','Songbook PROJECT','日野皓正','上原ひろみ','崎山蒼志','柴田聡子','ウ山あまね','せだい','星野源','KID FRESINO','中村佳穂','米津玄師','椎名林檎','浦上想起'] },
  zankyo: { label: '残響・オルタナ系', anchor: [1880, 920], members: ['cinema staff','österreich','the cabs','KEYTALK','ひとひら','kurayamisaka','cetow','雪国','KOTORI','その感激と記録','きのこ帝国','People In The Box','plenty','the band apart','ストレイテナー','ASIAN KUNG-FU GENERATION','NUMBER GIRL','MONO NO AWARE','さよならポエジー','LOSTAGE','bacho','ONIGAWARA','ヒトリエ','竹内電気','おいしくるメロンパン','the bercedes menz'] },
  kansai: { label: '関西・パンク系', anchor: [1180, 1470], members: ['ハヌマーン','バズマザーズ','山田亮一とアフターソウル','サニアラズ','ガガガSP','THE BACK HORN','PK shampoo','CRYAMY','忘れらんねえよ','a flood of circle','ドミコ','BLUE ENCOUNT','04 Limited Sazabys','CLAN QUEEN','PEOPLE 1','秋山黄色','Yogee New Waves'] },
  kawatani: { label: '川谷絵音クラスタ', anchor: [500, 1200], members: ['indigo la End','ゲスの極み乙女','DADARAY','ichikoro','クリープハイプ','NEE'] },
  okuda:  { label: '奥田民生・くるり系', anchor: [330, 470], members: ['奥田民生','UNICORN','サンフジンズ','くるり','フジファブリック','パスピエ'] },
  unison: { label: 'UNISON結節点', anchor: [1300, 980], members: ['UNISON SQUARE GARDEN','THE KEBABS','多次元制御機構よだか','フィッシュライフ','赤い公園','Aooo','tricot','藍坊主'] },
};
const clusterOf = {};
for (const [key, c] of Object.entries(CLUSTERS)) for (const m of c.members) clusterOf[m] = key;

// 全角括弧の深さを考慮して ／ で分割
function splitTop(s) {
  const out = []; let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '（') depth++;
    if (ch === '）') depth--;
    if (ch === '／' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out.map(x => x.trim());
}
function cleanName(n) {
  let s = n.trim();
  // 末尾の（…）注記を繰り返し除去
  while (/（[^（）]*）$/.test(s)) s = s.replace(/（[^（）]*）$/, '').trim();
  return s;
}
function normalizeType(seg) {
  if (seg.startsWith('対バン')) return '対バン';
  if (seg.startsWith('メンバー')) return 'メンバー';
  if (seg.startsWith('前身・改名')) return '前身・改名';
  if (seg.startsWith('制作陣（直接')) return '制作陣（直接）';
  if (seg.startsWith('制作陣（カバー参加')) return '制作陣（カバー参加）';
  if (seg.startsWith('制作陣（間接')) return '制作陣（間接）';
  if (seg.startsWith('影響')) return '影響';
  if (seg.startsWith('称賛')) return '称賛';
  return seg;
}
function normalizeStatus(raw) {
  const s = raw.trim();
  if (/^(再結成|再始動)/.test(s)) return '活動中';
  if (/^活動休止/.test(s) || /^活動セーブ/.test(s)) return '休止中';
  if (/^解散/.test(s) || /^活動終了/.test(s)) return '解散';
  if (/^活動中/.test(s)) return '活動中';
  if (/休止/.test(s)) return '休止中';
  if (/解散|終了/.test(s)) return '解散';
  return '活動中';
}

// ---- 属性表のパース ----
const artists = new Map(); // name -> {name, status, statusLabel}
function parseAttributes(text, mode) {
  for (const line of text.split('\n')) {
    if (!/^\|\s*\d+\s*\|/.test(line)) continue;
    const cells = line.split('|').map(c => c.trim());
    // cells: ['', '#', name, ...]
    const name = cells[2];
    if (!name || !(name in ID_MAP)) continue;
    let statusRaw;
    if (mode === 'v5') statusRaw = cells[5];
    else statusRaw = cells[3];
    if (!statusRaw) continue;
    if (!/活動|解散|休止|再結成|再始動|終了|セーブ/.test(statusRaw)) continue;
    artists.set(name, { name, status: normalizeStatus(statusRaw), statusLabel: statusRaw });
  }
}

// ---- 関係エントリのパース ----
const relations = [];
const personal = [];
function parseEntries(text) {
  const lines = text.split('\n');
  let h2 = '', h3 = '';
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const m2 = line.match(/^##\s+(.*)$/);
    const m3 = line.match(/^###\s+(.*)$/);
    const m4 = line.match(/^####\s+(\d+)\.\s+(.*)$/);
    if (m2) { h2 = m2[1]; h3 = ''; i++; continue; }
    if (m3 && !m4) { h3 = m3[1]; i++; continue; }
    if (!m4) { i++; continue; }
    const id = Number(m4[1]);
    const heading = m4[2];
    // 本文を収集
    const body = [];
    i++;
    while (i < lines.length && !/^#{2,4}\s/.test(lines[i]) && lines[i] !== '---') { body.push(lines[i]); i++; }
    // 欠番・移動マーカーは確定データではない
    if (/（欠番）|（移動）/.test(heading)) continue;
    if (/候補/.test(h2)) continue;
    const isPersonalSection = /個人名義対応づけ/.test(h2) || /個人名義対応づけ/.test(h3);
    const segs = splitTop(heading);
    if (segs.length < 3) { console.warn(`WARN heading parse: #${id} ${heading}`); continue; }
    const pairExpr = segs[0];
    const typeSeg = segs[1];
    let level = segs.slice(2).join('／').replace(/※.*$/, '').trim();
    const directed = pairExpr.includes('→');
    const parts = pairExpr.split(directed ? '→' : '⇔').map(cleanName);
    if (parts.length !== 2) { console.warn(`WARN pair parse: #${id} ${pairExpr}`); continue; }
    const [fromName, toName] = parts;
    const type = normalizeType(typeSeg);
    const isPersonal = isPersonalSection || /バンド間ペアに数えない/.test(heading);
    // 出典と要約の分離
    const sources = [];
    const summaryLines = [];
    for (const bl of body) {
      const sm = bl.match(/^- (出典|補足):\s*(.*)$/);
      if (sm) {
        const rest = sm[2];
        const um = rest.match(/https?:\/\/[^\s）)]+/);
        if (um) sources.push({ title: rest.slice(0, um.index).trim().replace(/[：:]$/, ''), url: um[0] });
        else sources.push({ title: rest.trim(), url: null });
      } else if (bl.trim()) {
        summaryLines.push(bl.replace(/^- /, ''));
      }
    }
    let mediator = null;
    const mm = typeSeg.match(/媒介者?:\s*([^／）]+)/) || summaryLines.join('\n').match(/媒介者?:\s*([^。\n]+)/);
    if (type === '制作陣（間接）' && mm) mediator = mm[1].trim();
    const rec = {
      id, fromName, toName,
      from: ID_MAP[fromName] ?? null,
      to: ID_MAP[toName] ?? null,
      type, typeDetail: typeSeg,
      directed: directed || type === '影響' || type === '称賛',
      summary: summaryLines.join('\n').replace(/\*\*/g, '').trim(),
      level, sources, mediator,
    };
    if (isPersonal) personal.push(rec); else relations.push(rec);
  }
}

for (const f of FILES) {
  const text = readFileSync(join(SRC, f), 'utf8');
  parseAttributes(text, f.includes('v5') ? 'v5' : 'std');
  parseEntries(text);
}

// ---- レイアウト（決定的フォースレイアウト＋クラスタアンカー） ----
function hashCode(s) { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const degree = new Map();
for (const r of relations) { degree.set(r.from, (degree.get(r.from) ?? 0) + 1); degree.set(r.to, (degree.get(r.to) ?? 0) + 1); }

const W = 2600, H = 1750;
const nodes = [...artists.values()].map(a => {
  const id = ID_MAP[a.name];
  const cl = CLUSTERS[clusterOf[a.name]];
  const rnd = mulberry32(hashCode(a.name));
  return { ...a, id, cluster: clusterOf[a.name], degree: degree.get(id) ?? 0,
    x: cl.anchor[0] + (rnd() - 0.5) * 420, y: cl.anchor[1] + (rnd() - 0.5) * 320 };
});
const byId = new Map(nodes.map(n => [n.id, n]));
const edges = relations.filter(r => r.from && r.to);
for (const n of nodes) { n.vx = 0; n.vy = 0; }
const clampStep = (v, max) => Math.max(-max, Math.min(max, v));
for (let iter = 0; iter < 1200; iter++) {
  const cool = 1 - iter / 1200;
  const maxStep = 4 + 14 * cool;
  for (const n of nodes) { n.fx = 0; n.fy = 0; }
  // 斥力
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const a = nodes[i], b = nodes[j];
    let dx = a.x - b.x, dy = a.y - b.y;
    let d = Math.hypot(dx, dy);
    if (d < 0.01) { dx = (i - j) || 1; dy = 0.7; d = Math.hypot(dx, dy); }
    const minD = 118;
    let f = 5200 / (d * d);
    if (d < minD) f += (minD - d) * 0.004;
    f = Math.min(f, 0.9);
    const fx = (dx / d) * f, fy = (dy / d) * f;
    a.fx += fx; a.fy += fy; b.fx -= fx; b.fy -= fy;
  }
  // バネ
  for (const e of edges) {
    const a = byId.get(e.from), b = byId.get(e.to);
    const dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.max(1, Math.hypot(dx, dy));
    const rest = 215;
    const f = (d - rest) * 0.00045;
    const fx = dx * f, fy = dy * f;
    a.fx += fx; a.fy += fy; b.fx -= fx; b.fy -= fy;
  }
  // アンカー重力＋積分（減衰つき）
  for (const n of nodes) {
    const an = CLUSTERS[n.cluster].anchor;
    n.fx += (an[0] - n.x) * 0.0016;
    n.fy += (an[1] - n.y) * 0.0016;
    n.vx = (n.vx + n.fx) * 0.82;
    n.vy = (n.vy + n.fy) * 0.82;
    n.x += clampStep(n.vx, maxStep);
    n.y += clampStep(n.vy, maxStep);
    n.x = Math.max(90, Math.min(W - 90, n.x));
    n.y = Math.max(70, Math.min(H - 70, n.y));
  }
}
// ラベル衝突回避（最終パス）
for (let pass = 0; pass < 60; pass++) {
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const a = nodes[i], b = nodes[j];
    const need = Math.max(120, (a.name.length + b.name.length) * 7.2);
    const dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.max(1, Math.hypot(dx, dy));
    if (d < need) { const push = (need - d) / 2; const ux = dx / d, uy = dy / d; a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push; }
  }
  for (const n of nodes) { n.x = Math.max(90, Math.min(W - 90, n.x)); n.y = Math.max(70, Math.min(H - 70, n.y)); }
}

// ---- 出力 ----
const artistsOut = nodes.map(n => ({
  id: n.id, name: n.name, status: n.status, statusLabel: n.statusLabel,
  cluster: n.cluster, clusterLabel: CLUSTERS[n.cluster].label,
  degree: n.degree, x: Math.round(n.x), y: Math.round(n.y),
})).sort((a, b) => a.id.localeCompare(b.id));
const relationsOut = [...relations].sort((a, b) => a.id - b.id);
const personalOut = [...personal].sort((a, b) => a.id - b.id);

writeFileSync(join(root, 'src/data/artists.json'), JSON.stringify({ canvas: { width: W, height: H }, artists: artistsOut }, null, 1));
writeFileSync(join(root, 'src/data/relations.json'), JSON.stringify({ relations: relationsOut, personalRelations: personalOut }, null, 1));

// ---- 検証 ----
const typeCount = {};
for (const r of relationsOut) typeCount[r.type] = (typeCount[r.type] ?? 0) + 1;
const pairSet = new Set(relationsOut.map(r => [r.from, r.to].sort().join('|')));
// 連結性 (BFS)
const adj = new Map();
for (const r of relationsOut) {
  if (!adj.has(r.from)) adj.set(r.from, new Set());
  if (!adj.has(r.to)) adj.set(r.to, new Set());
  adj.get(r.from).add(r.to); adj.get(r.to).add(r.from);
}
const seen = new Set(); const queue = [artistsOut[0].id];
while (queue.length) { const cur = queue.pop(); if (seen.has(cur)) continue; seen.add(cur); for (const nb of adj.get(cur) ?? []) queue.push(nb); }
const noSource = relationsOut.filter(r => r.sources.length === 0);
console.log('=== 生成結果検証 ===');
console.log(`アーティスト数: ${artistsOut.length} (期待 95)`);
console.log(`確定明細(バンド間): ${relationsOut.length} (期待 216)`);
console.log(`確定ペア: ${pairSet.size} (期待 181)`);
console.log(`個人名義対応づけ: ${personalOut.length} (期待 8)`);
console.log('種別内訳:', JSON.stringify(typeCount));
console.log(`連結: ${seen.size}/${artistsOut.length} 組が1成分`);
console.log(`出典ゼロの明細: ${noSource.length}件 ${noSource.map(r => '#' + r.id).join(' ')}`);
const maxDeg = [...degree.entries()].sort((a, b) => b[1] - a[1])[0];
console.log(`最大ハブ: ${maxDeg[0]} (${maxDeg[1]}件)`);
const missingId = relationsOut.filter(r => !r.from || !r.to);
console.log(`ID未解決の明細: ${missingId.length}件`);
