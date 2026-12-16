// Atelier Création : mode Twist (variantes d'un classique) et note de dégustation (corrections de doses).
{
const $ = s => document.querySelector(s);
const {esc, bar} = window.CIB;
const C = window.CIB.crea;
const fmt = n => (Math.round(n * 10) / 10).toString().replace('.', ',');
const r25 = n => Math.max(0, Math.round(n / 2.5) * 2.5);
const name = k => ING[k][1];
const cat = k => ING[k][0];
const unitTxt = k => unitOf(k) === 'ml' ? 'ml' : unitOf(k) === 'dash' ? 'dash' : 'pc';
const today = () => new Date().toLocaleDateString('fr-FR');
let undo = [];
const snap = () => { undo.push(JSON.stringify(C.st.rows)); undo = undo.slice(-20); };

/* ---------- Classique -> recette éditable ---------- */
const num = q => parseFloat(String(q).replace(/^[\d,]+-/, '').replace(',', '.'));
function lineRows(l, c){
  let k = (l[2] || ''); const q = String(l[1]);
  if (!k || k[0] === '?') return [];
  if (k.includes('|')) { const ks = k.split('|'); k = ks.find(x => bar.has(x)) || ks.find(C.ok) || ks[0]; }
  if (k === 'sugar_cube+angostura') return [{k:'sugar_cube', amt:1}, {k:'angostura', amt:2}];
  if (k.startsWith('tomato+')) return [{k:'tomato', amt:r25(num(q) * .93)}, {k:'worcestershire', amt:3}, {k:'tabasco', amt:2}, {k:'celery_salt', amt:1}];
  const u = unitOf(k);
  let ml, pc;
  if (/^[\d,]+(-[\d,]+)?$/.test(q)) ml = num(q);
  else if (/^(fill|top)/i.test(q)) ml = /flute/i.test(c.glass) ? 90 : /highball|wine|mug|hurricane|sling/i.test(c.glass) ? 100 : 60;
  else if (/1 part/i.test(q)) ml = 60;
  else if (/dash|drop/i.test(q)) return [{k, amt: u === 'dash' ? (/drop/i.test(q) ? 1 : num(q.match(/\d+/)?.[0] || 1)) : (/drop/i.test(q) ? .5 : num(q.match(/\d+/)[0]) * .8)}];
  else if (/barspoon|teaspoon/i.test(q)) ml = (q.includes('½') ? .5 : q.includes('¼') ? .25 : num(q.match(/\d+/)?.[0] || 1)) * 5;
  else if (/tablespoon/i.test(q)) ml = 15 * (num(q.match(/\d+/)?.[0] || 1));
  else if (/rinse/i.test(q)) ml = 5;
  else if (/shot/i.test(q)) ml = 30;
  else pc = num(q.match(/[\d,]+(?:-[\d,]+)?/)?.[0] || 1); // feuilles, quartiers, tranches
  if (u === 'pc') return [{k, amt: pc || 1}];
  if (u === 'dash') return [{k, amt: Math.max(1, Math.round((ml || 1) / .8))}];
  if (pc && (k === 'lime' || k === 'lemon')) ml = pc * 3; // 8 quartiers ≈ 25 ml de jus
  return [{k, amt: ml ?? pc}];
}
const GL = [[/flute/i,'flute'],[/wine/i,'wine'],[/tiki|hurricane/i,'tiki'],[/shooter/i,'shot'],[/highball|collins|sling|mug/i,'highball'],[/rocks|julep|irish/i,'rocks'],[/coupe|martini|sour/i,'coupe']];
function fromClassic(n){
  const c = COCKTAILS.find(x => x.n === n); if (!c) return;
  const rows = [];
  c.ing.flatMap(l => lineRows(l, c)).forEach(r => { const o = rows.find(x => x.k === r.k); o ? o.amt += r.amt : rows.push({role:null, ...r}); });
  const keys = rows.map(r => r.k);
  const aromas = Object.values(C.AR).filter(a => a.prod.some(k => keys.includes(k) && !['bitters','softs'].includes(cat(k)))).slice(0, 4).map(a => a.id);
  const tech = TECHS.includes(c.tech) ? c.tech : TECHS.find(t => t.split(' ')[0] === c.tech.split(' ')[0]) || 'Shake & Strain';
  const ice = /pil|crush/i.test(c.ice) ? 'Pilée' : /sans|aucune/i.test(c.ice) ? 'Sans glace' : 'Cubes';
  undo = [];
  msg = `Recette du ${c.name} chargée : choisis un twist ci-dessous.`;
  C.set({tpl:'libre', glass:(GL.find(([r]) => r.test(c.glass)) || [0,'coupe'])[1], tech, ice, rows, name:`Twist ${c.name}`, deco: c.deco === 'Aucune' ? '' : c.deco,
    notes:'', aromas, focus: aromas[0] || null, goals:[], twistOf:n, id:null, rating:0, tastes:[]});
}

/* ---------- Équilibre ---------- */
function taste(rows){
  let S = 0, A = 0, B = 0;
  rows.filter(r => r.k).forEach(r => {
    const u = unitOf(r.k), v = u === 'ml' ? r.amt : u === 'dash' ? r.amt * .8 : r.amt;
    const p = profOf(r.k); S += v * p[1]; A += v * p[2]; B += v * p[3] * (cat(r.k) === 'bitters' ? 4 : 1);
  });
  return {S, A, B};
}
// Après un changement, recale le sirop principal pour retrouver le rapport sucré / acide d'avant
function rebalance(before, rows, skip){
  const sy = rows.filter(r => r.k && cat(r.k) === 'sirops' && r.k !== skip).sort((a, b) => b.amt - a.amt)[0];
  if (!sy) return '';
  const now = taste(rows), sw = profOf(sy.k)[1];
  const target = before.A > 0 && now.A > 0 ? before.S / before.A * now.A : before.S;
  const x = r25((target - (now.S - sy.amt * sw)) / sw);
  if (Math.abs(x - sy.amt) < 2.5) return '';
  const old = sy.amt; sy.amt = Math.min(60, x);
  return ` · ${name(sy.k)} ${fmt(old)} → ${fmt(sy.amt)} ml pour garder l'équilibre`;
}

/* ---------- Propositions de twist ---------- */
const AGED = /bourbon|rye|scotch|whisk|cognac|brandy|dark_rum|aged|navy|calvados|armagnac|jack|reposado|anejo|blackstrap|jamai|irish|japan/;
const prefer = (a, b) => bar.has(b) - bar.has(a);
function swaps(){
  const rows = C.st.rows.filter(r => r.k), used = new Set(rows.map(r => r.k));
  const free = k => C.ok(k) && !used.has(k);
  const all = Object.keys(ING);
  const groups = [];
  const dist = (a, b) => { const p = profOf(a), q = profOf(b); return Math.abs(p[1] - q[1]) + Math.abs(p[3] - q[3]) + Math.abs(p[0] - q[0]) / 100; };
  rows.forEach(r => {
    const c = cat(r.k); let cands = [], title = '';
    if (c === 'spirits') {
      const aged = AGED.test(r.k);
      cands = all.filter(k => cat(k) === 'spirits' && free(k)).sort((a, b) => (AGED.test(b) === aged) - (AGED.test(a) === aged) || prefer(a, b));
      title = `Changer le spiritueux : ${name(r.k)}`;
    } else if (c === 'aperitifs' || c === 'liqueurs') {
      cands = all.filter(k => ['aperitifs','liqueurs'].includes(cat(k)) && free(k) && !/champagne|prosecco/.test(k) === !/champagne|prosecco/.test(r.k)).sort((a, b) => dist(r.k, a) - dist(r.k, b) || prefer(a, b));
      title = `Changer le modificateur : ${name(r.k)}`;
    } else if (c === 'sirops') {
      cands = all.filter(k => cat(k) === 'sirops' && free(k) && k !== 'lime_cordial').sort(prefer);
      title = `Changer le sucre : ${name(r.k)}`;
    } else if (['lime','lemon','grapefruit','pink_grapefruit'].includes(r.k)) {
      cands = ['lemon','lime','grapefruit','pink_grapefruit','lime_cordial'].filter(free);
      title = `Changer l'agrume : ${name(r.k)}`;
    } else if (c === 'jus' || c === 'softs' || c === 'bitters') {
      cands = all.filter(k => cat(k) === c && free(k) && !['lime','lemon'].includes(k)).sort(prefer);
      title = `Changer ${c === 'bitters' ? 'le bitters' : c === 'softs' ? "l'allongeur" : 'le jus'} : ${name(r.k)}`;
    }
    if (cands.length) groups.push({o:['spirits','aperitifs','liqueurs','jus','sirops','softs','bitters','frais'].indexOf(c), title, from:r.k, items:cands.slice(0, 5).map(k => ({type:'swap', from:r.k, to:k, label:name(k)}))});
  });
  groups.sort((a, b) => a.o - b.o);
  // Ajouter un arôme qui s'accorde avec ceux déjà présents
  const present = Object.values(C.AR).filter(a => a.prod.some(k => used.has(k) && cat(k) !== 'softs'));
  const pid = new Set(present.map(a => a.id));
  const score = {};
  present.forEach(a => a.pairs.forEach(id => { if (!pid.has(id) && C.AR[id]) score[id] = (score[id] || 0) + 1; }));
  const adds = Object.entries(score).sort((a, b) => b[1] - a[1]).map(([id]) => C.AR[id]).map(a => {
    const ks = a.prod.filter(free), order = ['bitters','liqueurs','sirops','aperitifs','frais','jus'];
    const k = ks.sort((x, y) => order.indexOf(cat(x)) - order.indexOf(cat(y)) || prefer(x, y))[0];
    return k && order.includes(cat(k)) ? {type:'add', to:k, label:`${a.name} · ${name(k)}`} : null;
  }).filter(Boolean).slice(0, 6);
  if (adds.length) groups.push({title:'Ajouter un arôme qui s\'accorde', items:adds});
  return groups;
}

function apply(t){
  const st = C.st, before = taste(st.rows);
  snap();
  let note = '';
  if (t.type === 'swap') {
    const r = st.rows.find(x => x.k === t.from);
    if (cat(t.from) === 'sirops' && unitOf(t.to) === 'ml') { // garder le même sucré
      const old = r.amt; r.amt = r25(r.amt * profOf(t.from)[1] / profOf(t.to)[1]) || 2.5;
      if (r.amt !== old) note = ` · ${fmt(old)} → ${fmt(r.amt)} ml`;
    }
    if (unitOf(t.to) !== unitOf(t.from)) r.amt = unitOf(t.to) === 'dash' ? 2 : unitOf(t.to) === 'pc' ? 1 : 15;
    r.k = t.to;
    note = `${name(t.from)} → ${name(t.to)}${note}` + rebalance(before, st.rows, cat(t.from) === 'sirops' ? t.to : null);
  } else {
    const c = cat(t.to), sy = st.rows.find(r => r.k && cat(r.k) === 'sirops');
    if (c === 'bitters') { st.rows.push({role:null, k:t.to, amt:2}); note = `+ 2 dash ${name(t.to)}`; }
    else if (c === 'sirops' && sy) { const h = r25(sy.amt / 2) || 2.5; sy.amt = Math.max(0, sy.amt - h); st.rows.push({role:null, k:t.to, amt:h}); note = `${name(sy.k)} partagé : ${fmt(sy.amt)} ml + ${fmt(h)} ml de ${name(t.to)}`; }
    else {
      const amt = unitOf(t.to) === 'pc' ? (/mint|basil/.test(t.to) ? 6 : 1) : unitOf(t.to) === 'dash' ? 2 : c === 'sirops' ? 10 : c === 'jus' ? 20 : 10;
      st.rows.push({role:null, k:t.to, amt}); note = `+ ${fmt(amt)} ${unitTxt(t.to)} ${name(t.to)}` + rebalance(before, st.rows, null);
    }
  }
  st.rows = st.rows.filter(r => !(r.k && cat(r.k) === 'sirops' && r.amt <= 0));
  msg = 'Twist appliqué : ' + note + '.';
  C.redraw();
}

/* ---------- Note de dégustation ---------- */
const VERDICTS = [['sucre+','Trop sucré'],['sucre-','Pas assez sucré'],['acide+','Trop acide'],['acide-','Pas assez acide'],['fort+','Trop fort'],['plat','Fade, trop dilué'],['amer+','Trop amer']];
let pending = null, msg = '';
function fix(v){
  const rows = C.st.rows.filter(r => r.k);
  const step = r => r.amt < 15 ? 2.5 : 5;
  const big = f => rows.filter(f).sort((a, b) => b.amt - a.amt)[0];
  const sy = big(r => cat(r.k) === 'sirops');
  const ac = big(r => profOf(r.k)[2] >= .3);
  const sp = big(r => cat(r.k) === 'spirits');
  const bi = big(r => cat(r.k) === 'bitters');
  const lg = big(r => ['softs'].includes(cat(r.k)) || /champagne|prosecco/.test(r.k));
  const bitter = rows.filter(r => profOf(r.k)[3] > .05).sort((a, b) => b.amt * profOf(b.k)[3] * (cat(b.k) === 'bitters' ? 4 : 1) - a.amt * profOf(a.k)[3] * (cat(a.k) === 'bitters' ? 4 : 1))[0];
  const citrus = ['lemon','lime'].find(k => bar.has(k)) || 'lemon';
  const sugar = ['sugar','honey','agave'].find(k => ING[k] && bar.has(k)) || 'sugar';
  const ops = [];
  const ch = (r, d) => ops.push({k:r.k, d});
  const add = (k, amt) => ops.push({k, d:amt, add:true});
  if (v === 'sucre+') sy ? ch(sy, -step(sy)) : ac ? ch(ac, 5) : add('angostura', 1);
  if (v === 'sucre-') sy ? ch(sy, step(sy)) : add(sugar, 7.5);
  if (v === 'acide+') ac ? ch(ac, -step(ac)) : sy ? ch(sy, 2.5) : add(sugar, 5);
  if (v === 'acide-') ac ? ch(ac, 5) : add(citrus, 10);
  if (v === 'fort+') lg ? ch(lg, 30) : sp ? ch(sp, -10) : null;
  if (v === 'plat') { sp && ch(sp, 10); bi ? ch(bi, 1) : add('angostura', 1); }
  if (v === 'amer+') { bitter ? ch(bitter, cat(bitter.k) === 'bitters' ? -1 : -step(bitter)) : null; sy && ch(sy, 2.5); }
  const tip = v === 'fort+' ? 'Tu peux aussi remuer ou secouer quelques secondes de plus.' : v === 'plat' ? 'Secoue moins longtemps et utilise une glace bien froide et sèche.' : '';
  const txt = ops.map(o => `${o.d > 0 ? '+' : '−'}${fmt(Math.abs(o.d))} ${unitTxt(o.k)} ${name(o.k)}`).join(', ');
  return {v, ops, txt: txt || 'Rien à corriger automatiquement sur cette recette.', tip};
}
function applyFix(){
  if (!pending) return;
  const st = C.st; snap();
  pending.ops.forEach(o => {
    const r = st.rows.find(x => x.k === o.k);
    if (r) r.amt = Math.max(0, unitOf(o.k) === 'ml' ? r25(r.amt + o.d) : r.amt + o.d);
    else if (o.add) st.rows.push({role:null, k:o.k, amt:o.d});
  });
  st.rows = st.rows.filter(r => !r.k || r.amt > 0);
  st.tastes = [{d:today(), v:VERDICTS.find(x => x[0] === pending.v)[1], fix:pending.txt}, ...(st.tastes || [])].slice(0, 12);
  msg = `Correction appliquée : ${pending.txt}. Goûte à nouveau !`;
  pending = null; C.redraw();
}

/* ---------- Rendu ---------- */
const classicOpts = () => `<option value="">Choisir un classique…</option>` +
  [['EBS', COCKTAILS.filter(c => !c.src)], ['Ajouts', COCKTAILS.filter(c => c.src)]].map(([l, cs]) =>
    `<optgroup label="${l}">${cs.slice().sort((a, b) => a.name.localeCompare(b.name, 'fr')).map(c => `<option value="${c.n}">${esc(c.name)}</option>`).join('')}</optgroup>`).join('');
$('#twistSel').innerHTML = classicOpts();
function render(){
  const st = C.st, base = st.twistOf && COCKTAILS.find(c => c.n === st.twistOf);
  $('#twistSel').value = '';
  $('#twistBody').innerHTML = (msg ? `<p class="tmsg">${esc(msg)}</p>` : '') + (base ? `<p class="hint">Basé sur <button class="linkbtn" data-open="${base.n}">${esc(base.name)}</button>. Chaque twist garde l'équilibre sucré / acide en recalant le sirop.</p>` +
    swaps().map(g => `<div class="sub"><span class="lbl">${esc(g.title)}</span><div class="chips">${g.items.map((t, i) =>
      `<button class="pchip${bar.has(t.to) ? ' have' : ''}" data-tw='${esc(JSON.stringify(t))}' style="--c:${({spirits:'#ff9e5e',liqueurs:'#ff6f9a',aperitifs:'#e0564f',bitters:'#c78bff',sirops:'#ffc65c',jus:'#c9f27a',softs:'#7fd6ff',frais:'#7fe0c0'})[cat(t.to)]}">${bar.has(t.to) ? '✓ ' : ''}${esc(t.label)}</button>`).join('')}</div></div>`).join('') : '') +
    (base || undo.length ? `<div class="actions">${undo.length ? '<button class="ghost" id="tUndo">Annuler le dernier changement</button>' : ''}${base ? '<button class="ghost" data-go="recipe">Voir la recette →</button>' : ''}</div>` : '');
  // Dégustation
  $('#tasteBtns').innerHTML = VERDICTS.map(([id, l]) => `<button class="chip" data-v="${id}" aria-pressed="${pending?.v === id}">${l}</button>`).join('');
  $('#tasteFix').innerHTML = pending ? `<div class="fixbox"><b>Correction proposée</b><p>${esc(pending.txt)}</p>${pending.tip ? `<p class="hint">${esc(pending.tip)}</p>` : ''}
    ${pending.ops.length ? '<button class="primary" id="tApply">Appliquer</button>' : ''}</div>` : '';
  $('#stars').innerHTML = [1,2,3,4,5].map(i => `<button data-star="${i}" aria-pressed="${(st.rating || 0) >= i}" aria-label="${i} étoile${i > 1 ? 's' : ''}">★</button>`).join('');
  $('#tasteLog').innerHTML = (st.tastes || []).map(t => `<li><b>${esc(t.d)} · ${esc(t.v)}</b> ${esc(t.fix)}</li>`).join('');
}
$('#twistSel').onchange = e => { if (e.target.value) fromClassic(+e.target.value); };
$('#twistBody').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tw) apply(JSON.parse(b.dataset.tw));
  else if (b.dataset.open) window.CIB.openDetail(+b.dataset.open);
  else if (b.id === 'tUndo' && undo.length) { C.st.rows = JSON.parse(undo.pop()); msg = 'Dernier changement annulé.'; C.redraw(); }
};
$('#taste').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.v) { pending = pending?.v === b.dataset.v ? null : fix(b.dataset.v); render(); }
  else if (b.id === 'tApply') applyFix();
  else if (b.dataset.star) { C.st.rating = C.st.rating === +b.dataset.star ? 0 : +b.dataset.star; C.redraw(); }
};
let lastRows = '';
window.CIB.onCrea = () => {
  const r = JSON.stringify(C.st.rows);
  if (r !== lastRows && lastRows && pending) pending = null; // la recette a changé : la proposition n'est plus valable
  lastRows = r; render(); msg = '';
};
render();
}
