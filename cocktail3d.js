// Rendu 3D d'un cocktail (three.js chargé à la demande).
// Chaque ingrédient a une couleur enregistrée ; le mélange, les couches (sink, float, layer, top),
// la glace, la mousse, les bulles et la déco viennent de la recette, des quantités et de la technique.

// [couleur, force de la couleur (1 = normal, plus = colorant très concentré), côté laiteux/opaque 0-1]
const COL3D = {
  gin:['#f4f8ff',.03,0], vodka:['#f4f8ff',.03,0], citron_vodka:['#f8f4dc',.05,0], vanilla_vodka:['#f6efdc',.06,0], old_tom:['#f6f2e4',.05,0],
  light_rum:['#fbf6e6',.05,0], amber_rum:['#b8661e',.55,0], dark_rum:['#7a3510',.75,0], navy_rum:['#5e240a',.8,0], blackstrap_rum:['#2a0d04',.95,0],
  jamaican_rum:['#c27a2a',.45,0], overproof_rum:['#a8581c',.55,0], cachaca:['#f6f2e2',.04,0],
  tequila:['#f5f1df',.05,0], reposado:['#f0cf7a',.3,0], mezcal:['#efe4c0',.08,0],
  bourbon:['#c0651c',.55,0], scotch:['#cf8c2c',.45,0], islay:['#c99a3a',.42,0], jack:['#b85e1c',.55,0], rye:['#b5601e',.55,0], irish:['#c8862c',.45,0],
  cognac:['#a8501a',.6,0], brandy:['#b05e1f',.55,0], calvados:['#c9822a',.5,0], pisco:['#f6f2e6',.03,0], aguardiente:['#f6f2e6',.03,0], grappa:['#f6f2e6',.03,0],
  absinthe:['#9fd18a',.45,.1],
  triple_sec:['#f6f6ee',.03,0], coffee:['#1e0c06',.95,0], amaretto:['#b5641f',.5,0], baileys:['#d8b48a',.8,.95], drambuie:['#c8862a',.5,0],
  peach:['#f4b46a',.35,0], cassis:['#7a0a34',1.8,0], mure:['#3a0628',1.8,0], chambord:['#58082a',1.6,0], passion_liq:['#ffb02e',.55,0],
  maraschino:['#f6f6ee',.03,0], chartreuse_v:['#7fc93a',.7,0], chartreuse_j:['#e8d23a',.55,0], apple:['#8fe36a',.6,0],
  cherry_brandy:['#a1102a',.85,0], benedictine:['#c68a2a',.55,0], coconut_liq:['#f8f8f2',.05,.05], cacao:['#3a1a0c',.9,0], cacao_b:['#f6f2e8',.04,0],
  menthe_b:['#f4f8f6',.03,0], menthe_v:['#12b84a',.85,0], violette:['#8a6ad8',.6,0], apricot:['#ff9a3a',.6,0], elderflower_liq:['#f6f0c8',.1,0],
  ginger_liq:['#e8c06a',.35,0], falernum:['#f2e8c8',.2,.1], fernet:['#2a1a10',.95,0], nonino:['#d8a050',.4,0],
  campari:['#d40e28',.85,0], aperol:['#ff5a16',.75,0], sweet_vermouth:['#741c0e',.75,0], dry_vermouth:['#f2eecf',.08,0],
  porto:['#5a081c',.9,0], tawny:['#9a4418',.8,0], lillet:['#f2d88a',.3,0], champagne:['#f5e3a0',.1,0], prosecco:['#f6e8ac',.09,0],
  angostura:['#6a1408',.95,0], orange_bitters:['#d07a2a',.7,0], peychauds:['#c4142e',.9,0], chocolate_bitters:['#3a1808',.9,0],
  sugar:['#f8f8f4',.02,0], grenadine:['#c00c28',1.4,0], orgeat:['#f2ead8',.3,.45], vanilla:['#e9c98a',.2,0], cinnamon:['#b0602a',.4,0],
  lime_cordial:['#c8e870',.5,.1], honey:['#e8a83a',.6,.1], agave:['#e8c87a',.35,0], demerara:['#a8621f',.6,0],
  elderflower_cordial:['#f6f0c8',.15,0], chamomile:['#f2d880',.3,0], cane_juice:['#c8d890',.4,.3],
  lime:['#e8f2b0',.2,.1], lemon:['#f5ee9e',.22,.1], orange_juice:['#ff9a14',.85,.6], cranberry:['#c4163a',1.1,0],
  pineapple:['#f6d24a',.7,.55], grapefruit:['#f4e4a8',.5,.4], pink_grapefruit:['#ffa08a',.6,.4], tomato:['#c4261a',1,.9],
  tonic:['#f2f8ff',.02,0], coca:['#3a1206',.95,0], ginger_beer:['#e8d6a0',.35,.12], ginger_ale:['#e8c06a',.3,0],
  soda:['#f4f8fa',.01,0], lemonade:['#f8f6e6',.05,.05],
  milk:['#fbf8f0',.9,1], cream:['#fffaf0',.9,1], coconut_cream:['#fbf7ee',.9,1],
  raspberry_puree:['#c8143e',1,.6], peach_puree:['#ffb070',.9,.7], passion_puree:['#ffb01a',.9,.5],
  espresso:['#2a1206',1,.2], coffee_hot:['#2a1206',1,.1],
  worcestershire:['#3a1a0a',.9,0], tabasco:['#c4141a',.9,0], marmalade:['#ff8a1a',.6,.3],
  orange_flower:['#f8f8f4',.01,0], vanilla_ext:['#6a3a10',.5,0]
};
const CLEAR3D = '#eef4f6';
const NOVOL = new Set(['mint','basil','ginger','chili','celery_salt','sugar_powder','foamer','eggs']);
const FIZZ = /soda|tonic|ginger_beer|ginger_ale|coca|lemonade|champagne|prosecco/;

// Verres : profil intérieur [rayon, hauteur] en cm (1 cm³ = 1 ml), fond, paroi, pied.
const GL3D = {
  high:{pts:[[2.75,0],[2.95,13.5]], base:1.2, wall:.22},
  rocks:{pts:[[3.6,0],[3.95,7.4]], base:1.5, wall:.3},
  coupe:{bowl:[5.4,4.4], base:.35, wall:.18, stem:8.5, foot:3.6},
  flute:{pts:[[0,0],[.9,.3],[1.5,1.2],[1.9,3],[2.15,6],[2.25,10],[2.2,15.5]], base:.4, wall:.15, stem:7.5, foot:3.2},
  shot:{pts:[[1.85,0],[2.25,5.2]], base:1.2, wall:.25},
  wine:{pts:[[0,0],[2.2,.4],[3.5,1.8],[4.2,4],[4.2,6.5],[3.8,9],[3.4,10.8]], base:.4, wall:.16, stem:8, foot:3.8},
  sour:{pts:[[0,0],[2,.4],[3.1,2],[3.5,4.5],[3.5,6.8]], base:.4, wall:.18, stem:3.5, foot:3.4},
  tiki:{pts:[[3.3,0],[3.7,13]], base:1.5, wall:.3},
  irish:{pts:[[0,0],[2.6,.5],[3.3,2.5],[3.4,10]], base:.4, wall:.2, stem:2.5, foot:3.4}
};
Object.values(GL3D).forEach(g => {
  if (g.bowl){ const [R, h] = g.bowl; g.pts = Array.from({length:13}, (_, i) => [R * Math.sqrt(i / 12), h * i / 12]); }
  g.H = g.pts[g.pts.length - 1][1];
  let v = 0; for (let y = 0; y < g.H; y += .05) v += Math.PI * rAt(g, y + .025) ** 2 * .05;
  g.cap = v;
});
function rAt(g, y){
  const p = g.pts;
  if (y <= p[0][1]) return p[0][0];
  for (let i = 1; i < p.length; i++) if (y <= p[i][1]) { const t = (y - p[i-1][1]) / (p[i][1] - p[i-1][1]); return p[i-1][0] + (p[i][0] - p[i-1][0]) * t; }
  return p[p.length - 1][0];
}
function volTo(g, h){ let v = 0; for (let y = 0; y < h; y += .05) v += Math.PI * rAt(g, Math.min(h, y + .025)) ** 2 * Math.min(.05, h - y); return v; }
function hOf(g, vol){ let lo = 0, hi = g.H; for (let i = 0; i < 30; i++){ const m = (lo + hi) / 2; volTo(g, m) < vol ? lo = m : hi = m; } return (lo + hi) / 2; }

function glass3d(name){
  const s = String(name).split(' ou ')[0].toLowerCase();
  if (/flute/.test(s)) return 'flute';
  if (/shooter|shot/.test(s)) return 'shot';
  if (/tiki/.test(s)) return 'tiki';
  if (/irish/.test(s)) return 'irish';
  if (/sour/.test(s)) return 'sour';
  if (/wine|vin/.test(s)) return 'wine';
  if (/rocks|julep/.test(s)) return 'rocks';
  if (/martini|coupe/.test(s)) return 'coupe';
  return 'high';
}

// Quantité en ml (fill = part du complément)
function qty3d(l){
  const q = String(l[1]).toLowerCase().replace(',', '.').replace('½', '0.5').replace('¼', '0.25');
  if (/fill|top/.test(q)) return {fill:1};
  if (/part/.test(q)) return {fill:parseFloat(q) || 1};
  if (/side/.test(q)) return {ml:0};
  if (/rinse/.test(q)) return {ml:.6};
  const n = parseFloat(q) || (/^\D/.test(q) ? 1 : 0);
  if (/dash/.test(q)) return {ml:n * .8};
  if (/drop/.test(q)) return {ml:n * .05};
  if (/barspoon|teaspoon/.test(q)) return {ml:n * 5};
  if (/tablespoon/.test(q)) return {ml:n * 15};
  if (/shot/.test(q)) return {ml:n * 30};
  if (/cube/.test(q)) return {ml:n * 4};
  if (/wedge/.test(q)) return {ml:n * 4, pieces:n};
  if (/leave|leaf|slice/.test(q)) return {ml:0, pieces:n};
  if (/pc/.test(q)) return {ml:/eggs/.test(l[2]) ? n * 30 : /lime|lemon/.test(l[2]) ? n * 4 : 0, pieces:n};
  return {ml:n};
}

// Recette -> couches du bas vers le haut
function plan3d(c){
  const gt = glass3d(c.glass), G = GL3D[gt];
  const ice0 = String(c.ice || '').split(' ou ')[0];
  const ice = /pil/i.test(ice0) ? 'crushed' : /gros/i.test(ice0) ? 'big' : /^cubes/i.test(ice0) ? 'cubes' : 'none';
  const tech = String(c.tech || '').split(' ou ')[0];
  const items = c.ing.map(l => {
    const keys = String(l[2] || '').replace('?', '').split(/[|+]/).filter(Boolean);
    return {name:l[0], keys, key:keys[0] || '', q:qty3d(l)};
  }).filter(it => it.key || it.q.fill);
  const iceFrac = {crushed:.42, cubes:.36, big:.25, none:0}[ice];
  const dil = /Shake/.test(tech) ? 1.22 : /Stir|Roll/.test(tech) ? 1.18 : ice !== 'none' ? 1.05 : 1;
  const last = items[items.length - 1];
  const role = it => /Layer/.test(tech) ? 'layer'
    : it === last && /Sink/.test(tech) ? 'sink'
    : it === last && /Float/.test(tech) ? 'float'
    : it === last && /& Top|Dump & Top/.test(tech) ? 'top'
    : it.q.fill && tech === 'Build' && (COL3D[it.key] || [])[2] >= .9 ? 'top'
    : 'mix';
  items.forEach(it => it.role = role(it));
  // volumes
  const fixed = items.filter(it => !it.q.fill && !NOVOL.has(it.key)).reduce((s, it) => s + it.q.ml * (it.role === 'mix' ? dil : 1), 0);
  const parts = items.reduce((s, it) => s + (it.q.fill || 0), 0);
  const space = G.cap * .9 * (1 - iceFrac);
  const fillTot = parts ? Math.max(25 * parts, space - fixed) : 0;
  items.forEach(it => it.ml = it.q.fill ? fillTot * it.q.fill / parts : NOVOL.has(it.key) ? 0 : it.q.ml);
  const mixWater = items.filter(it => it.role === 'mix' && !it.q.fill).reduce((s, it) => s + it.ml, 0) * (dil - 1);
  // couches
  const L = [];
  const mk = (its, extra, kind, blend) => { const m = mix3d(its, extra); const vol = its.reduce((s, it) => s + it.ml, 0) + extra; if (vol > .3) L.push({...m, vol, kind, blend, names:its.map(i => i.name)}); };
  if (/Layer/.test(tech)) items.forEach(it => mk([it], 0, 'layer', .18));
  else {
    const sink = items.filter(it => it.role === 'sink'), mixI = items.filter(it => it.role === 'mix'),
      fl = items.filter(it => it.role === 'float'), top = items.filter(it => it.role === 'top');
    sink.forEach(it => mk([it], 0, 'sink', 8));
    mk(mixI, mixWater, 'mix', 1.5);
    top.forEach(it => mk([it], 0, 'top', 3));
    fl.forEach(it => mk([it], 0, 'float', it.key === 'cream' ? .4 : 1.6));
  }
  if (!L.length) L.push({...mix3d([], 1), vol:1, kind:'mix', blend:1, names:[]});
  // mousse
  const foam = items.some(it => /foamer|eggs/.test(it.key)) || /Dry Shake/.test(tech) ? 1.1
    : /Shake/.test(tech) && items.some(it => /espresso|pineapple/.test(it.key)) ? .5 : 0;
  // hauteurs (la glace fait monter le niveau)
  let tot = L.reduce((s, l) => s + l.vol, 0) / (1 - iceFrac);
  const maxV = volTo(G, G.H - (foam ? foam + .2 : .35));
  const scale = tot > maxV ? maxV / tot : 1;
  let acc = 0;
  L.forEach(l => { acc += l.vol / (1 - iceFrac) * scale; l.top = hOf(G, acc); });
  const level = L[L.length - 1].top;
  const fizzy = items.some(it => FIZZ.test(it.key));
  const muddle = /Muddle/.test(tech) ? items.filter(it => /mint|basil|lime|lemon/.test(it.key) && it.q.pieces).map(it => ({key:it.key, n:Math.min(14, it.q.pieces)})) : [];
  const total = items.reduce((s, it) => s + it.ml, 0);
  return {gt, G, ice, tech, items, L, level, foam, fizzy, muddle, deco:String(c.deco || ''), total, water:mixWater, hot:/coffee_hot/.test(items.map(i => i.key).join())};
}

function rgb3d(hex){ const n = parseInt(hex.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); }
// Mélange façon Beer-Lambert : chaque ingrédient absorbe selon sa couleur et sa force ;
// les ingrédients laiteux (lait, crème, jus troubles) diffusent leur propre couleur.
function mix3d(its, water){
  let V = water, a = [0, 0, 0], op = 0, mc = [0, 0, 0];
  its.forEach(it => {
    const [hex, k, o] = COL3D[it.key] || [CLEAR3D, .03, 0];
    const v = it.ml, rc = rgb3d(hex);
    a = a.map((x, i) => x - Math.log(Math.max(.015, rc[i])) * k * v); V += v;
    op += v * o; mc = mc.map((x, i) => x + rc[i] * v * o);
  });
  if (!V) return {col:rgb3d(CLEAR3D), alpha:.3, milky:0};
  const D = 3.2, tr = a.map(x => Math.exp(-x / V * D));
  const milky = Math.min(1, op / V * 1.4);
  const mcol = op ? mc.map(x => x / op) : [1, 1, 1];
  const col = tr.map((t, i) => t * (1 - milky) + mcol[i] * Math.exp(-a[i] / V * D * .7) * milky);
  // une couche d'un seul ingrédient (sink, float, layer) garde sa vraie couleur
  if (its.length === 1 && !water) col.splice(0, 3, ...rgb3d((COL3D[its[0].key] || [CLEAR3D])[0]));
  const dark = 1 - (tr[0] + tr[1] + tr[2]) / 3;
  // opacité : trouble (lait, jus) ou si sombre que la lumière ne passe plus (liqueur de café, coca)
  return {col, alpha:Math.min(1, .3 + .3 * Math.min(1, dark * 3) + .45 * dark ** 1.5 + milky * .8), milky};
}
function hex3d(col){ return '#' + col.map(v => Math.round(255 * Math.min(1, v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055))).map(v => v.toString(16).padStart(2, '0')).join(''); }

// ---------- scène ----------
let T3 = null, view = null;
const loadThree = () => T3 ? Promise.resolve(T3) : import('./vendor/three.module.min.js').then(m => T3 = m);

function open3d(c){
  close3d();
  const P = plan3d(c);
  const ov = document.createElement('div');
  ov.className = 'v3d';
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Rendu 3D de ' + c.name);
  const esc3 = s => String(s).replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const kindTxt = {sink:'au fond (sink)', float:'en surface (float)', top:'complété par-dessus (top)', layer:'couche', mix:'mélangé'};
  const empty = !P.items.some(i => i.ml > 0);
  const legend = empty ? '<li><span><b>Verre vide</b><small>Ajoute des ingrédients pour le remplir.</small></span></li>' : P.L.slice().reverse().map(l => `<li><i style="background:${hex3d(l.col)}"></i><span><b>${l.names.length ? esc3(l.names.join(' + ')) : 'Glace fondue'}</b><small>${kindTxt[l.kind]} · ${Math.round(l.vol)} ml</small></span></li>`).join('');
  ov.innerHTML = `<div class="v3dbar"><div><small>Rendu 3D</small><h2>${esc3(c.name || 'Ma création')}</h2></div><button class="v3dx" aria-label="Fermer">✕</button></div>
    <div class="v3dstage"><canvas></canvas><p class="v3dload">Préparation du verre…</p><p class="v3dhint">Glisse pour tourner · pince ou molette pour zoomer</p></div>
    <div class="v3dinfo">
      <div class="v3dbtns"><button data-auto aria-pressed="true">⟳ Rotation</button><button data-ice aria-pressed="true"${P.ice === 'none' ? ' hidden' : ''}>🧊 Glace</button><button data-reset>Vue de face</button></div>
      <ul class="v3dleg">${P.foam ? `<li><i style="background:#f3e9d6"></i><span><b>Mousse</b><small>${/Dry Shake/.test(P.tech) || P.items.some(i => /foamer|eggs/.test(i.key)) ? 'dry shake' : 'shaker'}</small></span></li>` : ''}${legend}</ul>
      <p class="v3dnote">${esc3(c.glass)} · ${esc3(P.tech)} · ≈ ${Math.round(P.L.reduce((s, l) => s + l.vol, 0))} ml dans le verre${P.water > 1 ? ` (dont ≈ ${Math.round(P.water)} ml de dilution)` : ''}. Les couleurs viennent du tableau d'ingrédients de l'app.</p>
    </div>`;
  document.body.appendChild(ov);
  const prevFocus = document.activeElement;
  ov.querySelector('.v3dx').focus();
  view = {ov, prevFocus, raf:0, dead:false};
  const v = view;
  ov.querySelector('.v3dx').onclick = close3d;
  loadThree().then(T => { if (!v.dead) build3d(T, P, ov.querySelector('canvas'), v); })
    .catch(e => { console.error(e); ov.querySelector('.v3dload').textContent = 'La 3D ne peut pas se charger ici (hors ligne au premier lancement ?).'; });
}
function close3d(){
  if (!view) return;
  const v = view; view = null; v.dead = true;
  cancelAnimationFrame(v.raf);
  v.ro?.disconnect();
  if (v.scene) v.scene.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => { m.map?.dispose(); m.dispose(); }); });
  v.env?.dispose(); v.renderer?.dispose(); v.renderer?.forceContextLoss?.();
  v.ov.remove();
  v.prevFocus?.focus?.();
}
addEventListener('keydown', e => { if (view && e.key === 'Escape') { e.stopImmediatePropagation(); close3d(); } }, true);

function build3d(T, P, canvas, v){
  const stage = canvas.parentElement;
  let renderer;
  try { renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true}); }
  catch (e) { stage.querySelector('.v3dload').textContent = 'Ton navigateur ne permet pas la 3D (WebGL désactivé).'; return; }
  v.renderer = renderer;
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  const scene = new T.Scene(); v.scene = scene;
  // environnement studio : bandes lumineuses pour les reflets du verre
  const pm = new T.PMREMGenerator(renderer);
  const room = new T.Scene();
  room.add(new T.Mesh(new T.BoxGeometry(60, 40, 60), new T.MeshBasicMaterial({color:0x2a1424, side:T.BackSide})));
  const panel = (w, h, x, y, z, col, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(k), side:T.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 4, 0); room.add(m); };
  panel(4, 26, -16, 6, 8, 0xffffff, 3.2); panel(3, 26, 15, 6, 10, 0xffe6d6, 2.6); panel(30, 6, 0, 19, 0, 0xffffff, 1.6); panel(26, 14, 0, 6, -24, 0xff7a5a, .9);
  const env = pm.fromScene(room, .035).texture; v.env = env; scene.environment = env;
  room.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); pm.dispose();
  scene.add(new T.HemisphereLight(0xfff0f4, 0x2a1020, .55));
  const key = new T.DirectionalLight(0xffffff, 1.05); key.position.set(-6, 14, 10); scene.add(key);
  const back = new T.DirectionalLight(0xff9e7a, 1); back.position.set(4, 8, -12); scene.add(back);

  const G = P.G, stem = G.stem || 0, y0 = stem + G.base, R = rAt(G, G.H), rimY = y0 + G.H;
  const root = new T.Group(); scene.add(root);
  const spin = new T.Group(); root.add(spin);

  // verre (transparence plus forte sur les bords)
  const glassMat = new T.MeshPhysicalMaterial({color:0xffffff, roughness:.04, metalness:0, transparent:true, opacity:.07, clearcoat:1, clearcoatRoughness:.05, envMapIntensity:1.2, side:T.DoubleSide, depthWrite:false});
  glassMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `float fr = pow(1.0 - abs(dot(normalize(vViewPosition), normalize(vNormal))), 2.5);
    gl_FragColor.a = clamp(gl_FragColor.a + fr * .42, 0.0, 1.0); gl_FragColor.rgb += fr * .08;
    #include <dithering_fragment>`); };
  const gp = [];
  const inner = G.pts.map(([r, y]) => [Math.max(r, 0), y]);
  if (inner[0][0] > 0) gp.push(new T.Vector2(0, y0));
  inner.forEach(([r, y]) => gp.push(new T.Vector2(r, y0 + y)));
  gp.push(new T.Vector2(R + G.wall * .5, rimY + .06));
  inner.slice().reverse().forEach(([r, y]) => gp.push(new T.Vector2(r + G.wall, y0 + y)));
  if (stem) { gp.push(new T.Vector2(Math.max(G.wall, .5), y0 - G.base * .6)); gp.push(new T.Vector2(.35, stem)); }
  else { gp.push(new T.Vector2(inner[0][0] + G.wall, .15)); gp.push(new T.Vector2(inner[0][0] + G.wall - .15, 0)); gp.push(new T.Vector2(0, 0)); }
  const glass = new T.Mesh(new T.LatheGeometry(gp, 72), glassMat); glass.renderOrder = 5; spin.add(glass);
  if (stem) {
    const sp = [[0,0],[G.foot,0],[G.foot,.18],[G.foot*.6,.32],[1,.55],[.32,1.4],[.28,stem*.6],[.3,stem-.6],[.7,stem],[.4,stem+.2],[0,stem+.25]].map(([r, y]) => new T.Vector2(r, y));
    const s = new T.Mesh(new T.LatheGeometry(sp, 48), glassMat); s.renderOrder = 5; spin.add(s);
  } else {
    const bm = new T.Mesh(new T.CylinderGeometry(inner[0][0] + G.wall - .05, inner[0][0] + G.wall - .15, G.base - .05, 48), new T.MeshPhysicalMaterial({color:0xffffff, roughness:.05, transparent:true, opacity:.22, clearcoat:1, envMapIntensity:1.4, depthWrite:false}));
    bm.position.y = G.base / 2; bm.renderOrder = 4; spin.add(bm);
  }

  // liquide : une seule forme ; couleur calculée au pixel, avec des frontières qui ondulent
  // (sink et float façon lampe à lave, couches nettes pour un layer).
  const level = P.level, NL = Math.min(8, P.L.length);
  const U = {uN:{value:NL}, uTime:{value:0}, uY0:{value:y0}, uTop:{value:new Array(8).fill(0)}, uCol:{value:Array.from({length:8}, () => new T.Vector3())},
    uAl:{value:new Array(8).fill(1)}, uBl:{value:new Array(8).fill(.5)}, uAmp:{value:new Array(8).fill(0)}, uSp:{value:new Array(8).fill(0)}};
  P.L.slice(0, 8).forEach((l, i) => {
    U.uCol.value[i].set(...l.col); U.uAl.value[i] = l.alpha;
    if (!i) return;
    const lo = P.L[i - 1], th = l.top - lo.top;
    let b = lo.top, w = Math.max(.12, Math.min(lo.blend, th * 1.6 + .2)), amp = .12, sp = .2;
    if (lo.kind === 'sink') { b = Math.max(lo.top, level * .3); w = level * .18; amp = level * .19; sp = .35; }
    else if (l.kind === 'float') { b = Math.min(lo.top, level - Math.max(th, level * .12)); w = Math.min(1.2, level * .1); amp = level * .06; sp = .25; }
    else if (l.kind === 'top') { w = Math.min(3, level * .3); amp = level * .08; }
    else if (l.kind === 'layer') { w = .12; amp = .05; sp = .1; }
    U.uTop.value[i] = b; U.uBl.value[i] = w; U.uAmp.value[i] = amp; U.uSp.value[i] = sp;
  });
  // deux passes : la partie opaque écrit la profondeur (rien ne se voit à travers), la partie translucide se dessine après la glace
  const liqPass = opaque => { const m = new T.MeshPhysicalMaterial({transparent:!opaque, depthWrite:opaque, roughness:.3, clearcoat:.15, envMapIntensity:.35, side:T.DoubleSide});
    m.onBeforeCompile = sh => liqShader(sh, opaque); m.customProgramCacheKey = () => 'liq' + opaque; return m; };
  const liqShader = (sh, opaque) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vLoc;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLoc = position;');
    sh.fragmentShader = `varying vec3 vLoc; uniform int uN; uniform float uTime, uY0; uniform float uTop[8], uAl[8], uBl[8], uAmp[8], uSp[8]; uniform vec3 uCol[8];
float hs(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hs(i), hs(i + vec3(1,0,0)), f.x), mix(hs(i + vec3(0,1,0)), hs(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hs(i + vec3(0,0,1)), hs(i + vec3(1,0,1)), f.x), mix(hs(i + vec3(0,1,1)), hs(i + vec3(1,1,1)), f.x), f.y), f.z); }
` + sh.fragmentShader
      .replace('#include <color_fragment>', `float lh = vLoc.y - uY0; vec3 liqC = uCol[0]; float liqA = uAl[0];
  for (int i = 1; i < 8; i++) { if (i >= uN) break;
    float fi = float(i);
    vec3 q = vec3(vLoc.x * .7, lh * .35 - uTime * uSp[i], vLoc.z * .7) + fi * 3.7;
    float n = vn(q) * .65 + vn(q * 2.3 + vec3(0., -uTime * uSp[i], 0.)) * .35;
    float bd = uTop[i] + (n - .5) * 2.4 * uAmp[i];
    float t = smoothstep(bd - uBl[i] * .5, bd + uBl[i] * .5, lh);
    liqC = mix(liqC, uCol[i], t); liqA = mix(liqA, uAl[i], t); }
  ${opaque ? 'if (liqA < .9) discard; liqA = 1.;' : 'if (liqA >= .9) discard;'}
  diffuseColor.rgb = liqC; diffuseColor.a = liqA;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += liqC * .3;');
  };
  const lp = [new T.Vector2(0, y0 + .02)], steps = 70;
  for (let i = 0; i <= steps; i++) { const h = Math.max(.02, level * i / steps); lp.push(new T.Vector2(Math.max(.01, rAt(G, h) - .03), y0 + h)); }
  lp.push(new T.Vector2(0, y0 + level));
  const lgeo = new T.LatheGeometry(lp, 72);
  const liqO = new T.Mesh(lgeo, liqPass(true)); spin.add(liqO);
  const liqT = new T.Mesh(lgeo, liqPass(false)); liqT.renderOrder = 2; spin.add(liqT);
  v.U = U;
  // ménisque lumineux
  const men = new T.Mesh(new T.TorusGeometry(rAt(G, level) - .06, .035, 8, 72), new T.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.35, depthWrite:false}));
  men.rotation.x = Math.PI / 2; men.position.y = y0 + level; men.renderOrder = 3; spin.add(men);

  // mousse
  const topCol = P.L[P.L.length - 1].col;
  if (P.foam) {
    const espresso = P.items.some(i => i.key === 'espresso');
    const fc = new T.Color(espresso ? '#c99a6a' : '#f6eedf');
    if (!espresso) fc.lerp(new T.Color().setRGB(...topCol), .12);
    const fp = [new T.Vector2(0, y0 + level)];
    for (let i = 0; i <= 10; i++) { const h = level + P.foam * i / 10; fp.push(new T.Vector2(rAt(G, Math.min(G.H, h)) - .04, y0 + h)); }
    for (let i = 1; i <= 6; i++) { const t = i / 6; fp.push(new T.Vector2((rAt(G, Math.min(G.H, level + P.foam)) - .04) * Math.cos(t * Math.PI / 2), y0 + level + P.foam + .25 * Math.sin(t * Math.PI / 2))); }
    const foam = new T.Mesh(new T.LatheGeometry(fp, 64), new T.MeshStandardMaterial({color:fc, roughness:.95}));
    foam.renderOrder = 3; spin.add(foam);
  }

  // glace
  const iceGroup = new T.Group(); spin.add(iceGroup); v.iceGroup = iceGroup;
  const iceMat = new T.MeshPhysicalMaterial({color:0xffffff, roughness:.15, transparent:true, opacity:.1, clearcoat:1, envMapIntensity:1.3, depthWrite:false});
  iceMat.onBeforeCompile = glassMat.onBeforeCompile;
  const rbox = (s, r) => { const g = new T.BoxGeometry(s, s, s, 5, 5, 5), p = g.attributes.position, vv = new T.Vector3(), h = s / 2 - r;
    for (let i = 0; i < p.count; i++) { vv.fromBufferAttribute(p, i); const cl = new T.Vector3(Math.max(-h, Math.min(h, vv.x)), Math.max(-h, Math.min(h, vv.y)), Math.max(-h, Math.min(h, vv.z))); vv.sub(cl).normalize().multiplyScalar(r).add(cl); p.setXYZ(i, vv.x, vv.y, vv.z); }
    g.computeVertexNormals(); return g; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (P.ice === 'cubes' || P.ice === 'big') {
    const big = P.ice === 'big', a = big ? Math.min(5, R * 1.35) : Math.min(2.7, R * .82), geo = rbox(a, a * .14);
    const top = P.gt === 'high' || P.gt === 'tiki' ? G.H - .3 : Math.max(level + a * .35, a);
    const n = big ? 1 : Math.max(1, Math.floor((top - .1) / (a * .92)));
    for (let i = 0; i < n; i++) {
      const perRow = !big && R > a * 1.35 ? 2 : 1;
      for (let j = 0; j < perRow; j++) {
        if (perRow === 2 && i === n - 1 && j === 1 && P.gt === 'rocks') continue;
        const m = new T.Mesh(geo, iceMat);
        const ang = i * 2.1 + j * Math.PI, off = perRow === 2 ? R - a * .62 : (i % 2 ? .45 : -.45);
        const yy = a * .55 + i * a * .92;
        if (yy > G.H) continue;
        const rr = Math.max(0, Math.min(off, rAt(G, yy) - a * .62));
        m.position.set(Math.cos(ang) * rr, y0 + yy, Math.sin(ang) * rr);
        m.rotation.set(rnd() * .5 - .25, rnd() * 3, rnd() * .5 - .25);
        m.renderOrder = 1; iceGroup.add(m);
      }
    }
  } else if (P.ice === 'crushed') {
    const geo = new T.IcosahedronGeometry(.42, 0), top = Math.min(G.H + .6, level + 1.2);
    let cnt = 0; const im = new T.InstancedMesh(geo, iceMat, 320), d = new T.Object3D();
    for (let i = 0; i < 320; i++) {
      const y = rnd() * top, rr = Math.sqrt(rnd()) * (rAt(G, Math.min(G.H, y)) - .4) * (y > G.H - .2 ? Math.max(0, 1 - (y - G.H + .2) * 1.2) : 1);
      const an = rnd() * 6.283; d.position.set(Math.cos(an) * rr, y0 + y, Math.sin(an) * rr);
      d.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); const s = .6 + rnd() * .8; d.scale.set(s, s * (.6 + rnd() * .5), s); d.updateMatrix(); im.setMatrixAt(cnt++, d.matrix);
    }
    im.count = cnt; im.renderOrder = 1; iceGroup.add(im);
  }

  // menthe / quartiers écrasés
  P.muddle.forEach(m => {
    const green = /mint|basil/.test(m.key);
    const geo = green ? new T.SphereGeometry(.35, 8, 6) : new T.CylinderGeometry(.9, .9, .35, 12, 1, false, 0, Math.PI);
    const mat = new T.MeshStandardMaterial({color:green ? (m.key === 'basil' ? 0x3f9a3a : 0x4cc25a) : m.key === 'lime' ? 0x8fd14f : 0xffe35a, roughness:.6});
    const n = green ? m.n * 2 : Math.ceil(m.n / 2);
    for (let i = 0; i < n; i++) { const p = new T.Mesh(geo, mat), y = rnd() * Math.min(level, 4) + .3, rr = rnd() * (rAt(G, y) - 1);
      const an = rnd() * 6.283; p.position.set(Math.cos(an) * rr, y0 + y, Math.sin(an) * rr); p.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      if (green) p.scale.set(1.3, .25, .8); spin.add(p); }
  });

  // bulles
  let bub = null; const bubD = [];
  if (P.fizzy) {
    bub = new T.InstancedMesh(new T.SphereGeometry(.07, 8, 6), new T.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.75}), 70);
    for (let i = 0; i < 70; i++) { const an = rnd() * 6.283; bubD.push({an, rf:Math.sqrt(rnd()) * .85, y:rnd() * level, sp:.6 + rnd() * 1.4, s:.6 + rnd() * .9}); }
    bub.renderOrder = 1; spin.add(bub);
  }

  // décoration
  decorate(T, P, spin, {R, rimY, y0, level, G, rnd});

  // ombre et reflet coloré au sol
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const cx = cv.getContext('2d');
  const gr = cx.createRadialGradient(128, 128, 4, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.35, `rgba(${topCol.map(x => Math.round(255 * Math.min(1, x ** (1 / 2.2)))).join()},.22)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  cx.fillStyle = gr; cx.fillRect(0, 0, 256, 256);
  const shadowR = (stem ? G.foot : R) * 2.6;
  const floor = new T.Mesh(new T.PlaneGeometry(shadowR * 2, shadowR * 2), new T.MeshBasicMaterial({map:new T.CanvasTexture(cv), transparent:true, depthWrite:false}));
  floor.rotation.x = -Math.PI / 2; floor.position.y = .01; root.add(floor);

  // caméra et contrôles
  const Htot = rimY + 2;
  const cam = new T.PerspectiveCamera(30, 1, .1, 400);
  const target = new T.Vector3(0, Htot * .45, 0);
  let theta = .5, phi = .2, zoom = 1, auto = true;
  const baseDist = Math.max(Htot, R * 3.2) / (2 * Math.tan(15 * Math.PI / 180)) * 1.15;
  const place = () => { const d = baseDist * zoom; cam.position.set(Math.sin(theta) * Math.cos(phi) * d, target.y + Math.sin(phi) * d, Math.cos(theta) * Math.cos(phi) * d); cam.lookAt(target); };
  const resize = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  v.ro = new ResizeObserver(resize); v.ro.observe(stage); resize();
  const ptrs = new Map(); let pinch0 = 0, zoom0 = 1;
  canvas.style.touchAction = 'none';
  canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); auto = false; syncAuto();
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = zoom; } };
  canvas.onpointermove = e => { if (!ptrs.has(e.pointerId)) return; const [px, py] = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; zoom = Math.max(.55, Math.min(1.8, zoom0 * pinch0 / Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])))); }
    else { theta -= (e.clientX - px) * .01; phi = Math.max(-.15, Math.min(1.25, phi + (e.clientY - py) * .006)); } };
  canvas.onpointerup = canvas.onpointercancel = e => ptrs.delete(e.pointerId);
  canvas.onwheel = e => { e.preventDefault(); zoom = Math.max(.55, Math.min(1.8, zoom * (1 + e.deltaY * .001))); };
  const ov = v.ov, bAuto = ov.querySelector('[data-auto]');
  const syncAuto = () => bAuto.setAttribute('aria-pressed', auto);
  bAuto.onclick = () => { auto = !auto; syncAuto(); };
  ov.querySelector('[data-reset]').onclick = () => { theta = 0; phi = .2; zoom = 1; auto = false; syncAuto(); };
  const bIce = ov.querySelector('[data-ice]');
  bIce.onclick = () => { iceGroup.visible = !iceGroup.visible; bIce.setAttribute('aria-pressed', iceGroup.visible); };
  stage.querySelector('.v3dload').remove();

  const dObj = new T.Object3D(); let last = performance.now();
  const loop = now => {
    if (v.dead) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (auto) theta += dt * .45;
    if (bub) { bubD.forEach((b, i) => { b.y += dt * b.sp; if (b.y > level - .05) b.y = 0; const rr = (rAt(G, b.y) - .15) * b.rf;
      dObj.position.set(Math.cos(b.an) * rr, y0 + b.y, Math.sin(b.an) * rr); dObj.scale.setScalar(b.s * (.7 + b.y / level * .6)); dObj.updateMatrix(); bub.setMatrixAt(i, dObj.matrix); });
      bub.instanceMatrix.needsUpdate = true; }
    U.uTime.value = now / 1000;
    place(); renderer.render(scene, cam);
    v.raf = requestAnimationFrame(loop);
  };
  v.raf = requestAnimationFrame(loop);
}

// Déco : premier choix de « X ou Y », options comprises ; mots anglais (fiches) et français (créations)
function decorate(T, P, spin, o){
  const d = P.deco.split(/ ou /i)[0].toLowerCase();
  if (!d || /^aucune/.test(d)) return;
  const {R, rimY, y0, level, G, rnd} = o;
  const std = (c, r = .5) => new T.MeshStandardMaterial({color:c, roughness:r});
  const has = re => re.test(d);
  const peel = has(/lime|citron vert/) ? 0x6fbf2f : has(/orange/) ? 0xff8a1a : has(/grapefruit|pamplemousse/) ? 0xff8a6a : 0xffd92e;
  const flesh = has(/lime|citron vert/) ? '#d9f27a' : has(/orange/) ? '#ffb347' : has(/grapefruit|pamplemousse/) ? '#ff9f8a' : '#fff07a';
  const citrusTex = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
    x.fillStyle = '#' + peel.toString(16).padStart(6, '0'); x.beginPath(); x.arc(128, 128, 128, 0, 7); x.fill();
    x.fillStyle = '#fffbe8'; x.beginPath(); x.arc(128, 128, 116, 0, 7); x.fill();
    for (let i = 0; i < 10; i++) { const a0 = i / 10 * 6.283 + .04, a1 = (i + 1) / 10 * 6.283 - .04; x.fillStyle = flesh; x.beginPath(); x.moveTo(128 + Math.cos((a0 + a1) / 2) * 8, 128 + Math.sin((a0 + a1) / 2) * 8); x.arc(128, 128, 108, a0, a1); x.closePath(); x.fill(); }
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; };
  const slice = (half, r) => { const sh = new T.Shape(); if (half) { sh.moveTo(-r, 0); sh.absarc(0, 0, r, Math.PI, 0, true); sh.lineTo(-r, 0); } else sh.absarc(0, 0, r, 0, Math.PI * 2);
    const g = new T.ExtrudeGeometry(sh, {depth:.28, bevelEnabled:true, bevelThickness:.05, bevelSize:.05, bevelSegments:2, curveSegments:28}); g.translate(0, 0, -.14);
    const tex = citrusTex(); tex.repeat.set(1 / (2 * r), 1 / (2 * r)); tex.offset.set(.5, .5);
    return new T.Mesh(g, [new T.MeshStandardMaterial({map:tex, roughness:.45}), std(peel, .4)]); };
  const rimPos = (a, m, dy = 0) => { m.position.set(Math.cos(a) * R, rimY + dy, Math.sin(a) * R); spin.add(m); return m; };
  const pick = (len, a, tilt) => { const p = new T.Mesh(new T.CylinderGeometry(.04, .04, len, 6), std(0xe8d9bc, .7)); p.position.set(Math.cos(a) * R * .4, rimY + len * .2, Math.sin(a) * R * .4); p.rotation.set(0, -a, tilt); spin.add(p); return p; };

  // agrumes sur le bord
  if (has(/(lime|lemon|orange|grapefruit|citron|pamplemousse)[^+]*(wedge|slice|wheel|quartier|rondelle|tranche)|(wedge|slice|wheel|quartier|rondelle|tranche)[^+]*(lime|lemon|orange|grapefruit|citron)/)) {
    const half = has(/wedge|quartier/), r = Math.min(2.4, Math.max(1.6, R * .55));
    const m = slice(half, r);
    const a = .7;
    m.rotation.set(0, -a, half ? Math.PI : 0);
    rimPos(a, m, half ? .35 : r * .45);
    if (has(/dehydrated/)) m.material.forEach(x => x.color = new T.Color(0xd9b46a));
  }
  if (has(/pineapple|ananas/)) {
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(2.8, 0); sh.lineTo(1.2, 2.2); sh.lineTo(0, 0);
    const g = new T.ExtrudeGeometry(sh, {depth:.8, bevelEnabled:false}); g.translate(-1.2, -.6, -.4);
    const m = new T.Mesh(g, [std(0xffd84a, .5), std(0xb07a2a, .8)]); m.rotation.y = -1.2; rimPos(-.4, m, .4);
    const leaf = new T.Mesh(new T.ConeGeometry(.25, 2.4, 6), std(0x3f9a3a)); leaf.position.set(.2, 1.8, 0); leaf.rotation.z = -.4; m.add(leaf);
  }
  // zestes et spirales
  if (has(/zest|zeste|twist|spiral/)) {
    const spiral = has(/spiral/), pts = [];
    if (spiral) for (let i = 0; i <= 60; i++) { const t = i / 60; pts.push(new T.Vector3(Math.cos(t * 18) * (R * .45), rimY + 1 - t * Math.min(level + 1, G.H * .9), Math.sin(t * 18) * (R * .45))); }
    else for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(new T.Vector3(R + Math.cos(t * 7) * .35 - .3, rimY + .2 + Math.sin(t * 7) * .35 + t * .6, (t - .5) * 2.4)); }
    const z = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), spiral ? 160 : 40, spiral ? .16 : .2, 8), std(has(/orange/) ? 0xff8a1a : has(/lime|citron vert/) ? 0x6fbf2f : 0xffd92e, .45));
    if (!spiral) z.rotation.y = -.9;
    spin.add(z);
  }
  // cerise, framboise, mûres, raisins, olives sur pique
  const berries = [];
  if (has(/cherry|cerise/)) berries.push([0xb0102a, .75, 1, true]);
  if (has(/raspberr|framboise/)) berries.push([0xd0204a, .7, 1, false]);
  if (has(/blackberr|mûre/)) berries.push([0x2a0828, .65, has(/2 /) ? 2 : 1, false]);
  if (has(/grape|raisin/)) berries.push([0xc8e07a, .6, 2, true]);
  if (has(/olive/)) berries.push([0x7a9a3a, .6, 2, true]);
  if (has(/chili|piment/)) berries.push([0xd0141a, .4, 1, 'chili']);
  if (has(/candied ginger|gingembre/)) berries.push([0xe8c87a, .5, 1, 'cube']);
  berries.forEach(([col, r, n, smooth], bi) => {
    const a = -2.2 + bi * 1.1, p = pick(5.2, a, .55);
    for (let i = 0; i < n; i++) {
      let g;
      if (smooth === 'chili') { g = new T.ConeGeometry(.35, 3, 10); }
      else if (smooth === 'cube') g = new T.BoxGeometry(.9, .9, .9);
      else if (smooth) g = new T.SphereGeometry(r, 20, 14);
      else { g = new T.IcosahedronGeometry(r, 2); const pp = g.attributes.position; for (let j = 0; j < pp.count; j++) { const vv = new T.Vector3().fromBufferAttribute(pp, j); vv.multiplyScalar(1 + (Math.sin(vv.x * 19) * Math.cos(vv.y * 23) * .08)); pp.setXYZ(j, vv.x, vv.y, vv.z); } g.computeVertexNormals(); }
      const m = new T.Mesh(g, new T.MeshPhysicalMaterial({color:col, roughness:smooth === true ? .15 : .5, clearcoat:smooth === true ? 1 : 0}));
      if (has(/olive/) && col === 0x7a9a3a) m.scale.set(1, 1.3, 1);
      m.position.y = -1.6 + i * (r * 2.1); p.add(m);
      if (col === 0xb0102a && i === 0) { const st = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, r * .8, 0), new T.Vector3(.3, r + 1, 0), new T.Vector3(1, r + 1.8, .2)]), 12, .05, 5), std(0x5a8a2a)); m.add(st); }
    }
  });
  // feuilles
  const leaf = (c, s) => { const m = new T.Mesh(new T.SphereGeometry(1, 16, 10), new T.MeshStandardMaterial({color:c, roughness:.55, side:T.DoubleSide})); m.scale.set(s * 1.1, s * .12, s * .6); return m; };
  if (has(/mint sprig|brin de menthe/)) {
    const g = new T.Group();
    for (let i = 0; i < 7; i++) { const l = leaf(0x3fbf5a, .5 + rnd() * .2); const an = i * 2.4; l.position.set(Math.cos(an) * .5, i * .22, Math.sin(an) * .5); l.rotation.set(rnd() * .8 - .4, an, .5 + rnd() * .4); g.add(l); }
    g.position.set(R * .35, rimY + .2, R * .2); spin.add(g);
  } else if (has(/mint|basil|menthe|basilic/)) {
    const l = leaf(has(/basil/) ? 0x2f8a32 : 0x3fbf5a, has(/basil/) ? 1.3 : 1); l.position.set(0, y0 + level + (P.foam || 0) + .14, 0); l.rotation.y = .6; spin.add(l);
  }
  if (has(/celery|céleri/)) { const m = new T.Mesh(new T.CylinderGeometry(.45, .45, G.H + 5, 10), std(0x8fd14f)); m.position.set(R * .3, y0 + (G.H + 5) / 2 - .5, 0); m.rotation.z = -.12; spin.add(m); }
  // sur la surface : grains de café, muscade, bitters
  const surf = y0 + level + (P.foam ? P.foam + .2 : .03);
  if (has(/coffee bean|grain/)) for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.SphereGeometry(.35, 12, 8), new T.MeshPhysicalMaterial({color:0x3a1a0a, roughness:.3, clearcoat:.8})); b.scale.set(1, .55, .7); const an = i * 2.1; b.position.set(Math.cos(an) * .7, surf + .1, Math.sin(an) * .7); b.rotation.y = an; spin.add(b); }
  if (has(/nutmeg|muscade|amargo|bitters|cannelle/)) {
    const im = new T.InstancedMesh(new T.SphereGeometry(.06, 6, 4), std(has(/amargo|bitters/) ? 0x8a1a10 : 0x7a4a22, .9), 60), dd = new T.Object3D();
    const rr = rAt(G, Math.min(G.H, level + (P.foam || 0))) * .7;
    for (let i = 0; i < 60; i++) { const an = rnd() * 6.283, q = Math.sqrt(rnd()) * rr; dd.position.set(Math.cos(an) * q, surf + .02, Math.sin(an) * q); dd.scale.set(1, .3, 1); dd.updateMatrix(); im.setMatrixAt(i, dd.matrix); }
    spin.add(im);
  }
  // bord givré
  if (has(/salt rim|sugar rim|sugar coated|sel|sucre/)) {
    const t = new T.Mesh(new T.TorusGeometry(R + .05, .2, 10, 72), new T.MeshStandardMaterial({color:0xffffff, roughness:1}));
    t.rotation.x = Math.PI / 2; t.position.y = rimY - .05; spin.add(t);
  }
}

window.CIB3D = {open:open3d, close:close3d, plan:plan3d, colors:COL3D};
