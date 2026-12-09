const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const path=require("node:path");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,headless:true});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    page.setDefaultTimeout(7500); const errors=[];page.on("pageerror",error=>errors.push(error.message));
    const host="http://cncb-stock.test";
    await page.route(host+"/**",async route=>{
      const name=new URL(route.request().url()).pathname;
      if(name==="/panel.js")return route.fulfill({path:path.join(__dirname,"custom_components/einkauf_alpha/panel.js")});
      return route.fulfill({contentType:"text/html; charset=utf-8",body:`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">
      <cncb-einkauf-alpha-panel></cncb-einkauf-alpha-panel><script type="module">
      import "/panel.js";
      const p=document.querySelector("cncb-einkauf-alpha-panel");
      const catalog=[{id:"abc",name:"Tomaten",category:"Gemüse",icon:"mdi:food"}];
      const stock={locations:[{id:"keller",label:"Keller"}],lots:[],targets:{},pending:0};
      p.hass={callWS:async req=>{
        if(req.type==="einkauf_alpha/state")return {catalog,shopping:[],settings:{appearance:{},undo_delay:60},stock};
        if(req.data?.action==="stock_in"){stock.lots.push({id:"lot",article_id:req.data.article_id,location_id:req.data.location_id,
          units:req.data.qty,expires_on:req.data.expires_on,reserved_for:req.data.reserved_for});return {ok:true};}
        if(req.data?.action==="adjust_qty")return {ok:true};
        if(req.data?.action==="purchase_insight")return {purchase_count:8,quantity_total:16,purchase_days:8,mean_interval_days:14,next_purchase_day:"2099-12-29"};
        throw new Error("Unbekannte Aktion");
      }};
      </script>`});
    });
    await page.goto(host);
    const panel=page.locator("cncb-einkauf-alpha-panel");
    await panel.getByRole("button",{name:"Lager",exact:true}).click();
    await panel.getByRole("button",{name:"Einlagern",exact:true}).click();
    await panel.getByLabel("Artikel",{exact:true}).selectOption("abc");
    await panel.getByLabel("Menge",{exact:true}).fill("4");
    await panel.getByLabel("Mindesthaltbarkeit (optional)").fill("2030-01-03");
    await panel.getByRole("button",{name:"Speichern",exact:true}).click();
    await panel.getByText("Tomaten · 4 Stück").waitFor();
    await panel.getByText("MHD 03.01.2030",{exact:true}).waitFor();
    await panel.getByRole("button",{name:"Einkaufsliste",exact:true}).click();
    await panel.getByText(/^Gemüse$/i).click();
    await panel.getByRole("button",{name:"Tomaten",exact:true}).click();
    await panel.getByRole("button",{name:"Kaufhistorie",exact:true}).click();
    await panel.getByText("Voraussichtlich wieder gebraucht: 29.12.2099").waitFor();
    assert.deepEqual(errors,[]);
    console.log("Inventory and purchase insights passed in mobile Chrome with mocked Home Assistant.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
