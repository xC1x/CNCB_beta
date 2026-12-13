const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const vm=require('node:vm');const path=require('node:path');
class E {
 constructor(tag='root'){this.tag=tag;this.children=[];this.attrs={};this.textContent='';this.value='';}
 setCustomValidity(v){this.validityMessage=v;} addEventListener(){} focus(){} get lastElementChild(){return this.children.at(-1);}
 setAttribute(k,v){this.attrs[k]=v;}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...v){this.children=v;}
 showModal(){this.open=true;} close(){this.open=false;}
}
const env={HTMLElement:class {constructor(){this.isConnected=false;}attachShadow(){const el=new E();this.shadowRoot=el;const d=new E('dialog');el.querySelector=(s)=>s==='dialog'?d:null;}},
 document:{createElement:t=>new E(t)},customElements:{get:()=>false,define:(_n,c)=>env.Panel=c},
 Map,Set,Intl,Date,clearTimeout,setTimeout,CustomEvent:class {constructor(type,options){this.type=type;Object.assign(this,options);}}};
vm.createContext(env);
vm.runInContext(fs.readFileSync(path.join(__dirname,'custom_components','einkauf_alpha','panel.js'),'utf8'),env);
const list=(p)=>[p,...p.children.flatMap(list)];
const button=(p,n)=>list(p).find(x=>x.tag==='button'&&(x.textContent===n||x.attrs['aria-label']===n));
function setup(){
 const p=new env.Panel();p.draw=()=>{};p.previewArticleGroups=async()=>[];p.logs=[];p.change=async x=>{p.logs.push(JSON.parse(JSON.stringify(x)));return true;};
 p.state={catalog:[{id:'m',name:'Moehren',category:'Gemüse',position:1,default_store:'aldi'},{id:'t',name:'Toast',category:'Backwaren',position:2}],shopping:[{id:'e',name:'Allgemein',qty:1,complete:false,store:null},{id:'a',name:'Nur Aldi',qty:1,complete:false,store:'aldi'},{id:'l',name:'Nur Lidl',qty:1,complete:false,store:'lidl'}]};
 p.reference={articles:{Moehren:{icon:'mdi:carrot',path:['Gemüse','Wurzeln','Möhren']}},groups:{}};
 return p;
}
test('Katalog startet zuerst; drei Ebenen und Bearbeitungspfad',()=>{
 const p=setup(); assert.equal(p.page,'catalog');
 const root=new E();p.catalog(root);assert.ok(button(root,'Gemüse'));assert.ok(!button(root,'Moehren'));
 button(root,'Gemüse').onclick();assert.equal(p.path.join('/'),'Gemüse');
 p.catalog(root);button(root,'Wurzeln').onclick();p.catalog(root);button(root,'Möhren').onclick();p.catalog(root);
 assert.ok(button(root,'Moehren'));assert.ok(list(root).find(x=>x.attrs.icon==='mdi:carrot'));
 p.state.catalog[0].catalog_edited=1;assert.equal(p.articlePath(p.state.catalog[0]).join('/'),'Gemüse');
});
test('Artikel ohne Laden bleibt in der Aldi-Liste sichtbar',()=>{
 const p=setup();p.page='list';p.listStore='aldi';const root=new E();p.shopping(root);
 const names=list(root).filter(x=>x.tag==='strong').map(x=>x.textContent);
 assert.deepEqual(names,['Allgemein','Nur Aldi']);
});
test('Editor kann Artikel neu anlegen und bestehenden verschieben', async()=>{
 const p=setup();p.page='edit';p.path=['Gemüse','Wurzeln'];p.edit(null);
 const d=p.shadowRoot.querySelector('dialog'),f=d.children[0],ins=list(f).filter(x=>x.tag==='input');
 assert.equal(ins[1].value,'Gemüse');assert.equal(ins[2].value,'Wurzeln');ins[0].value='Sellerie';
 await f.onsubmit({preventDefault(){}});
 assert.deepEqual(p.logs[0],{action:'catalog_save',name:'Sellerie',category:'Gemüse',subgroup:'Wurzeln',icon:null,default_store:null});
 p.edit(p.state.catalog[0]);const ef=d.children[0],ein=list(ef).filter(x=>x.tag==='input');
 ein[2].value='Anderes / Tief';await ef.onsubmit({preventDefault(){}});
 assert.equal(p.logs[1].subgroup,'Anderes / Tief');assert.equal(p.logs[1].article_id,'m');
});

test('Plus und Minus ersetzen den separaten Knopf und beachten Laden',async()=>{
 const p=setup(),root=new E();p.query='Moehren';p.pick('m');p.catalog(root);
 assert.equal(button(root,'Auf die Liste'),undefined);
 await button(root,'Moehren: eine Einheit mehr').onclick();
 assert.deepEqual(p.logs[0],{action:'adjust_qty',article_id:'m',qty_delta:1});
 button(root,'Egal').onclick();p.catalog(root);await button(root,'Moehren: eine Einheit mehr').onclick();
 assert.deepEqual(p.logs[1],{action:'adjust_qty',article_id:'m',qty_delta:1,store_override:null});
 await p.qty(p.state.catalog[0],-1);assert.deepEqual(p.logs[2],{action:'adjust_qty',article_id:'m',qty_delta:-1,store_override:null});
 const select=list(root).find(x=>x.attrs['aria-label']==='Standardladen');select.value='dm';await button(root,'Standard speichern').onclick();
 assert.deepEqual(p.logs[3],{action:'catalog_set_store',article_id:'m',default_store:'dm'});
});
test('Farbsymbole plus MDI-Fallback mit deutscher Suche',()=>{
 const p=setup();assert.ok(p.foodMatches('').length>116);assert.equal(p.foodMatches('Bier')[0].raw,'🍺');
 for(const q of ['Flasche','Wein','Fleisch','Gemuse'])assert.ok(p.foodMatches(q).length>4);
});
test('Einstellung 0 bleibt 0; Leeren erfasst keine zukünftigen, gekauften oder fremd zugeordneten Positionen',async()=>{
 const p=setup();p.state.settings={undo_delay:0};assert.equal(p.undoSeconds,0);
 const d=p.shadowRoot.querySelector('dialog');p.settings();let f=d.children[0],i=list(f).find(v=>v.tag==='input');assert.equal(i.value,'0');i.value='45';
 await f.onsubmit({preventDefault(){}});assert.deepEqual(p.logs[0],{action:'settings_save',undo_delay:45,appearance:{storeColors:{},storeIcons:{}}});
 p.listStore='aldi';const date=p.today();
 assert.ok(p.clearMatches({store:'aldi',complete:false},'aldi',date));
 for(const x of [{store:null,complete:false},{store:'lidl',complete:false},{store:'aldi',complete:true},{store:'aldi',complete:false,buy_from:'2099-12-30'}])assert.equal(p.clearMatches(x,'aldi',date),false);
 p.clearList();f=d.children[0];await f.onsubmit({preventDefault(){}});assert.deepEqual(p.logs[1],{action:'clear_open',scope:'aldi'});
});

test('Kontext schlägt Wasser-Symbole vor; Ladenknöpfe im Editor speichern',async()=>{
 const p=setup();const ideas=p.foodSuggestions('Wasser blau','Getränke','');
 assert.ok(ideas.some(x=>x.icon.includes('water')));p.edit(null);
 const d=p.shadowRoot.querySelector('dialog'),f=d.children[0]; const ins=list(f).filter(x=>x.tag==='input');
 ins[0].value='Wasser blau';ins[1].value='Getränke';ins[1].oninput();
 const drinks=list(f).filter(x=>x.tag==='button').filter(x=>x.attrs['aria-label']?.match(/Wasser|Flasche/));
 assert.ok(drinks.length);drinks[0].onclick();button(f,'dm').onclick();
 await f.onsubmit({preventDefault(){}});assert.equal(p.logs[0].default_store,'dm');
 assert.match(p.logs[0].icon,/^mdi:/);
});

test('Originalvorlage: gemeinsame Karte mit Plus/Minus und Originalzustand',()=>{
 const p=setup(),root=new E();p.query='Moehren';p.state.shopping.push({article_id:'m',store:'aldi',qty:2,complete:false});
 p.catalog(root);
 const card=list(root).find(x=>x.tag==='ha-card'&&'data-article' in x.attrs);assert.ok(card);
 for(const id of ['links','rechts','name','label','menge'])assert.ok(list(card).some(x=>x.id===id));
 assert.equal(list(card).filter(x=>x.className==='ep-qty').length,2);
 assert.ok('data-count' in card.attrs);
 assert.ok(!button(card,'Moehren: eine Einheit weniger').disabled);
});
test('Standardkacheln und Ladenwechsel behalten ihren Zustand',()=>{
 const p=setup();let root=new E();p.catalog(root);
 assert.ok(list(root).some(x=>x.className==='stores catalog-stores'));
 assert.equal(button(root,'Aldi').disabled,true);
 p.query='Moehren';p.pick('m');root=new E();p.catalog(root);
 assert.equal(button(root,'Aldi').attrs['aria-pressed'],'true');
 assert.equal(button(root,'Lidl').attrs['aria-pressed'],'false');
 button(root,'Lidl').onclick();root=new E();p.catalog(root);
 assert.equal(button(root,'Lidl').attrs['aria-pressed'],'true');
 assert.equal(button(root,'Aldi').attrs['aria-pressed'],'false');
 assert.ok(list(root).some(x=>x.tag==='ha-card'&&'data-article'in x.attrs));
 assert.ok(!list(root).some(x=>'data-subgroup'in x.attrs));
});
test('Artikel-Tap plus eins, Langdruck erst beim Loslassen und ohne zweiten Tap',async()=>{
 const p=setup(),root=new E();p.query='Moehren';p.catalog(root);
 const b=button(root,'Moehren');
 await b.onclick();await b.onclick();
 assert.deepEqual(p.logs.map(x=>x.qty_delta),[1,1]);
 const before=Date.now, ev={button:0,pointerId:1,clientX:10,clientY:10,preventDefault(){}};
 try {let now=100;Date.now=()=>now;b.onpointerdown(ev);assert.equal(p.logs.length,2);
 now+=600;await b.onpointerup(ev);await b.onclick({detail:1});
 assert.deepEqual(p.logs[2],{action:'reset_qty',article_id:'m'});assert.equal(p.logs.length,3);
 b.onpointerdown(ev);b.onpointermove({...ev,clientX:35});now+=600;await b.onpointerup(ev);assert.equal(p.logs.length,3);
 } finally {Date.now=before;}
});
test('Schon gekauft zeigt nur den aktuellen Einkauf; Leeren ist separat',async()=>{
 const p=setup(),root=new E();p.page='done';p.state.shopping=[
 {id:'old',name:'Historisch',complete:true,trip_current:0},
 {id:'current',name:'Aktuell',complete:true,trip_current:1},
 {id:'open',name:'Offen',complete:false,trip_current:0}];
 p.shopping(root);
 assert.deepEqual(list(root).filter(x=>x.tag==='strong').map(x=>x.textContent),['Aktuell']);
 button(root,'Liste leeren').onclick();
 await p.shadowRoot.querySelector('dialog').children[0].onsubmit({preventDefault(){}});
 assert.deepEqual(p.logs[0],{action:'clear_done',scope:'all'});
});

test('Originalmotive werden bei Auswahl und Kachel zweifelsfrei wiederverwendet',()=>{
 const p=setup();
 p.reference.articles={Äpfel:{icon:'🍎',path:['Obst']},Bananen:{icon:'🍌',path:['Obst']}};
 const a=p.foodMatches('Äpfel')[0];
 assert.match(a.icon,/^motif:/); assert.equal(p.iconNode(a.icon).textContent,'🍎');
 assert.equal(p.iconNode(p.foodMatches('Bananen')[0].icon).textContent,'🍌');
 assert.equal(p.iconNode('motif:unbekannt'),null);
});
test('Gruppen, Untergruppen und Artikel bleiben navigierbar; Übersicht, Anzeigename und Anordnung',()=>{
 const p=setup(), root=new E();
 p.state.group_meta={'Gemüse':{name:'Frisches Gemüse'},'Gemüse / Wurzeln':{name:'Wurzelgemüse'},'Gemüse / Neue Gruppe':{name:'Neue Gruppe'}};
 p.state.display_order={'':['g:Backwaren','g:Gemüse']};
 assert.deepEqual(Array.from(p.catalogEntries([]),a=>a.name),['Backwaren','Frisches Gemüse']);
 p.catalog(root);button(root,'Frisches Gemüse').onclick();p.catalog(root);
 assert.ok(button(root,'Übersicht'));assert.ok(button(root,'Neue Gruppe'));button(root,'Wurzelgemüse').onclick();
 assert.deepEqual(Array.from(p.path),['Gemüse','Wurzeln']);
});
test('Gruppen und Anordnung verwenden Bearbeitungsdialog und schreiben getrennte Aktionen',async()=>{
 const p=setup(), d=p.shadowRoot.querySelector('dialog');
 p.editGroup(['Gemüse','Wurzeln'],true);
 let f=d.children[0],name=list(f).find(x=>x.tag==='input');
 name.value='Wurzelgemüse';await f.onsubmit({preventDefault(){}});
 assert.deepEqual(p.logs[0],{action:'catalog_group_save',path:'Gemüse / Wurzeln',name:'Wurzelgemüse',icon:null});
 p.editGroup(['Gemüse'],false);f=d.children[0];name=list(f).find(x=>x.tag==='input');name.value='Pilze';
 await f.onsubmit({preventDefault(){}});
 assert.equal(p.logs[1].path,'Gemüse / Pilze');
 p.arrange([]);f=d.children[0];button(f,'Backwaren nach oben').onclick();await f.onsubmit({preventDefault(){}});
 assert.deepEqual(p.logs[2],{action:'catalog_order_save',path:'',items:['g:Backwaren','g:Gemüse']});
});

test('Kategorie zeigt die Summe offener Stueckzahlen aus Untergruppen und mehreren Laeden',()=>{
 const p=setup();
 p.state.shopping=[
  {article_id:'m',qty:2,store:'aldi',complete:false},
  {article_id:'m',qty:3,store:'lidl',complete:false},
  {article_id:'m',qty:9,complete:true},
  {article_id:'m',qty:7,complete:false,buy_from:'2099-12-31'},
  {article_id:'t',qty:1,complete:false}];
 const rootGroup=p.articlePath(p.state.catalog[0])[0];
 assert.equal(p.groupQuantity([rootGroup]),5);
 assert.equal(p.groupQuantity(p.articlePath(p.state.catalog[0]).slice(0,2)),5);
 assert.equal(p.groupQuantity(['Backwaren']),1);
 const root=new E();p.catalog(root);
 assert.deepEqual(list(root).filter(x=>x.id==='menge').map(x=>String(x.children[0].textContent)),['5','1']);
 p.page='edit';const editor=new E();p.catalog(editor);assert.equal(list(editor).filter(x=>x.id==='menge').length,0);
});
test('Offene Ladenansicht uebernimmt externe Aenderung ohne Reload und behält Filter',async()=>{
 const p=setup();p.page='list';p.listStore='aldi';p.isConnected=true;
 let draws=0;p.draw=()=>draws++;
 const old=p.state;
 p.applyState(old); let request;
 function response(q){const {reference,...r}=q;return r;}
 let next={...old,shopping:[...old.shopping,{id:'neu',name:'Apfel',store:'aldi',qty:2}]};
 p._hass={callWS:async q=>{request=q;return response(next);}};
 await p.syncFromServer();
 assert.equal(request.include_reference,false);assert.equal(p.listStore,'aldi');
 assert.equal(p.state.shopping.at(-1).name,'Apfel');assert.equal(draws,1);
 await p.syncFromServer();assert.equal(draws,1);
});
test('Live-Abfrage überschreibt keinen neueren Stand und wartet mit Darstellung im Dialog',async()=>{
 const p=setup();p.isConnected=true;let draws=0;p.draw=()=>draws++;
 const old=p.state;p.applyState(old);
 let reply;p._hass={callWS:()=>new Promise(r=>reply=r)};
 const poll=p.syncFromServer();p.readEpoch=1;
 p.applyState({...old,shopping:[]});
 reply(old);await poll;assert.equal(p.state.shopping.length,0);
 const dialog=p.shadowRoot.querySelector('dialog');dialog.open=true;
 p._hass={callWS:async()=>old};
 await p.syncFromServer();assert.equal(draws,0);
 dialog.open=false;await p.syncFromServer();assert.equal(draws,1);
});

test('Tageswechsel aktualisiert geplante Artikel auch ohne neue Serverdaten',async()=>{
 const p=setup();p.page='list';p.isConnected=true;
 let date='2026-12-08';p.today=()=>date;p.renderedDate=date;
 const old={...p.state,shopping:[{id:'later',name:'Testartikel',qty:1,buy_from:'2026-12-09'}]};
 p.applyState(old);p._hass={callWS:async()=>old};
 const render=()=>{const out=new E();p.shopping(out);return out;};
 assert.ok(button(render(),'Für später (1)'));
 let draws=0,out;
 p.draw=()=>{p.renderedDate=p.today();out=render();draws++;};
 const dialog=p.shadowRoot.querySelector('dialog');dialog.open=true;date='2026-12-09';
 await p.syncFromServer();assert.equal(draws,0);
 dialog.open=false;await p.syncFromServer();assert.equal(draws,1);
 assert.ok(list(out).some(e=>e.tag==='strong'&&e.textContent==='Testartikel'));
 await p.syncFromServer();assert.equal(draws,1);
});

test('Signal stoesst sofortiges Nachladen an',async()=>{
 const p=setup();p.isConnected=true;let callback,received=0;
 p.resumeSync=async()=>received++;
 p._hass={connection:{subscribeEvents:async(fn,name)=>{assert.equal(name,'einkauf_alpha_updated');callback=fn;return async()=>{};}}};
 await p.subscribeSync();callback();assert.equal(received,1);
});

test('Neue Gruppe fragt einmal nach dem Symbol und speichert Artikel und Symbol zusammen',async()=>{
 const p=setup();p.page='edit';
 p.previewArticleGroups=async()=>[{path:'Getränke',name:'Getränke'}];
 p.edit(null);const d=p.shadowRoot.querySelector('dialog'),f=d.children[0];
 const fields=list(f).filter(x=>x.tag==='input');
 fields[0].value='Bier';fields[1].value='Getränke';
 await f.onsubmit({preventDefault(){}});
 assert.equal(p.logs.length,0);assert.equal(d.open,true);
 const box=list(f).find(x=>x.tag==='section'&&!x.hidden);assert.ok(box);
 const choices=list(box).filter(x=>x.tag==='ha-icon');
 assert.ok(choices.length); assert.ok(choices.every(x=>x.attrs.icon.startsWith('mdi:')));
 const pick=list(box).find(x=>x.tag==='button'&&list(x).some(y=>y.tag==='ha-icon'&&y.attrs.icon==='mdi:beer'));
 assert.ok(pick);pick.onclick();
 await f.onsubmit({preventDefault(){}});
 assert.equal(p.logs.length,1);assert.deepEqual(p.logs[0].group_icons,{'Getränke':'mdi:beer'});
 assert.equal(d.open,false);
});
test('Mehrere neue Ebenen sind ohne Symbol in einem Schritt speicherbar',async()=>{
 const p=setup();p.previewArticleGroups=async()=>[{path:'Neue',name:'Neue'},{path:'Neue / Untergruppe',name:'Untergruppe'}];
 p.edit(null);const d=p.shadowRoot.querySelector('dialog'),f=d.children[0];
 const fields=list(f).filter(x=>x.tag==='input');
 fields[0].value='Artikel';fields[1].value='Neue';fields[2].value='Untergruppe';
 await f.onsubmit({preventDefault(){}});assert.equal(p.logs.length,0);
 await f.onsubmit({preventDefault(){}});
 assert.deepEqual(p.logs[0].group_icons,{Neue:null,'Neue / Untergruppe':null});
});

test('Standardvorschläge nutzen Home-Assistant-MDI; vorhandene private Motive bleiben erhalten',()=>{
 const p=setup();
 const a={name:'Tomaten',category:'Gemüse'};
 assert.match(p.articleIcon(a),/^mdi:/);
 assert.equal(p.articleIcon({...a,icon:'🍅'}),'🍅');
 p.reference.groups={'Obst':'🍎'};
 assert.equal(p.iconForGroup(['Obst']),'🍎');
 assert.match(p.iconForGroup(['Getränke']),/^mdi:/);
});

test('Katalogartikel: Löschen braucht Bestätigung, Abbrechen sendet nichts',async()=>{
 const p=setup(),d=p.shadowRoot.querySelector('dialog');
 p.edit(p.state.catalog[0]);button(d,'Artikel löschen').onclick();
 assert.ok(list(d).some(e=>e.textContent==='Artikel löschen?'));
 button(d,'Abbrechen').onclick();assert.equal(d.open,false);assert.deepEqual(p.logs,[]);
 p.edit(p.state.catalog[0]);button(d,'Artikel löschen').onclick();
 assert.deepEqual(p.logs,[]);
 await d.children[0].onsubmit({preventDefault(){}});
 assert.deepEqual(p.logs,[{action:'catalog_delete',article_id:'m'}]);
 assert.equal(d.open,false);
 p.edit(null);assert.equal(button(d,'Artikel löschen'),undefined);
});
test('Gruppen: API-Schutz anzeigen; nach Erfolg zur Elterngruppe',async()=>{
 const p=setup(),d=p.shadowRoot.querySelector('dialog');
 p.path=['Gemüse','Wurzeln'];
 const real=p.change;p.change=async()=>{p.error='Die Gruppe enthält Artikel.';return false;};
 p.editGroup(p.path,true);button(d,'Gruppe löschen').onclick();
 await d.children[0].onsubmit({preventDefault(){}});
 assert.equal(d.open,true);
 assert.ok(list(d).some(e=>e.attrs.role==='alert'&&e.textContent==='Die Gruppe enthält Artikel.'));
 p.change=real;
 await d.children[0].onsubmit({preventDefault(){}});
 assert.deepEqual(p.logs,[{action:'catalog_group_delete',path:'Gemüse / Wurzeln'}]);
 assert.equal(p.path.join('/'),'Gemüse');assert.equal(d.open,false);
 p.editGroup([],false);assert.equal(button(d,'Gruppe löschen'),undefined);
});

test('Für später: sortierte Termine, isolierte Liste, Leeren und zurück zum aktuellen Einkauf',async()=>{
 const p=setup(),r=new E(),d=p.shadowRoot.querySelector('dialog');
 p.today=()=>'2026-12-08';p.page='list';p.listStore='aldi';p.state.shopping=[
  {id:'now',article_id:'t',name:'Toast',qty:10,store:'aldi',note:'Dunkel toasten'},
  {id:'later',article_id:'t',name:'Toast später',qty:2,buy_from:'2026-12-26',store:'aldi',note:'Für den Besuch'},
  {id:'other',name:'Nur dm',qty:1,buy_from:'2026-12-26',store:'dm'},
  {id:'early',name:'Früherer Termin',qty:1,buy_from:'2026-12-24'},
  {id:'done',name:'Schon gekauft',qty:1,buy_from:'2026-12-25',complete:true}
 ];
 const draw=()=>{r.replaceChildren();p.shopping(r);};
 const shows=t=>list(r).some(x=>x.textContent===t);
 draw();assert.ok(shows('Dunkel toasten'));assert.ok(list(r).some(x=>x.attrs['aria-label']==='Menge: 10'));
 button(r,'Für später (3)').onclick();draw();
 assert.deepEqual(list(r).filter(x=>x.tag==='button'&&x.textContent.startsWith('Ab ')).map(x=>x.textContent),['Ab 24.12.2026','Ab 26.12.2026']);
 assert.ok(!shows('Nur dm'));assert.equal(button(r,'Liste leeren'),undefined);
 button(r,'Ab 26.12.2026').onclick();draw();
 assert.ok(shows('Toast später')&&shows('Nur dm')&&shows('Für den Besuch'));
 assert.ok(!shows('Dunkel toasten')&&!shows('Früherer Termin'));
 button(r,'Liste leeren').onclick();
 assert.deepEqual(p.logs,[]);
 await d.children[0].onsubmit({preventDefault(){}});
 assert.deepEqual(p.logs,[{action:'clear_open',scope:'all',planned_for:'2026-12-26'}]);
 p.state.shopping=p.state.shopping.filter(x=>x.buy_from!=='2026-12-26');
 p.state.recent_clear={scope:'planned:2026-12-26',expires_at:new Date(Date.now()+60000).toISOString(),count:2,batch_id:'test'};
 draw();assert.equal(button(r,'Liste leeren').disabled,true);
 await button(r,'Leeren rückgängig').onclick();
 assert.deepEqual(p.logs[1],{action:'undo_clear',batch_id:'test'});
 button(r,'Zurück zur Terminübersicht').onclick();draw();
 assert.ok(button(r,'Ab 24.12.2026'));assert.equal(button(r,'Ab 26.12.2026'),undefined);
 button(r,'Zurück zum aktuellen Einkauf').onclick();draw();
 assert.ok(shows('Dunkel toasten'));assert.equal(p.listStore,'aldi');
 assert.equal(button(r,'Leeren rückgängig'),undefined);
});
test('Ganz abhaken oder 6 von 10 abhaken geht über getrennte Aktionen',async()=>{
 const p=setup(),r=new E(),d=p.shadowRoot.querySelector('dialog');p.page='list';
 p.state.shopping=[{id:'a',article_id:'t',name:'Toast',qty:10,store:null}];
 p.shopping(r);const bar=list(r).find(x=>x.className==='shop-actions');
 assert.equal(bar.children[0].textContent,'10');assert.equal(bar.children[1].children[0].attrs.icon,'mdi:check-bold');assert.equal(bar.children[2].children[0].attrs.icon,'mdi:circle-half-full');
 await button(r,'Alles abhaken: Toast').onclick();
 assert.deepEqual(p.logs[0],{action:'complete',id:'a'});
 button(r,'Teilmenge').onclick();
 const input=list(d).find(e=>e.tag==='input');assert.equal(input.max,10);input.value='6';
 await d.children[0].onsubmit({preventDefault(){}});
 assert.deepEqual(p.logs[1],{action:'complete_qty',id:'a',qty:6});
});
test('Einstellungen behalten getrennte Farben und lokal installierte Laden-Icons',async()=>{
 const p=setup(),d=p.shadowRoot.querySelector('dialog');
 p.state.settings={appearance:{buttonColor:'#102030',textColor:'#ffffff',badgeColor:'#abcdef',badgeTextColor:'#101010',storeColors:{aldi:'#806060'},storeIcons:{aldi:'example:shop'}}};
 p.settings();
 const fields=list(d).filter(x=>x.tag==='input');
 const color=fields.find(x=>x.attrs['aria-label']==='Knopffarbe als Hexwert');
 assert.equal(color.value,'#102030');color.value='#123456';
 assert.equal(p.stores[0][2],'example:shop');assert.equal(p.iconNode('example:shop').attrs.icon,'example:shop');
 await d.children[0].onsubmit({preventDefault(){}});
 assert.deepEqual(p.logs[0].appearance,{buttonColor:'#123456',textColor:'#ffffff',badgeColor:'#abcdef',badgeTextColor:'#101010',storeColors:{aldi:'#806060'},storeIcons:{aldi:'example:shop'}});
 p.settings();button(d,'Farben und Symbole zurücksetzen').onclick();
 await d.children[0].onsubmit({preventDefault(){}});
 assert.deepEqual(p.logs[1].appearance,{storeColors:{},storeIcons:{}});
});
test('Update in der Kopfzeile ist ein Link zum nativen Repo, kein Auto-Install',()=>{
 const p=setup();p.render();
 assert.match(p.shadowRoot.innerHTML,/href="\/marketplace\/repository\?owner=xC1x&repository=CNCB_beta&category=integration"/);
 assert.deepEqual(p.logs,[]);
});

test('Termin und geplante Menge erscheinen auf Artikel und Ahnen unabhängig vom Standardladen',()=>{
 const p=setup(),r=new E();p.today=()=>'2026-12-08';
 p.state.shopping=[
  {article_id:'t',qty:4,store:'lidl',buy_from:'2026-12-26'},
  {article_id:'t',qty:1,store:'aldi',buy_from:'2026-12-23'},
  {article_id:'t',qty:9,store:'lidl',buy_from:'2026-12-09',complete:true}
 ];
 p.catalog(r);
 assert.ok(list(r).some(x=>x.className==='later-tag'&&x.textContent==='5'&&x.attrs['aria-label']==='Für später: 5'));
 assert.ok(!list(r).some(x=>x.id==='menge'));
 assert.ok(list(r).some(x=>x.className==='later-tag'&&x.textContent==='5'));
 button(r,'Backwaren').onclick();r.replaceChildren();p.catalog(r);
 assert.ok(!list(r).some(x=>x.id==='menge'));
 assert.ok(list(r).some(x=>x.className==='later-tag'&&x.textContent==='5'));
 p.state.shopping.push({article_id:'t',qty:3,store:'lidl'});r.replaceChildren();p.catalog(r);
 assert.ok(list(r).some(x=>x.id==='menge'&&x.children[0].textContent===3));
 assert.equal(button(r,'Toast: eine Einheit weniger').disabled,true);
});

test('Versionsanzeige übernimmt die vollständige Release-Version aus HA',()=>{
 const p=setup(),badge=new E('span');p.shadowRoot.querySelector=()=>badge;
 p.panel={config:{version:'1.1.7'}};
 assert.equal(badge.textContent,'Alpha 1.1.7');
});
test('Direktes Update öffnet nur den passenden nativen Dialog, sonst Link',async()=>{
 const p=setup(),calls=[],events=[];let fallback=0;
 p.dispatchEvent=e=>events.push(e);p._hass={states:{'update.cncb':{state:'on'}},callWS:async req=>{
  calls.push(req);
  return req.type.endsWith('/list')?[{id:'other',full_name:'xC1x/other',category:'integration',installed:true},{id:'cncb',full_name:'xC1x/CNCB_beta',category:'integration',installed:true}]:{update_entity_id:'update.cncb',pending_upgrade:true};
 }};
 const open=()=>p.openUpdate(()=>fallback++);
 await open();
 assert.deepEqual(calls.map(x=>x.type),['marketplace/repositories/list','marketplace/repository/info']);
 assert.equal(calls[1].repository_id,'cncb');
 assert.equal(events[0].type,'hass-more-info');assert.equal(events[0].detail.entityId,'update.cncb');assert.equal(fallback,0);
 p._hass.states={};await open();assert.equal(fallback,1);assert.equal(events.length,1);
 p._hass.callWS=async()=>{throw new Error('not available');};
 await open();assert.equal(fallback,2);
});

test('inline shelf keeps categories, closes with one tap and preserves original children',()=>{
 const p=setup(),r=new E();p.catalog(r);button(r,'Gem\u00fcse').onclick();r.replaceChildren();p.catalog(r);
 assert.ok(button(r,'Backwaren'));assert.ok(list(r).some(x=>x.className==='category-inline'));
 assert.ok(button(r,'Wurzeln'));button(r,'Gem\u00fcse').onclick();r.replaceChildren();p.catalog(r);
 assert.equal(p.path.length,0);assert.ok(!list(r).some(x=>x.className==='category-inline'));
});
test('shopping minus purchases precisely one, article tap completes the whole remaining line',async()=>{
 const p=setup();p.page='list';p.state.shopping=[{id:'a',article_id:'t',name:'Toast',qty:4,store:'lidl'}];
 const r=new E();p.shopping(r);await button(r,'Ein St\u00fcck abhaken: Toast').onclick();
 assert.deepEqual(p.logs[0],{action:'complete_qty',id:'a',qty:1});
 assert.equal(button(r,'Alles abhaken: Toast').className,'shop-name-action');
 await button(r,'Alles abhaken: Toast').onclick();assert.deepEqual(p.logs[1],{action:'complete',id:'a'});
});

test('Alpha group editor moves a whole subgroup to a selected destination and keeps dialog failures local',async()=>{
 const p=setup(),d=p.shadowRoot.querySelector('dialog');p.page='edit';p.state.catalog_group_move=true;
 p.state.group_meta={'Gem\u00fcse / Wurzeln':{name:'Wurzeln'},'Backwaren / Herzhaft':{name:'Herzhaft'}};
 p.editGroup(['Gem\u00fcse','Wurzeln'],true);button(d,'Unterkategorie verschieben').onclick();
 let choices=list(d).filter(x=>x.tag==='option').map(x=>x.value);
 assert.ok(choices.includes('Backwaren')&&choices.includes('Backwaren / Herzhaft'));
 assert.ok(!choices.includes('Gem\u00fcse / Wurzeln')&&!choices.includes('Gem\u00fcse'));
 list(d).find(x=>x.tag==='select').value='Backwaren / Herzhaft';
 p.change=async()=>{p.error='Ziel wird bereits verwendet.';return false;};
 await d.children[0].onsubmit({preventDefault(){}});assert.equal(d.open,true);
 assert.ok(list(d).some(x=>x.attrs.role==='alert'&&x.textContent==='Ziel wird bereits verwendet.'));
 p.change=async (q,done)=>{p.logs.push(JSON.parse(JSON.stringify(q)));done({moved_path:'Backwaren / Herzhaft / Wurzeln'});return true;};
 await d.children[0].onsubmit({preventDefault(){}});
 assert.deepEqual(p.logs[0],{action:'catalog_group_move',path:'Gem\u00fcse / Wurzeln',target_parent:'Backwaren / Herzhaft'});
 assert.equal(p.path.join(' / '),'Backwaren / Herzhaft / Wurzeln');assert.equal(d.open,false);
});
