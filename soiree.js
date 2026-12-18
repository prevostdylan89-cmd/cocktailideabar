// Onglet Soirées : les fiches choisies pour une soirée, en copies modifiables
// (la fiche de base ne change jamais), et un QR code vers un menu client (menu.html).
{
const {esc, norm} = window.CIB;
const $ = s => document.querySelector(s);
const EKEY = 'cib.events.v1';
const load = () => { try { return JSON.parse(localStorage.getItem(EKEY)) || [] } catch { return [] } };
let EV = load();
const keep = () => { try { localStorage.setItem(EKEY, JSON.stringify(EV)) } catch {} };
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// Le QR mène toujours au site publié, même si l'app est ouverte ailleurs (aperçu, fichier local).
const SITE = 'https://prevostdylan89-cmd.github.io/cocktailideabar/';
const menuBase = () => (location.hostname.endsWith('github.io') ? new URL('menu.html', location.href).href.split('#')[0] : SITE + 'menu.html');

let cur = null;      // id de la soirée ouverte
let openIt = null;   // fiche dépliée
let editIt = null;   // fiche en modification
const ev = () => EV.find(e => e.id === cur);
const isBase = n => COCKTAILS.some(c => c.n === n);

/* ---------- Copies ---------- */
// Copie de la fiche de base (ou de sa version virgin) : c'est elle qu'on modifie pour la soirée.
function copyOf(n, virgin){
  const c = window.CIB.findC(n); if (!c) return null;
  const v = virgin && c.virgin;
  return {name:c.name, glass:c.glass, ice:c.ice, tech:(v && c.virgin.tech) || c.tech, base:[...(c.base || [])],
    ing:(v ? c.virgin.ing : c.ing).map(l => [...l]), deco:c.deco || '', notes:c.notes || ''};
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const edited = it => { const b = copyOf(it.from, it.virgin); return !b || !same(b, it.c); };
const baseGone = it => !window.CIB.findC(it.from);

function addTo(e, n){
  const c = copyOf(n, false); if (!c) return;
  e.items.push({id:uid('i'), from:n, virgin:false, c, desc:'', price:'', img:''});
  keep();
}
function newEvent(name, date){
  const e = {id:uid('e'), name:name || 'Ma soirée', date:date || '', msg:'', items:[], at:Date.now()};
  EV.unshift(e); keep(); return e;
}

/* ---------- Rendu ---------- */
const fmtDate = d => d ? new Date(d + 'T12:00').toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long', year:'numeric'}) : '';
const qtyTxt = q => /^[\d,.-]+$/.test(q) ? q + ' ml' : q;
const CATCOL = {spirits:'#ff9e5e',liqueurs:'#ff6f9a',aperitifs:'#e0564f',bitters:'#c78bff',sirops:'#ffc65c',jus:'#c9f27a',softs:'#7fd6ff',frais:'#7fe0c0'};
const dotCol = k => { const k0 = (k || '').replace('?', '').split(/[|+]/)[0]; return k0 && ING[k0] ? CATCOL[ING[k0][0]] : 'var(--soft)'; };
const tint = c => liquid(c)[0] + '55';

function render(){
  const e = ev();
  $('#evList').hidden = !!e; $('#evOne').hidden = !e;
  $('#evCount').textContent = EV.length || '';
  e ? renderOne(e) : renderList();
}

function renderList(){
  $('#evCards').innerHTML = EV.map(e => `<li><button class="card evcard" data-ev="${e.id}">
      <span class="pic">${e.items.slice(0, 3).map((it, i) => glassSVG(it.c, 'ev' + e.id + i)).join('') || '<span class="evnone">?</span>'}</span>
      <span class="txt"><span class="no">${esc(fmtDate(e.date) || 'Sans date')}</span><h3>${esc(e.name)}</h3>
      <span class="meta">${e.items.length} cocktail${e.items.length > 1 ? 's' : ''}${e.items.some(edited) ? ' · fiches modifiées' : ''}</span></span></button></li>`).join('')
    || '<li class="empty">Aucune soirée pour l\'instant. Crée la première ci-dessus.</li>';
}

function renderOne(e){
  $('#evName').value = e.name; $('#evDate').value = e.date || ''; $('#evMsg').value = e.msg || '';
  $('#evItemsN').textContent = `${e.items.length} cocktail${e.items.length > 1 ? 's' : ''}`;
  $('#evItems').innerHTML = e.items.map((it, i) => itemHTML(e, it, i)).join('')
    || '<li class="empty">Ajoute les cocktails que tu vas servir avec la recherche ci-dessous.</li>';
  renderPick();
  renderQR();
}

function headHTML(it){
  const ed = edited(it);
  return `<span class="evtags">${ed ? '<span class="tag m1">Modifiée pour la soirée</span>' : '<span class="tag">Fiche de base</span>'}${it.virgin ? '<span class="tag v">Virgin</span>' : it.na ? '<span class="tag v">+ sans alcool</span>' : ''}${it.price ? `<span class="tag">${esc(it.price)}</span>` : ''}</span>`;
}

function itemHTML(e, it, i){
  const c = it.c, open = openIt === it.id, ed = editIt === it.id;
  return `<li class="evitem${open || ed ? ' open' : ''}" data-it="${it.id}" style="--tint:${tint(c)}">
    <div class="evrow">
      <button class="evhead" data-toggle="${it.id}" aria-expanded="${open || ed}">
        <span class="pic">${glassSVG(c, 'ei' + it.id)}</span>
        <span class="txt"><h3>${esc(c.name)}</h3><span class="meta">${esc(c.glass)} · ${esc(c.tech)}</span><span data-head="${it.id}">${headHTML(it)}</span></span>
      </button>
      <span class="evmove"><button class="ghost" data-up="${i}" aria-label="Monter" ${i ? '' : 'disabled'}>↑</button><button class="ghost" data-down="${i}" aria-label="Descendre" ${i < e.items.length - 1 ? '' : 'disabled'}>↓</button></span>
    </div>
    ${it.virgin ? '' : `<button class="natog" data-na="${it.id}" aria-pressed="${!!it.na}"><i aria-hidden="true"></i>Aussi disponible en sans alcool</button>`}
    ${ed ? editHTML(it) : open ? ficheHTML(it) : ''}
  </li>`;
}

function ficheHTML(it){
  const c = it.c, base = window.CIB.findC(it.from);
  return `<div class="evbody">
    <div class="facts"><div><b>Verre</b>${esc(c.glass)}</div><div><b>Glace</b>${esc(c.ice)}</div><div><b>Technique</b>${esc(c.tech)}</div></div>
    <ul class="recipe">${c.ing.map(l => `<li><span class="nm"><i class="dot" style="--c:${dotCol(l[2])}"></i><span>${esc(l[0])}</span></span><span class="q">${esc(qtyTxt(l[1]))}</span></li>`).join('') || '<li>Aucun ingrédient</li>'}</ul>
    <div class="sec"><h3>Décoration</h3><p>${esc(c.deco || 'Aucune')}</p></div>
    ${c.notes ? `<div class="sec"><h3>Notes</h3><ul class="notes">${c.notes.split(' · ').map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    ${it.desc ? `<div class="sec"><h3>Sur la carte client</h3><p>${esc(it.desc)}</p></div>` : ''}
    <p class="hint">${baseGone(it) ? 'La fiche de base n\'existe plus : cette copie est gardée telle quelle.' : edited(it) ? `Copie modifiée pour cette soirée. La fiche de base « ${esc(base.name)} » n'a pas changé.` : 'Identique à la fiche de base.'}</p>
    <div class="actions"><button class="primary" data-edit="${it.id}">Modifier pour la soirée</button>${base && !baseGone(it) ? `<button class="ghost" data-base="${it.from}">Voir la fiche de base</button>` : ''}<button class="ghost danger" data-del="${it.id}">Retirer</button></div>
  </div>`;
}

function editHTML(it){
  const c = it.c, b = window.CIB.findC(it.from);
  const opts = CATS.map(([cat, nm]) => `<optgroup label="${esc(nm)}">${Object.keys(ING).filter(k => ING[k][0] === cat).sort((x, y) => ING[x][1].localeCompare(ING[y][1], 'fr')).map(k => `<option value="${k}">${esc(ING[k][1])}</option>`).join('')}</optgroup>`).join('');
  return `<div class="evbody evedit">
    <p class="hint">Ces changements ne touchent que cette soirée. La fiche de base reste intacte.</p>
    ${b?.virgin ? `<div class="seg" role="group" aria-label="Version"><button data-vir="0" aria-pressed="${!it.virgin}">Avec alcool</button><button data-vir="1" aria-pressed="${!!it.virgin}">Virgin 0 %</button></div>` : ''}
    <label><span class="lbl">Nom</span><input type="text" data-f="name" value="${esc(c.name)}"></label>
    <div class="row2">
      <label><span class="lbl">Verre</span><input type="text" data-f="glass" value="${esc(c.glass)}" list="evGlasses"></label>
      <label><span class="lbl">Glace</span><input type="text" data-f="ice" value="${esc(c.ice)}" list="evIces"></label>
      <label><span class="lbl">Technique</span><input type="text" data-f="tech" value="${esc(c.tech)}" list="evTechs"></label>
    </div>
    <span class="lbl">Ingrédients (quantité en ml, ou « Fill », « 2 dashes »…)</span>
    <ul class="evrows">${c.ing.map((l, r) => `<li><input type="text" data-r="${r}" data-p="0" value="${esc(l[0])}" aria-label="Ingrédient"><input type="text" data-r="${r}" data-p="1" value="${esc(l[1])}" aria-label="Quantité" class="qty"><button class="ghost" data-rm="${r}" aria-label="Retirer ${esc(l[0])}">✕</button></li>`).join('')}</ul>
    <div class="row2"><select data-addk aria-label="Ajouter un ingrédient"><option value="">+ Ajouter un ingrédient…</option><option value="__free">Autre (texte libre)</option>${opts}</select></div>
    <label><span class="lbl">Décoration</span><input type="text" data-f="deco" value="${esc(c.deco)}"></label>
    <label><span class="lbl">Notes pour le service</span><input type="text" data-f="notes" value="${esc(c.notes)}" placeholder="Séparées par « · »"></label>
    <h3 class="sub2">Pour la carte client</h3>
    <label><span class="lbl">Description (une phrase qui donne envie)</span><input type="text" data-m="desc" value="${esc(it.desc)}" placeholder="ex. Frais, acidulé, une touche de menthe"></label>
    <div class="row2">
      <label><span class="lbl">Prix (facultatif)</span><input type="text" data-m="price" value="${esc(it.price)}" placeholder="ex. 9 €"></label>
      <label><span class="lbl">Photo (lien d'image, facultatif)</span><input type="text" data-m="img" value="${esc(it.img)}" placeholder="https://…" inputmode="url"></label>
    </div>
    <div class="actions"><button class="primary" data-done="${it.id}">Terminé</button>${b && edited(it) ? `<button class="ghost" data-reset="${it.id}">Revenir à la fiche de base</button>` : ''}<button class="ghost danger" data-del="${it.id}">Retirer de la soirée</button></div>
  </div>`;
}

function renderPick(){
  const e = ev(); if (!e) return;
  const q = norm($('#evq').value.trim());
  const inEv = new Set(e.items.map(it => it.from));
  let list = window.CIB.allC().filter(c => !inEv.has(c.n));
  if (q) list = list.filter(c => c.search.includes(q) || String(c.n) === q);
  else { const f = list.filter(c => window.CIB.fav?.(c.n)); list = f.length ? f : list; }
  $('#evPickLbl').textContent = q ? `${list.length} résultat${list.length > 1 ? 's' : ''}` : list.some(c => window.CIB.fav?.(c.n)) ? 'Tes favoris' : 'Quelques idées';
  $('#evPick').innerHTML = list.slice(0, 16).map(c => `<button class="chip" data-add="${c.n}">+ ${esc(c.name)}</button>`).join('') || '<span class="hint">Rien à ajouter.</span>';
}

/* ---------- Menu client : lien et QR ---------- */
const b64u = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
function payload(e){
  return {v:1, t:e.name, d:e.date || undefined, m:e.msg || undefined, c:e.items.map(it => {
    const o = {};
    // Fiche de base non modifiée : seul son numéro voyage, la page client la relit dans data.js.
    if (isBase(it.from) && !edited(it)) { o.n = it.from; if (it.virgin) o.v = 1; }
    else o.r = {name:it.c.name, glass:it.c.glass, ice:it.c.ice, tech:it.c.tech, deco:it.c.deco, base:it.c.base,
      ing:it.c.ing.map(l => [l[0], '', l[2]]), v:it.virgin ? 1 : undefined};
    if (it.na && !it.virgin) o.a = 1;
    if (it.desc) o.d = it.desc; if (it.price) o.p = it.price; if (it.img) o.i = it.img;
    return o;
  })};
}
async function code(e){
  const bytes = new TextEncoder().encode(JSON.stringify(payload(e)));
  if ('CompressionStream' in window) {
    try {
      const z = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
      if (z.length < bytes.length) return 'z' + b64u(z);
    } catch {}
  }
  return 'j' + b64u(bytes);
}
let qrUrl = '', qrSeq = 0;
async function renderQR(){
  const e = ev(); if (!e) return;
  const box = $('#evQR'), seq = ++qrSeq;
  if (!e.items.length) { box.innerHTML = '<p class="empty">Ajoute au moins un cocktail pour créer le menu client.</p>'; return; }
  const c = await code(e); if (seq !== qrSeq) return;
  qrUrl = menuBase() + '#m=' + c;
  let qr = null;
  for (const lvl of ['M', 'L']) { try { qr = qrcode(0, lvl); qr.addData(qrUrl); qr.make(); break; } catch { qr = null; } }
  if (!qr) {
    box.innerHTML = `<p class="empty">Le menu est trop long pour tenir dans un QR code (${qrUrl.length} caractères). Raccourcis les descriptions, enlève les liens de photo ou retire des fiches modifiées.</p>`;
    return;
  }
  const changed = e.printed && e.printed !== c;
  box.innerHTML = `<div class="qrwrap">
      <div class="qrimg" id="evQRimg">${qr.createSvgTag({cellSize:6, margin:3, scalable:true})}</div>
      <div class="qrside">
        ${changed ? '<p class="qrwarn">Tu as modifié la soirée depuis la dernière impression : le QR a changé, pense à réimprimer ou retélécharger le nouveau.</p>' : ''}
        <p class="hint">Les clients scannent ce code et voient seulement le menu de « ${esc(e.name)} » : ${e.items.length} cocktail${e.items.length > 1 ? 's' : ''}, avec image et ingrédients (sans les doses). Rien d'autre de l'app.</p>
        <div class="actions">
          <a class="primary" href="${esc(qrUrl)}" target="_blank" rel="noopener">Voir le menu client</a>
          <button class="ghost" data-qr="png">Télécharger le QR</button>
          <button class="ghost" data-qr="print">Imprimer l'affichette</button>
          <button class="ghost" data-qr="copy">Copier le lien</button>
        </div>
        <p class="hint small" id="evQRmsg" role="status"></p>
      </div></div>`;
  box.dataset.code = c;
  box.qr = qr;
}
function qrPNG(qr, px = 1024){
  const n = qr.getModuleCount(), m = 4, s = Math.floor(px / (n + m * 2)), cv = document.createElement('canvas');
  cv.width = cv.height = s * (n + m * 2);
  const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#000';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) g.fillRect((c + m) * s, (r + m) * s, s, s);
  return cv.toDataURL('image/png');
}
const markPrinted = () => { const e = ev(); e.printed = $('#evQR').dataset.code; keep(); };
async function qrAction(a){
  const e = ev(), box = $('#evQR'), msg = t => { const m = $('#evQRmsg'); if (m) m.textContent = t; };
  if (a === 'copy') {
    try { await navigator.clipboard.writeText(qrUrl); msg('Lien copié.'); } catch { prompt('Copie ce lien :', qrUrl); }
  } else if (a === 'png') {
    const l = document.createElement('a'); l.href = qrPNG(box.qr); l.download = `qr-menu-${norm(e.name).replace(/[^a-z0-9]+/g, '-')}.png`;
    document.body.append(l); l.click(); l.remove(); markPrinted(); renderQR();
  } else if (a === 'print') {
    const p = $('#qrPrint');
    p.innerHTML = `<h1>${esc(e.name)}</h1>${e.date ? `<p>${esc(fmtDate(e.date))}</p>` : ''}<img src="${qrPNG(box.qr)}" alt=""><h2>Scannez pour voir la carte des cocktails</h2>`;
    document.body.classList.add('printing');
    const done = () => { document.body.classList.remove('printing'); removeEventListener('afterprint', done); };
    addEventListener('afterprint', done);
    setTimeout(() => { print(); setTimeout(done, 500); }, 50);
    markPrinted(); renderQR();
  }
}

/* ---------- Actions ---------- */
function move(i, d){ const e = ev(), a = e.items; [a[i], a[i + d]] = [a[i + d], a[i]]; keep(); render(); }
const findIt = id => ev().items.find(x => x.id === id);

$('#evNew').onsubmit = ev0 => {
  ev0.preventDefault();
  const e = newEvent($('#evNewName').value.trim(), $('#evNewDate').value);
  $('#evNewName').value = ''; $('#evNewDate').value = '';
  cur = e.id; render(); scrollTo(0, 0); $('#evq').focus();
};
$('#evCards').onclick = e => { const b = e.target.closest('[data-ev]'); if (b) { cur = b.dataset.ev; openIt = editIt = null; render(); scrollTo(0, 0); } };
$('#evBack').onclick = () => { cur = null; render(); scrollTo(0, 0); };
$('#evName').oninput = () => { ev().name = $('#evName').value || 'Ma soirée'; keep(); renderQR(); };
$('#evDate').onchange = () => { ev().date = $('#evDate').value; keep(); };
$('#evMsg').oninput = () => { ev().msg = $('#evMsg').value; keep(); renderQR(); };
$('#evq').oninput = renderPick;
$('#evPick').onclick = x => { const b = x.target.closest('[data-add]'); if (b) { addTo(ev(), +b.dataset.add); render(); } };
$('#evDup').onclick = () => {
  const e = ev(), d = JSON.parse(JSON.stringify(e));
  Object.assign(d, {id:uid('e'), name:e.name + ' (copie)', printed:undefined, at:Date.now()});
  d.items.forEach(it => it.id = uid('i'));
  EV.unshift(d); keep(); cur = d.id; render(); scrollTo(0, 0);
};
$('#evDel').onclick = () => {
  const b = $('#evDel');
  if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Confirmer la suppression ?'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Supprimer la soirée'; }, 3000); return; }
  EV = EV.filter(e => e.id !== cur); keep(); cur = null; delete b.dataset.sure; b.textContent = 'Supprimer la soirée'; render();
};
$('#evToShop').onclick = () => {
  const ns = ev().items.map(it => it.from).filter(n => window.CIB.findC(n));
  if (ns.length) window.CIB.addPartyMany?.(ns);
};
$('#evQR').onclick = e => { const b = e.target.closest('[data-qr]'); if (b) qrAction(b.dataset.qr); };

$('#evItems').onclick = x => {
  const t = x.target, b = t.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.toggle) { if (editIt === d.toggle) editIt = null; else openIt = openIt === d.toggle ? null : d.toggle; }
  else if (d.na) { const it = findIt(d.na); it.na = !it.na; keep(); }
  else if (d.up) return move(+d.up, -1);
  else if (d.down) return move(+d.down, 1);
  else if (d.edit) { editIt = d.edit; openIt = null; }
  else if (d.done) { openIt = d.done; editIt = null; }
  else if (d.base) return window.CIB.openDetail(+d.base);
  else if (d.del) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Confirmer ?'; return; }
    ev().items = ev().items.filter(it => it.id !== d.del); openIt = editIt = null; keep();
  }
  else if (d.reset) { const it = findIt(d.reset); it.c = copyOf(it.from, it.virgin); keep(); }
  else if (d.vir !== undefined) {
    const it = findIt(editIt), v = d.vir === '1';
    if (it.virgin === v) return;
    // On passe à l'autre version de la fiche de base ; nom, verre et déco modifiés sont gardés.
    const nb = copyOf(it.from, v), keepF = {name:it.c.name, glass:it.c.glass, ice:it.c.ice, deco:it.c.deco, notes:it.c.notes};
    it.virgin = v; it.c = {...nb, ...keepF}; keep();
  }
  else if (d.rm !== undefined) { findIt(editIt).c.ing.splice(+d.rm, 1); keep(); }
  else return;
  render();
  if (d.toggle || d.edit || d.done) document.querySelector(`[data-it="${d.toggle || d.edit || d.done}"]`)?.scrollIntoView({block:'nearest'});
};
$('#evItems').oninput = x => {
  const t = x.target, li = t.closest('[data-it]'); if (!li) return;
  const it = findIt(li.dataset.it); if (!it) return;
  if (t.dataset.f) it.c[t.dataset.f] = t.value;
  else if (t.dataset.m) it[t.dataset.m] = t.value.trim();
  else if (t.dataset.r !== undefined) it.c.ing[+t.dataset.r][+t.dataset.p] = t.value;
  else return;
  keep();
  const h = li.querySelector(`[data-head="${it.id}"]`); if (h) h.innerHTML = headHTML(it);
  li.querySelector('.evhead h3').textContent = it.c.name;
  renderQR();
};
$('#evItems').onchange = x => {
  const t = x.target; if (!t.matches('[data-addk]') || !t.value) return;
  const it = findIt(editIt);
  it.c.ing.push(t.value === '__free' ? ['', '', ''] : [ING[t.value][1], '', t.value]); keep(); render();
  const rows = document.querySelectorAll(`[data-it="${it.id}"] .evrows li`);
  rows[rows.length - 1]?.querySelector(t.value === '__free' ? '[data-p="0"]' : '[data-p="1"]')?.focus();
};

// Listes de suggestions pour le formulaire
$('#evGlasses').innerHTML = [...new Set(COCKTAILS.map(c => c.glass))].map(g => `<option value="${esc(g)}">`).join('');
$('#evIces').innerHTML = [...new Set(COCKTAILS.map(c => c.ice))].map(g => `<option value="${esc(g)}">`).join('');
$('#evTechs').innerHTML = [...new Set(COCKTAILS.map(c => c.tech))].map(g => `<option value="${esc(g)}">`).join('');

/* ---------- Depuis une fiche : « Ajouter à une soirée » ---------- */
window.CIB.evSelect = n => `<label class="evsel"><span class="lbl">Ajouter à une soirée</span><select data-evadd="${n}">
  <option value="">Choisir une soirée…</option>${EV.map(e => `<option value="${e.id}"${e.items.some(it => it.from === n) ? ' disabled' : ''}>${esc(e.name)}${e.items.some(it => it.from === n) ? ' (déjà dedans)' : ''}</option>`).join('')}
  <option value="__new">+ Nouvelle soirée</option></select></label>`;
window.CIB.evAdd = (n, id) => {
  const e = id === '__new' ? newEvent('', '') : EV.find(x => x.id === id); if (!e) return;
  addTo(e, n); cur = e.id; openIt = editIt = null;
  window.CIB.closeDetail(); window.CIB.setView('soirees'); render(); scrollTo(0, 0);
};
window.CIB.hooks.push(() => { if (!$('#view-soirees').hidden) render(); });
$('#tab-soirees').addEventListener('click', render);
render();
}
