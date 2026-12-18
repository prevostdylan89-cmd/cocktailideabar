// Onglet Courses : liste perso + soirée (cocktails choisis x nombre de verres -> quantités et bouteilles).
{
const {bar, esc, norm} = window.CIB;
const $ = s => document.querySelector(s);
const SKEY = 'cib.shop.v1';
const S = Object.assign({party:[], items:[], done:[], force:[]}, (() => { try { return JSON.parse(localStorage.getItem(SKEY)) } catch { return null } })() || {});
S.party = S.party.filter(([n]) => window.CIB.findC(n));
const keep = () => { try { localStorage.setItem(SKEY, JSON.stringify(S)) } catch {} };

/* ---------- Estimations (hypothèses affichées dans l'appli) ---------- */
// Volume liquide total visé selon le verre, pour estimer Fill / Top / 1 part.
const VOL = [[/flute/i,150],[/hurricane|tiki|sling/i,280],[/highball|mug/i,220],[/wine/i,220],[/irish/i,200],[/rocks|julep/i,150],[/sour/i,140],[/coupe|martini/i,130],[/shooter/i,40]];
const glassVol = g => (VOL.find(([r]) => r.test(g)) || [0,180])[1];
const FILL = /^(fill|top|1 part)/i;
// Conditionnement : [taille, unité de mesure, libellé du contenant]
const PACK = {
  sweet_vermouth:[750,'ml','bouteille 75 cl'], dry_vermouth:[750,'ml','bouteille 75 cl'], porto:[750,'ml','bouteille 75 cl'],
  champagne:[750,'ml','bouteille 75 cl'], prosecco:[750,'ml','bouteille 75 cl'],
  lime:[1,'pc','citron vert'], lemon:[1,'pc','citron jaune'],
  milk:[1000,'ml','brique 1 L'], cream:[200,'ml','brique 20 cl'], coconut_cream:[400,'ml','boîte 40 cl'],
  raspberry_puree:[500,'ml','pot 50 cl'], peach_puree:[500,'ml','pot 50 cl'], passion_puree:[500,'ml','pot 50 cl'],
  espresso:[1,'pc','espresso'], coffee_hot:[150,'ml','tasse de café'],
  mint:[40,'pc','bouquet de menthe'], basil:[30,'pc','bouquet de basilic'],
  sugar_cube:[1,'pc','morceau'], eggs:[1,'pc','œuf'], chili:[1,'pc','piment'], ginger:[10,'pc','racine'],
  foamer:[50,'ml','flacon'], worcestershire:[150,'ml','flacon 15 cl'], tabasco:[60,'ml','flacon 6 cl'],
  celery_salt:[1e9,'ml','pot'], sugar_powder:[1e9,'ml','paquet'], marmalade:[1e9,'ml','pot'],
  orange_flower:[1e9,'ml','flacon'], vanilla_ext:[1e9,'ml','flacon']
};
const CATPACK = {spirits:[700,'ml','bouteille 70 cl'], liqueurs:[700,'ml','bouteille 70 cl'], aperitifs:[700,'ml','bouteille 70 cl'],
  bitters:[200,'ml','flacon 20 cl'], sirops:[700,'ml','bouteille 70 cl'], jus:[1000,'ml','brique 1 L'],
  softs:[1000,'ml','bouteille 1 L'], frais:[1e9,'ml','unité']};
const packOf = k => PACK[k] || CATPACK[ING[k][0]];
const JUICE = {lime:25, lemon:35}, WEDGES = 8; // ml de jus par fruit, quartiers par fruit

// Quantité d'une ligne pour 1 verre -> {ml} ou {pc}
function amount(q, c, fills){
  const n = parseFloat(String(q).replace(',', '.').replace(/^.*-/, '')) || 1;
  if (/^[\d,]+(-[\d,]+)?$/.test(q)) return {ml: parseFloat(q.replace(/^[\d,]+-/, '').replace(',', '.'))};
  if (FILL.test(q)) {
    const fixed = c.ing.reduce((s, l) => s + (/^[\d,]+(-[\d,]+)?$/.test(l[1]) ? parseFloat(l[1].replace(/^[\d,]+-/, '').replace(',', '.')) : 0), 0);
    return {ml: Math.max(30, (glassVol(c.glass) - fixed) / fills)};
  }
  if (/dash/i.test(q)) return {ml: n * .8};
  if (/drop/i.test(q)) return {ml: n * .05};
  if (/barspoon|teaspoon/i.test(q)) return {ml: (q.includes('½') ? .5 : q.includes('¼') ? .25 : n) * 5};
  if (/tablespoon/i.test(q)) return {ml: n * 15};
  if (/rinse/i.test(q)) return {ml: 5};
  if (/on the side/i.test(q)) return {ml: 30};
  return {pc: n}; // feuilles, quartiers, tranches, cube, shot
}

// Besoins de la soirée, regroupés par ingrédient (ou par choix "A ou B")
function needs(){
  const out = {}, deco = {};
  const add = (id, keys, label, ml, pc, who) => {
    const o = out[id] ||= {id, keys, label, ml:0, pc:0, who:new Set()};
    o.ml += ml || 0; o.pc += pc || 0; o.who.add(who);
  };
  for (const [n, cnt] of S.party){
    const c = window.CIB.findC(n); if (!c || !cnt) continue;
    const fills = c.ing.filter(l => FILL.test(l[1])).length || 1;
    for (const l of c.ing){
      const k = (l[2] || '').replace('?', ''); if (!k) continue;
      const a = amount(l[1], c, fills);
      if (k.includes('|')){
        const ks = k.split('|'), have = ks.find(x => bar.has(x));
        if (have) add(have, [have], ING[have][1], a.ml * cnt, a.pc * cnt, c.name);
        else add(k, ks, ks.map(x => ING[x][1]).join(' ou '), a.ml * cnt, a.pc * cnt, c.name);
        continue;
      }
      const parts = k.split('+');
      if (k.startsWith('tomato+')) { // Bloody Mary pre-batch
        const r = {tomato:.93, worcestershire:.04, tabasco:.01, celery_salt:.02};
        parts.forEach(x => add(x, [x], ING[x][1], a.ml * r[x] * cnt, 0, c.name)); continue;
      }
      if (k === 'sugar_cube+angostura') { add('sugar_cube', ['sugar_cube'], ING.sugar_cube[1], 0, cnt, c.name); add('angostura', ['angostura'], ING.angostura[1], 2.4 * cnt, 0, c.name); continue; }
      for (const x of parts){
        if (JUICE[x]) add(x, [x], ING[x][1], 0, (a.ml ? a.ml / JUICE[x] : a.pc / WEDGES) * cnt, c.name);
        else if (x === 'eggs') add(x, [x], ING[x][1], 0, cnt, c.name);
        else if (x === 'espresso') add(x, [x], ING[x][1], 0, (a.pc || 1) * cnt, c.name);
        else add(x, [x], ING[x][1], a.ml * cnt, a.pc * cnt, c.name);
      }
    }
    // Décoration : quartiers de citron comptés, le reste listé à part
    if (c.deco && c.deco !== 'Aucune'){
      const w = /lime wedge/i.test(c.deco) ? 'lime' : /lemon wedge/i.test(c.deco) ? 'lemon' : '';
      if (w) add(w, [w], ING[w][1], 0, cnt / WEDGES, c.name);
      deco[c.deco] = (deco[c.deco] || 0) + cnt;
    }
  }
  return {list: Object.values(out), deco};
}

const fmtMl = ml => ml >= 1000 ? (Math.round(ml / 100) / 10).toString().replace('.', ',') + ' L' : ml >= 100 ? Math.round(ml / 10) * 10 + ' ml' : (Math.round(ml * 10) / 10).toString().replace('.', ',') + ' ml';
const plural = l => l.replace(/^(\S+)/, (w) => /[sx]$/.test(w) ? w : w + 's').replace(/ (vert|jaune)\b/, ' $1s');
function howMuch(o, minus = 0){
  const [size, unit, label] = packOf(o.keys[0]);
  const qty = unit === 'pc' ? o.pc : Math.max(1, o.ml - minus);
  const q = Math.ceil(qty - 1e-9);
  const need = unit === 'pc' ? (size === 1 ? `${q} ${q > 1 ? plural(label) : label}` : `${q} ${/menthe|basilic/.test(label) ? 'feuilles' : 'tranches'}`) : fmtMl(qty);
  if (size >= 1e9) return {need, buy:`1 ${label}`, n:1, left:''};
  const n = Math.max(1, Math.ceil(qty / size - 1e-9));
  const left = unit === 'ml' && n * size - qty > 0 ? `il restera ≈ ${fmtMl(n * size - qty)}` : '';
  if (size === 1) return {need, buy: need, n, left:''};
  return {need, buy:`${n} ${n > 1 ? plural(label) : label}`, n, left};
}

/* ---------- Rendu ---------- */
function renderParty(){
  const total = S.party.reduce((s, [, c]) => s + c, 0);
  $('#partyCount').textContent = S.party.length ? `${S.party.length} cocktail${S.party.length > 1 ? 's' : ''} · ${total} verre${total > 1 ? 's' : ''}` : '';
  $('#party').innerHTML = S.party.map(([n, cnt]) => {
    const c = window.CIB.findC(n);
    return `<li><span class="pn"><button class="lnk" data-open="${n}">${esc(c.name)}</button><small>${esc(c.glass)}</small></span>
      <span class="step"><button data-dec="${n}" aria-label="Un verre de moins">−</button><input type="number" inputmode="numeric" min="1" max="999" value="${cnt}" data-cnt="${n}" aria-label="Nombre de ${esc(c.name)}"><button data-inc="${n}" aria-label="Un verre de plus">+</button></span>
      <button class="x" data-del="${n}" aria-label="Retirer ${esc(c.name)}">×</button></li>`;
  }).join('') || '<li class="hint">Choisis les cocktails de ta soirée ci-dessous, puis le nombre de verres que tu penses servir pour chacun.</li>';
  renderPick();
  renderList();
}

function renderPick(){
  const q = norm($('#pq').value.trim());
  const inParty = new Set(S.party.map(p => p[0]));
  let list = window.CIB.allC().filter(c => !inParty.has(c.n));
  if (q) list = list.filter(c => c.search.includes(q));
  else if (bar.size) list = list.filter(c => c.units.every(u => u.keys.some(k => bar.has(k))));
  $('#pickLbl').textContent = q ? 'Résultats' : bar.size ? 'Prêts avec ton bar' : 'Suggestions';
  $('#pick').innerHTML = list.slice(0, q ? 12 : 10).map(c => `<button class="chip" data-add="${c.n}">+ ${esc(c.name)}</button>`).join('') || '<span class="hint">Aucun cocktail trouvé.</span>';
}

function renderList(){
  const {list, deco} = needs();
  const L = window.CIB.levels;
  list.forEach(o => { const k = o.keys[0], [size, unit] = packOf(k); o.avail = bar.has(k) && L[k] != null && unit === 'ml' && size < 1e9 ? L[k] * size : null; });
  const buy = list.filter(o => !o.keys.some(k => bar.has(k)) || S.force.includes(o.id) || (o.avail != null && o.ml > o.avail));
  const have = list.filter(o => !buy.includes(o));
  const sortF = (a, b) => CATS.findIndex(x => x[0] === ING[a.keys[0]][0]) - CATS.findIndex(x => x[0] === ING[b.keys[0]][0]) || a.label.localeCompare(b.label, 'fr');
  buy.sort(sortF); have.sort(sortF);
  const done = new Set(S.done);
  const row = (o, isHave) => {
    const short = !isHave && o.avail != null && !S.force.includes(o.id);
    const h = howMuch(o, short ? o.avail : 0), id = 'p:' + o.id;
    const lvl = o.avail != null ? ` (il t'en reste ≈ ${fmtMl(o.avail)})` : '';
    return `<li class="${!isHave && done.has(id) ? 'done' : ''}">
      ${isHave ? '<span class="ck ok" aria-hidden="true">✓</span>' : `<button class="ck" data-done="${esc(id)}" aria-pressed="${done.has(id)}" aria-label="Acheté"></button>`}
      <span class="it"><b>${esc(o.label)}</b><small>${isHave ? (o.avail != null ? `${esc(fmtMl(o.ml))} nécessaires, il t'en reste ≈ ${esc(fmtMl(o.avail))} : ça suffit` : `Tu en as : vérifie qu'il reste ${esc(h.need)}`) : short ? `${esc(fmtMl(o.ml))} nécessaires${esc(lvl)} · il manque ${esc(h.need)}` : `${esc(h.need)} nécessaires${h.left ? ' · ' + esc(h.left) : ''}`} · ${esc([...o.who].join(', '))}</small></span>
      ${isHave ? `<button class="ghost sm" data-force="${esc(o.id)}">Pas assez</button>` : `<span class="qty">${esc(h.buy)}</span>${S.force.includes(o.id) ? `<button class="x" data-unforce="${esc(o.id)}" aria-label="J'en ai assez">×</button>` : ''}`}
    </li>`;
  };
  const mine = S.items.map((it, i) => `<li class="${done.has('m:' + i) ? 'done' : ''}"><button class="ck" data-done="m:${i}" aria-pressed="${done.has('m:' + i)}" aria-label="Acheté"></button>
      <span class="it"><b>${esc(it.t)}</b></span>${it.q ? `<span class="qty">${esc(it.q)}</span>` : ''}<button class="x" data-rm="${i}" aria-label="Supprimer ${esc(it.t)}">×</button></li>`).join('');
  const decoL = Object.entries(deco);
  $('#shopList').innerHTML =
    (S.party.length ? `<h3 class="group" style="--c:var(--accent)"><i></i>À acheter pour la soirée <small>${buy.length}</small></h3>
      <ul class="slist">${buy.map(o => row(o, false)).join('') || '<li class="hint">Tu as déjà tout dans ton bar. Vérifie juste les quantités ci-dessous.</li>'}</ul>` : '') +
    `<h3 class="group" style="--c:var(--warn)"><i></i>Mes ajouts <small>${S.items.length}</small></h3>
      <ul class="slist">${mine || '<li class="hint">Ajoute ce que tu veux avec le champ ci-dessus (glaçons, verres, chips…).</li>'}</ul>` +
    (have.length ? `<h3 class="group" style="--c:var(--mint)"><i></i>Déjà dans ton bar <small>${have.length}</small></h3>
      <ul class="slist have">${have.map(o => row(o, true)).join('')}</ul>` : '') +
    (decoL.length ? `<h3 class="group" style="--c:var(--soft)"><i></i>Pour la déco</h3><p class="hint deco">${decoL.map(([d, n]) => `${esc(d)} × ${n}`).join(' · ')}</p>` : '');
  const nDone = [...done].filter(id => id.startsWith('p:')).length;
  $('#stow').hidden = !nDone;
  $('#clearDone').hidden = !done.size;
  $('#shopCount').textContent = buy.length + S.items.length || '';
}

/* ---------- Actions ---------- */
function addParty(n, cnt = 4){
  if (!S.party.some(p => p[0] === n)) S.party.push([n, cnt]);
  keep(); renderParty();
}
function setCnt(n, v){
  const p = S.party.find(x => x[0] === n); if (!p) return;
  p[1] = Math.min(999, Math.max(1, Math.round(v) || 1)); keep(); renderParty();
}
$('#pq').oninput = renderPick;
$('#pick').onclick = e => { const b = e.target.closest('[data-add]'); if (b) { addParty(+b.dataset.add); } };
$('#party').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset, p = n => S.party.find(x => x[0] === +n);
  if (d.inc) setCnt(+d.inc, p(d.inc)[1] + 1);
  else if (d.dec) setCnt(+d.dec, p(d.dec)[1] - 1);
  else if (d.del) { S.party = S.party.filter(x => x[0] !== +d.del); keep(); renderParty(); }
  else if (d.open) window.CIB.openDetail(+d.open);
};
$('#party').onchange = e => { const i = e.target.closest('[data-cnt]'); if (i) setCnt(+i.dataset.cnt, +i.value); };
$('#allCnt').onchange = () => { const v = +$('#allCnt').value; if (v > 0) { S.party.forEach(p => p[1] = Math.min(999, Math.round(v))); keep(); renderParty(); } $('#allCnt').value = ''; };
$('#clearParty').onclick = () => { S.party = []; S.done = S.done.filter(id => !id.startsWith('p:')); S.force = []; keep(); renderParty(); };
$('#addItem').onsubmit = e => {
  e.preventDefault();
  const t = $('#itT').value.trim(); if (!t) return;
  S.items.push({t, q: $('#itQ').value.trim()}); $('#itT').value = ''; $('#itQ').value = ''; $('#itT').focus();
  keep(); renderList();
};
$('#shopList').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.done) { S.done = S.done.includes(d.done) ? S.done.filter(x => x !== d.done) : [...S.done, d.done]; }
  else if (d.rm != null) {
    const i = +d.rm; S.items.splice(i, 1);
    S.done = S.done.filter(x => x !== 'm:' + i).map(x => x.startsWith('m:') && +x.slice(2) > i ? 'm:' + (+x.slice(2) - 1) : x);
  }
  else if (d.force) S.force.push(d.force);
  else if (d.unforce) S.force = S.force.filter(x => x !== d.unforce);
  else return;
  keep(); renderList();
};
// Ranger les achats cochés de la soirée dans Mon bar
$('#stow').onclick = () => {
  const ids = S.done.filter(id => id.startsWith('p:')).map(id => id.slice(2));
  ids.forEach(id => { const k = id.split('|')[0]; if (ING[k]) bar.add(k); });
  S.done = S.done.filter(id => !id.startsWith('p:'));
  S.force = S.force.filter(id => !ids.includes(id));
  keep(); window.CIB.changed();
};
$('#clearDone').onclick = () => {
  const gone = new Set(S.done.filter(id => id.startsWith('m:')).map(id => +id.slice(2)));
  S.items = S.items.filter((_, i) => !gone.has(i));
  S.done = []; keep(); renderList();
};

window.CIB.addPartyMany = ns => { ns.forEach(n => addParty(n)); window.CIB.setView('shop'); scrollTo(0, 0); };
window.CIB.addParty = n => { addParty(n); window.CIB.setView('shop'); window.CIB.closeDetail?.(); scrollTo(0, 0); };
window.CIB.inParty = n => S.party.some(p => p[0] === n);
window.CIB.hooks.push(renderParty);
renderParty();
}
