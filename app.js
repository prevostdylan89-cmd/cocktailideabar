{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const CATNAME = Object.fromEntries(CATS);
const BASENAME = Object.fromEntries(BASES);
const CATCOL = {spirits:'#ff9e5e',liqueurs:'#ff6f9a',aperitifs:'#e0564f',bitters:'#c78bff',sirops:'#ffc65c',jus:'#c9f27a',softs:'#7fd6ff',frais:'#7fe0c0'};
const num = c => c.creation ? `Ma création${c.creation.at ? ' · ' + c.creation.at : ''}` : c.src ? `Ajout ${c.src}` : `N° ${c.n}`;
const tint = c => liquid(c)[0] + '55';
const KEY = 'cib.bar.v1', PREF = 'cib.prefs.v1', FAV = 'cib.fav.v1', LVL = 'cib.levels.v1';

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
let bar = new Set(load(KEY, []).filter(k => ING[k]));
const fav = load(FAV, {});           // n -> {fav, tried, r, note}
const levels = load(LVL, {});        // ingrédient -> fraction restante (1, .75, .5, .25, .1)
const me = n => fav[n] || {};
const setMe = (n, o) => { fav[n] = {...me(n), ...o}; save(FAV, fav); };
const prefs = Object.assign({view:'fiches', miss:0, missCat:'', bases:[], sort:'miss', pane:'stock', open:['spirits']}, load(PREF, {}));
let fBases = new Set();
const collOk = c => !prefs.coll || (prefs.coll === 'ebs' ? !c.src : prefs.coll === 'virgin' ? !!c.virgin : prefs.coll === 'fav' ? !!me(c.n).fav : prefs.coll === 'tried' ? !!me(c.n).tried : !!c.src);
let bBases = new Set(prefs.bases);

// Une ligne de recette -> unités requises. "a|b" : l'un des deux. "a+b" : chacun. "?x" : facultatif.
function units(line){
  let k = line[2];
  if (!k || k[0] === '?') return [];
  if (k.includes('|')) return [{keys:k.split('|'), label:line[0]}];
  return k.split('+').map(x => ({keys:[x], label:ING[x][1]}));
}
COCKTAILS.forEach(c => { c.units = c.ing.flatMap(units); c.search = norm(c.name) });

// Mes créations vues comme des fiches (même format que les recettes)
function crToC(cr){
  const g = GLASSES.find(x => x.id === cr.glass) || GLASSES[0];
  const ing = (cr.rows || []).filter(r => r.k && ING[r.k]).map(r => {
    const u = unitOf(r.k), a = String(r.amt).replace('.', ',');
    return [ING[r.k][1], u === 'ml' ? a : u === 'dash' ? `${a} dash${r.amt > 1 ? 'es' : ''}` : /mint|basil/.test(r.k) ? `${a} leaves` : `${a} pc`, r.k];
  });
  const c = {n:cr.id, name:cr.name, glass:g.g, ice:cr.ice, tech:cr.tech, base:[], ing, deco:cr.deco || 'Aucune', notes:cr.notes || '', creation:cr};
  c.units = ing.flatMap(units); c.search = norm(c.name);
  return c;
}
const creations = () => load('cib.creations.v1', []).map(crToC);
const findC = n => COCKTAILS.find(x => x.n === n) || creations().find(x => x.n === n);
const allC = () => COCKTAILS.concat(creations());

function missingOf(c){
  const seen = new Set(), out = [];
  for (const u of c.units){
    if (u.keys.some(k => bar.has(k))) continue;
    const id = u.keys.join('|');
    if (seen.has(id)) continue;
    seen.add(id); out.push(u);
  }
  return out;
}
const unitCat = u => ING[u.keys[0]][0];
const lineOk = l => units(l).every(u => u.keys.some(k => bar.has(k)));

function persist(){ save(KEY, [...bar]); save(PREF, {...prefs, bases:[...bBases]}); }

/* ---------- Onglets ---------- */
function setView(v){
  prefs.view = v;
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.view === v));
  $('#view-fiches').hidden = v !== 'fiches';
  $('#view-bar').hidden = v !== 'bar';
  $('#view-crea').hidden = v !== 'crea';
  $('#view-shop').hidden = v !== 'shop';
  $('#view-soirees').hidden = v !== 'soirees';
  persist();
}
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { setView(b.dataset.view); scrollTo(0,0) });

function setPane(p){
  prefs.pane = p;
  document.querySelectorAll('#barSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p));
  $('#pane-stock').hidden = p !== 'stock';
  $('#pane-results').hidden = p !== 'results';
  persist();
}
document.querySelectorAll('#barSeg button').forEach(b => b.onclick = () => setPane(b.dataset.p));

/* ---------- Puces de base ---------- */
function baseChips(el, set, after){
  el.innerHTML = `<button class="chip" data-b="" aria-pressed="${!set.size}">Toutes</button>` +
    BASES.map(([k,l]) => `<button class="chip" data-b="${k}" aria-pressed="${set.has(k)}">${esc(l)}</button>`).join('');
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.b;
    if (!k) set.clear(); else set.has(k) ? set.delete(k) : set.add(k);
    baseChips(el, set, after); after();
  };
}
const baseMatch = (c, set) => !set.size || c.base.some(b => set.has(b));

/* ---------- Fiches ---------- */
function renderFiches(){
  const q = norm($('#q').value.trim());
  const list = COCKTAILS.filter(c => (!q || c.search.includes(q) || String(c.n) === q) && baseMatch(c, fBases) && collOk(c));
  $('#ficheCount').textContent = `${list.length} cocktail${list.length>1?'s':''} sur ${COCKTAILS.length}`;
  $('#list').innerHTML = list.map(c => {
    const m = missingOf(c).length;
    const p = me(c.n);
    const st = (p.fav ? '<span class="tag fav">♥ Favori</span>' : '') + (p.r ? `<span class="tag star">${'★'.repeat(p.r)}</span>` : p.tried ? '<span class="tag">Goûté</span>' : '') +
      (bar.size ? (m === 0 ? '<span class="tag ok">Je peux le faire</span>' : m === 1 ? '<span class="tag m1">Il manque 1</span>' : '') : '') + (c.virgin ? '<span class="tag v">Virgin</span>' : '');
    return `<li>${cardHTML(c, st)}</li>`;
  }).join('') || '<li class="empty">Aucun cocktail ne correspond.</li>';
}
function cardHTML(c, extra = '', p = 'k'){
  return `<button class="card" data-n="${c.n}" style="--tint:${tint(c)}">
    <span class="pic">${glassSVG(c, p + c.n)}</span>
    <span class="txt"><span class="no">${esc(num(c))} · ${c.base.map(b => esc(BASENAME[b])).join(', ')}</span><h3>${esc(c.name)}</h3>
    <span class="meta">${esc(c.glass)} · ${esc(c.tech)}</span>${extra ? `<span class="tags">${extra}</span>` : ''}</span>
  </button>`;
}
$('#q').oninput = renderFiches;
function setColl(v){
  prefs.coll = v;
  document.querySelectorAll('.collF button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === v));
}
document.querySelectorAll('.collF').forEach(el => el.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  setColl(b.dataset.c); persist(); renderFiches(); renderResults();
});
setColl(prefs.coll || '');
$('#lucky').onclick = () => openDetail(COCKTAILS[Math.floor(Math.random() * COCKTAILS.length)].n);
$('#shelf').innerHTML = [50, 44, 34, 28, 36, 22].map(n => glassSVG(COCKTAILS[n-1], 'h' + n)).join('');
$('#list').onclick = e => { const b = e.target.closest('[data-n]'); if (b) openDetail(+b.dataset.n) };

/* ---------- Fiche détaillée ---------- */
let lastFocus = null;
let curN = null, curC = null;
function openDetail(n, v = false){
  const c0 = findC(n); if (!c0) return;
  if ($('#sheet').hidden) lastFocus = document.activeElement;
  curN = n;
  v = v && !!c0.virgin;
  const c = v ? {...c0, ing:c0.virgin.ing, tech:c0.virgin.tech || c0.tech, units:c0.virgin.ing.flatMap(units)} : c0;
  curC = c;
  const m = missingOf(c);
  const status = !bar.size ? '' : m.length === 0
    ? '<p class="dstatus"><span class="tag ok">Tu as tout pour le faire</span></p>'
    : `<p class="dstatus"><span class="tag m1">Il te manque ${m.length}</span> ${m.map(u => esc(u.label)).join(', ')}</p>`;
  const vnote = v ? `<div class="sec"><h3>Version virgin</h3><ul class="notes vn">${c0.virgin.note ? `<li>${esc(c0.virgin.note)}</li>` : ''}<li>Version sans alcool proposée par Claude, hors fiche ${c0.src ? esc(c0.src) : 'EBS'}.</li></ul></div>` : '';
  const vseg = c0.virgin ? `<div class="seg vseg" role="group" aria-label="Version"><button data-v="0" aria-pressed="${!v}">Avec alcool</button><button data-v="1" aria-pressed="${v}">Virgin 0 %</button></div>` : '';
  const notes = v ? vnote : c.notes ? `<div class="sec"><h3>Notes & variantes</h3><ul class="notes">${c.notes.split(' · ').map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  $('#detail').innerHTML = `
    <div class="dtop" style="--tint:${tint(c)}">
      <div><span class="dno">${esc(num(c))} · ${c.base.map(b => esc(BASENAME[b])).join(', ')}</span>
      <h2 id="dName">${esc(c.name)}</h2>${status}</div>
      <button class="d3d" data-3d aria-label="Voir ${esc(c.name)} en 3D">${glassSVG(c, (v ? 'dv' : 'd') + c.n)}<span>Voir en 3D</span></button>
    </div>
    <div class="dbody">${vseg}${mineHTML(c0)}
    <div class="facts"><div><b>Verre</b>${esc(c.glass)}</div><div><b>Glace</b>${esc(c.ice)}</div><div><b>Technique</b>${esc(c.tech)}</div></div>
    <div class="sec"><h3>Ingrédients</h3><ul class="recipe">${c.ing.map(l => {
      const qty = /^[\d,-]+$/.test(l[1]) ? l[1] + ' ml' : l[1];
      const opt = l[2][0] === '?';
      const us = units(l);
      const fr = us.length > 1 ? us.map(u => u.label).join(' + ') : '';
      const k0 = l[2].replace('?','').split(/[|+]/)[0];
      const col = k0 ? CATCOL[ING[k0][0]] : 'var(--soft)';
      const st = bar.size ? (!l[2] ? '' : opt ? '<span class="st s">à côté</span>' : lineOk(l) ? '<span class="st y">✓ j\'ai</span>' : '<span class="st n">manque</span>') : '';
      return `<li><span class="nm"><i class="dot" style="--c:${col}"></i><span>${esc(l[0])}${st}${fr ? `<span class="fr">${esc(fr)}</span>` : ''}</span></span><span class="q">${esc(qty)}</span></li>`;
    }).join('')}</ul></div>
    <div class="dadd"><button class="primary partyBtn" data-party="${n}">${window.CIB.inParty?.(n) ? '✓ Dans mes courses · voir la liste' : '+ Ajouter aux courses'}</button>${window.CIB.evSelect?.(n) || ''}</div>
    <div class="sec"><h3>Décoration</h3><p>${esc(c.deco)}</p></div>${notes}
    ${c0.creation ? crExtra(c0.creation) : `<div class="sec"><h3>${v ? 'Recette d\'origine' : 'Source'}</h3><p>${c.src ? esc(c.src) + ' (ajout hors EBS)' : 'European Bartender School, chapitre 22'}</p></div>`}</div>`;
  const was = !$('#sheet').hidden;
  $('#sheet').hidden = false;
  document.body.style.overflow = 'hidden';
  if (!was){ $('.panel').scrollTop = 0; $('.close').focus(); }
  if (location.hash !== '#c' + n) history.pushState(null, '', '#c' + n);
}
function mineHTML(c){
  const p = me(c.n);
  return `<div class="mine"><div class="minebtns">
      <button class="mb fav" data-fav aria-pressed="${!!p.fav}">${p.fav ? '♥' : '♡'} Favori</button>
      <button class="mb" data-tried aria-pressed="${!!p.tried}">${p.tried ? '✓ ' : ''}Déjà goûté</button>
      <span class="stars" role="group" aria-label="Ma note">${[1,2,3,4,5].map(i => `<button data-rate="${i}" aria-pressed="${(p.r || 0) >= i}" aria-label="${i} sur 5">★</button>`).join('')}</span></div>
    <textarea id="pnote" rows="2" placeholder="Ma note perso : goût, variante, pour qui…" aria-label="Ma note perso">${esc(p.note || '')}</textarea></div>`;
}
function crExtra(cr){
  const t = (cr.tastes || []).map(x => `<li>${esc(x.d)} · ${esc(x.v)} : ${esc(x.fix)}</li>`).join('');
  const base = cr.twistOf && COCKTAILS.find(x => x.n === cr.twistOf);
  return `${t ? `<div class="sec"><h3>Dégustations</h3><ul class="notes">${t}</ul></div>` : ''}
    <div class="sec"><h3>Source</h3><p>Ma création${base ? `, twist du ${esc(base.name)}` : ''}${cr.rating ? ` · note atelier ${'★'.repeat(cr.rating)}` : ''}</p>
    <button class="ghost" data-edit="${cr.id}">Modifier dans l'atelier</button></div>`;
}
function closeDetail(back = true){
  if ($('#sheet').hidden) return;
  $('#sheet').hidden = true;
  document.body.style.overflow = '';
  if (back && /^#c\d+$/.test(location.hash)) history.back();
  lastFocus?.focus?.();
}
$('#sheet').onchange = e => { const s = e.target.closest('[data-evadd]'); if (s && s.value) window.CIB.evAdd(+s.dataset.evadd, s.value); };
$('#sheet').oninput = e => { if (e.target.id === 'pnote') { setMe(curN, {note: e.target.value}); renderFiches(); } };
$('#sheet').onclick = e => { if (e.target.closest('[data-close]')) return closeDetail();
  if (e.target.closest('[data-3d]')) return window.CIB3D.open(curC);
  const mb = e.target.closest('[data-fav],[data-tried],[data-rate]');
  if (mb) {
    const p = me(curN);
    if (mb.dataset.fav !== undefined) setMe(curN, {fav: !p.fav});
    else if (mb.dataset.tried !== undefined) setMe(curN, {tried: !p.tried});
    else { const r = +mb.dataset.rate; setMe(curN, {r: p.r === r ? 0 : r, tried: true}); }
    const was = $('.panel').scrollTop; openDetail(curN, !!$('[data-v="1"][aria-pressed="true"]')); $('.panel').scrollTop = was; renderFiches(); return;
  }
  const ed = e.target.closest('[data-edit]'); if (ed) { closeDetail(); window.CIB.crea.edit(+ed.dataset.edit); return; }
  const p = e.target.closest('[data-party]'); if (p) return window.CIB.addParty(+p.dataset.party); const b = e.target.closest('[data-v]'); if (b) openDetail(curN, b.dataset.v === '1'); };
addEventListener('keydown', e => { if (e.key === 'Escape') closeDetail() });
addEventListener('popstate', () => {
  const m = location.hash.match(/^#c(\d+)$/);
  m ? openDetail(+m[1]) : closeDetail(false);
});

/* ---------- Mon bar : ingrédients ---------- */
const LV = [[1,'Plein'],[.75,'¾'],[.5,'½'],[.25,'¼'],[.1,'Fond']];
const LVNAME = Object.fromEntries(LV);
const hasLevel = k => unitOf(k) === 'ml' && !['lime','lemon'].includes(k) && !['celery_salt','sugar_powder','marmalade','orange_flower','vanilla_ext'].includes(k);
const lvRows = keys => keys.length ? `<div class="lvrows">${keys.map(k => `<div class="lvrow"><span>${esc(ING[k][1])}</span><div class="lvseg" role="group" aria-label="Quantité de ${esc(ING[k][1])}">
    <button data-lv="${k}" data-f="" aria-pressed="${levels[k] == null}">?</button>${LV.map(([f, l]) => `<button data-lv="${k}" data-f="${f}" aria-pressed="${levels[k] === f}">${l}</button>`).join('')}</div></div>`).join('')}</div>` : '';

const open = new Set(prefs.open);
function renderStock(){
  const q = norm($('#iq').value.trim());
  $('#stock').innerHTML = CATS.map(([cat, name]) => {
    const keys = Object.keys(ING).filter(k => ING[k][0] === cat && (!q || norm(ING[k][1]).includes(q)));
    if (!keys.length) return '';
    const have = keys.filter(k => bar.has(k)).length;
    return `<details class="cat" data-cat="${cat}" style="--c:${CATCOL[cat]}" ${open.has(cat) || q ? 'open' : ''}>
      <summary><i></i>${esc(name)} <span class="pill ${have === keys.length ? 'full' : ''}">${have}/${keys.length}</span></summary>
      <div class="bar"><i style="width:${have / keys.length * 100}%"></i></div>
      <div class="catbtns"><button class="ghost" data-all="${cat}">Tout cocher</button><button class="ghost" data-none="${cat}">Aucun</button></div>
      <div class="ings">${keys.map(k => `<button class="ing" data-k="${k}" aria-pressed="${bar.has(k)}">${esc(ING[k][1])}${bar.has(k) && levels[k] != null ? `<small class="lvtag">${LVNAME[levels[k]]}</small>` : ''}</button>`).join('')}</div>
      ${prefs.lv ? lvRows(keys.filter(k => bar.has(k) && hasLevel(k))) : ''}
    </details>`;
  }).join('') || '<p class="empty">Aucun ingrédient ne correspond.</p>';
}
$('#iq').oninput = renderStock;
$('#stock').addEventListener('toggle', e => {
  const d = e.target; if (!d.dataset?.cat || $('#iq').value) return;
  d.open ? open.add(d.dataset.cat) : open.delete(d.dataset.cat);
  prefs.open = [...open]; persist();
}, true);
$('#stock').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const vis = c => [...$('#stock').querySelectorAll(`[data-cat="${c}"] .ing`)].map(x => x.dataset.k);
  if (b.dataset.lv) { const f = b.dataset.f; f === '' ? delete levels[b.dataset.lv] : levels[b.dataset.lv] = +f; save(LVL, levels); }
  else if (b.dataset.k) bar.has(b.dataset.k) ? bar.delete(b.dataset.k) : bar.add(b.dataset.k);
  else if (b.dataset.all) vis(b.dataset.all).forEach(k => bar.add(k));
  else if (b.dataset.none) vis(b.dataset.none).forEach(k => bar.delete(k));
  else return;
  changed();
};
$('#lvToggle').onclick = () => { prefs.lv = !prefs.lv; $('#lvToggle').setAttribute('aria-pressed', !!prefs.lv); persist(); renderStock(); };
$('#lvToggle').setAttribute('aria-pressed', !!prefs.lv);

/* ---------- Sauvegarde ---------- */
const dump = () => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k.startsWith('cib.') && k !== 'cib.lastbackup') o[k] = JSON.parse(localStorage.getItem(k)); } return {app:'cocktail-idea-bar', v:1, at:new Date().toISOString(), data:o}; };
const showLast = () => { const d = load('cib.lastbackup', null); $('#bkLast').textContent = d ? `Dernière sauvegarde : ${d}.` : 'Aucune sauvegarde pour l\'instant.'; };
const stamp = () => { save('cib.lastbackup', new Date().toLocaleString('fr-FR', {dateStyle:'short', timeStyle:'short'})); showLast(); };
const bkMsg = t => { $('#bkMsg').textContent = t; };
$('#bkDown').onclick = () => {
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(dump(), null, 1)], {type:'application/json'}));
    a.download = `cocktail-idea-bar-${new Date().toLocaleDateString('fr-CA')}.json`;
    document.body.append(a); a.click(); a.remove(); stamp(); bkMsg('Fichier téléchargé. Garde-le dans tes fichiers ou envoie-le toi par mail.');
  } catch { bkMsg('Téléchargement impossible ici : utilise « Copier ».'); }
};
$('#bkCopy').onclick = async () => {
  try { await navigator.clipboard.writeText(JSON.stringify(dump())); stamp(); bkMsg('Copié ! Colle-le dans une note ou un mail pour le garder.'); }
  catch { $('#bkText').value = JSON.stringify(dump()); $('#bkText').select(); bkMsg('Copie automatique refusée : le texte est dans la case, copie-le à la main.'); }
};
function restore(txt){
  let o; try { o = JSON.parse(txt); } catch { return bkMsg('Ce texte n\'est pas une sauvegarde valide.'); }
  if (o?.app !== 'cocktail-idea-bar' || !o.data) return bkMsg('Ce fichier n\'est pas une sauvegarde de Cocktail Idea Bar.');
  if (!$('#bkImport').dataset.sure){ $('#bkImport').dataset.sure = 1; $('#bkImport').textContent = 'Confirmer : remplacer mes données'; pendingTxt = txt; return bkMsg(`Sauvegarde du ${new Date(o.at).toLocaleString('fr-FR')} : elle remplacera tes données actuelles.`); }
  Object.keys(localStorage).filter(k => k.startsWith('cib.')).forEach(k => localStorage.removeItem(k));
  Object.entries(o.data).forEach(([k, v]) => k.startsWith('cib.') && localStorage.setItem(k, JSON.stringify(v)));
  location.reload();
}
let pendingTxt = '';
$('#bkFile').onchange = async e => { const f = e.target.files[0]; if (f) { $('#bkText').value = await f.text(); delete $('#bkImport').dataset.sure; $('#bkImport').textContent = 'Importer'; restore($('#bkText').value); } };
$('#bkImport').onclick = () => restore($('#bkImport').dataset.sure ? pendingTxt : $('#bkText').value.trim());
$('#bkText').oninput = () => { delete $('#bkImport').dataset.sure; $('#bkImport').textContent = 'Importer'; };
showLast();

$('#clearBar').onclick = () => {
  if ($('#clearBar').dataset.sure){ bar.clear(); delete $('#clearBar').dataset.sure; $('#clearBar').textContent = 'Tout décocher'; changed(); }
  else { $('#clearBar').dataset.sure = 1; $('#clearBar').textContent = 'Confirmer ?'; setTimeout(() => { delete $('#clearBar').dataset.sure; $('#clearBar').textContent = 'Tout décocher' }, 3000); }
};

/* ---------- Mon bar : résultats ---------- */
$('#missCat').innerHTML = '<option value="">N\'importe quel ingrédient</option>' + CATS.map(([k,n]) => `<option value="${k}">${esc(n)}</option>`).join('');
$('#missCat').value = prefs.missCat;
$('#sort').value = prefs.sort;
function setMiss(m){
  prefs.miss = m;
  document.querySelectorAll('#missF button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === m));
  $('#missCatWrap').hidden = m === 0;
}
$('#missF').onclick = e => { const b = e.target.closest('button'); if (b){ setMiss(+b.dataset.m); persist(); renderResults() } };
$('#missCat').onchange = () => { prefs.missCat = $('#missCat').value; persist(); renderResults() };
$('#sort').onchange = () => { prefs.sort = $('#sort').value; persist(); renderResults() };

function card(c, miss){
  if (!miss.length) return `<li>${cardHTML(c, '<span class="tag ok">Prêt</span>', 'r')}</li>`;
  return `<li class="withmiss">${cardHTML(c, miss.map(u => `<span class="miss">Manque : ${esc(u.label)}</span>`).join(''), 'r')}
    <div class="missrow">${miss.map(u => u.keys.map(k => `<button class="buy" data-add="${k}">+ J'ai ${esc(ING[k][1])}</button>`).join('')).join('')}</div></li>`;
}

function renderResults(){
  const all = COCKTAILS.map(c => ({c, miss: missingOf(c)}));
  const nOk = all.filter(x => !x.miss.length).length;
  $('#okCount').textContent = nOk; $('#sOk').textContent = nOk; $('#sHave').textContent = bar.size;
  $('#sM1').textContent = all.filter(x => x.miss.length === 1).length;
  let rows = all.filter(x => x.miss.length <= prefs.miss && baseMatch(x.c, bBases) && collOk(x.c));
  if (prefs.missCat) rows = rows.filter(x => x.miss.every(u => unitCat(u) === prefs.missCat));
  const sorters = {az:(a,b) => a.c.name.localeCompare(b.c.name,'fr'), n:(a,b) => a.c.n - b.c.n};
  rows.sort(sorters[prefs.sort] || ((a,b) => a.miss.length - b.miss.length || a.c.name.localeCompare(b.c.name,'fr')));

  // Achats qui débloquent le plus de cocktails (parmi ceux à 1 ingrédient près)
  const gain = {};
  all.forEach(x => { if (x.miss.length === 1 && baseMatch(x.c, bBases)) x.miss[0].keys.forEach(k => gain[k] = (gain[k]||0) + 1) });
  const top = Object.entries(gain).sort((a,b) => b[1]-a[1]).slice(0,6);
  $('#buy').innerHTML = bar.size && top.length ? `<span class="lbl">À acheter en priorité (débloque le plus de cocktails)</span><div class="chips">${
    top.map(([k,n]) => `<button class="buy" data-add="${k}">${esc(ING[k][1])}<b>+${n}</b></button>`).join('')}</div>` : '';

  if (!bar.size){
    $('#results').innerHTML = '<p class="empty">Coche ce que tu as dans « Mes ingrédients » : la liste des cocktails réalisables apparaît ici.</p>';
    return;
  }
  if (!rows.length){
    $('#results').innerHTML = `<p class="empty">Aucun cocktail avec ces filtres. Essaie « + il manque 1 » ou une autre base.</p>`;
    return;
  }
  const groups = prefs.sort === 'miss' ? [0,1,2].map(m => [m, rows.filter(x => x.miss.length === m)]) : [[-1, rows]];
  const title = {0:'Prêts à servir', 1:'Il manque 1 ingrédient', 2:'Il manque 2 ingrédients', '-1':'Résultats'};
  const gcol = {0:'var(--mint)', 1:'var(--warn)', 2:'var(--accent)', '-1':'var(--soft)'};
  $('#results').innerHTML = groups.filter(g => g[1].length).map(([m, g]) =>
    `<h3 class="group" style="--c:${gcol[m]}"><i></i>${title[m]} <small>${g.length}</small></h3><ul class="cards">${g.map(x => card(x.c, x.miss)).join('')}</ul>`).join('');
}
$('#pane-results').onclick = e => {
  const a = e.target.closest('[data-add]');
  if (a){ bar.add(a.dataset.add); changed(); return; }
  const b = e.target.closest('[data-n]'); if (b) openDetail(+b.dataset.n);
};

function changed(){
  $('#barCount').textContent = bar.size;
  persist(); renderStock(); renderResults(); renderFiches();
  window.CIB.hooks.forEach(f => f());
}
window.CIB = {bar, esc, norm, hooks:[], setView, openDetail, closeDetail, changed, findC, allC, levels, fav: n => !!me(n).fav, saveLevels: () => save(LVL, levels), units};

/* ---------- Démarrage ---------- */
baseChips($('#baseF'), fBases, renderFiches);
baseChips($('#baseB'), bBases, () => { persist(); renderResults() });
setMiss(prefs.miss);
setPane(prefs.pane);
setView(prefs.view);
changed();
const h = location.hash.match(/^#c(\d+)$/);
if (h) { history.replaceState(null, '', location.pathname + location.search); openDetail(+h[1]); }

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
}
