// Menu client d'une soirée : tout le contenu est dans le lien (menu.html#m=…), aucune donnée n'est envoyée à un serveur.
(async () => {
const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CATCOL = {spirits:'#ff9e5e',liqueurs:'#ff6f9a',aperitifs:'#e0564f',bitters:'#c78bff',sirops:'#ffc65c',jus:'#c9f27a',softs:'#7fd6ff',frais:'#7fe0c0'};
const dotCol = k => { const k0 = (k || '').replace('?', '').split(/[|+]/)[0]; return k0 && ING[k0] ? CATCOL[ING[k0][0]] : '#c8a9bb'; };
// Noms d'ingrédients traduits pour les clients (les fiches gardent le texte EBS d'origine).
const FR = {
 'absinthe':'Absinthe','agave syrup':"Sirop d'agave",'aged rum':'Rhum ambré','aguardiente':'Aguardiente','amaretto':'Amaretto','amaro nonino':'Amaro Nonino',
 'aperol':'Aperol','apple liqueur':'Liqueur de pomme','apricot brandy':"Liqueur d'abricot",'aromatic bitters':'Bitter aromatique (Angostura)','baileys':'Baileys',
 'basil leaves':'Feuilles de basilic','bittered sugar cube':"Sucre imbibé d'Angostura",'black tea (cold)':'Thé noir froid','blackstrap rum':'Rhum Blackstrap',
 'blended scotch':'Whisky écossais','bloody mary pre-batch':'Jus de tomate assaisonné (Worcestershire, Tabasco, sel de céleri)','bourbon':'Bourbon','brandy':'Brandy',
 'brut champagne':'Champagne brut','bénédictine':'Bénédictine','cachaça':'Cachaça','calvados':'Calvados','campari':'Campari','chambord':'Chambord (liqueur de framboise)',
 'chamomile cordial':'Cordial de camomille','champagne':'Champagne','cherry brandy':'Liqueur de cerise','chocolate bitters':'Bitter au chocolat','cinnamon syrup':'Sirop de cannelle',
 'citron vodka':'Vodka citron','coca cola':'Coca-Cola','coconut cream':'Crème de coco','coconut liqueur':'Liqueur de coco','coffee liqueur':'Liqueur de café','cognac':'Cognac',
 'cold coffee':'Café froid','cranberry juice':'Jus de cranberry','crème de cassis':'Crème de cassis','crème de mûre':'Crème de mûre','crème de violette':'Crème de violette',
 'dark cacao liqueur':'Crème de cacao brune','dark rum':'Rhum brun','demerara syrup':'Sirop de sucre roux','drambuie':'Drambuie','dry vermouth':'Vermouth dry',
 'egg white':"Blanc d'œuf",'egg yolk':"Jaune d'œuf",'elderflower cordial':'Sirop de fleur de sureau','elderflower liqueur':'Liqueur de fleur de sureau','espresso':'Espresso',
 'falernum':'Falernum','fernet branca':'Fernet-Branca','foamer':'Agent moussant','fresh cream':'Crème fraîche liquide','fresh ginger':'Gingembre frais',
 'fresh lemon juice':'Jus de citron jaune frais','fresh lime juice':'Jus de citron vert frais','gin':'Gin','ginger ale':'Ginger ale','ginger beer':'Ginger beer',
 'ginger liqueur':'Liqueur de gingembre','grapefruit juice':'Jus de pamplemousse','grappa':'Grappa','green chartreuse':'Chartreuse verte','green crème de menthe':'Crème de menthe verte',
 'grenadine':'Grenadine','honey syrup':'Sirop de miel','honey':'Miel','hot coffee':'Café chaud','irish whiskey':'Whiskey irlandais','islay single malt':"Whisky tourbé d'Islay",
 "jack daniel's":"Jack Daniel's",'jamaican rum':'Rhum jamaïcain','lemonade':'Limonade','light rum':'Rhum blanc','lillet blanc':'Lillet blanc','lime cordial':'Cordial de citron vert',
 'lime wedges':'Quartiers de citron vert','maraschino':'Marasquin','mezcal':'Mezcal','milk':'Lait','mint leaves':'Feuilles de menthe','navy rum':'Rhum Navy','old tom gin':'Old Tom gin',
 'orange bitters':"Bitter à l'orange",'orange flower water':"Eau de fleur d'oranger",'orange juice':"Jus d'orange",'orange marmalade':"Marmelade d'orange",'orgeat syrup':"Sirop d'orgeat",
 'overproof rum':'Rhum overproof','passionfruit liqueur':'Liqueur de fruit de la passion','passionfruit puree':'Purée de fruit de la passion','peach liqueur':'Liqueur de pêche',
 'peach puree':'Purée de pêche','peach syrup':'Sirop de pêche',"peychaud's bitters":"Bitter Peychaud's",'pineapple juice':"Jus d'ananas",'pink grapefruit juice':'Jus de pamplemousse rose',
 'pisco':'Pisco','prosecco':'Prosecco','raspberry puree':'Purée de framboise','red chili':'Piment rouge','reposado tequila':'Tequila reposado','ruby port':'Porto rouge',
 'rye whiskey':'Whiskey de seigle (rye)','scotch whisky':'Whisky écossais','smoked tea (cold)':'Thé fumé froid','soda water':'Eau gazeuse','sugar cane juice':'Jus de canne à sucre',
 'sugar syrup':'Sirop de sucre','sugar':'Sucre','sweet vermouth':'Vermouth rouge','tawny port':'Porto tawny','tequila':'Tequila','tonic':'Tonic','triple sec':'Triple sec',
 'vanilla extract':'Extrait de vanille','vanilla syrup':'Sirop de vanille','vanilla vodka':'Vodka vanille','vodka':'Vodka','water':'Eau','white cacao liqueur':'Crème de cacao blanche',
 'white crème de menthe':'Crème de menthe blanche','yellow chartreuse':'Chartreuse jaune'
};
// « Gin ou Vodka » -> « Gin ou vodka » ; un nom déjà en français ou inconnu reste tel quel.
const frName = t => { const s = String(t || '').trim(); const one = x => FR[x.trim().toLowerCase()] || x.trim();
  return s.split(/\s+ou\s+/i).map((x, i) => { const f = one(x); return i ? f.charAt(0).toLowerCase() + f.slice(1) : f; }).join(' ou '); };
const frQty = q => String(q).replace(/^fill equal parts$/i, 'à parts égales').replace(/^fill$/i, 'pour compléter').replace(/^top$/i, 'pour allonger').replace(/^1 part$/i, '1 part')
  .replace(/\bdash(es)?\b/gi, (m, p) => p ? 'traits' : 'trait').replace(/\bdrops?\b/gi, 'gouttes').replace(/\bleaves\b/gi, 'feuilles').replace(/\bwedges?\b/gi, 'quartiers')
  .replace(/\bbarspoons?\b/gi, 'c. de bar').replace(/\bteaspoons?\b/gi, 'c. à café').replace(/\btablespoons?\b/gi, 'c. à soupe').replace(/\bslices?\b/gi, 'tranches')
  .replace(/\bon the side\b/gi, 'à côté').replace(/\brinse\b/gi, 'rinçage').replace(/\bcube\b/gi, 'morceau').replace(/\bpcs?\b/gi, 'pièce(s)');
const fail = t => { app.innerHTML = `<p class="err">${t}</p>`; document.title = 'Carte des cocktails'; };

async function decode(code){
  const b = atob(code.slice(1).replace(/-/g, '+').replace(/_/g, '/'));
  let bytes = Uint8Array.from(b, c => c.charCodeAt(0));
  if (code[0] === 'z') bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  return JSON.parse(new TextDecoder().decode(bytes));
}

const m = location.hash.match(/[#&]m=([A-Za-z0-9_-]+)/);
if (!m) return fail('Ce lien ne contient pas de menu. Scanne à nouveau le QR code de la soirée.');
let P;
try { P = await decode(m[1]); }
catch { return fail(typeof DecompressionStream === 'undefined' ? 'Ton navigateur est trop ancien pour ouvrir ce menu. Mets-le à jour ou demande la carte au bar.' : 'Ce lien de menu est abîmé. Scanne à nouveau le QR code.'); }

// Une entrée : soit le numéro d'une fiche de base, soit la fiche complète modifiée pour la soirée.
const items = (P.c || []).map(o => {
  let c;
  if (o.r) c = {...o.r, virgin:!!o.r.v};
  else {
    const b = COCKTAILS.find(x => x.n === o.n); if (!b) return null;
    const v = o.v && b.virgin;
    c = {name:b.name, glass:b.glass, ice:b.ice, tech:(v && b.virgin.tech) || b.tech, deco:b.deco, ing:(v ? b.virgin.ing : b.ing).map(l => [l[0], P.q ? l[1] : '', l[2]]), virgin:!!v};
  }
  c.deco = c.deco || ''; c.ice = c.ice || ''; c.glass = c.glass || ''; c.ing = c.ing || [];
  return {c, d:o.d, p:o.p, i:o.i};
}).filter(Boolean);

const fmtDate = d => d ? new Date(d + 'T12:00').toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long'}) : '';
const qty = q => !q ? '' : /^[\d,.-]+$/.test(q) ? q + ' ml' : frQty(q);
const safeImg = u => /^https:\/\//i.test(u || '') ? u : '';
let filter = '';
document.title = `${P.t || 'Soirée'} · Carte des cocktails`;

function draw(){
  const list = items.filter(x => !filter || (filter === 'v' ? x.c.virgin : !x.c.virgin));
  const hasV = items.some(x => x.c.virgin) && items.some(x => !x.c.virgin);
  app.innerHTML = `<header><div class="kick">La carte des cocktails</div><h1>${esc(P.t || 'Ce soir')}</h1>
      ${P.d ? `<div class="date">${esc(fmtDate(P.d))}</div>` : ''}${P.m ? `<p class="msg">${esc(P.m)}</p>` : ''}</header>
    ${hasV ? `<div class="seg" role="group" aria-label="Filtrer"><button data-f="" aria-pressed="${!filter}">Tout</button><button data-f="a" aria-pressed="${filter === 'a'}">Avec alcool</button><button data-f="v" aria-pressed="${filter === 'v'}">Sans alcool</button></div>` : ''}
    <ul class="list">${list.map((x, i) => {
      const c = x.c, img = safeImg(x.i);
      return `<li class="ck" style="--tint:${liquid(c)[0]}55">
        <div class="pic${img ? ' photo' : ''}">${img ? `<img src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.remove('photo');this.outerHTML=this.parentNode.dataset.svg">` : glassSVG(c, 'm' + i)}</div>
        <div class="txt"><div class="top"><h2>${esc(c.name)}</h2>${x.p ? `<span class="price">${esc(x.p)}</span>` : ''}</div>
          ${c.virgin ? '<span class="tag">Sans alcool</span>' : ''}
          ${x.d ? `<p class="desc">${esc(x.d)}</p>` : ''}
          <ul class="ings">${c.ing.filter(l => l[0]).map(l => `<li><i style="--c:${dotCol(l[2])}"></i>${esc(frName(l[0]))}${qty(l[1]) ? ` <b>${esc(qty(l[1]))}</b>` : ''}</li>`).join('')}</ul>
        </div></li>`;
    }).join('')}</ul>
    <footer>Bonne soirée. L'abus d'alcool est dangereux pour la santé, à consommer avec modération.</footer>`;
  // Si une photo ne charge pas, on remet le verre illustré
  app.querySelectorAll('.pic.photo').forEach((p, i) => { p.dataset.svg = glassSVG(list[[...app.querySelectorAll('.ck')].indexOf(p.parentNode)].c, 'f' + i); });
}
app.onclick = e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; draw(); } };
items.length ? draw() : fail('Aucun cocktail dans ce menu pour l\'instant.');
})();
