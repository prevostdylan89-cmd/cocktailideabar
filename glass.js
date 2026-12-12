// Illustrations : un verre dessiné en SVG pour chaque cocktail, rempli de sa couleur.
const LIQ = [ // [clés, couleur haute, couleur basse] : la première règle qui correspond gagne
  [['tomato'],'#e2412f','#a51d18'],
  [['milk','baileys','coconut_cream','cream','eggs'],'#f6e6cf','#e3c7a2'],
  [['coffee','espresso','cacao','coffee_hot','fernet'],'#6b3a22','#2b130b'],
  [['coca'],'#7a3b1c','#3a170a'],
  [['campari','chambord','raspberry_puree','cranberry','grenadine','cherry_brandy','cassis'],'#ff5d6c','#b3123a'],
  [['aperol','orange_juice','passion_puree','peach_puree'],'#ffb347','#ff6f2c'],
  [['mure'],'#8e2a68','#4d0f39'],
  [['violette'],'#d9c6ff','#a98ee6'],
  [['menthe_v','chartreuse_v','apple','mint','basil','lime_cordial'],'#c9f27a','#69b84a'],
  [['pineapple','coconut_liq'],'#ffe27a','#f5b83a'],
  [['dark_rum','bourbon','scotch','jack','rye','cognac','brandy','sweet_vermouth','drambuie','amaretto','porto'],'#f0a13c','#b4581a'],
  [['champagne','prosecco'],'#fff1b8','#f2cf6a'],
  [['pink_grapefruit','grapefruit'],'#ffc3a8','#ff8f7a'],
  [['lemon','lime','triple_sec','chartreuse_j'],'#fff6c4','#ead98a'],
  [[],'#e8f6ff','#b8dcef']
];
function liquid(c){
  const keys = new Set(c.ing.flatMap(l => l[2].replace('?','').split(/[|+]/)));
  for (const [ks, a, b] of LIQ) if (!ks.length || ks.some(k => keys.has(k))) return [a, b];
}
function glassType(c){
  const g = c.glass.split(' ou ')[0].toLowerCase();
  if (g.includes('flute')) return 'flute';
  if (g.includes('shooter')) return 'shot';
  if (g.includes('rocks') || g.includes('julep')) return 'rocks';
  if (g.includes('martini') || g.includes('coupe') || g.includes('sour') || g.includes('wine')) return 'coupe';
  return 'high';
}
const GL = {
  high:{body:'M30 22 L70 22 L67 108 Q66 113 61 113 L39 113 Q34 113 33 108 Z', top:36, ice:[[36,50],[50,62],[38,78],[52,88]], cube:15},
  rocks:{body:'M22 52 L78 52 L75 108 Q74 113 69 113 L31 113 Q26 113 25 108 Z', top:64, ice:[[30,70],[48,74],[38,88]], cube:17},
  coupe:{body:'M14 40 L86 40 Q84 76 50 78 Q16 76 14 40 Z', top:46, stem:'M48 77 L52 77 L52 106 L66 110 L34 110 L48 106 Z'},
  flute:{body:'M38 14 L62 14 L60 64 Q58 76 50 76 Q42 76 40 64 Z', top:22, stem:'M49 75 L51 75 L51 106 L62 110 L38 110 L49 106 Z'},
  shot:{body:'M34 62 L66 62 L63 110 Q62 113 59 113 L41 113 Q38 113 37 110 Z', top:70}
};
function glassSVG(c, id){
  const t = glassType(c), g = GL[t], [a, b] = liquid(c), uid = 'g' + id;
  const crushed = c.ice === 'Pilée', cubes = c.ice.startsWith('Cubes') || c.ice === 'Gros cube';
  const fizz = c.ing.some(l => /soda|tonic|ginger|coca|lemonade|champagne|prosecco/.test(l[2]));
  let ice = '';
  if (g.ice && cubes) ice = g.ice.map(([x,y],i) => `<rect x="${x}" y="${y}" width="${g.cube}" height="${g.cube}" rx="3" transform="rotate(${i%2?12:-10} ${x+g.cube/2} ${y+g.cube/2})" fill="#fff" fill-opacity=".28" stroke="#fff" stroke-opacity=".5"/>`).join('');
  if (g.ice && crushed) ice = Array.from({length:22},(_,i) => `<circle cx="${28+(i*37)%46}" cy="${g.top+6+((i*53)%40)}" r="${2.5+(i%3)}" fill="#fff" fill-opacity=".35"/>`).join('');
  const bub = fizz ? [0,1,2,3,4].map(i => `<circle class="bub" style="animation-delay:${i*.5}s" cx="${42+(i*7)%18}" cy="${100-i*6}" r="${1.4+(i%2)}" fill="#fff" fill-opacity=".7"/>`).join('') : '';
  const d = c.deco.toLowerCase();
  let gar = '';
  const rimX = t === 'coupe' ? 80 : t === 'flute' ? 60 : t === 'rocks' ? 74 : t === 'shot' ? 63 : 66, rimY = t === 'coupe' ? 40 : t === 'flute' ? 14 : t === 'rocks' ? 52 : t === 'shot' ? 62 : 22;
  if (/lime|lemon|orange|grapefruit|pineapple/.test(d) && !/zest/.test(d.split('+')[0])) {
    const col = /lime/.test(d) ? '#8fd14f' : /orange/.test(d) ? '#ff9b2f' : /pineapple/.test(d) ? '#ffd23f' : /grapefruit/.test(d) ? '#ff8a73' : '#ffe35a';
    gar += `<path d="M${rimX-9} ${rimY} A10 10 0 0 0 ${rimX+11} ${rimY} Z" fill="${col}" stroke="#fff" stroke-width="1.5" transform="rotate(-20 ${rimX} ${rimY})"/>`;
  }
  if (/zest|spiral/.test(d)) gar += `<path d="M${rimX-4} ${rimY-2} q6 -8 12 -2 q6 6 12 -4" fill="none" stroke="${/orange/.test(d)?'#ff9b2f':/lime/.test(d)?'#8fd14f':'#ffe35a'}" stroke-width="3" stroke-linecap="round"/>`;
  if (/cherry|raspberr|blackberr/.test(d)) gar += `<circle cx="${rimX-14}" cy="${rimY-5}" r="5" fill="${/blackberr/.test(d)?'#3b0d3a':'#e0193f'}"/><path d="M${rimX-14} ${rimY-10} q3 -8 9 -9" fill="none" stroke="#6bbf59" stroke-width="1.5"/>`;
  if (/mint|basil/.test(d)) gar += `<g fill="#5fcf7a"><ellipse cx="${rimX-16}" cy="${rimY-6}" rx="7" ry="4" transform="rotate(-30 ${rimX-16} ${rimY-6})"/><ellipse cx="${rimX-8}" cy="${rimY-9}" rx="7" ry="4" transform="rotate(25 ${rimX-8} ${rimY-9})"/></g>`;
  if (/olive/.test(d)) gar += `<line x1="${rimX-30}" y1="${rimY-10}" x2="${rimX-10}" y2="${rimY+20}" stroke="#d9c7b0" stroke-width="1.5"/><circle cx="${rimX-17}" cy="${rimY+9}" r="4.5" fill="#7a9a3a"/>`;
  if (/celery/.test(d)) gar += `<rect x="${rimX-12}" y="${rimY-22}" width="6" height="40" rx="3" fill="#8fd14f" transform="rotate(15 ${rimX} ${rimY})"/>`;
  if (/salt rim|sugar rim/.test(d)) gar += `<path d="${g.body}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1.5 2.5" clip-path="url(#r${uid})"/>`;
  return `<svg viewBox="0 0 100 120" class="glass" aria-hidden="true">
  <defs><clipPath id="c${uid}"><path d="${g.body}"/></clipPath><clipPath id="r${uid}"><rect x="0" y="${rimY-2}" width="100" height="8"/></clipPath>
  <linearGradient id="l${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  ${g.stem ? `<path d="${g.stem}" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>` : ''}
  <g clip-path="url(#c${uid})"><rect x="0" y="${g.top}" width="100" height="120" fill="url(#l${uid})"/>${ice}${bub}
  <rect x="0" y="${g.top}" width="100" height="2.5" fill="#fff" fill-opacity=".45"/></g>
  <path d="${g.body}" fill="#fff" fill-opacity=".06" stroke="#fff" stroke-opacity=".75" stroke-width="2"/>
  <path d="M${t==='coupe'?24:t==='flute'?43:t==='rocks'?29:t==='shot'?40:36} ${g.top+4} l1 ${t==='coupe'?14:30}" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>
  ${gar}</svg>`;
}
