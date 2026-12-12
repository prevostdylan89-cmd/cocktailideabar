{
const $ = s => document.querySelector(s);
const {esc} = window.CIB;
const bar = window.CIB.bar;
const AR = {}; FAMS.forEach((f, fi) => f.aromas.forEach(a => { a.fam = f; a.fi = fi; AR[a.id] = a; }));
const CATNAME = Object.fromEntries(CATS);
const CATCOL = {spirits:'#ff9e5e',liqueurs:'#ff6f9a',aperitifs:'#e0564f',bitters:'#c78bff',sirops:'#ffc65c',jus:'#c9f27a',softs:'#7fd6ff',frais:'#7fe0c0'};
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
const fmt = n => (Math.round(n * 10) / 10).toString().replace('.', ',');

const blank = () => ({id:null, tpl:'sour', glass:'coupe', tech:'Shake & Fine Strain', ice:'Sans glace', rows:[], name:'', deco:'', notes:'', aromas:[], focus:null});
let st = Object.assign(blank(), load('cib.draft.v1', {}));
let mode = load('cib.creamode.v1', 'all');
let mine = load('cib.creations.v1', []);
const persist = () => save('cib.draft.v1', st);
const ok = k => mode === 'all' || bar.has(k);

/* ---------- Roue ---------- */
const CX = 230, R0 = 60, R1 = 64, R2 = 114, R3 = 118, R4 = 224, RL = 89;
const SHORT = {rouges:'Rouges', umami:'Umami', doux:'Doux', boise:'Boisé', torrefie:'Grillé'};
const mix = (a, b, t) => '#' + [1,3,5].map(i => Math.round(parseInt(a.substr(i,2),16)*(1-t) + parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
const lum = h => { const [r,g,b] = [1,3,5].map(i => parseInt(h.substr(i,2),16)); return (r*299 + g*587 + b*114) / 1000; };
const pt = (r, a) => [CX + r * Math.cos(a), CX + r * Math.sin(a)];
function arc(r0, r1, a0, a1){
  const [x0,y0] = pt(r1,a0), [x1,y1] = pt(r1,a1), [x2,y2] = pt(r0,a1), [x3,y3] = pt(r0,a0), L = a1 - a0 > Math.PI ? 1 : 0;
  return `M${x0} ${y0}A${r1} ${r1} 0 ${L} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${L} 0 ${x3} ${y3}Z`;
}
const slots = FAMS.reduce((s, f) => s + Math.max(f.aromas.length, 3), 0);
const step = 2 * Math.PI / slots;
let a = -Math.PI / 2;
FAMS.forEach((f, fi) => {
  const span = Math.max(f.aromas.length, 3) * step, each = span / f.aromas.length;
  f.a0 = a; f.a1 = a + span;
  const next = FAMS[(fi + 1) % FAMS.length].color, prev = FAMS[(fi + FAMS.length - 1) % FAMS.length].color;
  f.aromas.forEach((ar, i) => {
    ar.a0 = a + i * each; ar.a1 = ar.a0 + each;
    const t = (i + .5) / f.aromas.length;
    ar.color = t < .5 ? mix(f.color, prev, (.5 - t) * .7) : mix(f.color, next, (t - .5) * .7);
  });
  a += span;
});

function drawWheel(){
  const foc = st.focus && AR[st.focus];
  const lit = foc ? new Set([foc.id, ...foc.pairs, ...st.aromas]) : null;
  let s = `<defs>${FAMS.map(f => { const m = (f.a0 + f.a1) / 2, low = Math.sin(m) > .2;
    return low ? `<path id="fp-${f.id}" d="M${pt(RL-4,f.a1).join(' ')}A${RL-4} ${RL-4} 0 0 0 ${pt(RL-4,f.a0).join(' ')}"/>` : `<path id="fp-${f.id}" d="M${pt(RL+4,f.a0).join(' ')}A${RL+4} ${RL+4} 0 0 1 ${pt(RL+4,f.a1).join(' ')}"/>`; }).join('')}</defs>`;
  s += FAMS.map(f => {
    const dim = lit && !f.aromas.some(x => lit.has(x.id));
    return `<g class="fam" style="opacity:${dim ? .5 : 1}"><path d="${arc(R1,R2,f.a0+.004,f.a1-.004)}" fill="${f.color}"/>
      <text class="flbl" fill="${lum(f.color) > 150 ? '#1a0a14' : '#fff'}"><textPath href="#fp-${f.id}" startOffset="50%" text-anchor="middle">${esc(SHORT[f.id] || f.name)}</textPath></text></g>`;
  }).join('');
  s += FAMS.flatMap(f => f.aromas).map(ar => {
    const on = st.aromas.includes(ar.id), isF = foc && foc.id === ar.id, pair = foc && foc.pairs.includes(ar.id);
    const dim = lit && !lit.has(ar.id);
    const mid = (ar.a0 + ar.a1) / 2, deg = mid * 180 / Math.PI, left = deg > 90 && deg < 270;
    const [tx, ty] = pt(R3 + 10, mid);
    const avail = ar.prod.some(ok);
    return `<g class="ar${on ? ' on' : ''}${isF ? ' foc' : ''}${pair ? ' pair' : ''}" data-a="${ar.id}" role="button" tabindex="0" aria-label="${esc(ar.name)}" style="opacity:${dim ? .42 : (!avail ? .5 : 1)}">
      <path d="${arc(R3, isF || on ? R4 + 6 : R4, ar.a0 + .006, ar.a1 - .006)}" fill="${ar.color}"/>
      <text x="${tx}" y="${ty}" transform="rotate(${left ? deg + 180 : deg} ${tx} ${ty})" text-anchor="${left ? 'end' : 'start'}" dominant-baseline="central" fill="${lum(ar.color) > 140 ? '#1a0a14' : '#fff'}">${esc(ar.name)}</text></g>`;
  }).join('');
  s += `<circle cx="${CX}" cy="${CX}" r="${R0}" fill="var(--bg2)" stroke="rgba(255,255,255,.12)"/>`;
  s += foc ? `<text class="ctr1" x="${CX}" y="${CX - 6}" text-anchor="middle">${esc(foc.name)}</text><text class="ctr2" x="${CX}" y="${CX + 16}" text-anchor="middle">${esc(foc.fam.name)}</text>`
           : `<text class="ctr2" x="${CX}" y="${CX - 4}" text-anchor="middle">Touche</text><text class="ctr2" x="${CX}" y="${CX + 14}" text-anchor="middle">un arôme</text>`;
  $('#wheel').innerHTML = s;
}
function pick(id){
  st.focus = id;
  if (!st.aromas.includes(id)) st.aromas = [...st.aromas, id].slice(-4);
  persist(); drawWheel(); drawAroma(); drawAdvice();
}
$('#wheel').onclick = e => { const g = e.target.closest('[data-a]'); if (g) pick(g.dataset.a); };
$('#wheel').onkeydown = e => { const g = e.target.closest('[data-a]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(g.dataset.a); } };

/* ---------- Panneau arôme ---------- */
function drawAroma(){
  const foc = st.focus && AR[st.focus];
  const prof = st.aromas.length ? `<div class="sub"><span class="lbl">Ton profil</span><div class="chips">${st.aromas.map(id =>
    `<button class="achip on" data-rm="${id}" style="--c:${AR[id].color}">${esc(AR[id].name)} ×</button>`).join('')}</div></div>` : '';
  if (!foc){
    $('#aroma').innerHTML = `<p class="hint">Chaque couleur est une famille de saveurs. Les familles voisines sur la roue s'accordent naturellement ; à l'opposé, c'est un accord plus audacieux.</p>
      <button class="primary" id="inspire">Inspire-moi</button>${prof}`;
    return;
  }
  const prods = foc.prod.map(k => {
    const have = bar.has(k), can = ok(k);
    return `<button class="pchip${have ? ' have' : ''}" data-add="${k}" ${can ? '' : 'disabled'} style="--c:${CATCOL[ING[k][0]]}">${have ? '✓ ' : '+ '}${esc(ING[k][1])}</button>`;
  }).join('');
  const sel = st.aromas.map(id => AR[id]);
  const onCard = COCKTAILS.filter(c => sel.every(ar => c.ing.some(l => ar.prod.some(k => l[2].replace('?','').split(/[|+]/).includes(k))))).slice(0, 8);
  $('#aroma').innerHTML = `
    <div class="ahead"><i style="background:${foc.color}"></i><div><h3>${esc(foc.name)}</h3><span>${esc(foc.fam.name)}</span></div>
      <button class="ghost" id="inspire">Inspire-moi</button></div>
    <div class="sub"><span class="lbl">Se marie avec</span><div class="chips">${foc.pairs.map(id =>
      `<button class="achip${st.aromas.includes(id) ? ' on' : ''}" data-a="${id}" style="--c:${AR[id].color}">${esc(AR[id].name)}</button>`).join('')}</div></div>
    <div class="sub"><span class="lbl">Dans la bouteille ${mode === 'bar' ? '(ton bar)' : ''}</span><div class="chips">${prods}</div></div>
    ${prof}
    ${onCard.length ? `<div class="sub"><span class="lbl">Déjà sur la carte avec ce profil</span><div class="chips">${onCard.map(c =>
      `<button class="chip" data-open="${c.n}">${esc(c.name)}</button>`).join('')}</div></div>` : ''}`;
}
$('#aroma').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'inspire') return inspire();
  if (b.dataset.a) return pick(b.dataset.a);
  if (b.dataset.rm){ st.aromas = st.aromas.filter(x => x !== b.dataset.rm); if (st.focus === b.dataset.rm) st.focus = st.aromas.at(-1) || null; persist(); drawWheel(); drawAroma(); drawAdvice(); return; }
  if (b.dataset.add) return addIng(b.dataset.add);
  if (b.dataset.open) return window.CIB.openDetail(+b.dataset.open);
};

/* ---------- Structures, verres ---------- */
const defAmt = k => { const u = unitOf(k), c = ING[k][0]; return u === 'dash' ? 2 : u === 'pc' ? (k === 'mint' || k === 'basil' ? 8 : 1) : c === 'spirits' ? 45 : c === 'softs' ? 100 : c === 'aperitifs' && /champagne|prosecco/.test(k) ? 75 : c === 'sirops' ? 15 : 20; };
function roleKeys(r){
  const R = ROLES[r];
  return Object.keys(ING).filter(k => R.keys ? R.keys.includes(k) : R.cats.includes(ING[k][0]));
}
function applyTpl(id){
  const T = TPLS.find(t => t.id === id);
  const old = st.rows;
  st.tpl = id; st.glass = T.glass; st.tech = T.tech; st.ice = GLASSES.find(g => g.id === T.glass).ice;
  const used = new Set();
  const fromAroma = r => st.aromas.flatMap(a => AR[a].prod).find(k => roleKeys(r).includes(k) && ok(k) && !used.has(k));
  st.rows = T.roles.map(r => {
    const prev = old.find(x => x.role === r && x.k && !used.has(x.k));
    const k = prev?.k || fromAroma(r) || '';
    if (k) used.add(k);
    return {role:r, k, amt: unitOf(k || 'gin') === 'dash' || r === 'amer' ? 2 : (T.amts?.[r] ?? ROLES[r].amt)};
  });
  // garde les ingrédients ajoutés à la main
  old.filter(x => !x.role && x.k && !used.has(x.k)).forEach(x => st.rows.push(x));
  drawAll();
}
$('#tpls').onclick = e => { const b = e.target.closest('[data-t]'); if (b) applyTpl(b.dataset.t); };
$('#glasses').onclick = e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  st.glass = b.dataset.g; st.ice = GLASSES.find(g => g.id === st.glass).ice; drawAll();
};
$('#creaMode').onclick = e => {
  const b = e.target.closest('[data-m]'); if (!b) return;
  mode = b.dataset.m; save('cib.creamode.v1', mode); drawAll();
};

/* ---------- Recette ---------- */
function options(sel, roleId){
  const keys = roleId ? roleKeys(roleId) : Object.keys(ING);
  return CATS.map(([c, name]) => {
    const ks = keys.filter(k => ING[k][0] === c && (ok(k) || k === sel));
    return ks.length ? `<optgroup label="${esc(name)}">${ks.map(k => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(ING[k][1])}${bar.has(k) ? ' ✓' : ''}</option>`).join('')}</optgroup>` : '';
  }).join('');
}
function addIng(k){
  const empty = st.rows.find(r => !r.k && r.role && roleKeys(r.role).includes(k));
  if (empty){ empty.k = k; if (unitOf(k) !== 'ml') empty.amt = defAmt(k); }
  else if (!st.rows.some(r => r.k === k)) st.rows.push({role:null, k, amt:defAmt(k)});
  drawAll();
  $('#rows').lastElementChild?.scrollIntoView?.({block:'nearest', behavior:'smooth'});
}
function drawRows(){
  $('#rows').innerHTML = st.rows.map((r, i) => {
    const u = r.k ? unitOf(r.k) : (r.role === 'amer' ? 'dash' : 'ml');
    const col = r.k ? CATCOL[ING[r.k][0]] : 'var(--soft)';
    return `<li style="--c:${col}"><i class="dot"></i>
      <select data-i="${i}" aria-label="Ingrédient">${r.k ? '' : `<option value="">Choisir : ${esc(ROLES[r.role].label)}</option>`}${options(r.k, r.role)}</select>
      <span class="stepper"><button data-dec="${i}" aria-label="Moins">−</button><b>${fmt(r.amt)}<small>${u === 'ml' ? ' ml' : u === 'dash' ? ' dash' : ' pc'}</small></b><button data-inc="${i}" aria-label="Plus">+</button></span>
      <button class="x" data-del="${i}" aria-label="Retirer">×</button></li>`;
  }).join('') || '<li class="hint">Choisis une structure ou ajoute un ingrédient depuis la roue.</li>';
  $('#addSel').innerHTML = `<option value="">+ Ajouter un ingrédient…</option>` + options('', null);
}
$('#rows').onchange = e => { const s = e.target.closest('select[data-i]'); if (!s) return; const r = st.rows[+s.dataset.i]; r.k = s.value; if (unitOf(r.k) !== 'ml') r.amt = defAmt(r.k); drawAll(); };
$('#rows').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const i = +(b.dataset.inc ?? b.dataset.dec ?? b.dataset.del);
  if (b.dataset.del !== undefined) st.rows.splice(i, 1);
  else {
    const r = st.rows[i], u = r.k ? unitOf(r.k) : 'ml';
    const sp = u !== 'ml' ? 1 : r.amt < 15 || (b.dataset.dec !== undefined && r.amt <= 15) ? 2.5 : 5;
    r.amt = Math.max(0, r.amt + (b.dataset.inc !== undefined ? sp : -sp));
  }
  drawAll();
};
$('#addSel').onchange = e => { if (e.target.value) addIng(e.target.value); };

/* ---------- Calculs & jauges ---------- */
function calc(){
  let V = 0, S = 0, A = 0, B = 0, alc = 0, spirit = 0;
  st.rows.filter(r => r.k).forEach(r => {
    const u = unitOf(r.k), eff = u === 'ml' ? r.amt : u === 'dash' ? r.amt * .8 : r.amt;
    if (u !== 'pc') V += eff;
    const [abv, sw, ac, bi] = profOf(r.k);
    S += eff * sw; A += eff * ac; B += eff * bi * (ING[r.k][0] === 'bitters' ? 4 : 1); alc += eff * abv / 100;
    if (ING[r.k][0] === 'spirits') spirit += eff;
  });
  const dil = /Shake/.test(st.tech) ? 1.25 : /Stir/.test(st.tech) ? 1.2 : st.ice === 'Sans glace' ? 1 : 1.08;
  const abv = V ? alc / (V * dil) * 100 : 0;
  return {V, S, A, B, alc, spirit, abv, dil};
}
function drawGauges(m){
  const g = GLASSES.find(x => x.id === st.glass);
  const V = m.V || 1;
  const bars = [['Sucré', m.S / V / .15, '#ffc65c'], ['Acide', m.A / V / .2, '#c9f27a'], ['Amer', m.B / V / .1, '#ff6f9a'], ['Force', m.abv / 30, '#ff6f4f']];
  $('#gauges').innerHTML = bars.map(([n, v, c]) => `<div class="gauge"><span>${n}</span><div><i style="width:${Math.min(100, v * 100)}%;background:${c}"></i></div></div>`).join('') +
    `<p class="nums"><b>${Math.round(m.V)} ml</b> avant dilution · <b>≈ ${Math.round(m.abv)} %</b> vol servi · <b>${fmt(m.alc / 12.7)}</b> verre standard</p>`;
  const fake = {glass:g.g, ice:st.ice, deco:st.deco || '', ing: st.rows.filter(r => r.k).map(r => [ING[r.k][1], String(r.amt), r.k])};
  if (!fake.ing.length) fake.ing = [['', '0', 'soda']];
  $('#pglass').innerHTML = glassSVG(fake, 'pv');
}
function advice(m){
  const out = [], g = GLASSES.find(x => x.id === st.glass);
  const filled = st.rows.filter(r => r.k);
  st.rows.filter(r => !r.k).forEach(r => out.push(['todo', `À choisir : ${ROLES[r.role].label.toLowerCase()}.`]));
  if (!filled.length) return out.length ? out : [['todo', 'Commence par une structure ou un arôme de la roue.']];
  if (m.A > 0){
    const r = m.S / m.A;
    if (r < .4) out.push(['warn', `Plutôt acide : ajoute environ ${fmt(Math.max(2.5, Math.round((.6 * m.A - m.S) / .65 / 2.5) * 2.5))} ml de sirop.`]);
    else if (r > 1.15) out.push(['warn', `Plutôt sucré : ajoute environ ${fmt(Math.max(2.5, Math.round((m.S / .8 - m.A) / .95 / 2.5) * 2.5))} ml de jus de citron.`]);
    else out.push(['ok', 'Sucré et acide bien équilibrés.']);
  } else if (m.V && m.S / m.V > .12 && m.abv < 22) out.push(['warn', 'Assez sucré sans acidité : un trait d\'agrume ou de bitters le réveillerait.']);
  if (m.V && m.B / m.V > .09) out.push(['warn', 'Très amer : compense avec un peu de sucre ou un agrume plus doux.']);
  if (g.spirit[1] && m.spirit < g.spirit[0] - 5) out.push(['info', `Dose de spiritueux faible pour ce verre (${Math.round(m.spirit)} ml, conseillé ${g.spirit[0]} à ${g.spirit[1]} ml).`]);
  if (g.spirit[1] && m.spirit > g.spirit[1] + 5) out.push(['warn', `Beaucoup de spiritueux pour ce verre (${Math.round(m.spirit)} ml, conseillé ${g.spirit[0]} à ${g.spirit[1]} ml).`]);
  const served = m.V * m.dil, room = g.cap * (st.ice === 'Sans glace' ? .95 : .65);
  if (served > room) out.push(['warn', `Ça déborde : environ ${Math.round(served)} ml servis pour un verre qui en prend ${Math.round(room)} avec la glace.`]);
  else if (m.V < g.total[0] * .8) out.push(['info', `Un peu court pour un verre ${g.name.toLowerCase()} (conseillé ${g.total[0]} à ${g.total[1]} ml).`]);
  if (m.abv > 32) out.push(['warn', 'Très fort : à servir en petite quantité ou à allonger.']);
  else if (m.abv && m.abv < 6) out.push(['info', 'Très léger en alcool.']);
  if (st.aromas.length > 1){
    const ar = st.aromas.map(id => AR[id]);
    const near = (x, y) => x.pairs.includes(y.id) || y.pairs.includes(x.id) || x.fi === y.fi || Math.abs(x.fi - y.fi) === 1 || Math.abs(x.fi - y.fi) === FAMS.length - 1;
    const bad = [];
    for (let i = 0; i < ar.length; i++) for (let j = i + 1; j < ar.length; j++) if (!near(ar[i], ar[j])) bad.push(`${ar[i].name} + ${ar[j].name}`);
    out.push(bad.length ? ['info', `Accord audacieux : ${bad.join(', ')} (familles éloignées sur la roue).`] : ['ok', `${ar.map(x => x.name).join(' + ')} : accord harmonieux.`]);
  }
  return out;
}
function drawAdvice(){ const m = calc(); drawGauges(m); $('#advice').innerHTML = advice(m).map(([t, s]) => `<li class="${t}">${esc(s)}</li>`).join(''); }
$('#dose').onclick = () => {
  const g = GLASSES.find(x => x.id === st.glass), m = calc();
  if (!m.spirit || !g.spirit[1]) return;
  const f = (g.spirit[0] + g.spirit[1]) / 2 / m.spirit;
  st.rows.forEach(r => { if (r.k && ING[r.k][0] === 'spirits') r.amt = Math.max(5, Math.round(r.amt * f / 2.5) * 2.5); });
  drawAll();
};

/* ---------- Méta, sauvegarde ---------- */
$('#cTech').innerHTML = TECHS.map(t => `<option>${esc(t)}</option>`).join('');
['cName','cDeco','cNotes'].forEach(id => $('#' + id).oninput = e => { st[{cName:'name',cDeco:'deco',cNotes:'notes'}[id]] = e.target.value; persist(); if (id === 'cDeco') drawAdvice(); });
$('#cTech').onchange = e => { st.tech = e.target.value; drawAll(); };
$('#cIce').onchange = e => { st.ice = e.target.value; drawAll(); };
$('#save').onclick = () => {
  if (!st.rows.some(r => r.k)) { $('#save').textContent = 'Ajoute un ingrédient'; setTimeout(() => $('#save').textContent = 'Enregistrer', 1500); return; }
  const item = {...st, rows: st.rows.filter(r => r.k), name: st.name.trim() || 'Création sans nom', id: st.id || Date.now(), at: new Date().toLocaleDateString('fr-FR')};
  delete item.focus;
  st.id = item.id;
  const i = mine.findIndex(x => x.id === item.id);
  i >= 0 ? mine[i] = item : mine.unshift(item);
  save('cib.creations.v1', mine); persist(); drawMine();
  $('#save').textContent = 'Enregistré ✓'; setTimeout(() => $('#save').textContent = 'Enregistrer', 1500);
};
$('#reset').onclick = () => { st = blank(); applyTpl('sour'); drawWheel(); drawAroma(); };
function drawMine(){
  $('#mine').innerHTML = mine.map(c => {
    const g = GLASSES.find(x => x.id === c.glass) || GLASSES[0];
    const fake = {glass:g.g, ice:c.ice, deco:c.deco || '', ing: c.rows.map(r => [ING[r.k]?.[1] || r.k, String(r.amt), r.k])};
    const tint = liquid(fake)[0] + '55';
    return `<li class="withmiss"><button class="card" data-load="${c.id}" style="--tint:${tint}"><span class="pic">${glassSVG(fake, 'm' + c.id)}</span>
      <span class="txt"><span class="no">Ma création · ${esc(c.at || '')}</span><h3>${esc(c.name)}</h3>
      <span class="meta">${c.rows.map(r => `${esc(ING[r.k]?.[1] || r.k)} ${fmt(r.amt)}`).join(' · ')}</span></span></button>
      <div class="missrow"><button class="ghost" data-load="${c.id}">Ouvrir</button><button class="ghost" data-del="${c.id}">Supprimer</button></div></li>`;
  }).join('') || '<li class="empty">Tes créations enregistrées apparaîtront ici.</li>';
}
$('#mine').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.load){ const c = mine.find(x => x.id === +b.dataset.load); if (c){ st = Object.assign(blank(), JSON.parse(JSON.stringify(c)), {focus: c.aromas?.[0] || null}); drawAll(); drawWheel(); drawAroma(); scrollTo({top: $('#view-crea').offsetTop - 80, behavior:'smooth'}); } }
  if (b.dataset.del){
    if (b.dataset.sure){ mine = mine.filter(x => x.id !== +b.dataset.del); save('cib.creations.v1', mine); if (st.id === +b.dataset.del) st.id = null; drawMine(); }
    else { b.dataset.sure = 1; b.textContent = 'Confirmer ?'; }
  }
};

function inspire(){
  const pool = Object.values(AR).filter(x => x.prod.some(k => ok(k) && ['spirits','liqueurs','aperitifs','jus','sirops'].includes(ING[k][0])));
  const first = pool[Math.floor(Math.random() * pool.length)] || AR.orange;
  const partners = first.pairs.map(id => AR[id]).filter(x => x.prod.some(ok));
  const second = partners[Math.floor(Math.random() * partners.length)];
  st.aromas = second ? [first.id, second.id] : [first.id]; st.focus = first.id;
  st.rows = [];
  applyTpl(['sour','highball','stirred','fizz','tiki','spritz'][Math.floor(Math.random() * 6)]);
  [first, second].filter(Boolean).forEach(ar => { const k = ar.prod.find(x => ok(x) && !st.rows.some(r => r.k === x)); if (k) addIng(k); });
  st.rows.filter(r => !r.k && r.role).forEach(r => {
    const ks = roleKeys(r.role).filter(k => ok(k) && !st.rows.some(x => x.k === k));
    const mine = ks.filter(k => bar.has(k)), from = mine.length ? mine : ks;
    if (from.length) r.k = from[Math.floor(Math.random() * from.length)];
  });
  drawWheel(); drawAroma(); drawAll();
}

function drawAll(){
  $('#tpls').innerHTML = TPLS.map(t => `<button class="tpl" data-t="${t.id}" aria-pressed="${st.tpl === t.id}"><b>${esc(t.name)}</b><span>${esc(t.desc)}</span></button>`).join('');
  $('#glasses').innerHTML = GLASSES.map(g => `<button class="gl" data-g="${g.id}" aria-pressed="${st.glass === g.id}">${glassSVG({glass:g.g, ice:'Sans glace', deco:'', ing:[['','0','soda']]}, 'gp' + g.id)}<span>${esc(g.name)}</span></button>`).join('');
  const g = GLASSES.find(x => x.id === st.glass), T = TPLS.find(t => t.id === st.tpl);
  $('#glassHint').textContent = `Recommandé : ${g.spirit[1] ? `${g.spirit[0]} à ${g.spirit[1]} ml de spiritueux, ` : ''}${g.total[0]} à ${g.total[1]} ml en tout${T && T.glass !== g.id ? ` · verre conseillé pour un ${T.name} : ${GLASSES.find(x => x.id === T.glass).name.toLowerCase()}` : ''}.`;
  document.querySelectorAll('#creaMode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
  $('#cName').value = st.name; $('#cDeco').value = st.deco; $('#cNotes').value = st.notes; $('#cTech').value = st.tech; $('#cIce').value = st.ice;
  drawRows(); drawAdvice(); persist();
}
window.CIB.hooks.push(() => { drawWheel(); drawAroma(); drawAll(); });
if (!st.rows.length && !st.id) applyTpl(st.tpl || 'sour');
drawWheel(); drawAroma(); drawAll(); drawMine();
}
