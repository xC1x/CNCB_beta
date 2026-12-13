const EINKAUF_ALPHA_FOOD_ICONS = [
  {"icon":"mdi:beer","name":"Bier","tags":["Bierglas","Bierkrug","Pils","Helles","Weizen","Lager","Fassbier","Getränk"]},
  {"icon":"mdi:beer-outline","name":"Bierglas (Kontur)","tags":["Bier","Bierkrug","Pils","Helles","Weizen","Fassbier","Getränk"]},
  {"icon":"mdi:glass-mug","name":"Bierkrug","tags":["Bier","Krug","Glas","Maß","Getränk"]},
  {"icon":"mdi:glass-mug-variant","name":"Krug mit Schaum","tags":["Bier","Bierglas","Bierkrug","Weizen","Getränk"]},
  {"icon":"mdi:glass-pint-outline","name":"Pintglas","tags":["Bier","Glas","Pils","Pint"]},
  {"icon":"mdi:glass-stange","name":"Kölschglas","tags":["Bier","Stange","Kölsch","Glas"]},
  {"icon":"mdi:keg","name":"Bierfass","tags":["Bier","Partyfass","Fass","Getränk"]},
  {"icon":"mdi:hops","name":"Hopfen","tags":["Bier","Brauerei","Braugetränk"]},
  {"icon":"mdi:bottle-wine","name":"Weinflasche","tags":["Wein","Flasche","Rotwein","Weißwein","Rosé","Getränk"]},
  {"icon":"mdi:bottle-wine-outline","name":"Weinflasche (Kontur)","tags":["Wein","Flasche","Rotwein","Weißwein","Rosé"]},
  {"icon":"mdi:glass-wine","name":"Weinglas","tags":["Wein","Rotwein","Weißwein","Rosé","Glas","Getränk"]},
  {"icon":"mdi:glass-flute","name":"Sektglas","tags":["Sekt","Champagner","Prosecco","Schaumwein","Glas"]},
  {"icon":"mdi:glass-tulip","name":"Tulpenglas","tags":["Bier","Glas","Cocktail","Getränk"]},
  {"icon":"mdi:glass-cocktail","name":"Cocktailglas","tags":["Cocktail","Longdrink","Getränk","Martini"]},
  {"icon":"mdi:liquor","name":"Spirituosen","tags":["Flasche","Alkohol","Schnaps","Whisky","Wodka","Gin","Rum","Likör"]},
  {"icon":"mdi:bottle-soda","name":"Getränkeflasche","tags":["Flasche","Cola","Limonade","Softdrink","Bierflasche","Wasser"]},
  {"icon":"mdi:bottle-soda-classic","name":"Glasflasche","tags":["Flasche","Cola","Limo","Bierflasche","Sprudel"]},
  {"icon":"mdi:bottle-soda-outline","name":"Getränkeflasche (Kontur)","tags":["Flasche","Cola","Limonade","Softdrink","Wasser"]},
  {"icon":"mdi:bottle-tonic","name":"Flasche für Tonic","tags":["Flasche","Tonic","Ginger Ale","Getränk","Bierflasche"]},
  {"icon":"mdi:water","name":"Wasser","tags":["Mineralwasser","Sprudel","stilles Wasser","Tropfen","Getränk"]},
  {"icon":"mdi:cup-water","name":"Wasserglas","tags":["Wasser","Glas","Saft","Schorle","Getränk"]},
  {"icon":"mdi:cup","name":"Becher","tags":["Glas","Saft","Wasser","Cola","Getränk"]},
  {"icon":"mdi:coffee","name":"Kaffee","tags":["Espresso","Kaffee","Latte","Cappuccino","Heißgetränk"]},
  {"icon":"mdi:coffee-outline","name":"Kaffeetasse (Kontur)","tags":["Kaffee","Espresso","Tasse","Heißgetränk"]},
  {"icon":"mdi:coffee-to-go","name":"Kaffee zum Mitnehmen","tags":["Kaffee","Becher","Latte","Cappuccino"]},
  {"icon":"mdi:tea","name":"Tee","tags":["Teetasse","Kräutertee","Kamille","Pfefferminze","Fenchel","Heißgetränk"]},
  {"icon":"mdi:tea-outline","name":"Teetasse (Kontur)","tags":["Tee","Heißgetränk","Kräutertee"]},
  {"icon":"mdi:kettle-steam","name":"Teekanne","tags":["Tee","Kessel","heißes Wasser","Wasserkocher"]},
  {"icon":"mdi:cow","name":"Kuh","tags":["Rind","Fleisch","Rindfleisch","Milch","Milchprodukte"]},
  {"icon":"mdi:pig","name":"Schwein","tags":["Fleisch","Schweinefleisch","Speck","Schinken","Kotelett"]},
  {"icon":"mdi:food-steak","name":"Steak","tags":["Fleisch","Rind","Rindfleisch","Schwein","Schweinefleisch","Filet","Schnitzel","Braten","Kotelett"]},
  {"icon":"mdi:food-drumstick","name":"Hähnchenkeule","tags":["Fleisch","Hähnchen","Geflügel","Keule","Flügel","Drumstick","Huhn"]},
  {"icon":"mdi:food-turkey","name":"Geflügelbraten","tags":["Fleisch","Geflügel","Hähnchen","Huhn","Pute","Truthahn","Braten"]},
  {"icon":"mdi:sausage","name":"Wurst","tags":["Fleisch","Salami","Bratwurst","Aufschnitt","Würstchen","Chorizo"]},
  {"icon":"mdi:food-hot-dog","name":"Würstchen im Brötchen","tags":["Fleisch","Wurst","Hotdog","Würstchen","Bockwurst"]},
  {"icon":"mdi:hamburger","name":"Burger","tags":["Fleisch","Hackfleisch","Patty","Frikadelle","Buletten","Burger"]},
  {"icon":"mdi:fish","name":"Fisch","tags":["Lachs","Thunfisch","Hering","Kabeljau","Forelle","Meeresfrüchte"]},
  {"icon":"mdi:fishbowl","name":"Fischglas","tags":["Fisch","Fischfutter","Aquarium"]},
  {"icon":"mdi:cheese","name":"Käse","tags":["Milchprodukte","Gouda","Parmesan","Frischkäse","Mozzarella","Weichkäse"]},
  {"icon":"mdi:egg","name":"Ei","tags":["Eier","Frühstück","Backen"]},
  {"icon":"mdi:egg-fried","name":"Spiegelei","tags":["Ei","Eier","Rührei","Frühstück"]},
  {"icon":"mdi:food-apple","name":"Apfel","tags":["Äpfel","Obst","Früchte"]},
  {"icon":"mdi:food-apple-outline","name":"Apfel (Kontur)","tags":["Äpfel","Obst","Früchte"]},
  {"icon":"mdi:fruit-pear","name":"Birne","tags":["Birnen","Obst","Früchte"]},
  {"icon":"mdi:fruit-cherries","name":"Kirschen","tags":["Kirsche","Obst","Früchte"]},
  {"icon":"mdi:fruit-grapes","name":"Trauben","tags":["Weintrauben","Obst","Früchte","Rosinen"]},
  {"icon":"mdi:fruit-citrus","name":"Zitrusfrüchte","tags":["Zitrone","Limette","Orange","Mandarine","Clementine","Obst"]},
  {"icon":"mdi:fruit-pineapple","name":"Ananas","tags":["Obst","Früchte"]},
  {"icon":"mdi:fruit-watermelon","name":"Wassermelone","tags":["Melone","Obst","Früchte"]},
  {"icon":"mdi:carrot","name":"Möhre","tags":["Möhren","Karotte","Karotten","Gemüse","Wurzelgemüse"]},
  {"icon":"mdi:corn","name":"Mais","tags":["Maiskolben","Gemüse","Konserve"]},
  {"icon":"mdi:leek","name":"Lauch","tags":["Porree","Frühlingszwiebel","Gemüse"]},
  {"icon":"mdi:chili-hot","name":"Chili","tags":["Paprika","Pepperoni","Peperoni","Gewürz","Gemüse","scharf"]},
  {"icon":"mdi:leaf","name":"Blattgemüse","tags":["Salat","Spinat","Rucola","Kräuter","Gemüse","frisch"]},
  {"icon":"mdi:sprout","name":"Keimlinge","tags":["Kresse","Sprossen","Kräuter","Gemüse"]},
  {"icon":"mdi:mushroom","name":"Pilz","tags":["Pilze","Champignon","Champignons","Steinpilz","Gemüse"]},
  {"icon":"mdi:peanut","name":"Erdnüsse","tags":["Erdnuss","Nuss","Nüsse","Snack","Samen","Allergene"]},
  {"icon":"mdi:seed","name":"Samen","tags":["Kerne","Saat","Gewürz","Leinsamen","Sesam","Kürbiskerne"]},
  {"icon":"mdi:barley","name":"Getreide","tags":["Weizen","Gerste","Mehl","Hafer","Haferflocken","Gluten","Backen"]},
  {"icon":"mdi:rice","name":"Reis","tags":["Reiskörner","Risotto","Trockenvorrat"]},
  {"icon":"mdi:pasta","name":"Pasta","tags":["Nudeln","Spaghetti","Lasagne","Penne","Trockenvorrat"]},
  {"icon":"mdi:noodles","name":"Nudelschale","tags":["Nudeln","Pasta","Ramen","Asia","Suppe"]},
  {"icon":"mdi:pot-steam","name":"Topf mit Dampf","tags":["Suppe","Eintopf","Kochen","Gemüsebrühe","Brühe"]},
  {"icon":"mdi:pot-mix","name":"Kochtopf","tags":["Kochen","Eintopf","Suppe","Sauce","Soße"]},
  {"icon":"mdi:bowl-mix","name":"Rührschüssel","tags":["Backen","Backzutaten","Teig","Schüssel","Mischen"]},
  {"icon":"mdi:bowl","name":"Schüssel","tags":["Müsli","Haferflocken","Salat","Suppe","Pudding"]},
  {"icon":"mdi:bread-slice","name":"Brotscheibe","tags":["Toast","Brot","Backwaren","Sandwich","Frühstück"]},
  {"icon":"mdi:baguette","name":"Baguette","tags":["Brot","Weißbrot","Franzosenbrot","Backwaren","Brötchen"]},
  {"icon":"mdi:food-croissant","name":"Croissant","tags":["Hörnchen","Backwaren","Brötchen","Frühstück"]},
  {"icon":"mdi:pretzel","name":"Brezel","tags":["Laugengebäck","Laugenbrezel","Backwaren"]},
  {"icon":"mdi:cake","name":"Kuchen","tags":["Torte","Gebäck","Backen","Geburtstag","Süßes"]},
  {"icon":"mdi:cake-layered","name":"Schichttorte","tags":["Kuchen","Torte","Gebäck","Backen","Dessert"]},
  {"icon":"mdi:cupcake","name":"Cupcake","tags":["Muffin","Küchlein","Backen","Süßes","Dessert"]},
  {"icon":"mdi:muffin","name":"Muffin","tags":["Cupcake","Backen","Süßes","Küchlein"]},
  {"icon":"mdi:cookie","name":"Keks","tags":["Kekse","Cookie","Plätzchen","Gebäck","Spekulatius","Süßes"]},
  {"icon":"mdi:candy","name":"Süßigkeiten","tags":["Bonbon","Zucker","Schokolade","Gummibärchen","Haribo","Süßes","Snack"]},
  {"icon":"mdi:candycane","name":"Zuckerstange","tags":["Süßes","Süßigkeiten","Zucker","Weihnachten"]},
  {"icon":"mdi:popcorn","name":"Popcorn","tags":["Mais","Snack","Knabbereien"]},
  {"icon":"mdi:ice-cream","name":"Speiseeis","tags":["Eis","Eiscreme","Dessert","Tiefkühl","TK"]},
  {"icon":"mdi:ice-pop","name":"Eis am Stiel","tags":["Wassereis","Eis","Tiefkühl","TK"]},
  {"icon":"mdi:snowflake","name":"Tiefkühlware","tags":["Tiefkühl","TK","gefroren","Frost","Eis"]},
  {"icon":"mdi:pizza","name":"Pizza","tags":["Tiefkühl","TK","Funghi","Hawaii","Fertiggericht"]},
  {"icon":"mdi:french-fries","name":"Pommes","tags":["Pommes frites","Kartoffel","Fritten","Tiefkühl","TK","Snack"]},
  {"icon":"mdi:taco","name":"Taco","tags":["Tortilla","Mexikanisch","Wrap","Fertiggericht"]},
  {"icon":"mdi:food-takeout-box","name":"Fertiggericht","tags":["Mitnehmen","Fertiggerichte","TK","Take-away","Box"]},
  {"icon":"mdi:shaker","name":"Gewürzstreuer","tags":["Gewürze","Pfeffer","Gewürzmischung","Pfefferkörner"]},
  {"icon":"mdi:shaker-outline","name":"Salzstreuer","tags":["Salz","Salz grob","Gewürze"]},
  {"icon":"mdi:spoon-sugar","name":"Zucker","tags":["Löffel","Backen","Süße","Vanillezucker"]},
  {"icon":"mdi:cube-outline","name":"Zuckerwürfel","tags":["Zucker","Süße","Backzutaten"]},
  {"icon":"mdi:soy-sauce","name":"Sojasauce","tags":["Soße","Sauce","Würze","Würzsoße","Asia"]},
  {"icon":"mdi:food-variant","name":"Lebensmittel","tags":["Essen","Einkauf","Obst","Gemüse","Fleisch","Getränke"]},
  {"icon":"mdi:food-fork-drink","name":"Essen und Trinken","tags":["Getränke","Lebensmittel","Mahlzeit"]},
  {"icon":"mdi:silverware-fork-knife","name":"Besteck","tags":["Essen","Mahlzeit","Kochen","Küche"]},
  {"icon":"mdi:grill","name":"Grill","tags":["Grillen","Grillfleisch","Fleisch","BBQ","Barbecue"]},
  {"icon":"mdi:oil","name":"Öl","tags":["Speiseöl","Olivenöl","Sonnenblumenöl","Rapsöl","Essig","Küche"]},
  {"icon":"mdi:beaker","name":"Vorratsglas","tags":["Honig","Marmelade","Aufstrich","Glas","Konserve","Einmachglas"]},
  {"icon":"mdi:beaker-outline","name":"Einmachglas","tags":["Glas","Aufbewahrung","Konserve","Einwecken"]},
  {"icon":"mdi:cup-outline","name":"Dose","tags":["Konserve","Konservendose","Suppe","Bohnen","Mais","Getränkedose","Bier","Cola"]},
  {"icon":"mdi:package-variant-closed","name":"Packung","tags":["Paket","Verpackung","Trockenvorrat","Stück"]},
  {"icon":"mdi:archive-outline","name":"Vorrat","tags":["Lager","Lagerung","Aufbewahrung","Keller","Vorratskammer"]},
  {"icon":"mdi:basket-outline","name":"Einkaufskorb","tags":["Einkauf","Korb","Warenkorb"]},
  {"icon":"mdi:cart-outline","name":"Einkaufswagen","tags":["Wagen","Einkauf","Supermarkt"]},
  {"icon":"mdi:storefront-outline","name":"Laden","tags":["Supermarkt","Aldi","Lidl","Bauer","DM","Geschäft"]},
  {"icon":"mdi:shopping-outline","name":"Einkaufstasche","tags":["Einkauf","Beutel","Tüte","Laden"]},
  {"icon":"mdi:lotion","name":"Pflegeflasche","tags":["Flasche","Duschgel","Shampoo","Körperpflege","Drogerie"]},
  {"icon":"mdi:lotion-outline","name":"Pflegeflasche (Kontur)","tags":["Flasche","Duschgel","Shampoo","Pflege","Drogerie"]},
  {"icon":"mdi:hand-wash","name":"Seife","tags":["Hygiene","Drogerie","Handseife","Waschen","Reinigung"]},
  {"icon":"mdi:toothbrush","name":"Zahnbürste","tags":["Zahn","Zahnpasta","Mundpflege","Drogerie"]},
  {"icon":"mdi:spray-bottle","name":"Sprühflasche","tags":["Flasche","Reiniger","Reinigung","Putzen","Haushalt","Drogerie"]},
  {"icon":"mdi:paper-roll","name":"Papierrolle","tags":["Küchenrolle","Toilettenpapier","Küchenpapier","Haushalt"]},
  {"icon":"mdi:trash-can-outline","name":"Müllbeutel","tags":["Müll","Müllsack","Haushalt","Mülleimer"]},
  {"icon":"mdi:dishwasher","name":"Spülmaschine","tags":["Spülmaschinensalz","Klarspüler","Spülmaschinentabs","Haushalt"]},
  {"icon":"mdi:washing-machine","name":"Waschmaschine","tags":["Waschmittel","Weichspüler","Wäsche","Drogerie"]},
  {"icon":"mdi:water-percent","name":"Flüssigkeit","tags":["Flasche","Wasser","Essig","Getränk"]},
  {"icon":"mdi:flower-tulip","name":"Blume","tags":["Blumen","Blumenstrauß","Pflanze","Garten"]},
  {"icon":"mdi:leaf-maple","name":"Ahorn","tags":["Ahornsirup","Frühstück","Sirup"]}
];
/* Generated from the live shopping-card blueprint and skin. */
// One household-neutral template for root categories, nested groups and shopping tiles.
const SHOP_TILE_MIN=108, SHOP_TILE_MAX=142.5, SHOP_TILE_GAP=8;
const SHOP_LAYOUT_CSS = [
  '.alpha-inline-columns .catalog-grid,.category-inline-grid,.shopping-active-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,var(--alpha-tile-min)),1fr));gap:var(--alpha-tile-gap);align-items:start;min-width:0}',
  '.alpha-inline-columns,.shopping-active-grid{--alpha-tile-min:'+SHOP_TILE_MIN+'px;--alpha-tile-max:'+SHOP_TILE_MAX+'px;--alpha-tile-gap:'+SHOP_TILE_GAP+'px}',
  '.ep-live-card{width:100%;max-inline-size:min(100%,var(--alpha-tile-max,'+SHOP_TILE_MAX+'px));box-sizing:border-box}',
  '.category-inline{grid-column:1/-1;min-width:0;max-width:100%;border:1px solid var(--divider-color,#444);border-radius:16px;padding:8px}',
  '.category-inline-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}',
  '.category-inline-toolbar strong{overflow-wrap:anywhere}.alpha-inline-columns .catalog-stores{width:min(100%,var(--alpha-tile-max))}.wide-editor footer{flex-wrap:wrap;gap:10px}.form-error:not(:empty){color:var(--error-color,#b00020);margin:12px 0}',
  '.ep-live-card .ep-live-name::after{cursor:pointer}.ep-live-card .ep-live-name:disabled::after{cursor:default}',
  '.shop-copy .shop-name-action{border:0;background:transparent;padding:0;min-height:44px;text-align:left;overflow-wrap:anywhere}.shop-actions{flex-wrap:wrap}',
  '.ep-live-card[data-shop] #container{grid-template-areas:"links l rechts" "links n rechts"}.ep-live-card[data-shop] #rechts:empty{pointer-events:none}',
  '.ep-live-card[data-shop] #menge[data-zero]{opacity:.75}.ep-live-card[data-shop] #menge[data-zero] span{background:#cbd5d1}'
].join('\n');
const LIVE_CARD_CSS=".ep-qty{box-sizing:border-box;width:100%;height:100%;min-height:44px;padding:0;border:0;border-radius:0;color:inherit;background:transparent;font:700 19px/1 system-ui,sans-serif;cursor:pointer;touch-action:manipulation;}\n.ep-qty:disabled{opacity:.42;cursor:default;}\n.ep-qty:focus-visible{outline:2px solid var(--primary-color,#ffb454);outline-offset:-2px;}\nha-card{\n  --ep-foreground:color-mix(in srgb,#f1eee8 calc(var(--ep-kitchen,0) * 100%),var(--primary-text-color,#141414));\n  --ep-card-height:var(--ep-card-height-override,62px);\n  height:var(--ep-card-height) !important;\n  padding:var(--ep-card-padding,6px 4px 3px) !important;\n  box-sizing:border-box;\n  border-radius:calc(12px + 10px * var(--ep-kitchen,0)) !important;\n  border:calc(1px - 1px * var(--ep-kitchen,0)) solid var(--ha-card-border-color,rgba(0,0,0,.12));\n  background-color:color-mix(in srgb,#222529 calc(var(--ep-kitchen,0) * 100%),var(--ha-card-background,var(--card-background-color,#fff)));\n  color:var(--ep-foreground);\n  box-shadow:none;\n}\n#name{\n  font-size:clamp(10px,2.8vw,13px);\n  font-weight:500;\n  line-height:1.12;\n  text-align:center;\n}\n#label{font-size:16px;line-height:22px;overflow:visible;justify-self:center;align-self:center;}\nha-card[data-ep-text-only] #label, ha-card:has(#container > #name):not(:has(#container > #label)):not(:has(#img-cell,ha-icon,ha-state-icon)) #label {display:none!important;}\nha-card[data-ep-text-only] #container, ha-card:has(#container > #name):not(:has(#container > #label)):not(:has(#img-cell,ha-icon,ha-state-icon)) #container {grid-template-areas:\"links n rechts\"!important;grid-template-rows:minmax(0,1fr)!important;}\nha-card[data-ep-text-only] #name, ha-card:has(#container > #name):not(:has(#container > #label)):not(:has(#img-cell,ha-icon,ha-state-icon)) #name {align-self:center!important;}\nha-card[data-ep-text-only] #name {line-height:11px!important;transform:scale(var(--ep-name-scale,1));transform-origin:center;}\n/* Knopf nur Icon: mittig, 80 Prozent der Kachelhoehe. */\nha-card:has(#container.no-name:not(.no-icon) > #img-cell) {\n  padding:0 !important;\n}\nha-card #container.no-name:not(.no-icon):has(> #img-cell) {\n  grid-template-areas:\"l\" !important;\n  grid-template-rows:minmax(0,1fr) !important;\n  grid-template-columns:minmax(0,1fr) !important;\n  gap:0 !important;\n  width:100%;\n  height:100%;\n}\nha-card #container.no-name:not(.no-icon) > #img-cell {\n  display:flex;\n  align-items:center;\n  justify-content:center;\n  width:100% !important;\n  height:100% !important;\n}\nha-card #container.no-name:not(.no-icon) #icon {\n  --mdc-icon-size: min(calc(var(--ep-card-height) * var(--ep-icon-anteil, .8)), 90%);\n  width:min(calc(var(--ep-card-height) * var(--ep-icon-anteil, .8)), 90%) !important;\n  height:calc(var(--ep-card-height) * var(--ep-icon-anteil, .8)) !important;\n  max-width:100%;\n  max-height:100%;\n}\nha-card[style*=\"--ep-timer-gleiche-zeile\"] #container.no-name:not(.no-icon) > #timer_unten,\nha-card #container:not(.no-name) > #timer_unten { --ep-timer-bottom: calc(3px + var(--ep-timer-randausgleich, 1px)); --ep-timer-row: 12px; --ep-timer-font: 11px; }\nha-card[style*=\"--ep-timer-gleiche-zeile\"] #container.no-name:not(.no-icon):has(> #timer_unten) #icon {\n  transform: translateY(-7px);\n}\nha-card #container:has(> #minus):has(> #mitte):has(> #plus) {\n  grid-template-areas:\"minus mitte plus\" !important;\n  grid-template-columns:minmax(10px,1fr) minmax(0,3.8fr) minmax(10px,1fr) !important;\n  grid-template-rows:minmax(44px,1fr) !important;\n  align-items:center;\n  column-gap:1px;\n}\nha-card #container:has(> #minus):has(> #mitte):has(> #plus) > * { min-width:0; width:100%; }\nha-card:has(#container > #mitte):has(#container > #plus):has(#container > #minus) {\n  padding: 5px 5px !important;\n}\nha-card #container:has(> #minus):has(> #mitte):has(> #plus) > * > button-card { max-width:none !important;\n  display:block;\n  width:100%;\n  min-width:0;\n}\nha-card:has(#container > #mitte):has(#container > #minus):has(#container > #plus) { padding:0 !important; }\n@container (max-width:49px) { ha-card #container:has(> #minus):has(> #mitte):has(> #plus) { grid-template-columns:7px minmax(0,1fr) 7px !important; column-gap:0 !important; padding: 5px 1px !important; } }\n.ep-live-card{display:block;position:relative;min-width:0;--ep-kitchen:0}\n.ep-live-card[data-count]{background-color:#344837;border:1px solid #85b784;box-shadow:inset 0 0 9px rgba(126,199,122,.35)}\n.ep-live-card[data-count] #name{color:#e5ffdf;font-weight:700}\n.ep-live-card #container{display:grid;width:100%;height:100%;min-width:0}\n.ep-live-card[data-article] #container{grid-template-areas:\"links l rechts\" \"links n rechts\";grid-template-columns:clamp(20px, 23%, 33px) minmax(0, 1fr) clamp(20px, 23%, 33px);grid-template-rows:24px minmax(0, 1fr);column-gap:2px;row-gap:1px}\n.ep-live-card[data-article] #name{white-space:normal;overflow-wrap:anywhere;text-align:center;max-width:100%;align-self:start;justify-self:center}\n.ep-live-card[data-article] #label{align-self:center;justify-self:center}\n.ep-live-card[data-category] #container{grid-template-areas:\"l\" \"n\";grid-template-rows:24px minmax(0,1fr);grid-template-columns:minmax(0,1fr);gap:1px}\n.ep-live-card[data-category] #name{white-space:normal;overflow-wrap:anywhere;text-align:center;max-width:100%;align-self:start;justify-self:center}\n.ep-live-card[data-category] #label{align-self:center;justify-self:center}\n.ep-live-card #name{grid-area:n}.ep-live-card #label{grid-area:l;display:flex;align-items:center;justify-content:center;min-width:0}\n.ep-live-card #label img{display:block;max-width:100%;width:auto;height:auto;max-height:24px;object-fit:contain}\n.ep-live-card #label ha-icon{--mdc-icon-size:24px}\n.ep-live-card #links{grid-area:links;align-self:stretch;min-width:0;z-index:1}\n.ep-live-card #rechts{grid-area:rechts;align-self:stretch;min-width:0;z-index:1;padding-bottom:0}\n.ep-live-card #menge{position:absolute;right:5px;bottom:6px;font-size:11px;font-weight:800;color:#e5ffdf;line-height:1.1;pointer-events:none;z-index:2}\n.ep-live-card #menge span{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:17px;height:17px;padding:0 3px;border-radius:999px;background:#ffb454;color:#2d1b05;font-weight:800;font-size:11px;line-height:1;font-variant-numeric:tabular-nums}\n.ep-live-card #name button,.ep-live-card button.ep-live-name{display:block;padding:0;border:0;border-radius:0;min-height:0;width:100%;background:transparent;font:inherit;color:inherit;text-align:center;overflow-wrap:anywhere;line-height:inherit}\n.ep-live-card .ep-live-name:focus-visible{outline:2px solid var(--primary-color);outline-offset:1px}\n.ep-live-card .ep-qty{border:0;background:transparent}\n.ep-live-card[data-selected]{outline:1px solid var(--primary-color,#1680aa);outline-offset:-1px}\n.ep-live-card:hover:not([data-count]){background:color-mix(in srgb,var(--ha-card-background,var(--card-background-color,#fff)) 95%,var(--primary-text-color,#141414))}\n@media(max-width:500px){.ep-live-card[data-article] #container{grid-template-columns:minmax(16px,20%) minmax(0,1fr) minmax(16px,20%)}.ep-live-card .ep-qty{font-size:17px}}\n.columns:has(.catalog-grid){container-type:inline-size}\n.catalog-grid,.catalog-stores{\n --alpha-count:5;--alpha-rail-width:max(110px,25cqw);--alpha-rail-gap:10px;--alpha-gap:5px;\n --alpha-knopf-breite:calc((100cqw - var(--alpha-rail-width) - var(--alpha-rail-gap) - (var(--alpha-count) - 1) * var(--alpha-gap)) / var(--alpha-count));\n gap:var(--alpha-gap);\n}\n.catalog-grid{grid-template-columns:repeat(var(--alpha-count),minmax(0,1fr))}\n.catalog-stores{width:var(--alpha-knopf-breite);max-width:100%;grid-template-columns:minmax(0,1fr)}\n.catalog-stores .ep-live-card[data-pressed]{background:var(--primary-color,#0c6998);color:var(--text-primary-color,#fff);border-color:transparent}\n.catalog-stores .ep-live-name:disabled{opacity:1}\n.catalog-stores .ep-live-card[data-disabled]{opacity:.55}\n.catalog-grid .ep-live-card #name,.catalog-stores .ep-live-card #name{min-width:0;max-height:100%;overflow:hidden}\n@media(max-width:649px){.catalog-grid,.catalog-stores{--alpha-count:3}}\n@media(max-width:500px){.catalog-grid,.catalog-stores{--alpha-rail-width:max(84px,24cqw);--alpha-rail-gap:7px}}\n.ep-live-card #name button::after{content:\"\";position:absolute;inset:0;border-radius:inherit}\n.ep-live-card #name button:disabled::after{cursor:default}\n.ep-live-card[data-article] #links,.ep-live-card[data-article] #rechts{position:relative;z-index:2}\n.ep-live-card #name button:focus-visible::after{outline:2px solid var(--primary-color);outline-offset:-2px}";
const ALPHA_APPEARANCE_FIELDS={
  buttonColor:['Knopffarbe','#222529'],textColor:['Schriftfarbe','#f1eee8'],
  badgeColor:['Badge-Farbe','#ffb454'],badgeTextColor:['Badge-Schriftfarbe','#2d1b05']
};
const ALPHA_STORES=[['aldi','Aldi','mdi:cart-outline'],['lidl','Lidl','mdi:cart-outline'],['bauer','Bauer','mdi:tractor'],['dm','dm','mdi:shopping-outline'],[null,'Egal','mdi:shuffle-variant']];
const ALPHA_MARKETPLACE='/marketplace/repository?owner=xC1x&repository=CNCB_beta&category=integration';
const ALPHA_COLOR=/^#[0-9a-f]{6}$/i;
const ALPHA_ICON=/^[a-z][a-z0-9_-]*:[a-z0-9][a-z0-9_-]{0,80}$/;
const ALPHA_EXTRA_CSS=`
.alpha-update{display:inline-flex;align-items:center;padding:3px 8px;border:1px solid var(--divider-color,#707070);border-radius:8px;font-size:12px;color:inherit;text-decoration:none}
.alpha5[data-button-color][data-text-color] .alpha-update{background:var(--alpha-button);color:var(--alpha-text)}
.alpha-update:hover,.alpha-update:focus-visible{border-color:currentColor;text-decoration:underline}
.alpha5 .badge,.alpha5 .shop-badge,.alpha5 .ep-live-card #menge span{background:var(--alpha-badge,#ffb454);color:var(--alpha-badge-text,#2d1b05)}
.alpha5 .ep-live-card #menge{top:3px;bottom:auto;right:4px}
.alpha5 .ep-live-card .later-tag{position:absolute;top:3px;left:4px;pointer-events:none;z-index:2;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:17px;height:17px;padding:0 3px;border-radius:999px;background:#d6d8da;color:#30363d;font-weight:800;font-size:11px;line-height:1;font-variant-numeric:tabular-nums}
.shop-badge{display:inline-flex;align-items:center;justify-content:center;min-height:17px;padding:1px 5px;border-radius:20px;font-size:11px;line-height:1.1;font-weight:650;white-space:nowrap}
@container (max-width:330px){.catalog-grid,.catalog-stores{--alpha-count:2}}
@media(max-width:500px){.alpha5 .catalog-grid .ep-live-card:has(.later-tag) #container{grid-template-rows:33px minmax(0,1fr)}.alpha5 .catalog-grid .ep-live-card:has(.later-tag) #label{align-self:end;font-size:15px;line-height:18px}.alpha5 .catalog-grid .ep-live-card:has(.later-tag) #label img{max-height:18px}.alpha5 .catalog-grid .ep-live-card:has(.later-tag) #label ha-icon{--mdc-icon-size:18px}}
.alpha5 .side :is(summary,.selected){overflow-wrap:anywhere}
.alpha5[data-button-color] button:not(.ep-qty):not(.ep-live-name):not(.active){background-color:var(--alpha-button)}
.alpha5[data-button-color] .ep-live-card:not([data-pressed]):not([data-count]){background:var(--alpha-button)}
.alpha5[data-button-color] .ep-live-card[data-count]{background:color-mix(in srgb,var(--alpha-button) 72%,#65a568)}
.alpha5[data-text-color] :is(button,.ep-live-card,.shop-row,.meta){color:var(--alpha-text)}
.alpha5[data-button-color] :is(button.active:not(.ep-qty):not(.ep-live-name),.ep-live-card[data-pressed]){background:color-mix(in srgb,var(--alpha-button) 65%,var(--primary-color,#0c6998));box-shadow:inset 0 0 0 1px var(--primary-color,#0c6998)}
.alpha5[data-text-color] .ep-live-card{--ep-foreground:var(--alpha-text)}
.alpha5[data-text-color] .ep-live-card #name{color:var(--alpha-text)}
.alpha5 .store-tint{border-color:var(--alpha-store)!important;background:color-mix(in srgb,var(--alpha-store) 22%,var(--alpha-button,var(--ha-card-background,#222529)))!important}
.alpha5 .store-tint:is(.active,[data-pressed]){background:color-mix(in srgb,var(--alpha-store) 60%,var(--alpha-button,var(--ha-card-background,#222529)))!important}
.shop-row{display:grid;grid-template-columns:26px minmax(0,1fr) auto;align-items:center;position:relative;padding:28px 4px 8px;gap:6px;min-height:36px}
.shop-row .shop-qty{position:absolute;top:4px;right:4px}
.planned-dates{grid-template-columns:repeat(auto-fill,minmax(130px,1fr));max-width:640px}
.shop-row :is(.ref-icon,.ref-emoji,ha-icon){width:23px;height:23px;--mdc-icon-size:23px}
.shop-row .shop-copy{min-width:0;overflow-wrap:anywhere}
.shop-row .shop-note{white-space:pre-wrap;color:inherit;margin-top:3px}
.shop-actions{display:flex;flex-wrap:wrap;justify-content:end;gap:5px}
.shop-actions button{min-height:38px;white-space:nowrap}
.appearance-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:6px 12px}
.appearance-grid label{min-width:0}
.color-pair{display:flex;align-items:center;gap:5px}
.color-pair input[type=color]{width:40px;padding:3px;flex:none}
.color-pair input[type=text]{min-width:0;width:100%}
.delete-warning{border-inline-start:3px solid var(--error-color,#b00020);padding-inline-start:8px}
@media(max-width:500px){.shop-row{grid-template-columns:22px minmax(0,1fr)}.shop-actions{grid-column:2;justify-content:start}}
.shop-row.shop-open{grid-template-columns:26px minmax(0,1fr);align-items:start;padding:9px 4px 8px;gap:3px 6px}
.shop-open .shop-actions{grid-column:2;display:grid;grid-template-columns:minmax(34px,1fr) minmax(48px,1fr) minmax(44px,1fr);align-items:center;justify-items:center;gap:3px;width:100%}
.shop-open .shop-qty{position:static;justify-self:start;min-width:34px;min-height:34px;padding:0 5px;font-size:22px;font-variant-numeric:tabular-nums;box-sizing:border-box}
.shop-open .shop-actions button{display:inline-grid;place-items:center;min-height:44px;width:44px;padding:0;border-radius:12px}
.shop-open .shop-actions .shop-check{height:48px;width:48px}
.shop-open .shop-actions .shop-check ha-icon{width:30px;height:30px;--mdc-icon-size:30px}
.shop-open .shop-actions .shop-part ha-icon{width:22px;height:22px;--mdc-icon-size:22px}
.shop-open .shop-actions .shop-part{justify-self:end}
.shop-open .shop-actions button:focus-visible{outline:2px solid var(--primary-color);outline-offset:1px}
@media(max-width:420px){.shop-open .shop-actions{grid-column:1/-1}.shop-open .shop-qty{margin-inline-start:32px}}
`;
const ALPHA_STOCK_CSS="dialog.stock-editor{width:min(650px,94vw);max-height:88dvh}.stock-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,82px),1fr));gap:6px;margin:6px 0 12px}.stock-tiles .tile,.stock-tiles .tile:not(.active){width:100%;height:auto;min-height:54px;padding:5px 4px;box-sizing:border-box;line-height:1.15;overflow-wrap:anywhere}.stock-tiles .tile ha-icon{--mdc-icon-size:20px}.stock-tiles .tile .ref-icon{width:20px;height:20px}.stock-tiles .tile .ref-emoji{font-size:15px;line-height:20px}.stock-tiles .tile:focus-visible{outline:2px solid var(--primary-color,#1680aa);outline-offset:-2px}.stock-tiles .stock-location,.stock-tiles .stock-location:not(.active){min-height:46px;padding:5px}.stock-tiles .stock-incoming-tile,.stock-tiles .stock-incoming-tile:not(.active){min-height:69px}.stock-incoming-tile .meta{font-size:11px;color:inherit}.stock-tiles p{grid-column:1/-1}.stock-selection{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0}.stock-selection[hidden],.stock-picker[hidden],.stock-fields[hidden]{display:none}.stock-fields details{margin-top:8px}.stock-fields summary{cursor:pointer}.stock-picker .crumbs{margin:6px 0}@media(max-width:500px){.stock-tiles{grid-template-columns:repeat(3,minmax(0,1fr))}}";
class EinkaufAlphaPanel extends HTMLElement {
  constructor() {
    super(); this.attachShadow({mode:'open'}); this.state=null; this.page='catalog'; this.path=[];
    this.busy=false; this.query=''; this.holding=new Map(); this.selected=null;
    this.override=undefined; this.listStore=undefined; this.showLater=false; this.laterDate=null; this.reference={articles:{},groups:{},style:{},layout:[]};
  }
  set panel(value){this._panel=value;this.syncVersion();}
  syncVersion(){
    const label=this.shadowRoot.querySelector('.alpha-version'), v=this._panel?.config?.version;
    if(label)label.textContent=typeof v==='string'&&v?'Alpha '+v:'Alpha';
  }
  set hass(v) { this._hass=v; if(this.isConnected && !this.initial && v) this.start(); }
  connectedCallback(){
    if(!this.initial){this.render();if(this._hass)this.start();}
    else if(this._hass){this.resumeSync();void this.subscribeSync();}
    this.onAlphaVisibility??=()=>{if(!document.hidden)this.resumeSync();};
    document.addEventListener('visibilitychange',this.onAlphaVisibility);
  }
  disconnectedCallback(){
    this.inlineResize?.disconnect();
    clearTimeout(this.refresh);clearTimeout(this.syncTimer);clearTimeout(this.stockReadyTimer);
    this.readEpoch=(this.readEpoch||0)+1;
    document.removeEventListener('visibilitychange',this.onAlphaVisibility);
    const sub=this.syncSubscription;this.syncSubscription=null;
    if(sub?.unsubscribe)void sub.unsubscribe().catch(()=>{});
  }
  start(){this.initial=true;void this.load();void this.subscribeSync();this.scheduleSync();}
  async subscribeSync(){
    const connection=this._hass?.connection;
    if(this.syncSubscription||!this.isConnected||!connection?.subscribeEvents)return;
    const token={};this.syncSubscription=token;
    try{
      const unsubscribe=await connection.subscribeEvents(()=>void this.resumeSync(),'einkauf_alpha_updated');
      if(this.syncSubscription!==token||!this.isConnected){await unsubscribe();return;}
      token.unsubscribe=unsubscribe;
    }catch{if(this.syncSubscription===token)this.syncSubscription=null;}
  }
  scheduleSync(){
    clearTimeout(this.syncTimer);
    if(this.isConnected)this.syncTimer=setTimeout(()=>void this.resumeSync(),3000);
  }
  async resumeSync(){
    try{if(this._hass&&!document.hidden)await this.syncFromServer();}
    finally{this.scheduleSync();}
  }
  async syncFromServer(){
    if(this.busy||this.polling||this.loading)return;
    const epoch=this.readEpoch;
    this.polling=true;
    try{
      const data=await this._hass.callWS({type:'einkauf_alpha/state',include_reference:!this.state});
      if(!this.isConnected||this.busy||this.loading||this.readEpoch!==epoch)return;
      const signature=this.stateSignature(data);
      if(signature!==this.syncSignature||this.error){
        this.applyState(data,signature);
        this.syncRedraw=true;
      }
      const focused=this.shadowRoot.activeElement;
      if(this.renderedDate!==undefined&&this.renderedDate!==this.today())this.syncRedraw=true;
      if(this.syncRedraw&&!this.shadowRoot.querySelector('dialog')?.open&&!focused?.matches('input,textarea,select')){
        this.syncRedraw=false;this.draw();
      }
    }catch{/* Keep the visible list on connection loss; the next poll retries. */}
    finally{this.polling=false;}
  }
  stateSignature(data){const {reference,...state}=data;return JSON.stringify(state);}
  applyState(data,signature=this.stateSignature(data)){
    const {reference,...state}=data;
    this.state=state;
    if(reference?.articles&&reference?.groups)this.reference=reference;
    this.syncSignature=signature;this.error='';
  }
  async load(){
    const epoch=this.readEpoch=(this.readEpoch||0)+1;
    this.loading=epoch;
    try{
      const data=await this._hass.callWS({type:'einkauf_alpha/state'});
      if(this.readEpoch===epoch){this.applyState(data);this.syncRedraw=false;}
    }catch(e){if(this.readEpoch===epoch)this.error=e.message||'Die Alpha-Datenbank ist nicht erreichbar.';}
    finally{if(this.loading===epoch)this.loading=0;}
    if(this.readEpoch===epoch&&this.isConnected)this.draw();
  }
  async change(data,onResult){
    if(this.busy)return false;
    this.busy=true;this.draw();
    try {const result=await this._hass.callWS({type:'einkauf_alpha/change',data});
      if((data.action==='complete'||data.action==='complete_qty')&&this.undoSeconds>0)this.holding.set(result?.completed_id||data.id,Date.now()+this.undoSeconds*1000);
      if(data.action==='undo')this.holding.delete(data.id);
      await this.load();onResult?.(result);return true;
    } catch(e){this.error=e.message||'Nicht gespeichert.';return false;}
    finally{this.busy=false;this.draw();}
  }
  el(tag,txt){let e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e;}
  btn(txt,fn,cls){let b=this.el('button',txt);b.type='button';b.onclick=fn;if(cls)b.className=cls;return b;}
  styles(){return ':host{display:block;color:var(--primary-text-color);font:inherit}main{max-width:1180px;margin:auto;padding:16px 14px 28px}header{display:flex;align-items:center;gap:12px;flex-wrap:wrap}h1{font-size:clamp(20px,4vw,27px);margin:0}nav,.toolbar,.crumbs{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}.badge{background:#ffdfb4;color:#462708;padding:4px 9px;border-radius:20px;font-size:12px}button,input,select{font:inherit;color:inherit}button{border:1px solid var(--divider-color,#707070);border-radius:16px;min-height:44px;background:var(--ha-card-background,var(--card-background-color,#fff));padding:6px 10px;cursor:pointer}button.active{background:var(--primary-color,#0c6998);color:var(--text-primary-color,#fff);border-color:transparent}button:disabled{opacity:.55;cursor:default}input,select{box-sizing:border-box;min-height:44px;border:1px solid var(--divider-color,#777);background:var(--ha-card-background,var(--card-background-color,#fff));border-radius:12px;padding:8px 10px;max-width:100%}.columns{display:grid;grid-template-columns:minmax(0,1fr) minmax(110px,25%);gap:10px;align-items:start}.columns>*{min-width:0}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(93px,1fr));gap:5px}.tile{position:relative;display:flex;justify-content:center;align-items:center;gap:4px;flex-direction:column;min-width:0;height:62px;min-height:62px;padding:3px 4px;overflow-wrap:anywhere;line-height:1.04;font-size:12px;border-radius:14px;background:var(--ha-card-background,var(--card-background-color,#fff));text-align:center}.layout-gap{height:0}.layout-divider{grid-column:1/-1;width:100%;margin:1px 0;border:0;border-top:1px solid var(--divider-color,#aaa)}.tile:not(.active){border-radius:12px;padding:6px 4px 3px;gap:1px;font-size:clamp(10px,2.8vw,13px)}.tile .ref-icon{width:24px;height:24px;object-fit:contain;flex:none}.tile .ref-emoji{font-size:16px;line-height:24px}.tile .ref-combo{display:flex;align-items:center;gap:2px}.tile .ref-combo span{font-size:10px}.tile:not(.active)>span:last-of-type{overflow-wrap:anywhere;line-height:1.12;font-weight:500}.tile ha-icon{--mdc-icon-size:24px;flex:none}.tile span{display:block;max-width:100%}.tile.picked{outline:2px solid var(--primary-color,#1680aa);outline-offset:-2px}.tile.on:not(.picked){background:color-mix(in srgb,var(--primary-color,#1680aa) 14%,var(--ha-card-background,var(--card-background-color,#fff)))}.count{position:absolute;right:4px;bottom:3px;border-radius:999px;background:var(--primary-color,#1680aa);color:white;min-width:15px;padding:1px 2px;font-size:10px}.stores{display:grid;gap:5px}.stores .tile{width:100%}.side{position:sticky;top:8px}.side .primary{width:100%;margin:6px 0}.row{display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid var(--divider-color,#aaa);padding:8px 0}.meta{display:block;font-size:12px;color:var(--secondary-text-color,#777);overflow-wrap:anywhere}.done strong{text-decoration:line-through}dialog{border:1px solid var(--divider-color,#aaa);border-radius:18px;background:var(--card-background-color,#fff);color:inherit;width:min(460px,90vw);box-sizing:border-box}dialog::backdrop{background:#0007}label{display:grid;gap:5px;margin:9px 0}dialog{max-height:90vh;overflow:auto}.clear-list{margin-top:8px;min-height:34px}.qty-wrap{display:grid;grid-template-columns:clamp(20px,23%,33px) minmax(0,1fr) clamp(20px,23%,33px);gap:2px;align-items:stretch;min-width:0}.qty-wrap>.tile{width:100%;border-radius:8px}.qty-wrap>button:not(.tile){padding:0;font-weight:650;font-size:17px;border-radius:8px}dialog.wide-editor{width:min(720px,94vw)}.editor-columns{display:grid;grid-template-columns:minmax(0,1fr) minmax(88px,24%);gap:14px;align-items:start}.editor-columns>div,.editor-columns>aside{min-width:0}.editor-columns h3,.icon-picker h3{margin:8px 0;font-size:13px}.editor-columns .stores .tile{min-height:44px;height:44px}.editor-columns .icon-grid{max-height:166px;grid-template-columns:repeat(auto-fit,minmax(55px,1fr))}@media(max-width:500px){.editor-columns{gap:7px}}.icon-picker{margin:8px 0}.icon-picker summary{cursor:pointer}.icon-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;max-height:225px;overflow:auto;margin-top:8px}.icon-picker input{width:100%;margin-top:8px}.icon-chosen{display:flex;align-items:center;gap:6px;min-height:24px}.icon-chosen .ref-icon{width:22px;height:22px}form footer{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}#err{color:var(--error-color,#b00020)}h2{font-size:16px;margin:5px 0 8px}input[type=search]{width:100%}.small{font-size:12px;padding:4px 8px}.side p{margin:8px 0}.group-name{font-weight:600}.selected{overflow-wrap:anywhere}@media(min-width:650px){.grid{grid-template-columns:repeat(5,minmax(0,1fr))}.tile:not(.active){border-radius:22px;background:#222529;color:#f1eee8}.tile.on:not(.picked):not(.active){background:color-mix(in srgb,var(--primary-color,#1680aa) 28%,#222529)}}@media(max-width:500px){main{padding:10px 8px 20px}.columns{grid-template-columns:minmax(0,1fr) minmax(84px,24%);gap:7px}.grid{grid-template-columns:repeat(3,minmax(0,1fr))}.tile{font-size:11px}.side button:not(.tile){padding-inline:3px;font-size:11px}}';}
  render(){
    this.shadowRoot.innerHTML='<style>'+this.styles()+(LIVE_CARD_CSS+SHOP_LAYOUT_CSS)+ALPHA_EXTRA_CSS+ALPHA_STOCK_CSS+'</style><main class="alpha5"><header><h1>Einkaufsliste 1.1</h1><span class="badge alpha-version">Alpha</span><a class="alpha-update" href="'+ALPHA_MARKETPLACE+'" title="Einkaufsliste im Home-Assistant-Marketplace öffnen">Update</a></header><nav></nav><div id="err" role="status"></div><section></section><dialog></dialog></main>';
    this.syncVersion();
    const update=this.shadowRoot.querySelector('.alpha-update');
    if(update)update.onclick=e=>{
      if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      if(this.openingUpdate)return;
      this.openingUpdate=true;
      void this.openUpdate(()=>location.assign(ALPHA_MARKETPLACE)).finally(()=>{this.openingUpdate=false;});
    };
    this.draw();
  }
  async openUpdate(fallback){
    try{
      const hass=this._hass;
      const list=await hass.callWS({type:'marketplace/repositories/list'});
      const repo=list.find(r=>r.full_name?.toLowerCase()==='xc1x/cncb_beta'&&r.category==='integration'&&r.installed);
      if(repo){
        const info=await hass.callWS({type:'marketplace/repository/info',repository_id:repo.id});
        const eid=info?.update_entity_id;
        const state=/^update\.[a-z0-9_]+$/.test(eid||'')?this._hass.states?.[eid]:null;
        if(state&&(state.state==='on'||(info.pending_upgrade&&state.state==='off'))){
          this.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId:eid},bubbles:true,composed:true}));
          return;
        }
      }
    }catch{ /* Older or unconfigured Marketplace: retain its normal route. */ }
    fallback();
  }
  norm(v){return (v||'').normalize('NFC').trim().toLocaleLowerCase('de');}
  meta(a){return this.reference.articles[a.name]||this.reference.articles[this.norm(a.name)]||{};}
  articlePath(a){
    const ref=this.meta(a), path=[a.category,...(a.subgroup||'').split(' / ').filter(Boolean)];
    if(a.catalog_edited)return path;
    const source=Array.isArray(ref.path)&&ref.path[0]===a.category&&path.every((p,i)=>ref.path[i]===p)?ref.path:path;
    const deeper={'Backzutaten / Mandeln':'Mandeln','Backzutaten / Nüsse':'Nüsse'};
    if(source.length===2&&deeper[source.join(' / ')]){
      const n=this.norm(a.name);
      if(n.startsWith('gehackt')||n.startsWith('gemahlen'))return [...source,'Gehackt oder gemahlen'];
      if(n.startsWith('gehobelt')||n.startsWith('ganz'))return [...source,'Gehobelt oder ganz'];
    }
    return source;
  }
  groupName(path){return this.state.group_meta?.[path.join(' / ')]?.name||path.at(-1);}
  iconForGroup(path,ignoreOverride=false){const k=path.join(' / ');const chosen=this.state.group_meta?.[k]?.icon;if(!ignoreOverride&&chosen)return chosen;const g=this.reference.groups[k]||this.reference.groups[this.norm(k)];return (typeof g==='string'?g:g?.icon)||this.foodSuggestions(this.groupName(path),'','',this.standardIcons())[0]?.icon||'mdi:folder-outline';}
  get appearance(){return this.state?.settings?.appearance||{};}
  get stores(){return ALPHA_STORES.map(([id,name,icon])=>[id,name,this.appearance.storeIcons?.[id??'egal']||icon]);}
  storeTint(el,id){
    const color=this.appearance.storeColors?.[id??'egal'];
    if(ALPHA_COLOR.test(color||'')){el.className+=' store-tint';el.setAttribute('style','--alpha-store:'+color);}
    return el;
  }
  applyAppearance(main){
    if(!main)return;
    const css=[];
    for(const [key,name] of Object.entries({buttonColor:'button',textColor:'text',badgeColor:'badge',badgeTextColor:'badge-text'})){
      const color=this.appearance[key],valid=ALPHA_COLOR.test(color||'');
      if(valid)css.push('--alpha-'+name+':'+color);
      if(name==='button'||name==='text')main.toggleAttribute('data-'+name+'-color',valid);
    }
    main.setAttribute('style',css.join(';'));
  }
  storeName(v){return this.stores.find(([id])=>id===v)?.[1]||'Egal';}
  pick(id){if(this.selected!==id)this.override=undefined;this.selected=id;this.draw();}
  liveTile(name,icon,fn,opts={}){
    const card=this.el('ha-card');card.className='ep-live-card';card.setAttribute(opts.article?'data-article':'data-category','');
    if(opts.count)card.setAttribute('data-count','');if(opts.selected)card.setAttribute('data-selected','');
    if(opts.disabled)card.setAttribute('data-disabled','');if(opts.pressed)card.setAttribute('data-pressed','');
    const grid=this.el('div');grid.id='container';const label=this.el('div');label.id='label';label.setAttribute('aria-hidden','true');
    if(icon){const art=this.iconNode(icon);if(art){if(art.className==='ref-icon'){const raw=icon.startsWith('motif:')?this.motifIndex.get(icon)?.raw:icon;const svg=new DOMParser().parseFromString(raw,'text/html').querySelector('svg');if(svg){for(const k of ['width','height'])if(/^\d+$/.test(svg.getAttribute(k)||''))art.setAttribute(k,svg.getAttribute(k));}}label.append(art);}}
    const n=this.el('div');n.id='name';const b=this.btn(name,fn,'ep-live-name');b.setAttribute('aria-label',name);if(opts.disabled)b.disabled=true;if(opts.selected||opts.pressed!==undefined)b.setAttribute('aria-pressed',String(opts.selected||opts.pressed));
    if(opts.onHold)this.bindHold(b,fn,opts.onHold);
    n.append(b);grid.append(label,n);
    if(opts.article){for(const [id,control] of [['links',opts.minus],['rechts',opts.plus]]){const side=this.el('div');side.id=id;side.append(control);grid.append(side);}}
    if(opts.count){
      const count=this.el('div');count.id='menge';
      count.title='Noch offen: '+opts.count;
      count.setAttribute('aria-label',count.title);count.append(this.el('span',opts.count));grid.append(count);
    }
    if(opts.planned){
      const late=this.el('span',String(opts.planned));late.className='later-tag';
      late.title='Für später: '+opts.planned;late.setAttribute('aria-label',late.title);grid.append(late);
    }
    card.append(grid);return card;
  }
  bindHold(b,tap,hold){
    let press=null, suppressUntil=0;
    b.onpointerdown=e=>{if(e.isPrimary!==false&&e.button===0)press={id:e.pointerId,x:e.clientX,y:e.clientY,at:Date.now()};};
    b.onpointermove=e=>{if(press&&press.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12)press=null;};
    b.onpointercancel=b.onpointerleave=()=>{press=null;};
    b.oncontextmenu=e=>e.preventDefault();
    b.onpointerup=e=>{
      if(!press||press.id!==e.pointerId)return;
      const elapsed=Date.now()-press.at;press=null;
      if(elapsed>=550){suppressUntil=Date.now()+800;e.preventDefault();return hold();}
    };
    b.onclick=e=>{if(e?.detail&&Date.now()<suppressUntil)return;return tap();};
  }
  tile(name,icon,fn,mods='',count=0){
    const b=this.btn('',fn,'tile '+mods);b.setAttribute('aria-label',name);
    if(icon){const art=this.iconNode(icon);if(art)b.append(art);}
    b.append(this.el('span',name));if(count){const badge=this.el('small',count);badge.className='count';b.append(badge);}
    return b;
  }
  iconChoices(){
    if(this.cachedIconRef===this.reference&&this.cachedIconChoices)return this.cachedIconChoices;
    const matches=new Map();
    const add=(name,raw,tags=[])=>{
      if(typeof raw!=='string'||!raw||/^mdi:/.test(raw))return;
      // The persisted token cannot embed HTML. Resolve it only against the existing trusted live reference.
      let h=2166136261,j=5381;for(const c of raw){h=Math.imul(h^c.codePointAt(0),16777619)>>>0;j=(Math.imul(j,33)^c.codePointAt(0))>>>0;}
      const icon='motif:'+h.toString(16)+'-'+j.toString(16);
      const prior=matches.get(icon);
      if(prior){if(prior.raw===raw)prior.tags.push(name,...tags);return;}
      matches.set(icon,{icon,name,raw,tags:[...tags]});
    };
    for(const [name,v] of Object.entries(this.reference.articles||{})){
      const tags=[...(v.path||[])];
      if(/wasser|kefir|wein|öl|malz/.test(this.norm(name)))tags.push('Flasche');
      if(/steak|rind|schwein|hähnchen|hack|pute/.test(this.norm(name)))tags.push('Fleisch');
      add(v.canonical||name,v.icon,tags);
    }
    for(const [name,v] of Object.entries(this.reference.groups||{}))add(name.split(' / ').at(-1),typeof v==='string'?v:v.icon,name.split(' / '));
    for(const [name,raw,tags] of [
      ['Bierflasche','🍺',['Bier','Flasche','Getränke']],['Weinflasche','🍷',['Wein','Flasche','Likör','Getränke']],
      ['Sektflasche','🍾',['Sekt','Flasche','Getränke']],['Fleisch','🥩',['Rind','Steak','Hackfleisch','Fleisch']],
      ['Geflügel','🍗',['Hähnchen','Pute','Fleisch']],['Frischmilch','🥛',['Milch','Flasche','Getränke']],
      ['Getränkedose','🥫',['Dose','Konserve','Bier','Cola']],['Saftkarton','🧃',['Flasche','Saft','Multisaft','Getränke']],
    ])add(name,raw,tags);
    this.cachedIconRef=this.reference;
    this.cachedIconChoices=[...matches.values(),...EINKAUF_ALPHA_FOOD_ICONS];
    this.motifIndex=matches;
    return this.cachedIconChoices;
  }
  standardIcons(){return EINKAUF_ALPHA_FOOD_ICONS;}
  articleIcon(a){
    return a.icon||this.meta(a).icon||this.foodSuggestions(a.name,a.category,a.subgroup,this.standardIcons())[0]?.icon||'mdi:tag-outline';
  }
  iconNode(icon){
    if(typeof icon!=='string')return null;
    if(icon.startsWith('motif:')){this.iconChoices();return this.iconNode(this.motifIndex.get(icon)?.raw);}
    if(ALPHA_ICON.test(icon)){const i=this.el('ha-icon');i.setAttribute('icon',icon);i.setAttribute('aria-hidden','true');return i;}
    if(icon.startsWith('<')){
      const doc=new DOMParser().parseFromString(icon,'text/html'),svg=doc.querySelector('svg');
      if(!svg)return null;
      const i=this.el('img');i.className='ref-icon';i.alt='';i.setAttribute('aria-hidden','true');
      i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
      const extra=(doc.body.textContent||'').trim();
      if(!extra)return i;
      const wrap=this.el('span');wrap.className='ref-combo';wrap.setAttribute('aria-hidden','true');wrap.append(i,this.el('span',extra));return wrap;
    }
    const e=this.el('span',icon);e.className='ref-emoji';e.setAttribute('aria-hidden','true');return e;
  }
  draw(){
    const root=this.shadowRoot,nav=root.querySelector('nav');if(!nav)return;
    this.applyAppearance(root.querySelector('main'));
    const show=(val)=>{this.page=val;this.query='';this.draw();};
    nav.replaceChildren(...[['catalog','Einkaufsliste'],['list','Im Laden'],['done','Schon gekauft'],['edit','Katalog bearbeiten'],['settings','Einstellungen'],...(this.state?.stock?[['stock','Lager']]:[])].map(([key,title])=>{
      const b=this.btn(title,()=>key==='settings'?this.settings():show(key),this.page===key?'active':'');b.setAttribute('aria-pressed',String(this.page===key));return b;
    }));
    root.querySelector('#err').textContent=this.error||'';
    this.inlineResize?.disconnect();this.inlineResize=null;
    const out=root.querySelector('section');out.replaceChildren();
    if(!this.state){out.append(this.btn(this.error?'Neu laden':'Lädt …',()=>this.load()));return;}
    this.renderedDate=this.today();
    if(this.page==='catalog'||this.page==='edit')this.catalog(out);else if(this.page==='stock')this.inventory(out);else this.shopping(out);
    clearTimeout(this.refresh);clearTimeout(this.stockReadyTimer);
    const stockDeadline=this.state.stock?.incoming?.filter(x=>!x.ready).map(x=>Date.parse(x.ready_at)).filter(x=>x>Date.now());
    if(stockDeadline?.length)this.stockReadyTimer=setTimeout(()=>void this.resumeSync(),Math.min(2147483647,Math.min(...stockDeadline)-Date.now()+80));
    const now=Date.now(); for(const [id,until] of this.holding)if(until<=now)this.holding.delete(id);
    const pending=[...this.holding.values(),...this.state.shopping.map(x=>this.holdUntil(x)),Date.parse(this.state.recent_clear?.expires_at)].filter(x=>x>now);if(pending.length)this.refresh=setTimeout(()=>this.draw(),Math.min(...pending)-now+20);
  }
  columns(out){
    const c=this.el('div'),left=this.el('div'),side=this.el('aside');
    c.className='columns';side.className='side';c.append(left,side);out.append(c);return [left,side];
  }
  catalogEntries(path,query=''){
    const depth=path.length,q=this.norm(query),groups=new Map(),items=[];
    const match=p=>path.every((v,i)=>p[i]===v);
    for(const a of this.state.catalog){
      const p=this.articlePath(a);
      if(q){if(this.norm(a.name+' '+p.map((_,i)=>this.groupName(p.slice(0,i+1))).join(' ')).includes(q))items.push(a);continue;}
      if(!match(p))continue;
      if(p[depth]){const k=p[depth];if(!groups.has(k))groups.set(k,a.position);}else items.push(a);
    }
    if(!q)for(const key of Object.keys(this.state.group_meta||{})){
      const p=key.split(' / ');if(p.length>depth&&match(p)&&!groups.has(p[depth]))groups.set(p[depth],Number.MAX_SAFE_INTEGER);
    }
    const marks=q?[]:(this.reference.layout||[]).filter(m=>['neue_zeile','trennlinie'].includes(m.kind)&&m.path.join(' / ')===path.join(' / '));
    const ordered=[...Array.from(groups,([key,position])=>({name:this.groupName([...path,key]),key,position,group:true})),...items,...marks].sort((a,b)=>a.position-b.position);
    const order=q?null:this.state.display_order?.[path.join(' / ')];
    if(!Array.isArray(order))return ordered;
    const ranks=new Map(order.map((id,i)=>[id,i]));
    const movable=ordered.filter(a=>this.orderId(a));
    movable.sort((a,b)=>(ranks.get(this.orderId(a))??Infinity)-(ranks.get(this.orderId(b))??Infinity));
    let n=0;return ordered.map(a=>this.orderId(a)?movable[n++]:a);
  }
  shoppingBadges(ids, date=this.today()){
    let count=0, planned=0;
    for(const x of this.state.shopping){
      if(x.complete||!ids.has(x.article_id))continue;
      if(x.buy_from&&x.buy_from>date){
        planned+=Number(x.qty)||0;
      }else count+=Number(x.qty)||0;
    }
    return {count, planned};
  }
  groupBadges(path,date){
    const members=new Set(this.state.catalog.filter(a=>{const p=this.articlePath(a);return path.every((v,i)=>p[i]===v);}).map(a=>a.id));
    return this.shoppingBadges(members,date);
  }
  groupQuantity(path){return this.groupBadges(path).count;}
  orderId(a){return a.group?'g:'+a.key:a.id?'a:'+a.id:null;}
  catalog(out){
    const editing=this.page==='edit';
    const [main,side]=this.columns(out);if(!editing)main.parentElement?.classList.add('alpha-inline-columns');main.append(this.el('h2',editing?'Artikel pflegen':'Artikel auswählen'));
    const search=this.el('input');search.type='search';search.placeholder='Artikel suchen';search.setAttribute('aria-label','Artikel suchen');search.value=this.query;main.append(search);
    const crumbs=this.el('div');crumbs.className='crumbs';main.append(crumbs);
    const grid=this.el('div');grid.className='grid catalog-grid';main.append(grid);
    const fill=()=>{
      crumbs.replaceChildren();if(this.path.length||this.query){
        crumbs.append(this.btn('Übersicht',()=>{this.path=[];this.query='';this.draw();},'small'));
        if(editing)for(let i=0;i<this.path.length;i++)crumbs.append(this.btn(this.groupName(this.path.slice(0,i+1)),()=>{this.path=this.path.slice(0,i+1);this.query='';this.draw();},'small'));
      }
      grid.replaceChildren();
      const ordered=this.catalogEntries(this.path,this.query);
      if(!editing){
        const makeTile=(a,parent)=>this.inlineCatalogTile(a,parent);
        if(this.query)ordered.filter(a=>a.id).forEach(a=>grid.append(makeTile(a,[])));
        else this.inlineCatalogGrid(grid,makeTile);
        if(!ordered.length&&!this.path.length)grid.append(this.el('p','Keine Artikel gefunden.'));
        return;
      }
      for(const a of ordered){
        if(a.group){const path=[...this.path,a.key];grid.append(this.liveTile(a.name,this.iconForGroup(path),()=>{this.path=path;this.draw();}));}
        else if(a.id)grid.append(this.liveTile(a.name,this.articleIcon(a),()=>this.edit(a),{selected:this.selected===a.id}));
      }
      if(!ordered.length)grid.append(this.el('p','Keine Artikel gefunden.'));
    };
    search.oninput=()=>{this.query=search.value;fill();};fill();
    if(editing){
      side.append(this.el('h2','Katalog'),this.btn('+ Neuer Artikel',()=>this.edit(null),'active primary'));
      side.append(this.btn(this.path.length?'+ Neue Untergruppe':'+ Neue Gruppe',()=>this.editGroup(this.path,false),'primary'));
      if(this.path.length)side.append(this.btn('Diese Gruppe bearbeiten',()=>this.editGroup(this.path,true),'primary'));
      side.append(this.btn('Anordnung bearbeiten',()=>this.arrange(this.path),'primary'));
      const m=this.el('p','Gruppe öffnen, um sie zu bearbeiten. Artikel direkt antippen.');m.className='meta';side.append(m);return;
    }
    const a=this.state.catalog.find(x=>x.id===this.selected);
    side.append(this.el('h2','Läden'));
    const storeGrid=this.el('div');storeGrid.className='stores catalog-stores';side.append(storeGrid);
    const effective=a?(this.override===undefined?a.default_store||null:this.override):undefined;
    for(const [id,name,icon] of this.stores){
      storeGrid.append(this.storeTint(this.liveTile(name,icon,()=>{this.override=id;this.draw();},{pressed:effective===id,disabled:!a||this.busy}),id));
    }
    if(!a){const m=this.el('p','Erst einen Artikel wählen.');m.className='meta';side.append(m,this.btn('+ Freitext',()=>this.add(null),'primary'));return;}
    const name=this.el('p',a.name);name.className='selected';side.append(name);
    side.append(this.btn('Menge / Details',()=>this.add(a),'primary'));
    side.append(this.btn('Kaufhistorie',()=>this.showPurchaseInsight(a),'small'));
    const def=this.el('p',a.default_store?'Standard: '+this.storeName(a.default_store):'Kein Standardladen');def.className='meta';side.append(def);
    if(this.override!==undefined)side.append(this.btn('Standard für diesen Einkauf',()=>{this.override=undefined;this.draw();},'primary'));
    const pref=this.el('details');pref.append(this.el('summary','Standardladen ändern'));
    const opts=this.storeSelect(a.default_store,'Kein Standardladen');opts.setAttribute('aria-label','Standardladen');pref.append(opts);
    const save=this.btn('Standard speichern',async()=>{
      const next=opts.value||null;
      if(await this.change({action:'catalog_set_store',article_id:a.id,default_store:next})){this.override=undefined;this.draw();}
    },'primary');save.disabled=this.busy;pref.append(save);side.append(pref);
  }
  inlineCatalogTile(a,parent){
    if(a.group){
      const path=[...parent,a.key], active=path.every((part,i)=>this.path[i]===part);
      return this.liveTile(a.name,this.iconForGroup(path),()=>{this.path=active?parent:path;this.query='';this.draw();},{...this.groupBadges(path),pressed:active});
    }
    const selected=this.selected===a.id, store=selected&&this.override!==undefined?this.override:a.default_store||null;
    const minus=this.btn('-',()=>this.qty(a,-1),'ep-qty'), plus=this.btn('+',()=>this.qty(a,1),'ep-qty');
    minus.setAttribute('aria-label',a.name+': eine Einheit weniger');plus.setAttribute('aria-label',a.name+': eine Einheit mehr');
    minus.title='Ein Stück weniger: '+a.name;plus.title='Ein Stück mehr: '+a.name;
    const date=this.today(), n=this.state.shopping.reduce((all,x)=>all+(!x.complete&&x.article_id===a.id&&(x.store||null)===store&&(!x.buy_from||x.buy_from<=date)?x.qty:0),0);
    minus.disabled=this.busy||!n;plus.disabled=this.busy;
    return this.liveTile(a.name,this.articleIcon(a),()=>this.qty(a,1),{article:true,selected,...this.shoppingBadges(new Set([a.id]),date),minus,plus,onHold:()=>this.qty(a,0)});
  }
  inlineCatalogGrid(grid,makeTile){
    this.inlineResize?.disconnect();this.inlineResize=null;
    const entries=this.catalogEntries([]).filter(a=>a.group||a.id),top=entries.map(a=>makeTile(a,[]));
    const selected=entries.findIndex(a=>a.group&&a.key===this.path[0]);
    if(selected<0){grid.replaceChildren(...top);return;}
    const frame=this.el('section');frame.className='category-inline';frame.setAttribute('aria-label',this.groupName(this.path));
    const title=this.el('div');title.className='category-inline-toolbar';
    if(this.path.length>1)title.append(this.btn('Zurück',()=>{this.path=this.path.slice(0,-1);this.draw();},'small'));
    title.append(this.el('strong',this.groupName(this.path)));frame.append(title);
    const inner=this.el('div');inner.className='category-inline-grid';
    const revealed=this.catalogEntries(this.path).filter(a=>a.group||a.id);
    for(const a of revealed)inner.append(makeTile(a,this.path));
    if(!revealed.length)inner.append(this.el('p','Keine Artikel gefunden.'));
    const count=Math.max(1,revealed.length);inner.style?.setProperty('max-width','min(100%, '+(count*SHOP_TILE_MAX+(count-1)*SHOP_TILE_GAP)+'px)');
    frame.append(inner);
    let lastWidth=-1;
    const place=()=>{
      const width=grid.clientWidth||0;if(width===lastWidth)return;lastWidth=width;
      const cols=width?Math.max(1,Math.floor((width+SHOP_TILE_GAP)/(SHOP_TILE_MIN+SHOP_TILE_GAP))):3;
      const after=Math.min(top.length,Math.ceil((selected+1)/cols)*cols);
      grid.replaceChildren(...top.slice(0,after),frame,...top.slice(after));
    };
    place();
    if(typeof ResizeObserver==="function"){this.inlineResize=new ResizeObserver(place);this.inlineResize.observe(grid);}
  }
  storeSelect(value,empty){
    const s=this.el('select');const o=this.el('option',empty);o.value='';s.append(o);
    for(const [id,name] of this.stores){if(id===null)continue;const op=this.el('option',name);op.value=id;s.append(op);}
    s.value=value||'';return s;
  }
  shopping(out){
    const done=this.page==='done', now=Date.now(),date=this.today();
    const future=this.state.shopping.filter(x=>!x.complete&&x.buy_from&&x.buy_from>date);
    if(!done&&this.showLater){this.plannedShopping(out,future,date,now);return;}
    const [main,side]=this.columns(out);
    const matches=x=>this.listStore===undefined||(x.store||null)===this.listStore||(!x.store&&this.listStore!==null);
    const rows=this.state.shopping.filter(x=>matches(x)&&(done?x.complete&&x.trip_current===1:
      (!x.complete&&(!x.buy_from||x.buy_from<=date))||x.trip_current===1&&(this.holding.get(x.id)>now||this.holdUntil(x)>now)));
    main.append(this.el('h2',done?'Schon gekauft':'Im Laden'));
    if(!done)main.append(this.btn('Für später ('+future.length+')',()=>{this.showLater=true;this.laterDate=null;this.draw();},'small later-toggle'));
    if(!rows.length)main.append(this.el('p',done?'Noch nichts abgehakt.':'Hier ist nichts offen.'));
    for(const x of rows)main.append(this.shoppingRow(x,false));
    side.append(this.el('h2','Läden'));const g=this.el('div');g.className='stores';side.append(g);
    for(const [id,name,icon] of [[undefined,'Alle','mdi:view-list-outline'],...this.stores]){
      const b=this.tile(name,icon,()=>{this.listStore=id;this.draw();},this.listStore===id?'active':'');b.setAttribute('aria-pressed',String(this.listStore===id));g.append(id===undefined?b:this.storeTint(b,id));
    }
    side.append(this.btn('Aktualisieren',()=>this.load(),'primary'));
    const clear=this.btn('Liste leeren',()=>done?this.clearPurchased():this.clearList(),'small clear-list');
    clear.disabled=this.busy||(done?!rows.length:!this.state.shopping.some(x=>this.clearMatches(x,this.listScope(),date)));side.append(clear);
    if(!done)this.showClearUndo(main,now,false);
  }
  plannedDateLabel(date){return 'Ab '+date.split('-').reverse().join('.');}
  plannedShopping(out,future,today,now){
    if(this.laterDate&&this.laterDate<=today)this.laterDate=null;
    const date=this.laterDate;
    out.append(this.el('h2',date?this.plannedDateLabel(date):'Für später'));
    const nav=this.el('div');nav.className='toolbar';
    nav.append(this.btn('Zurück zum aktuellen Einkauf',()=>{this.showLater=false;this.laterDate=null;this.draw();},'small'));
    if(date)nav.append(this.btn('Zurück zur Terminübersicht',()=>{this.laterDate=null;this.draw();},'small'));
    out.append(nav);
    if(!date){
      const dates=[...new Set(future.map(x=>x.buy_from))].sort();
      const choices=this.el('div');choices.className='stores planned-dates';
      for(const day of dates)choices.append(this.btn(this.plannedDateLabel(day),()=>{this.laterDate=day;this.draw();},'small'));
      if(dates.length)out.append(choices);else out.append(this.el('p','Nichts für später geplant.'));
    }else{
      const rows=future.filter(x=>x.buy_from===date);
      for(const row of rows)out.append(this.shoppingRow(row,true));
      if(!rows.length)out.append(this.el('p','Für dieses Datum ist nichts geplant.'));
      const clear=this.btn('Liste leeren',()=>this.clearPlannedList(date),'small clear-list');
      clear.disabled=this.busy||!rows.length;out.append(clear);
    }
    this.showClearUndo(out,now,true,date);
  }
  clearPlannedList(date){
    if(date<=this.today())return;
    const count=this.state.shopping.filter(x=>!x.complete&&x.buy_from===date).length;
    if(!count)return;
    const f=this.form('Liste leeren ('+this.plannedDateLabel(date)+')?','Liste leeren');
    f.f.append(this.el('p',count+' '+(count===1?'Position':'Positionen')+' für dieses Datum entfernen?'));
    f.f.append(this.el('p','Der aktuelle Einkauf und andere Termine bleiben erhalten.'));
    f.save(()=>({action:'clear_open',scope:'all',planned_for:date}));f.show();
  }
  showClearUndo(out,now,planned,date=null){
    const last=this.state.recent_clear;
    if(!last||!(Date.parse(last.expires_at)>now))return;
    const day=last.scope.startsWith('planned:')?last.scope.slice(8):null;
    if(planned!==Boolean(day)||(date&&day!==date))return;
    const undo=this.btn('Leeren rückgängig',()=>this.change({action:'undo_clear',batch_id:last.batch_id}),'small');
    undo.disabled=this.busy;out.append(this.el('p',last.count+' entfernt ('+(day?this.plannedDateLabel(day):this.scopeLabel(last.scope))+').'),undo);
  }
  shoppingRow(x,later){
    const row=this.el('div');const open=!later&&!x.complete;row.className='row shop-row'+(x.complete?' done':open?' shop-open':'');
    const article=this.state.catalog.find(a=>a.id===x.article_id);
    const symbol=this.iconNode(article?this.articleIcon(article):this.foodSuggestions(x.name,'','',this.standardIcons())[0]?.icon||'mdi:tag-outline');
    row.append(symbol||this.el('span'));
    const copy=this.el('div');copy.className='shop-copy';
    const name=this.el('strong',x.name);
    if(open){const tile=this.btn('',()=>this.change({action:'complete',id:x.id}),'shop-name-action');tile.setAttribute('aria-label','Alles abhaken: '+x.name);tile.disabled=this.busy;tile.append(name);copy.append(tile);}else copy.append(name);
    const info=[x.store?this.storeName(x.store):'',x.needed_on?'Für '+x.needed_on:''].filter(Boolean).join(' · ');
    if(info){const m=this.el('small',info);m.className='meta';copy.append(m);}
    if(x.note){const note=this.el('small',x.note);note.className='meta shop-note';copy.append(note);}
    row.append(copy);
    const n=this.el('span',String(x.qty));n.className='shop-badge shop-qty';n.setAttribute('aria-label','Menge: '+x.qty);if(!open)row.append(n);
    if(!later){
      const actions=this.el('div');actions.className='shop-actions';
      const all=this.btn(x.complete?'Rückgängig':x.qty>1?'Alles':'Abhaken',()=>this.change({action:x.complete?'undo':'complete',id:x.id}),'small');
      all.setAttribute('aria-label',(x.complete?'Rückgängig':x.qty>1?'Alles abhaken':'Abhaken')+': '+x.name);all.disabled=this.busy;
      if(open){
        all.className='shop-check';all.title='Alles abhaken';all.textContent='';all.append(this.iconNode('mdi:check-bold'));const minus=this.btn('−',()=>this.change({action:'complete_qty',id:x.id,qty:1}),'shop-check');minus.setAttribute('aria-label','Ein Stück abhaken: '+x.name);minus.disabled=this.busy;actions.append(n,all);
        if(x.qty>1){
          const partial=this.btn('',()=>this.partialPurchase(x),'shop-part');partial.title='Teilmenge abhaken';partial.setAttribute('aria-label','Teilmenge');partial.disabled=this.busy;
          partial.append(this.iconNode('mdi:circle-half-full'));actions.append(partial);
        }
        actions.append(minus);
      }else actions.append(all);
      row.append(actions);
    }
    return row;
  }
  partialPurchase(x){
    const f=this.form('Teilmenge abhaken','Abhaken');
    f.f.append(this.el('p',x.name+' · '+x.qty+' offen'));
    const qty=f.input('Gekaufte Menge','number','1');
    qty.required=true;qty.min=1;qty.max=x.qty;qty.step=1;
    f.save(()=>({action:'complete_qty',id:x.id,qty:Number(qty.value)}));f.show();
  }
  clearPurchased(){
    const scope=this.listScope();
    const f=this.form('Gekaufte Artikel archivieren?','Liste leeren');
    f.f.append(this.el('p','Die gekauften Artikel für diesen Filter wandern in die Historie. Offene und geplante Artikel bleiben stehen.'));
    f.save(()=>({action:'clear_done',scope}));f.show();
  }
  get undoSeconds(){const s=this.state?.settings?.undo_delay;return Number.isInteger(s)&&s>=0&&s<=300?s:60;}
  holdUntil(x){return x.complete&&x.bought_at?Date.parse(x.bought_at)+this.undoSeconds*1000:0;}
  today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date());}
  listScope(){return this.listStore===undefined?'all':this.listStore===null?'egal':this.listStore;}
  clearMatches(x,scope,date){return !x.complete&&(!x.buy_from||x.buy_from<=date)&&(scope==='all'||(x.store||'egal')===scope);}
  scopeLabel(scope){return scope==='all'?'alle Läden':scope==='egal'?'ohne festen Laden':this.storeName(scope);}
  settings(){
    const f=this.form('Einstellungen','Speichern');
    const sec=f.input('Rückgängig-Zeit beim Abhaken (Sekunden)','number',String(this.undoSeconds));
    sec.min=0;sec.max=300;sec.step=1;sec.required=true;
    f.f.append(this.el('p','0 blendet die Position sofort aus. Unter „Schon gekauft“ kannst du sie trotzdem zurückholen.'));
    const grid=this.el('div');grid.className='appearance-grid';
    f.f.append(this.el('h3','Farben'),grid);
    const fields={},storeColors={},storeIcons={};
    const colorField=(where,label,value,fallback)=>{
      const pair=this.el('span');pair.className='color-pair';
      const hex=this.el('input');hex.type='text';hex.value=ALPHA_COLOR.test(value||'')?value:'';hex.placeholder='Standard';hex.maxLength=7;hex.pattern='#[0-9a-fA-F]{6}';
      hex.setAttribute('aria-label',label+' als Hexwert');
      const picker=this.el('input');picker.type='color';picker.value=hex.value||fallback;picker.setAttribute('aria-label',label+' auswählen');
      picker.oninput=()=>{hex.value=picker.value;};hex.oninput=()=>{if(ALPHA_COLOR.test(hex.value))picker.value=hex.value;};
      pair.append(picker,hex);f.field(label,pair,where);return hex;
    };
    for(const [key,[name,fallback]] of Object.entries(ALPHA_APPEARANCE_FIELDS))fields[key]=colorField(grid,name,this.appearance[key],fallback);
    f.f.append(this.el('h3','Läden'),this.el('p','Eigene Symbole zuerst separat in Home Assistant hinzufügen und nur mit Nutzungsrecht verwenden. Beispiel: mdi:cart-outline. Kein externes Icon-Paket ist enthalten.'));
    const shops=this.el('div');shops.className='appearance-grid';f.f.append(shops);
    for(const [id,name] of ALPHA_STORES){
      const key=id??'egal';
      storeColors[key]=colorField(shops,name+' · Farbe',this.appearance.storeColors?.[key],'#1680aa');
      const icon=f.input(name+' · Symbol','text',this.appearance.storeIcons?.[key]||'',shops);
      icon.placeholder=ALPHA_STORES.find(x=>x[0]===id)[2];icon.maxLength=120;
      icon.oninput=()=>icon.setCustomValidity(!icon.value||ALPHA_ICON.test(icon.value.trim())&&!icon.value.trim().startsWith('motif:')?'':'Bitte ein in Home Assistant installiertes Symbol im Format paket:name eingeben.');
      storeIcons[key]=icon;
    }
    f.f.append(this.btn('Farben und Symbole zurücksetzen',()=>{
      for(const field of [...Object.values(fields),...Object.values(storeColors),...Object.values(storeIcons)]){field.value='';field.setCustomValidity('');}
    },'small'));
    const values=inputs=>Object.fromEntries(Object.entries(inputs).filter(([,p])=>p.value.trim()).map(([k,p])=>[k,p.value.trim()]));
    f.save(()=>({action:'settings_save',undo_delay:Number(sec.value),appearance:{...values(fields),storeColors:values(storeColors),storeIcons:values(storeIcons)}}));f.show();
  }
  clearList(){
    const scope=this.listScope(),date=this.today(),count=this.state.shopping.filter(x=>this.clearMatches(x,scope,date)).length;
    if(!count)return;
    const f=this.form('Liste leeren?','Liste leeren');
    f.f.append(this.el('p',count+' offene '+(count===1?'Position':'Positionen')+' entfernen ('+this.scopeLabel(scope)+')?'));
    f.f.append(this.el('p',scope==='all'?'Spätere und bereits gekaufte Einträge bleiben erhalten.':'Andere Läden, spätere und bereits gekaufte Einträge bleiben erhalten.'));
    f.save(()=>({action:'clear_open',scope}));f.show();
  }
  iconSearchKey(v){return this.norm(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');}
  foodMatches(q,choices=this.iconChoices()) {
    const needle=this.iconSearchKey(q), terms=needle.split(/\s+/).filter(Boolean);
    return choices.map((x,i)=>({x,i,n:this.iconSearchKey(x.name),h:this.iconSearchKey([x.name,x.icon,...x.tags].join(' '))}))
      .filter(x=>terms.every(t=>x.h.includes(t))).sort((a,b)=>{
        const score=o=>(o.x.raw?10:0)+(!needle?0:o.n===needle?3:o.n.startsWith(needle)?2:o.n.includes(needle)?1:0);
        return score(b)-score(a)||a.i-b.i;
      }).map(o=>o.x);
  }
  foodSuggestions(name,category,subgroup,choices=this.iconChoices()){
    const words=(s)=>this.iconSearchKey(s).split(/[^a-z0-9]+/).filter(t=>t.length>=3&&!['und','oder','mit','ohne','fur','blau','grun','rot','eins','zwei'].includes(t));
    const a=words(name), b=words([category,subgroup].join(' '));
    return choices.map((x,i)=>{
      const n=this.iconSearchKey(x.name), tags=x.tags.map(t=>this.iconSearchKey(t)), en=this.iconSearchKey(x.icon);
      const points=(tokens)=>tokens.reduce((sum,t)=>sum+(n===t?9:tags.includes(t)?6:n.includes(t)?4:tags.some(g=>g.includes(t))?2:en.includes(t)?1:0),0);
      return {x,i,score:4*points(a)+points(b)};
    }).filter(o=>o.score>0).sort((a,b)=>(b.x.raw?8:0)+b.score-(a.x.raw?8:0)-a.score||a.i-b.i).slice(0,6).map(o=>o.x);
  }
  editorStores(left,area,a){
    const selected={value:a?.default_store||null}, label=this.el('h3','Standardladen'), box=this.el('div');
    box.className='stores';area.append(label,box);
    const render=()=>{
      box.replaceChildren();
      for(const [id,title,icon] of this.stores){const b=this.tile(id===null?'Alle':title,icon,()=>{selected.value=id;render();},selected.value===id?'active':'');b.setAttribute('aria-pressed',String(selected.value===id));box.append(this.storeTint(b,id));}
    };render();return selected;
  }
  iconPicker(f,a,context){
    const selected={value:a?.icon||null};const holder=this.el('details');holder.className='icon-picker';
    holder.open=true;holder.append(this.el('summary','Symbol auswählen'));
    const search=this.el('input');search.type='search';search.placeholder='z. B. Bier, Flasche, Wein, Fleisch';
    search.setAttribute('aria-label','Symbole suchen');holder.append(search);
    const chosen=this.el('p');chosen.className='icon-chosen';chosen.setAttribute('role','status');
    const list=this.el('div');list.className='icon-grid';
    const caption=this.el('h3','Vorschläge');holder.append(chosen,caption,list,this.btn('Kein eigenes Symbol',()=>{selected.value=null;redraw();}));
    const redraw=()=>{
      const ref=a?(a.group?a.inherited:this.meta(a).icon):null, value=selected.value||ref;
      chosen.replaceChildren();if(value){const art=this.iconNode(value);if(art)chosen.append(art);}
      const name=this.iconChoices().find(x=>x.icon===selected.value)?.name;
      chosen.append(this.el('span',selected.value?(name||'Eigenes Symbol'):ref?'Bisheriges Symbol':'Kein Symbol'));
      caption.textContent=search.value.trim()?'Suchergebnisse':'Vorschläge';
      const [subject='',category='',subgroup='']=context.map(e=>e.value);
      const choices=this.standardIcons();
      const suggested=this.foodSuggestions(subject,category,subgroup,choices);
      const matches=search.value.trim()?this.foodMatches(search.value,choices):suggested.length?suggested:choices.slice(0,6);
      list.replaceChildren();
      for(const row of matches){const b=this.tile(row.name,row.icon,()=>{selected.value=row.icon;redraw();},selected.value===row.icon?'picked':'');b.setAttribute('aria-pressed',String(selected.value===row.icon));list.append(b);}
      if(!matches.length)list.append(this.el('p','Keine passenden Symbole.'));
    };
    search.oninput=redraw; for(const field of context)field.oninput=()=>{if(!search.value.trim())redraw();}; redraw();f.f.append(holder);return selected;
  }
  qty(a,delta){
    const data=delta===0?{action:'reset_qty',article_id:a.id}:{action:'adjust_qty',article_id:a.id,qty_delta:delta};
    if(this.selected===a.id&&this.override!==undefined)data.store_override=this.override;
    else if(this.selected!==a.id){this.selected=a.id;this.override=undefined;}
    if(!this.qtyQueue&&!this.busy){const pending=this.change(data);const queued=Promise.resolve(pending).finally(()=>{if(this.qtyQueue===queued)this.qtyQueue=null;});this.qtyQueue=queued;return queued;}
    if(this.qtyQueue){const queued=this.qtyQueue.catch(()=>{}).then(()=>this.change(data)).finally(()=>{if(this.qtyQueue===queued)this.qtyQueue=null;});this.qtyQueue=queued;return queued;}
    return false;
  }
  form(title,submitLabel){
    const dialog=this.shadowRoot.querySelector('dialog');dialog.replaceChildren();
    const f=this.el('form'); f.append(this.el('h2',title));
    const status=this.el('p');status.setAttribute('role','alert');status.className='form-error';
    const foot=this.el('footer'),submit=this.el('button',submitLabel);
    const cancel=this.btn('Abbrechen',()=>dialog.close());submit.type='submit';submit.className='active';foot.append(cancel,submit);
    const field=(label,elem,where=f)=>{let l=this.el('label',label);l.append(elem);where.append(l);return elem;};
    const input=(label,type,value='',where=f)=>{const i=this.el('input');i.type=type;i.value=value;return field(label,i,where);};
    const show=()=>{f.append(status,foot);dialog.className=['Artikel bearbeiten','Neuer Artikel','Gruppe bearbeiten','Neue Gruppe','Anordnung bearbeiten'].includes(title)?'wide-editor':'';dialog.append(f);dialog.showModal();};
    const save=(fn,beforeSave,onSuccess)=>{f.onsubmit=async e=>{e.preventDefault();submit.disabled=true;status.textContent='';
      try{
        const data=beforeSave?await beforeSave(fn()):fn();
        if(data===null)return;
        let result;
        if(await this.change(data,value=>{result=value;})){dialog.close();onSuccess?.(result);this.draw();}
        else status.textContent=this.error||'Nicht gespeichert.';
      }catch(err){status.textContent=err?.message||'Nicht gespeichert.';}
      finally{submit.disabled=false;}
    };};
    return {f,field,input,show,save,submit,dialog,cancel};
  }
  add(a){
    const f=this.form(a?a.name:'Artikel hinzufügen','Hinzufügen');
    const name=a?null:f.input('Artikel','text');if(name){name.required=true;name.maxLength=120;}
    const qty=f.input('Menge','number','1');qty.min=1;qty.max=999;qty.required=true;
    const select=this.storeSelect(this.override===undefined?null:this.override,a?'Standard verwenden':'Egal');
    if(a){const o=this.el('option','Egal');o.value='egal';select.append(o);if(this.override===null)select.value='egal';}
    f.field('Laden für diesen Einkauf',select);
    const dates=this.el('details');dates.append(this.el('summary','Datum und Kommentar (optional)'));f.f.append(dates);
    const need=f.input('Benötigt am','date','',dates),from=f.input('Einkaufen ab','date','',dates),note=f.input('Kommentar','text','',dates);note.maxLength=400;
    f.save(()=>{const data={action:'add',qty:Number(qty.value)};
      if(a)data.article_id=a.id;else data.name=name.value;
      if(select.value)data.store_override=select.value==='egal'?null:select.value;
      if(need.value)data.needed_on=need.value;if(from.value)data.buy_from=from.value;if(note.value.trim())data.note=note.value.trim();this.override=undefined;return data;
    });f.show();
  }
  confirmCatalogDelete(title,label,detail,data,onDelete){
    const dialog=this.shadowRoot.querySelector('dialog');dialog.close();
    const f=this.form(title,'Löschen');
    const warning=this.el('p','Achtung: Diese Löschung lässt sich nicht rückgängig machen.');
    warning.className='delete-warning';f.f.append(this.el('p',label),warning,this.el('p',detail));
    // Keep cancellation the safe default, including for keyboard users.
    f.show();
    f.save(()=>data,null,onDelete);
    f.cancel.focus();
  }
  editGroup(path,existing){
    const f=this.form(existing?'Gruppe bearbeiten':'Neue Gruppe','Speichern');
    const parent=existing?path.slice(0,-1):path;
    const key=path.join(' / '), prior=existing?this.state.group_meta?.[key]:null;
    const label=existing?this.groupName(path):'';
    const name=f.input('Gruppenname','text',label);name.required=true;name.maxLength=parent.length?60:80;
    const validate=()=>{
      const n=this.norm(name.value), p=this.catalogEntries(parent);
      const duplicate=p.some(g=>g.group&&(!existing||g.key!==path.at(-1))&&(this.norm(g.key)===n||this.norm(g.name)===n));
      name.setCustomValidity(!n||name.value.includes('/')?'Gültigen Gruppennamen eingeben.':duplicate?'Der Name ist hier bereits vergeben.':(!existing&&parent.length>=7)?'Keine weitere Untergruppe möglich.':'');
    };
    name.addEventListener('input',validate);
    const inherited=existing?this.iconForGroup(path,true):null;
    const icon=this.iconPicker(f,{icon:prior?.icon||null,group:true,inherited},[name]);
    validate();
    if(existing&&path.length>1&&this.state.catalog_group_move)f.f.append(this.btn('Unterkategorie verschieben',()=>{f.dialog.close();this.moveGroup(path);},'small'));
    if(existing)f.f.append(this.btn('Gruppe löschen',()=>this.confirmCatalogDelete(
      'Gruppe löschen?',label,'Nur leere Gruppen ohne Untergruppen können gelöscht werden.',
      {action:'catalog_group_delete',path:key},()=>{
        if(path.every((part,i)=>this.path[i]===part)){this.path=parent;this.query='';}
      }), 'small clear-list'));
    f.save(()=>({action:'catalog_group_save',path:existing?key:[...path,name.value.trim().normalize('NFC')].join(' / '),name:name.value,icon:icon.value}));
    f.show();
  }
  moveGroup(source){
    const f=this.form('Unterkategorie verschieben','Speichern');
    const select=this.el('select');select.required=true;
    f.field('Zielkategorie',select);
    const origin=source.join(' / '), current=source.slice(0,-1).join(' / ');
    const label=a=>a.map((_,i)=>this.groupName(a.slice(0,i+1))).join(' / ');
    const leaves=new Set([source.at(-1),this.groupName(source)].map(x=>this.norm(x)));
    const subtreeDepth=Math.max(source.length,...this.state.catalog.map(a=>this.articlePath(a)).filter(p=>source.every((part,i)=>p[i]===part)).map(p=>p.length),...Object.keys(this.state.group_meta||{}).filter(k=>k===origin||k.startsWith(origin+' / ')).map(k=>k.split(' / ').length))-source.length+1;
    const visit=(path)=>{
      const key=path.join(' / ');if(key===origin||key.startsWith(origin+' / '))return;
      if(path.length>0&&key!==current&&path.length+subtreeDepth<=7){
        const conflicts=this.catalogEntries(path).some(x=>x.group&&(leaves.has(this.norm(x.key))||leaves.has(this.norm(x.name))));
        if(!conflicts){const opt=this.el('option',label(path));opt.value=key;select.append(opt);}
      }
      if(path.length<7)for(const e of this.catalogEntries(path))if(e.group)visit([...path,e.key]);
    };
    const prompt=this.el('option','Ziel wählen');prompt.value='';select.append(prompt);visit([]);select.value='';
    f.save(()=>({action:'catalog_group_move',path:origin,target_parent:select.value}),null,(r)=>{
      this.path=(r?.moved_path||(select.value+' / '+source.at(-1))).split(' / ');this.query='';
    });
    f.show();if(select.children.length===1){f.submit.disabled=true;f.f.prepend(this.el('p','Keine passende Zielkategorie verfügbar.'));}
  }
  arrange(path){
    const f=this.form('Anordnung bearbeiten','Speichern');
    f.f.append(this.el('p',path.length?path.map((_,i)=>this.groupName(path.slice(0,i+1))).join(' / '):'Übersicht'));
    const entries=this.catalogEntries(path).filter(a=>this.orderId(a)), list=this.el('div');
    f.f.append(list);
    const draw=()=>{
      list.replaceChildren();
      for(const [i,a] of entries.entries()){
        const row=this.el('div');row.className='row';
        const title=this.el('div',a.name);row.append(title);
        const knobs=this.el('div');
        for(const [delta,text,label] of [[-1,'↑','nach oben'],[1,'↓','nach unten']]){
          const b=this.btn(text,()=>{[entries[i],entries[i+delta]]=[entries[i+delta],entries[i]];draw();list.children[i+delta].lastElementChild.children[delta===-1?0:1].focus();});
          b.disabled=i+delta<0||i+delta>=entries.length;b.setAttribute('aria-label',a.name+' '+label);knobs.append(b);
        }
        row.append(knobs);list.append(row);
      }
    };
    draw();
    f.save(()=>({action:'catalog_order_save',path:path.join(' / '),items:entries.map(a=>this.orderId(a))}));
    f.show();
  }
  async showPurchaseInsight(article){
    const dialog=this.shadowRoot.querySelector('dialog');
    const title=this.el('h2','Kaufhistorie · '+article.name);
    const status=this.el('div','Kaufhistorie wird geladen …');status.setAttribute('role','status');
    dialog.replaceChildren(title,status,this.btn('Schließen',()=>dialog.close()));
    dialog.showModal();
    try{
      const data=await this._hass.callWS({type:'einkauf_alpha/change',data:{action:'purchase_insight',article_id:article.id}});
      if(!dialog.open||!status.isConnected)return;
      const date=(iso)=>iso?.split('-').reverse().join('.');
      const interval=data.mean_interval_days==null?'noch nicht berechenbar':new Intl.NumberFormat('de-DE',{maximumFractionDigits:1}).format(data.mean_interval_days)+' Tage';
      status.replaceChildren(
        this.el('p',data.purchase_count+' Kaufpositionen · '+data.quantity_total+' Stück insgesamt'),
        this.el('p','Ø Abstand: '+interval+' · '+data.purchase_days+' gespeicherte Kauftage'),
        this.el('p',data.next_purchase_day?(data.next_purchase_day<this.today()?'Voraussichtlich seit ':'Voraussichtlich wieder gebraucht: ')+date(data.next_purchase_day)+(data.next_purchase_day<this.today()?' wieder fällig':''):
          'Noch keine zuverlässige Prognose. Dafür braucht es mindestens fünf verschiedene Kauftage.')
      );
    }catch(error){status.textContent=error.message||'Kaufhistorie nicht verfügbar.';}
  }
  stockSelect(form,label,values,selected){
    const l=this.el('label',label), s=this.el('select');s.setAttribute('aria-label',label);l.append(s);form.append(l);
    for(const [id,title] of values){const o=this.el('option',title);o.value=id;s.append(o);}
    if(selected!=null)s.value=selected;
    return s;
  }

  stockLocationTiles(container, label, value, {empty=false, onChoose=()=>{}}={}){
    const wrapper=this.el('div'), title=this.el('h3',label), grid=this.el('div');
    grid.className='stock-tiles';grid.setAttribute('role','group');grid.setAttribute('aria-label',label);
    wrapper.append(title,grid);container.append(wrapper);
    const chosen={value:value??null};
    const redraw=()=>{
      const locations=this.state.stock?.locations||[];
      const choices=[...(empty?[{id:null,label:'Kein Ziellager'}]:[]),...locations];
      grid.replaceChildren();
      for(const location of choices){
        const id=location.id;
        const b=this.tile(location.label,id===null?'mdi:minus-circle-outline':'mdi:archive-outline',()=>{
          chosen.value=id;
          for(const node of grid.children){
            const selected=node.getAttribute('data-stock-location')===(id??'');
            node.setAttribute('aria-pressed',String(selected));node.classList.toggle('picked',selected);
          }
          onChoose(id);
        },'stock-location'+(chosen.value===id?' picked':''));
        b.setAttribute('aria-pressed',String(chosen.value===id));
        b.setAttribute('data-stock-location',id??'');
        grid.append(b);
      }
      if(!locations.length&&!empty)grid.append(this.el('p','Lege zuerst unter „Lager einrichten“ einen Lagerort an.'));
    };
    chosen.set=(id)=>{chosen.value=id??null;redraw();};
    chosen.wrapper=wrapper;redraw();return chosen;
  }
  stockArticlePicker(onPick){
    const section=this.el('div');section.className='stock-picker';section.setAttribute('data-stock-picker','');
    const search=this.el('input');search.type='search';search.placeholder='Artikel oder Gruppe suchen';
    search.setAttribute('aria-label','Artikel suchen');search.setAttribute('data-stock-search','');
    search.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault();});
    const crumbs=this.el('div');crumbs.className='crumbs';
    const grid=this.el('div');grid.className='stock-tiles';
    section.append(search,crumbs,grid);
    let path=[];
    const paint=()=>{
      crumbs.replaceChildren();grid.replaceChildren();
      if(path.length||search.value){
        crumbs.append(this.btn('Übersicht',()=>{path=[];search.value='';paint();search.focus();},'small'));
        if(!search.value)for(let i=0;i<path.length;i++){
          const sub=path.slice(0,i+1);
          crumbs.append(this.btn(this.groupName(sub),()=>{path=sub;paint();grid.firstElementChild?.focus();},'small'));
        }
      }
      const query=this.iconSearchKey(search.value), matches=query?this.state.catalog.filter(a=>{
        const ancestors=this.articlePath(a).map((_,i,p)=>this.groupName(p.slice(0,i+1)));
        return query.split(/\s+/).every(word=>this.iconSearchKey([a.name,...ancestors].join(' ')).includes(word));
      }):this.catalogEntries(path).filter(a=>a.group||a.id);
      for(const entry of matches){
        if(entry.group){
          const sub=[...path,entry.key], b=this.tile(entry.name,this.iconForGroup(sub),()=>{
            path=sub;paint();(grid.querySelector('button')||search).focus();
          });
          b.setAttribute('data-stock-group',sub.join(' / '));grid.append(b);
        }else{
          const b=this.tile(entry.name,this.articleIcon(entry),()=>onPick(entry));
          b.setAttribute('data-stock-article',entry.id);grid.append(b);
        }
      }
      if(!matches.length)grid.append(this.el('p','Keine Artikel gefunden.'));
    };
    search.addEventListener('input',paint);paint();return {section,search};
  }
  stockInDialog(item=null,location=null){
    const f=this.form('Einlagern','Einlagern');f.f.setAttribute('data-stock-intake','manual');
    const selection=this.el('div');selection.className='stock-selection';selection.hidden=true;
    const pickedLabel=this.el('strong'), changeArticle=this.btn('Artikel ändern',()=>{setArticle(null);picker.search.focus();},'small');
    selection.append(pickedLabel,changeArticle);
    const picker=this.stockArticlePicker(a=>setArticle(a,true));
    f.f.append(picker.section,selection);
    const fields=this.el('div');fields.className='stock-fields';f.f.append(fields);
    const qty=f.input('Menge','number','1',fields);qty.required=true;qty.min=1;qty.max=1000000;qty.step=1;
    const part=this.stockLocationTiles(fields,'Lagerort',location,{onChoose:()=>refreshSubmit()});
    const extra=this.el('details');extra.append(this.el('summary','Weitere Angaben'));fields.append(extra);
    const expiry=f.input('Mindesthaltbarkeit (optional)','date','',extra);
    const purpose=f.input('Reserviert für (optional)','text','',extra);purpose.maxLength=150;
    const day=f.input('Reserviert für Datum (optional)','date','',extra);
    let article=null;
    const refreshSubmit=()=>{f.submit.disabled=!article||part.value===null;};
    const setArticle=(a,focus=false)=>{
      article=a;picker.section.hidden=!!a;selection.hidden=!a;fields.hidden=!a;
      qty.disabled=!a;
      if(a){pickedLabel.textContent=a.name;part.set(location??this.state.stock.targets?.[a.id]);if(focus)qty.focus();}
      refreshSubmit();
    };
    setArticle(this.state.catalog.find(a=>a.id===item)||null);
    f.save(()=>article&&part.value!==null?{action:'stock_in',article_id:article.id,location_id:part.value,qty:Number(qty.value),
      ...(expiry.value?{expires_on:expiry.value}:{}),...(purpose.value.trim()?{reserved_for:purpose.value.trim()}:{}),
      ...(day.value?{reserved_on:day.value}:{})}:null);
    f.show();f.dialog.classList.add('stock-editor');
  }
  purchasedStock(out,stock){
    const incoming=stock.incoming||[], section=this.el('section');
    section.setAttribute('data-stock-purchased','');
    section.append(this.el('h3','Eingekauft'),this.el('p','Wähle einen Einkauf und dann den Lagerort. Ein Standard-Ziellager änderst du unter „Katalog bearbeiten“.'));
    out.append(section);
    if(!incoming.length){section.append(this.el('p','Keine Einkäufe zum Einlagern.'));return;}
    if(incoming.some(row=>!row.ready)){
      const message=this.el('p','Positionen in der Rückgängig-Frist können anschließend eingelagert werden.');
      message.className='meta';section.append(message);
    }
    const grid=this.el('div');grid.className='stock-tiles';section.append(grid);
    const articles=new Map(this.state.catalog.map(a=>[a.id,a]));
    for(const row of incoming){
      const article=articles.get(row.article_id);
      const b=this.tile(row.name,article?this.articleIcon(article):'mdi:basket-outline',
        ()=>this.purchasedStockDialog(row.purchase_id),'stock-incoming-tile');
      b.setAttribute('data-stock-incoming',row.purchase_id);
      b.setAttribute('aria-label',row.name+', '+row.units+' Stück'+(row.ready?'':', Rückgängig-Frist läuft'));
      b.disabled=!row.ready||this.busy;
      b.append(this.el('span',row.units+' Stück'));
      grid.append(b);
    }
  }
  purchasedStockDialog(purchaseId,linkedArticleId=null){
    const stock=this.state.stock;
    const row=(stock?.incoming||[]).find(x=>x.purchase_id===purchaseId);
    if(!row?.ready){this.draw();return;}
    const f=this.form('Eingekauft einlagern','Einlagern');f.f.setAttribute('data-stock-intake','purchased');
    f.f.append(this.el('p',row.name+' · '+row.units+' Stück'));
    const info=this.el('p');info.className='meta';f.f.append(info);
    const selection=this.el('div');selection.className='stock-selection';f.f.append(selection);
    const originalArticle=this.state.catalog.find(a=>a.id===row.article_id);
    let article=originalArticle||this.state.catalog.find(a=>a.id===linkedArticleId)||null;
    const freeText=!originalArticle;
    const picker=this.stockArticlePicker(a=>selectArticle(a,true));
    const create=this.btn('Als neuen Katalogartikel anlegen',()=>{
      f.dialog.close();this.edit(null,{prefill:row.name,fromIntake:true,onSaved:(saved)=>this.purchasedStockDialog(row.purchase_id,saved?.id)});
    },'small');
    f.f.append(picker.section,create);
    const part=this.stockLocationTiles(f.f,'Lagerort auswählen',null,{onChoose:()=>refreshSubmit()});
    for(const b of part.wrapper.querySelectorAll('[data-stock-location]'))
      b.setAttribute('data-stock-assign',b.getAttribute('data-stock-location'));
    const refreshSubmit=()=>{f.submit.disabled=!article||part.value===null;};
    const selectArticle=(a,focus=false)=>{
      article=a;picker.section.hidden=!!a;create.hidden=!!a;
      part.wrapper.hidden=!a;selection.replaceChildren();
      info.hidden=!freeText;info.textContent=a?'Der Einkauf wird diesem Katalogartikel zugeordnet.':'Für diesen Einkauf gibt es noch keinen passenden Katalogartikel. Wähle einen Artikel oder lege einen neuen an.';
      if(a&&freeText)selection.append(this.el('strong',a.name),this.btn('Artikel ändern',()=>{
        selectArticle(null);picker.search.focus();
      },'small'));
      if(focus)part.wrapper.querySelector('button')?.focus();
      refreshSubmit();
    };
    selectArticle(article);
    f.save(()=>{
      if(!article||part.value===null)return null;
      const current=this.state.stock?.incoming?.find(x=>x.purchase_id===row.purchase_id);
      if(!current?.ready)throw new Error('Dieser Einkauf steht nicht mehr zum Einlagern bereit.');
      return {action:'stock_assign',purchase_id:row.purchase_id,location_id:part.value,...(freeText?{article_id:article.id}:{})};
    });
    f.show();f.dialog.classList.add('stock-editor');
  }
  inventory(out){
    const stock=this.state.stock;
    out.append(this.el('h2','Lagerverwaltung'));
    if(!stock){out.append(this.el('p','Die konfigurierte Datenbank unterstützt die Lagerverwaltung noch nicht.'));return;}
    const tools=this.el('div');tools.className='toolbar';
    const incomingCount=this.state.stock?.incoming?.length||0;
    const purchased=Array.isArray(stock.incoming)?this.tile('Eingekauft','mdi:basket-outline',()=>{this.stockMode=this.stockMode==='purchased'?'overview':'purchased';this.draw();},this.stockMode==='purchased'?'active':'',incomingCount):null;
    if(purchased)purchased.setAttribute('aria-pressed',String(this.stockMode==='purchased'));
    tools.append(this.tile('Einlagern','mdi:package-down',()=>this.inventoryDialog('stock_in')),
      this.tile('Auslagern','mdi:package-up',()=>this.inventoryDialog('stock_out')),
      this.tile('Barcode ausbuchen','mdi:barcode-scan',()=>this.inventoryDialog('stock_scan_out')));
    if(purchased)tools.prepend(purchased);
    if(purchased&&this.stockMode==='purchased'){out.append(tools);this.purchasedStock(out,stock);return;}
    const admin=this.el('details');admin.append(this.el('summary','Lager einrichten'));
    const setup=this.el('div');setup.className='toolbar';
    setup.append(this.btn('Ziellager',()=>this.inventoryDialog('stock_target')),
      this.btn('Lagerort hinzufügen',()=>this.inventoryDialog('stock_location_add')),
      this.btn('Barcode zuordnen',()=>this.inventoryDialog('stock_barcode_set')));
    admin.append(setup);out.append(tools,admin);
    const note=this.el('p','Einkäufe werden nach der Rückgängig-Frist eingelagert, wenn für den Artikel ein Ziellager hinterlegt ist.');
    note.className='meta';out.append(note);
    if(stock.pending)out.append(this.el('p',stock.pending+' Einkaufsposition(en) warten auf Einlagerung.'));
    if(!stock.lots.length)out.append(this.el('p','Noch kein Bestand. Lege ihn über „Einlagern“ an.'));
    const names=new Map(this.state.catalog.map(x=>[x.id,x]));
    for(const loc of stock.locations){
      const lots=stock.lots.filter(lot=>lot.location_id===loc.id);
      if(!lots.length)continue;
      out.append(this.el('h3',loc.label));
      for(const lot of lots){
        const row=this.el('div');row.className='row';
        const article=names.get(lot.article_id);const details=this.el('div');
        if(article)details.append(this.iconNode(this.articleIcon(article)),document.createTextNode(' '));
        details.append(this.el('strong',(article?.name||'Artikel')+' · '+lot.units+' Stück'));
        const meta=[lot.expires_on&&'MHD '+lot.expires_on.split('-').reverse().join('.'),
          (lot.reserved_for||lot.reserved_on)&&('Reserviert: '+[lot.reserved_for,lot.reserved_on].filter(Boolean).join(' · '))].filter(Boolean);
        if(meta.length){const line=this.el('span',meta.join(' · '));line.className='meta';details.append(line);}
        row.append(details);
        if(!lot.reserved_for&&!lot.reserved_on)row.append(this.btn('Auslagern',()=>this.inventoryDialog('stock_out',lot.article_id,loc.id),'small'));
        out.append(row);
      }
    }
  }
  inventoryDialog(action,item=null,location=null){
    const stock=this.state.stock;
    if(!stock)return;
    if(action==='stock_in')return this.stockInDialog(item,location);
    const titles={stock_out:'Auslagern',stock_target:'Ziellager einstellen',stock_location_add:'Lagerort hinzufügen',stock_scan_out:'Barcode ausbuchen',stock_barcode_set:'Barcode einem Artikel zuordnen'};
    const f=this.form(titles[action],action==='stock_scan_out'?'Ausbuchen':'Speichern');
    if(action==='stock_location_add'){
      const input=f.input('Name des Lagerorts','text','');input.required=true;input.maxLength=60;
      f.save(()=>({action,name:input.value}));f.show();return;
    }
    const items=[...this.state.catalog].sort((a,b)=>a.name.localeCompare(b.name,'de')).map(a=>[a.id,a.name]);
    const article=action==='stock_scan_out'?null:this.stockSelect(f.f,'Artikel',[['','Bitte auswählen'],...items],item);
    if(article)article.required=true;
    const locs=stock.locations.map(l=>[l.id,l.label]);
    const part=action==='stock_barcode_set'?{value:''}:this.stockSelect(f.f,'Lagerort',action==='stock_target'?[['','Kein Ziellager'],...locs]:locs,
      location??(action==='stock_target'?stock.targets[item]||'':null));
    if(action==='stock_target') article.addEventListener('change',()=>{part.value=stock.targets[article.value]||'';});
    const barcode=(action==='stock_scan_out'||action==='stock_barcode_set')?f.input('Barcode','text',''):null;
    if(barcode){barcode.required=true;barcode.maxLength=120;}
    const qty=(action==='stock_out'||action==='stock_barcode_set')?f.input(action==='stock_barcode_set'?'Stück je Barcode':'Menge','number','1'):null;
    if(qty){qty.required=true;qty.min=1;qty.max=1000000;qty.step=1;}
    f.save(()=>({action,location_id:part.value||null,...(article?{article_id:article.value}:{}),
      ...(qty?{qty:Number(qty.value)}:{}),...(barcode?{barcode:barcode.value.trim()}:{})}));
    f.show();
  }
  async previewArticleGroups(data){
    const reply=await this._hass.callWS({type:'einkauf_alpha/change',data:{action:'catalog_group_preview',category:data.category,subgroup:data.subgroup}});
    if(!Array.isArray(reply?.missing_groups))throw new Error('Gruppen konnten nicht geprüft werden.');
    return reply.missing_groups;
  }
  groupIconConfirmation(f,category,subgroup){
    const panel=this.el('section'); panel.hidden=true; f.f.append(panel);
    let shown=null, pickers=new Map();
    const clear=()=>{shown=null;panel.hidden=true;panel.replaceChildren();f.submit.textContent='Speichern';};
    category.addEventListener('input',clear);subgroup.addEventListener('input',clear);
    return async data=>{
      const before=[category.value,subgroup.value];
      const groups=await this.previewArticleGroups(data);
      if(!f.dialog.open||before[0]!==category.value||before[1]!==subgroup.value)return null;
      if(!groups.length){clear();return data;}
      const signature=JSON.stringify(groups.map(g=>g.path));
      if(shown!==signature){
        const previous=pickers;
        pickers=new Map();
        panel.hidden=false;panel.replaceChildren();
        const title=this.el('h3',groups.length===1?'Neue Gruppe: Symbol auswählen':'Neue Gruppen: Symbole auswählen');
        title.tabIndex=-1;
        panel.append(title,this.el('p','Wähle passende Symbole oder speichere ohne Symbol.'));
        for(const group of groups){
          const box=this.el('div');
          box.append(this.el('h4',group.path));panel.append(box);
          const picker=this.iconPicker({f:box},{group:true,icon:previous.get(group.path)?.value||null},[
            {value:[group.name,data.name].join(" ")},{value:group.path}
          ]);
          pickers.set(group.path,picker);
        }
        shown=signature;f.submit.textContent='Artikel und Gruppen speichern';title.focus();
        return null;
      }
      return {...data,group_icons:Object.fromEntries([...pickers].map(([path,picker])=>[path,picker.value]))};
    };
  }
  edit(a,options={}){
    const f=this.form(a?'Artikel bearbeiten':'Neuer Artikel','Speichern');
    const name=f.input('Artikelname','text',a?.name||options.prefill||'');name.required=true;name.maxLength=120;
    const base=a?this.articlePath(a):options.fromIntake?[]:this.path;
    const category=f.input('Artikelgruppe','text',base.length?this.groupName(base.slice(0,1)):'');category.required=true;category.maxLength=100;
    const dl=this.el('datalist');dl.id='alpha-categories';for(const c of this.catalogEntries([]).filter(a=>a.group)){const o=this.el('option');o.value=c.name;dl.append(o);}category.setAttribute('list',dl.id);f.f.append(dl);
    const subgroup=f.input('Untergruppen (mit / trennen)','text',base.slice(1).map((_,i)=>this.groupName(base.slice(0,i+2))).join(' / '));subgroup.maxLength=300;
    const priorStock=a?this.state.stock?.targets?.[a.id]??null:null;
    const stock=this.state.stock?this.stockLocationTiles(f.f,'Ziellager',priorStock,{empty:true}):null;
    for(const b of (stock?.wrapper.querySelectorAll('[data-stock-location]')||[]))b.setAttribute('data-article-stock-location',b.getAttribute('data-stock-location'));
    const icon=this.iconPicker(f,a,[name,category,subgroup]);
    const editor=this.el('div'),fields=this.el('div'),stores=this.el('aside');editor.className='editor-columns';
    const children=Array.from(f.f.children).slice(1);for(const node of children)fields.append(node);
    f.f.replaceChildren(f.f.children[0],editor);editor.append(fields,stores);
    const store=this.editorStores(fields,stores,a);
    if(a)fields.append(this.btn('Artikel löschen',()=>this.confirmCatalogDelete(
      'Artikel löschen?',a.name,'Der Artikel verschwindet aus dem Katalog. Einkaufslisten und gekaufte Einträge bleiben erhalten.',
      {action:'catalog_delete',article_id:a.id}), 'small clear-list'));
    f.save(()=>{const canonical=[];for(const part of [category.value,...subgroup.value.split('/')].map(x=>x.trim()).filter(Boolean)){const match=this.catalogEntries(canonical).find(a=>a.group&&(this.norm(a.name)===this.norm(part)||this.norm(a.key)===this.norm(part)));canonical.push(match?.key||part);}const data={action:'catalog_save',name:name.value,category:canonical[0]||category.value,subgroup:canonical.slice(1).join(' / ')||null,icon:icon.value,default_store:store.value||null};if(stock&&stock.value!==priorStock)data.stock_location_id=stock.value;if(a){data.article_id=a.id;if(icon.value===null&&!a.icon)delete data.icon;}return data;},a?undefined:this.groupIconConfirmation(f,category,subgroup),options.onSaved&&((result)=>{const saved=this.state.catalog.find(x=>x.id===result?.article_id);options.onSaved(saved);}));f.show();
  }
}
if(!customElements.get('cncb-einkauf-alpha-panel'))customElements.define('cncb-einkauf-alpha-panel',EinkaufAlphaPanel);
