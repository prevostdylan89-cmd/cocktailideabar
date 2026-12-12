// Versions virgin (sans alcool) proposées par Claude, à côté des recettes d'origine qui restent inchangées.
// Ingrédient : [texte, quantité, clé ING]. Clé vide = non comptée dans Mon bar.
ING.coffee_hot[1] = 'Café (filtre)';
Object.assign(ING, {peach_syrup:['sirops','Sirop de pêche'], tea:['frais','Thé noir (ou fumé)']});
const VIRGIN = {
 'Mojito':{ing:[['Lime Wedges','4 wedges','lime'],['Sugar Syrup','20','sugar'],['Mint Leaves','8-12 leaves','mint'],['Soda Water','Fill','soda']],note:'Sans rhum : compléter à l\'eau gazeuse.'},
 'Moscow Mule':{ing:[['Fresh Lime Juice','20','lime'],['Ginger Beer','Fill','ginger_beer']]},
 'Dark & Stormy':{ing:[['Fresh Lime Juice','20','lime'],['Ginger Beer','Fill','ginger_beer']],tech:'Build'},
 'Gin-Gin Mule':{ing:[['Mint Leaves','12 leaves','mint'],['Fresh Lime Juice','20','lime'],['Sugar Syrup','10','sugar'],['Ginger Beer','120','ginger_beer']]},
 'Cuba Libre':{ing:[['Fresh Lime Juice','10','lime'],['Coca Cola','Fill','coca']]},
 'Tequila Sunrise':{ing:[['Orange Juice','Fill','orange_juice'],['Grenadine','10','grenadine']]},
 'Sex on the Beach':{ing:[['Peach Syrup','15','peach_syrup'],['Cranberry Juice','Fill equal parts','cranberry'],['Orange Juice','Fill equal parts','orange_juice']],note:'Le sirop de pêche remplace la liqueur de pêche.'},
 'Woo Woo':{ing:[['Peach Syrup','15','peach_syrup'],['Fresh Lime Juice','10','lime'],['Cranberry Juice','Fill','cranberry']],note:'Le sirop de pêche remplace la liqueur de pêche.'},
 'Sea Breeze':{ing:[['Cranberry Juice','120','cranberry'],['Grapefruit Juice','40','grapefruit']]},
 'Piña Colada (Quick)':{ing:[['Fresh Lime Juice','10','lime'],['Pineapple Juice','90','pineapple'],['Coconut Cream','50','coconut_cream']],note:'Un peu plus de crème de coco pour compenser la liqueur.'},
 'Painkiller':{ing:[['Pineapple Juice','100','pineapple'],['Orange Juice','30','orange_juice'],['Coconut Cream','20','coconut_cream']]},
 'Bloody Mary':{ing:[['Fresh Lemon Juice','10','lemon'],['Bloody Mary Pre-Batch','150','tomato+worcestershire+tabasco+celery_salt']],note:'Virgin Mary.'},
 'Paloma':{ing:[['Pink Grapefruit Juice','90','pink_grapefruit'],['Fresh Lime Juice','15','lime'],['Sugar Syrup','10','sugar'],['Soda Water','Top','soda']]},
 'Tom Collins':{ing:[['Fresh Lemon Juice','30','lemon'],['Sugar Syrup','20','sugar'],['Soda Water','Fill','soda']],note:'Une limonade maison.'},
 'Gin Fizz':{ing:[['Fresh Lemon Juice','30','lemon'],['Sugar Syrup','15','sugar'],['Soda Water','Top','soda']]},
 'Lynchburg Lemonade':{ing:[['Fresh Lemon Juice','25','lemon'],['Sugar Syrup','10','sugar'],['Lemonade','Top','lemonade']]},
 'Ramos Gin Fizz':{ing:[['Fresh Lime Juice','15','lime'],['Fresh Lemon Juice','15','lemon'],['Sugar Syrup','30','sugar'],['Fresh Cream','60','cream'],['Egg White','30','eggs'],['Orange Flower Water','3 dashes','orange_flower'],['Vanilla Extract','2 drops','vanilla_ext'],['Soda Water','Top','soda']]},
 'Canchánchara':{ing:[['Honey','20','honey'],['Fresh Lime Juice','20','lime'],['Water','70','']]},
 'Mary Pickford':{ing:[['Pineapple Juice','90','pineapple'],['Grenadine','10','grenadine'],['Fresh Lime Juice','10','lime']]},
 'Monkey Gland':{ing:[['Orange Juice','90','orange_juice'],['Grenadine','1 tablespoon','grenadine']]},
 'Margarita':{ing:[['Fresh Lime Juice','30','lime'],['Orange Juice','30','orange_juice'],['Agave Syrup','15','agave']],note:'Le jus d\'orange remplace le triple sec, l\'agave rappelle la tequila.'},
 'French Martini':{ing:[['Pineapple Juice','90','pineapple'],['Raspberry Puree','30','raspberry_puree']]},
 "Bee's Knees":{ing:[['Honey Syrup','20','honey'],['Fresh Lemon Juice','25','lemon'],['Orange Juice','30','orange_juice'],['Soda Water','Top','soda']],note:'Servir en verre rocks ou highball sur glaçons.'},
 'Penicillin':{ing:[['Fresh Ginger','3 slices','ginger'],['Fresh Lemon Juice','25','lemon'],['Honey Syrup','25','honey'],['Smoked Tea (cold)','60','tea']],note:'Un thé fumé froid (Lapsang Souchong) remplace le whisky tourbé.'},
 'Gold Rush':{ing:[['Fresh Lemon Juice','25','lemon'],['Honey Syrup','25','honey'],['Black Tea (cold)','60','tea']],note:'Un thé noir froid apporte la structure du bourbon.'},
 'White Russian':{ing:[['Cold Coffee','60','coffee_hot'],['Sugar Syrup','10','sugar'],['Milk','Fill','milk']]},
 'Espresso Martini':{ing:[['Espresso','1 shot','espresso'],['Sugar Syrup','15','sugar']],note:'Shaker fort sur glace pour la mousse.'},
 'Irish Coffee':{ing:[['Hot Coffee','150','coffee_hot'],['Sugar','1 teaspoon','sugar_powder'],['Fresh Cream','50','cream']]},
 "Planter's Punch":{ing:[['Sugar Cane Juice','40','cane_juice'],['Fresh Lime Juice','20','lime'],['Orange Juice','60','orange_juice']]}
};
COCKTAILS.forEach(c => { if (VIRGIN[c.name]) c.virgin = VIRGIN[c.name]; });
