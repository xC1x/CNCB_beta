const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const path=require("node:path");
const host="http://alpha-ui.test";
const panelFile=path.join(__dirname,"custom_components/einkauf_alpha/panel.js");
const demo=String.raw`
const panel=document.querySelector("cncb-einkauf-alpha-panel");
const state={catalog:[
 {id:"a", name:"Apfel",category:"Obst",subgroup:"Regional / Saison",icon:"mdi:fruit-apple",position:1},
 {id:"p", name:"Birne",category:"Obst",subgroup:"Regional / Saison",icon:"mdi:fruit-pear",position:2},
 {id:"t", name:"Tee",category:"Getränke",subgroup:null,icon:"mdi:tea",position:3}],
 shopping:[{id:"s",article_id:"a",name:"Apfel",qty:3,complete:false}], settings:{undo_delay:0},
 group_meta:{"Obst / Regional":{name:"Regional"},"Obst / Regional / Saison":{name:"Saison"},"Getränke / Warm":{name:"Warm"}},
 catalog_group_move:true};
const calls=[];window.demo={calls,state,reject:true};
panel.hass={callWS:async req=>{if(req.type==="einkauf_alpha/state")return structuredClone(state);
 const q=req.data;calls.push({...q});
 if(q.action==="catalog_group_move"){if(window.demo.reject){window.demo.reject=false;throw Error("Ziel kollidiert.");}
  for(const a of state.catalog)if(a.subgroup==="Regional / Saison"){a.category="Getränke";a.subgroup="Warm / Saison";}
  return {ok:true,moved_path:"Getränke / Warm / Saison"};}
 return {ok:true};}};
`;
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,headless:true});
 try{
  for(const width of [390,1100]){
   const page=await browser.newPage({viewport:{width,height:820}}); const errors=[];page.on("pageerror",e=>errors.push(e.message));
   await page.route(host+"/**",route=>new URL(route.request().url()).pathname==="/panel.js"?route.fulfill({path:panelFile,contentType:"text/javascript"}):route.fulfill({contentType:"text/html; charset=utf-8",body:"<!doctype html><meta name=viewport content=\"width=device-width, initial-scale=1\"><cncb-einkauf-alpha-panel></cncb-einkauf-alpha-panel><script type=module>import \"/panel.js\";"+demo+"</script>"}));
   await page.goto(host);await page.waitForFunction(()=>window.demo);
   const panel=page.locator("cncb-einkauf-alpha-panel");const b=(name)=>panel.getByRole("button",{name,exact:true});
   await b("Obst").click();await b("Regional").click();await b("Saison").click();
   const frame=panel.locator(".category-inline");await frame.waitFor();
   assert.equal(await panel.locator("dialog[open]").count(),0);
   const card=frame.locator(".ep-live-card").first();
   assert.ok((await card.boundingBox()).width<=143);
   await b("Apfel").click();
   assert.equal((await page.evaluate(()=>window.demo.calls)).at(-1).qty_delta,1);
   await b("Obst").click();assert.equal(await frame.count(),0);
   await b("Im Laden").click();await b("Ein Stück abhaken: Apfel").click();
   await page.waitForFunction(()=>window.demo.calls.some(q=>q.action==="complete_qty"&&q.qty===1));
   if(width===1100){
    await b("Katalog bearbeiten").click();await b("Obst").click();await b("Regional").click();await b("Saison").click();
    await b("Diese Gruppe bearbeiten").click();await b("Unterkategorie verschieben").click();
    await panel.getByLabel("Zielkategorie").selectOption("Getränke / Warm");
    await b("Speichern").click();await panel.getByRole("alert").getByText("Ziel kollidiert.",{exact:true}).waitFor();
    await b("Speichern").click();await panel.locator("dialog[open]").waitFor({state:"hidden"});
    assert.ok((await page.evaluate(()=>window.demo.calls)).some(q=>q.action==="catalog_group_move"));
   }
   assert.deepEqual(errors,[]);await page.close();
  }
  console.log("Chromium "+browser.version()+"; Alpha inline and checkout at 390/1100 px; editor error and success.");
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
