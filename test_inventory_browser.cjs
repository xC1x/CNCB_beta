const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const path=require("node:path");

const appHost="http://cncb-stock.test";
const fixture=String.raw`
  const panel=document.querySelector("cncb-einkauf-alpha-panel");
  const catalog=[
    {id:"tomato",name:"Tomaten",category:"Gemüse",subgroup:"Frisch",icon:"mdi:food"},
    {id:"pepper",name:"Paprika",category:"Gemüse",subgroup:"Frisch",icon:"mdi:chili-mild"},
    {id:"coffee",name:"Kaffee",category:"Getränke",icon:"mdi:coffee"},
  ];
  const stock={
    locations:[{id:"keller",label:"Keller"},{id:"schrank",label:"Schrank"}],
    lots:[], targets:{tomato:"keller"}, pending:0,
    incoming:[
      {purchase_id:"buy-ready",article_id:"tomato",name:"Tomaten",units:3,ready:true},
      {purchase_id:"buy-pending",article_id:"pepper",name:"Paprika",units:2,ready:false,ready_at:"2099-12-29T12:00:00Z"},
      {purchase_id:"buy-free",article_id:null,name:"Espresso lose",units:2,ready:true},
    ],
  };
  const writes=[];
  const book=(row)=>stock.lots.push({id:"lot-"+stock.lots.length, ...row});
  window.fixture={writes,stock,catalog,rejectAssignment:false,releaseAssignment:null};
  panel.hass={callWS:async req=>{
    if(req.type==="einkauf_alpha/state")return structuredClone({
      catalog,shopping:[],settings:{appearance:{},undo_delay:60},
      ...(location.pathname!=="/legacy"?{stock:location.pathname==="/empty"?{...stock,incoming:[]}:stock}:{})
    });
    if(req.type!=="einkauf_alpha/change")throw new Error("Unbekannter Aufruf "+req.type);
    const data=req.data; writes.push(data);
    switch(data.action) {
      case "stock_in":
        book({article_id:data.article_id,location_id:data.location_id,units:data.qty,
          expires_on:data.expires_on,reserved_for:data.reserved_for});
        return {ok:true};
      case "stock_assign":{
        if(window.fixture.rejectAssignment){window.fixture.rejectAssignment=false;throw new Error("Lagerort nicht verfügbar.");}
        if(window.fixture.holdAssignment)await new Promise(resolve=>{window.fixture.releaseAssignment=resolve;});
        const entry=stock.incoming.find(i=>i.purchase_id===data.purchase_id);
        if(!entry)throw new Error("Kauf wurde bereits zugeordnet.");
        if(!entry.ready)throw new Error("Rückgängig-Frist läuft.");
        const id=data.article_id||entry.article_id;
        if(!catalog.some(a=>a.id===id))throw new Error("Artikel erforderlich.");
        book({article_id:id,location_id:data.location_id,units:entry.units});
        stock.incoming=stock.incoming.filter(i=>i!==entry);
        return {ok:true};
      }
      case "catalog_group_preview":return {missing_groups:[]};
      case "catalog_save":{
        let article=catalog.find(a=>a.id===data.article_id);
        if(!article&&!data.article_id){
          article={...data,id:"new-"+catalog.length};catalog.push(article);
        }
        if(!article)throw new Error("Kein Katalogartikel.");
        if(Object.hasOwn(data,"stock_location_id")){
          if(data.stock_location_id)stock.targets[article.id]=data.stock_location_id;
          else delete stock.targets[article.id];
        }
        return {ok:true,article_id:article.id};
      }
      case "adjust_qty":return {ok:true};
      case "purchase_insight":return {purchase_count:8,quantity_total:16,purchase_days:8,mean_interval_days:14,next_purchase_day:"2099-12-29"};
      default:throw new Error("Unbekannte Aktion "+data.action);
    }
  }};
`;
const button=(root,name)=>root.getByRole("button",{name,exact:true});
const dialog=panel=>panel.locator("dialog[open]");
const writeList=page=>page.evaluate(()=>window.fixture.writes);

async function open(browser, pathname="/"){
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  page.setDefaultTimeout(7500);
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.route(appHost+"/**",async route=>{
    const routePath=new URL(route.request().url()).pathname;
    if(routePath==="/panel.js")return route.fulfill({path:path.join(__dirname,"custom_components/einkauf_alpha/panel.js")});
    return route.fulfill({contentType:"text/html; charset=utf-8",body:
      '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">'+
      '<cncb-einkauf-alpha-panel></cncb-einkauf-alpha-panel>'+
      '<script type="module">import "/panel.js";'+fixture+'</script>'});
  });
  await page.goto(appHost+pathname);
  await page.waitForFunction(()=>window.fixture);
  return {page,panel:page.locator("cncb-einkauf-alpha-panel"),errors};
}

async function manualAndForecast(page,panel){
  await button(panel,"Lager").click();
  await button(panel,"Einlagern").click();
  const d=dialog(panel), picker=d.locator("[data-stock-picker]");
  await picker.waitFor();
  assert.equal(await d.locator("select").filter({has:page.locator('option[value="tomato"]')}).count(),0);
  await button(picker,"Gemüse").click();
  await button(picker,"Frisch").click();
  await picker.locator('[data-stock-article="tomato"]').waitFor();
  await picker.locator("[data-stock-search]").fill("Kaff");
  await picker.locator('[data-stock-article="coffee"]').waitFor();
  assert.equal(await picker.locator('[data-stock-article="tomato"]').count(),0);
  const bounds=await picker.boundingBox();
  assert.ok(bounds.x>=0&&bounds.x+bounds.width<=390.5,"picker fits 390 CSS pixels");
  await picker.locator("[data-stock-search]").fill("Tomat");
  await picker.locator('[data-stock-article="tomato"]').click();
  await d.getByLabel("Menge",{exact:true}).fill("4");
  const extra=d.getByText("Weitere Angaben",{exact:true});
  if(await extra.count())await extra.click();
  await d.getByLabel("Mindesthaltbarkeit (optional)").fill("2030-01-03");
  await d.locator('[data-stock-location="keller"]').click();
  await button(d,"Einlagern").click();
  await panel.getByText("Tomaten · 4 Stück",{exact:true}).waitFor();
  await panel.getByText("MHD 03.01.2030",{exact:true}).waitFor();
  const written=(await writeList(page)).find(r=>r.action==="stock_in");
  assert.equal(written.article_id,"tomato");assert.equal(written.qty,4);
  await button(panel,"Einkaufsliste").click();
  await panel.getByText(/^Gemüse$/i).click();
  await panel.getByText(/^Frisch$/i).click();
  await button(panel,"Tomaten").click();
  await button(panel,"Kaufhistorie").click();
  await panel.getByText("Voraussichtlich wieder gebraucht: 29.12.2099").waitFor();
}

async function defaultStock(page,panel){
  await button(panel,"Katalog bearbeiten").click();
  await panel.getByText(/^Gemüse$/i).click();
  await panel.getByText(/^Frisch$/i).click();
  await button(panel,"Tomaten").click();
  let d=dialog(panel);
  const loc=id=>d.locator('[data-article-stock-location="'+id+'"]');
  assert.equal(await loc("keller").getAttribute("aria-pressed"),"true");
  await loc("schrank").click();
  assert.equal(await loc("schrank").getAttribute("aria-pressed"),"true");
  await button(d,"Speichern").click();
  await d.waitFor({state:"hidden"});
  await button(panel,"Tomaten").click();
  assert.equal(await loc("schrank").getAttribute("aria-pressed"),"true");
  await loc("").click();
  await button(d,"Speichern").click();
  await d.waitFor({state:"hidden"});
  const catalogWrites=(await writeList(page)).filter(r=>r.action==="catalog_save");
  assert.deepEqual(catalogWrites.map(r=>[r.article_id,r.stock_location_id]),[["tomato","schrank"],["tomato",null]]);
}

async function incoming(page,panel){
  await button(panel,"Lager").click();
  await button(panel,"Eingekauft").click();
  const d=dialog(panel);
  const card=id=>panel.locator('[data-stock-incoming="'+id+'"]');
  for(const id of ["buy-ready","buy-pending","buy-free"])await card(id).waitFor();
  const pending=card("buy-pending");
  assert.ok(!await pending.isEnabled(),"pending undo cannot be assigned");
  assert.equal((await writeList(page)).filter(r=>r.action==="stock_assign").length,0);
  await card("buy-ready").click();
  await page.evaluate(()=>window.fixture.holdAssignment=true);
  await panel.locator('[data-stock-assign="schrank"]').click();
  // Implementations may submit directly via a location button or use the form footer.
  if(!(await writeList(page)).some(r=>r.action==="stock_assign"))
    await d.locator('button[type="submit"]').click();
  await page.waitForFunction(()=>typeof window.fixture.releaseAssignment==="function");
  const assignControls=panel.locator("[data-stock-assign]:visible");
  for(const entry of await assignControls.all()){
    // A selected location button need not itself be disabled if submitting is a separate button.
    if(!(await d.locator('button[type="submit"]:visible').count()))assert.ok(!await entry.isEnabled());
  }
  if(await d.locator('button[type="submit"]:visible').count())assert.ok(!await d.locator('button[type="submit"]').isEnabled());
  await page.evaluate(()=>{window.fixture.holdAssignment=false;window.fixture.releaseAssignment();});
  await d.waitFor({state:"hidden"});
  const readyWrites=(await writeList(page)).filter(r=>r.action==="stock_assign");
  assert.equal(readyWrites.length,1);
  assert.equal(readyWrites[0].purchase_id,"buy-ready");
  assert.equal(readyWrites[0].location_id,"schrank");
  const data=await page.evaluate(()=>({lots:window.fixture.stock.lots,targets:window.fixture.stock.targets}));
  assert.equal(data.lots.find(i=>i.article_id==="tomato").units,3,"a partial checkout retains its purchased quantity");
  assert.equal(data.targets.tomato,"keller","one-off assignment must not overwrite article default");
}


async function incomingUnmatched(page,panel){
  await button(panel,"Lager").click();
  await button(panel,"Eingekauft").click();
  await panel.locator('[data-stock-incoming="buy-free"]').click();
  const d=dialog(panel), picker=d.locator("[data-stock-picker]");
  await picker.waitFor();
  assert.equal((await writeList(page)).filter(r=>r.action==="stock_assign").length,0);
  await picker.locator("[data-stock-search]").fill("Kaff");
  await picker.locator('[data-stock-article="coffee"]').click();
  await page.evaluate(()=>window.fixture.rejectAssignment=true);
  const assign=async ()=>{
    const before=(await writeList(page)).filter(r=>r.action==="stock_assign").length;
    await panel.locator('[data-stock-assign="schrank"]').click();
    if((await writeList(page)).filter(r=>r.action==="stock_assign").length===before)
      await d.locator('button[type="submit"]').click();
  };
  await assign();
  await d.getByText("Lagerort nicht verfügbar.",{exact:true}).waitFor();
  await assign();
  await d.waitFor({state:"hidden"});
  const writes=(await writeList(page)).filter(r=>r.action==="stock_assign");
  assert.equal(writes.length,2);
  assert.deepEqual(writes.map(r=>[r.purchase_id,r.location_id,r.article_id]),
    [["buy-free","schrank","coffee"],["buy-free","schrank","coffee"]]);
  const lots=await page.evaluate(()=>window.fixture.stock.lots);
  assert.equal(lots.length,1,"failed attempt must not book stock");
  assert.equal(lots[0].article_id,"coffee");
}


async function incomingCreateArticle(page,panel){
  await button(panel,"Lager").click();
  await button(panel,"Eingekauft").click();
  await panel.locator('[data-stock-incoming="buy-free"]').click();
  const d=dialog(panel);
  await button(d,"Als neuen Katalogartikel anlegen").click();
  await d.getByLabel("Artikelname",{exact:true}).waitFor();
  assert.equal(await d.getByLabel("Artikelname",{exact:true}).inputValue(),"Espresso lose");
  await d.getByLabel("Artikelgruppe",{exact:true}).fill("Getränke");
  await button(d,"Speichern").click();
  await d.locator('[data-stock-assign="keller"]').waitFor();
  await d.locator('[data-stock-assign="keller"]').click();
  await button(d,"Einlagern").click();
  await d.waitFor({state:"hidden"});
  await panel.locator('[data-stock-incoming="buy-free"]').waitFor({state:"detached"});
  const writes=(await writeList(page)).filter(r=>["catalog_save","stock_assign"].includes(r.action));
  assert.equal(writes.length,2);
  assert.equal(writes[0].action,"catalog_save");
  assert.equal(writes[0].name,"Espresso lose");
  assert.equal(writes[1].action,"stock_assign");
  assert.equal(writes[1].article_id,"new-3");
  const saved=await page.evaluate(()=>window.fixture.stock.lots);
  assert.equal(saved[0].units,2);
}

async function main(){
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,headless:true});
  try {
    for(const check of [manualAndForecast,defaultStock,incoming,incomingUnmatched,incomingCreateArticle]){
      const {page,panel,errors}=await open(browser);
      try {await check(page,panel);assert.deepEqual(errors,[]);console.log(check.name+" passed");}
      finally {await page.close();}
    }
    const {page,panel,errors}=await open(browser,"/legacy");
    try {
      await button(panel,"Im Laden").waitFor();
      assert.equal(await button(panel,"Lager").count(),0);
      assert.deepEqual(errors,[]);
      console.log("Legacy state without inventory passed");
    } finally {await page.close();}
    const empty=await open(browser,"/empty");
    try {
      await button(empty.panel,"Lager").click();
      await button(empty.panel,"Eingekauft").click();
      await empty.panel.getByText("Keine Einkäufe zum Einlagern.",{exact:true}).waitFor();
      assert.equal(await empty.panel.locator("[data-stock-incoming]").count(),0);
      assert.deepEqual(await writeList(empty.page),[]);
      assert.deepEqual(empty.errors,[]);
      console.log("Empty incoming queue passed");
    } finally {await empty.page.close();}
    console.log("Chromium "+browser.version()+"; 390x844 CSS pixels, touch/mobile, mocked Home Assistant.");
  } finally {await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
