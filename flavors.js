// Roue des saveurs : familles voisines = familles qui s'accordent bien.
// Chaque arôme : accords (autres arômes) et produits du bar qui le portent (clés ING).
const FAMS = [
 {id:'agrumes',name:'Agrumes',color:'#ffd23f',aromas:[
  {id:'orange',name:'Orange',pairs:['chocolat','cafe','cannelle','vanille','canneberge','amer_rouge','chene'],prod:['triple_sec','orange_juice','aperol','orange_bitters','marmalade']},
  {id:'citron',name:'Citron',pairs:['miel','gingembre','menthe','basilic','sureau','framboise','herbes'],prod:['lemon','citron_vodka','lemonade']},
  {id:'citron_vert',name:'Citron vert',pairs:['menthe','coco','gingembre','ananas','piment','passion','canne','agave'],prod:['lime','lime_cordial']},
  {id:'pamplemousse',name:'Pamplemousse',pairs:['agave','fume','amer_rouge','menthe','cannelle','sureau'],prod:['grapefruit','pink_grapefruit']}]},
 {id:'herbace',name:'Herbacé',color:'#6fd66f',aromas:[
  {id:'menthe',name:'Menthe',pairs:['citron_vert','chocolat','canne','raisin','pamplemousse','framboise'],prod:['mint','menthe_b','menthe_v']},
  {id:'basilic',name:'Basilic',pairs:['citron','framboise','pomme','gingembre','pamplemousse'],prod:['basil']},
  {id:'herbes',name:'Herbes alpines',pairs:['citron','miel','pomme','amer_herbes','vermouth'],prod:['chartreuse_v','chartreuse_j','benedictine']},
  {id:'genievre',name:'Genièvre',pairs:['citron','quinquina','pamplemousse','sureau','vermouth'],prod:['gin','old_tom']},
  {id:'anis',name:'Anis',pairs:['citron','menthe','chene','cerise','vermouth'],prod:['absinthe']}]},
 {id:'floral',name:'Floral',color:'#b48cff',aromas:[
  {id:'sureau',name:'Sureau',pairs:['citron','pamplemousse','menthe','raisin','pomme','peche'],prod:['elderflower_liq','elderflower_cordial']},
  {id:'violette',name:'Violette',pairs:['cerise','cassis','citron','framboise'],prod:['violette']},
  {id:'fleur_oranger',name:"Fleur d'oranger",pairs:['citron','amande','miel','orange'],prod:['orange_flower']},
  {id:'camomille',name:'Camomille',pairs:['miel','citron','raisin','pomme'],prod:['chamomile','lillet']}]},
 {id:'rouges',name:'Fruits rouges',color:'#ff4d6d',aromas:[
  {id:'framboise',name:'Framboise',pairs:['citron','chocolat','vanille','violette','menthe','raisin'],prod:['chambord','raspberry_puree']},
  {id:'cerise',name:'Cerise',pairs:['chocolat','amande','vanille','chene','anis'],prod:['cherry_brandy','maraschino']},
  {id:'cassis',name:'Cassis & mûre',pairs:['citron','violette','gingembre','raisin','pomme'],prod:['cassis','mure']},
  {id:'canneberge',name:'Canneberge',pairs:['orange','citron_vert','pomme','cannelle','peche'],prod:['cranberry']}]},
 {id:'verger',name:'Verger',color:'#ff8a5c',aromas:[
  {id:'pomme',name:'Pomme',pairs:['cannelle','caramel','gingembre','sureau','basilic','miel'],prod:['apple','calvados']},
  {id:'peche',name:'Pêche & abricot',pairs:['raisin','vanille','gingembre','sureau','canneberge','chene'],prod:['peach','peach_puree','apricot']},
  {id:'raisin',name:'Raisin & vin',pairs:['sureau','peche','cassis','framboise','camomille','menthe'],prod:['champagne','prosecco','cognac','brandy','pisco','grappa']}]},
 {id:'tropical',name:'Tropical',color:'#ffb347',aromas:[
  {id:'ananas',name:'Ananas',pairs:['coco','citron_vert','canne','amer_rouge','piment','cannelle'],prod:['pineapple']},
  {id:'passion',name:'Passion',pairs:['vanille','citron_vert','raisin','piment','coco'],prod:['passion_liq','passion_puree']},
  {id:'coco',name:'Coco',pairs:['ananas','citron_vert','chocolat','canne','cafe'],prod:['coconut_liq','coconut_cream']},
  {id:'canne',name:'Canne à sucre',pairs:['citron_vert','menthe','ananas','coco','caramel'],prod:['light_rum','cachaca','cane_juice','aguardiente','jamaican_rum']}]},
 {id:'doux',name:'Doux & gourmand',color:'#f3d9a4',aromas:[
  {id:'vanille',name:'Vanille',pairs:['passion','cafe','chene','framboise','orange','peche'],prod:['vanilla','vanilla_ext','vanilla_vodka']},
  {id:'miel',name:'Miel',pairs:['citron','gingembre','fume','camomille','herbes','pomme'],prod:['honey','drambuie']},
  {id:'amande',name:'Amande',pairs:['cerise','cafe','chocolat','citron_vert','fleur_oranger'],prod:['amaretto','orgeat']},
  {id:'caramel',name:'Caramel',pairs:['pomme','cafe','chene','canne','cannelle'],prod:['amber_rum','dark_rum','demerara','blackstrap_rum','navy_rum']}]},
 {id:'torrefie',name:'Torréfié',color:'#a0694a',aromas:[
  {id:'cafe',name:'Café',pairs:['vanille','orange','caramel','amande','coco','chene'],prod:['coffee','espresso','coffee_hot']},
  {id:'chocolat',name:'Chocolat',pairs:['orange','menthe','cerise','framboise','piment','coco'],prod:['cacao','cacao_b','chocolate_bitters','baileys']}]},
 {id:'boise',name:'Boisé & fumé',color:'#c98a4b',aromas:[
  {id:'chene',name:'Chêne',pairs:['vanille','orange','cerise','caramel','cafe','cannelle'],prod:['bourbon','rye','scotch','irish','jack','cognac','porto','tawny']},
  {id:'fume',name:'Fumé',pairs:['miel','pamplemousse','agave','gingembre','orange'],prod:['mezcal','islay']},
  {id:'agave',name:'Agave',pairs:['citron_vert','pamplemousse','piment','fume','ananas'],prod:['tequila','reposado','agave']}]},
 {id:'epice',name:'Épicé',color:'#ff6a3d',aromas:[
  {id:'gingembre',name:'Gingembre',pairs:['citron','citron_vert','miel','pomme','fume','cassis'],prod:['ginger_beer','ginger_ale','ginger','ginger_liq']},
  {id:'cannelle',name:'Cannelle & clou',pairs:['pomme','orange','chene','caramel','ananas','canneberge'],prod:['cinnamon','falernum','angostura']},
  {id:'piment',name:'Piment',pairs:['agave','citron_vert','ananas','chocolat','passion','tomate'],prod:['chili','tabasco']}]},
 {id:'umami',name:'Salé & umami',color:'#4fc1c9',aromas:[
  {id:'tomate',name:'Tomate',pairs:['piment','citron','herbes','agave'],prod:['tomato']},
  {id:'sale',name:'Salé & épicé',pairs:['tomate','agave','pamplemousse','piment'],prod:['worcestershire','celery_salt']}]},
 {id:'amer',name:'Amer',color:'#d2456e',aromas:[
  {id:'amer_rouge',name:'Amer orangé',pairs:['orange','pamplemousse','raisin','vermouth','ananas'],prod:['campari','aperol']},
  {id:'amer_herbes',name:'Amers aux herbes',pairs:['herbes','cafe','menthe','chene','orange'],prod:['fernet','nonino','orange_bitters','peychauds']},
  {id:'quinquina',name:'Quinine',pairs:['citron','citron_vert','herbes','pamplemousse'],prod:['tonic']},
  {id:'vermouth',name:'Vermouth',pairs:['amer_rouge','chene','orange','herbes','anis'],prod:['sweet_vermouth','dry_vermouth','lillet']}]}
];
// Profils par ml : [alcool %, sucré, acide, amer]. Valeurs indicatives pour la jauge d'équilibre.
const PROF_CAT = {spirits:[40,0,0,0],liqueurs:[25,.35,0,0],aperitifs:[17,.15,.02,.1],bitters:[45,0,0,1],sirops:[0,.65,0,0],jus:[0,.1,.2,0],softs:[0,.1,.03,0],frais:[0,0,0,0]};
const PROF = {
 overproof_rum:[63,0,0,0],absinthe:[60,0,0,.1],navy_rum:[54,0,0,0],
 triple_sec:[40,.3,0,0],coffee:[20,.45,0,.05],amaretto:[24,.4,0,0],baileys:[17,.3,0,0],drambuie:[40,.3,0,0],chartreuse_v:[55,.25,0,.1],chartreuse_j:[40,.3,0,.05],
 maraschino:[32,.35,0,0],benedictine:[40,.3,0,.05],cassis:[16,.5,.05,0],falernum:[11,.5,.05,0],ginger_liq:[20,.35,0,0],violette:[20,.4,0,0],cacao:[25,.45,0,0],cacao_b:[25,.45,0,0],
 campari:[25,.25,0,.6],aperol:[11,.3,0,.35],sweet_vermouth:[16,.15,.02,.1],dry_vermouth:[18,.03,.02,.05],porto:[20,.25,0,0],tawny:[20,.25,0,0],champagne:[12,.05,.05,0],prosecco:[11,.07,.04,0],
 fernet:[39,.05,0,.8],nonino:[35,.15,0,.4],lillet:[17,.15,.03,.05],
 honey:[0,.7,0,0],agave:[0,.7,0,0],lime_cordial:[0,.4,.3,0],elderflower_cordial:[0,.5,.05,0],chamomile:[0,.4,0,0],
 lime:[0,.02,1,0],lemon:[0,.03,.95,0],grapefruit:[0,.08,.35,.08],pink_grapefruit:[0,.1,.3,.05],orange_juice:[0,.1,.2,0],cranberry:[0,.12,.25,.03],pineapple:[0,.13,.2,0],tomato:[0,.03,.1,0],cane_juice:[0,.15,0,0],
 tonic:[0,.09,.02,.12],soda:[0,0,0,0],lemonade:[0,.1,.1,0],coca:[0,.11,.03,0],
 milk:[0,.05,0,0],cream:[0,.03,0,0],coconut_cream:[0,.2,0,0],raspberry_puree:[0,.15,.12,0],peach_puree:[0,.15,.05,0],passion_puree:[0,.15,.2,0],
 espresso:[0,0,.05,.3],coffee_hot:[0,0,.03,.15],marmalade:[0,.6,.1,.1],sugar_cube:[0,2.5,0,0]
};
const UNIT = {foamer:'dash',orange_flower:'dash',vanilla_ext:'dash',worcestershire:'dash',tabasco:'dash',
  mint:'pc',basil:'pc',ginger:'pc',chili:'pc',eggs:'pc',sugar_cube:'pc',celery_salt:'pc'};
const unitOf = k => UNIT[k] || (ING[k][0] === 'bitters' ? 'dash' : 'ml');
const profOf = k => PROF[k] || PROF_CAT[ING[k][0]];

// Structures de base : rôles -> catégories d'ingrédients et dose par défaut.
const ROLES = {
  base:{label:'Spiritueux de base',cats:['spirits'],amt:50},
  base2:{label:'Second spiritueux',cats:['spirits'],amt:15},
  acide:{label:'Agrume',keys:['lemon','lime','grapefruit','pink_grapefruit','lime_cordial'],amt:25},
  sucre:{label:'Sucre',cats:['sirops'],amt:20},
  amer:{label:'Bitters',cats:['bitters'],amt:2},
  modif:{label:'Modificateur',cats:['aperitifs','liqueurs'],amt:25},
  liqueur:{label:'Liqueur',cats:['liqueurs'],amt:20},
  long:{label:'Allongeur',cats:['softs'],amt:120},
  bulles:{label:'Bulles',keys:['champagne','prosecco'],amt:75},
  jus:{label:'Jus de fruit',keys:['pineapple','orange_juice','cranberry','grapefruit','pink_grapefruit'],amt:60},
  soda:{label:'Allongeur',cats:['softs'],amt:60},
  mousse:{label:'Mousse',keys:['foamer','eggs'],amt:5}
};
const TPLS = [
  {id:'sour',name:'Sour',desc:'Spiritueux, agrume, sucre : frais et équilibré.',glass:'coupe',tech:'Shake & Fine Strain',roles:['base','acide','sucre']},
  {id:'of',name:'Old Fashioned',desc:'Spiritueux, un peu de sucre, bitters : fort et rond.',glass:'rocks',tech:'Stir & Julep Strain',roles:['base','sucre','amer'],amts:{base:60,sucre:8}},
  {id:'stirred',name:'Martini / Manhattan',desc:'Spiritueux + vermouth ou liqueur, mélangés.',glass:'coupe',tech:'Stir & Julep Strain',roles:['base','modif','amer']},
  {id:'highball',name:'Highball',desc:'Un spiritueux allongé : simple et rafraîchissant.',glass:'highball',tech:'Build',roles:['base','acide','long'],amts:{base:45,acide:10}},
  {id:'fizz',name:'Collins / Fizz',desc:'Un sour allongé à l\'eau gazeuse.',glass:'highball',tech:'Shake & Strain',roles:['base','acide','sucre','soda'],amts:{sucre:15}},
  {id:'spritz',name:'Spritz',desc:'Bulles + apéritif ou liqueur + soda.',glass:'wine',tech:'Build',roles:['bulles','modif','soda'],amts:{modif:50,soda:25}},
  {id:'tiki',name:'Tiki',desc:'Deux rhums, agrume, sirop, jus exotique.',glass:'tiki',tech:'Shake & Strain',roles:['base','base2','acide','sucre','jus'],amts:{base:45,acide:20,sucre:15}},
  {id:'libre',name:'Libre',desc:'Page blanche : ajoute ce que tu veux.',glass:'coupe',tech:'Shake & Fine Strain',roles:[]}
];
const GLASSES = [
  {id:'coupe',name:'Coupe / Martini',g:'Martini / Coupe',cap:190,spirit:[45,60],total:[90,140],ice:'Sans glace'},
  {id:'rocks',name:'Rocks',g:'Rocks',cap:280,spirit:[45,60],total:[60,120],ice:'Cubes'},
  {id:'highball',name:'Highball',g:'Highball',cap:350,spirit:[40,50],total:[160,240],ice:'Cubes'},
  {id:'flute',name:'Flûte',g:'Champagne Flute',cap:180,spirit:[0,30],total:[110,150],ice:'Sans glace'},
  {id:'wine',name:'Verre à vin',g:'Wine Glass',cap:450,spirit:[0,40],total:[140,220],ice:'Cubes'},
  {id:'tiki',name:'Tiki mug',g:'Tiki Mug',cap:450,spirit:[45,75],total:[150,250],ice:'Pilée'},
  {id:'shot',name:'Shooter',g:'Shooter',cap:60,spirit:[20,30],total:[30,50],ice:'Sans glace'}
];
const TECHS = ['Shake & Fine Strain','Shake & Strain','Stir & Julep Strain','Build','Build & Stir','Muddle, Build & Churn','Dry Shake, Shake & Strain','Layer in Order'];

// Saveurs recherchées : filtre de départ de l'atelier.
const GOALS = [
  {id:'acide',name:'Acidulé',test:a => a.t.acide >= .2},
  {id:'sucre',name:'Sucré',test:a => a.t.sucre >= .3},
  {id:'amer',name:'Amer',test:a => a.t.amer >= .1},
  {id:'umami',name:'Umami & salé',test:a => a.fam.id === 'umami'},
  {id:'fruite',name:'Fruité',test:a => ['rouges','verger','tropical'].includes(a.fam.id) || ['orange','pamplemousse'].includes(a.id)},
  {id:'epice',name:'Épicé',test:a => a.fam.id === 'epice' || a.id === 'piment'},
  {id:'frais',name:'Frais & herbacé',test:a => ['herbace','floral'].includes(a.fam.id)},
  {id:'gourmand',name:'Gourmand',test:a => ['doux','torrefie'].includes(a.fam.id)}
];
