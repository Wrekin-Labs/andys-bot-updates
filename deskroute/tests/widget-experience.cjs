const { chromium } = require('playwright');
const fs=require('fs'),assert=require('node:assert/strict'),{createServer}=require('node:http');
const source=fs.readFileSync(__dirname+'/../widget/deskroute-widget.js','utf8');
(async()=>{
 const server=createServer((req,res)=>res.writeHead(404).end());
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.DESKROUTE_CHROMIUM_PATH?{executablePath:process.env.DESKROUTE_CHROMIUM_PATH}:{})});
 let passed=0;
 try {
 for (const width of [320,360,390,768,1440]){
   let messages=[],posts=0,fail=false;
   const context=await browser.newContext({viewport:{width,height:844},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:1});
   await context.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if(url.origin!==base)return route.abort();
      if(url.pathname==='/widget.js')return route.fulfill({contentType:'application/javascript; charset=utf-8',body:source});
      if(url.pathname==='/api'){
        if(route.request().method()==='GET')return route.fulfill({json:{display_name:'The Smash Room',welcome_message:'How can we help?',privacy_url:'/privacy',require_name:false,require_email:false,is_open:false,offline_message:'Closed for Christmas — reopening 4 January.'}});
        posts++;const d=route.request().postDataJSON();
        if(fail)return route.fulfill({status:500,json:{error:'internal error'}});
        messages=[{direction:'inbound',author_type:'customer',body:d.message,created_at:'2026-12-18T21:00:00Z'},{direction:'outbound',author_type:'ai',body:'Synthetic reply only.',created_at:'2026-12-18T21:00:01Z'}];return route.fulfill({json:{conversationId:'synthetic-c',visitorToken:'synthetic-t',answer:'Synthetic reply only.'}});
      }
      if(url.pathname==='/sync')return route.fulfill({json:{messages:route.request().postDataJSON().after?[]:messages}});
      if(url.pathname==='/privacy')return route.fulfill({body:'privacy',contentType:'text/plain'});
      return route.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0"><button data-deskroute-open>Ask the Smash Room</button><script src="/widget.js" data-deskroute-key="synthetic-key" data-deskroute-title="The Smash Room" data-deskroute-endpoint="/api" data-deskroute-sync-endpoint="/sync" data-deskroute-experience="music" data-deskroute-launcher-label="Ask AI" data-deskroute-help-url="/contact"></script></body></html>'});
   });
   const page=await context.newPage();
   page.on('pageerror', e=>console.error('Widget fixture error:',e.message));
   await page.goto(base+'/');
   await page.locator('#deskroute-widget-host').waitFor({state:'attached'});
   assert.equal(await page.locator('#deskroute-widget-host .dr-btn').getAttribute('aria-label'),'Open support chat — Ask AI');
   let launcher=page.getByRole('button',{name:'Open support chat — Ask AI',exact:true});
   await launcher.waitFor();
   await page.getByRole('button',{name:'Ask the Smash Room',exact:true}).click();
   await page.getByText('Closed for Christmas — reopening 4 January.',{exact:true}).waitFor();
   const panel=page.getByRole('dialog',{name:'Support chat'});
   const box=await panel.boundingBox();
   assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=844,JSON.stringify({width,box}));
   assert.equal(await panel.getByRole('link',{name:'Privacy notice'}).getAttribute('href'),base+'/privacy');
   assert.equal(await panel.getByRole('link',{name:'Contact the team'}).getAttribute('href'),base+'/contact');
   const prompts=panel.getByRole('button',{name:'Gift vouchers',exact:true});
   await prompts.click();
   const input=panel.getByRole('textbox',{name:'How can we help?',exact:true});
   assert.equal(await input.inputValue(),'How can I buy a gift voucher?');
   assert.equal(posts,0);
   fail=true;await panel.getByRole('button',{name:'Send',exact:true}).click();await panel.getByText('Your message could not be sent. Please try again.',{exact:true}).waitFor();
   assert.equal(await input.inputValue(),'How can I buy a gift voucher?');
   assert.equal(posts,1);
   fail=false;await panel.getByRole('button',{name:'Send',exact:true}).click();await panel.getByText('Synthetic reply only.',{exact:true}).waitFor();
   await page.waitForFunction(()=>!document.querySelector('#deskroute-widget-host').shadowRoot.querySelector('.dr-send').disabled);
   assert.equal(posts,2);
   await panel.getByRole('button',{name:'Close chat'}).click();
   assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Ask the Smash Room');
   await launcher.click();
   await panel.getByText('Synthetic reply only.',{exact:true}).waitFor();
   await page.keyboard.press('Escape');
   assert.equal(await panel.isVisible(),false);
   assert.equal(await page.evaluate(()=>document.activeElement.shadowRoot?.activeElement?.getAttribute('aria-label')),'Open support chat — Ask AI');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   await launcher.click();await panel.getByText('Synthetic reply only.',{exact:true}).waitFor();
   await panel.getByRole('button',{name:'Clear chat on this device',exact:true}).click();
   await panel.getByRole('button',{name:'Confirm clear on this device',exact:true}).click();
   await panel.getByRole('button',{name:'Gift vouchers',exact:true}).waitFor();
   assert.equal(await page.evaluate(()=>localStorage.getItem('deskroute-state-synthetic-key')),null);
   assert.equal(await panel.getByText('Synthetic reply only.',{exact:true}).count(),0);
   assert.equal(posts,2);
   console.log('PASS',width,'px: layout, safe suggested prompt, failed-send recovery, privacy, mock conversation, focus and Escape');
   passed++;
   await context.close();
 }
 console.log(passed+' responsive synthetic browser flows passed; no live messages sent.');
 } finally {await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exit(1)});
