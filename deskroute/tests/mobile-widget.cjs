
const {chromium}=require('playwright');const assert=require('node:assert/strict');const fs=require('node:fs');
const source=fs.readFileSync(process.argv[2]||__dirname+'/../widget/deskroute-widget.js','utf8');
(async()=>{
 const browser=await chromium.launch({headless:true,ignoreDefaultArgs:['--hide-scrollbars'],args:['--no-sandbox']});
 const failures=[];
 try {
 for(const [width,height] of [[320,480],[320,568],[360,640],[390,844],[412,915],[768,1024],[640,360]]){
  console.log('TEST VIEWPORT '+width+'x'+height);let messages=[],posts=0;
  const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:width<520,deviceScaleFactor:1});
  await c.route('**/*',async route=>{
   const u=new URL(route.request().url());assert.equal(u.hostname,'widget.test');
   if(u.pathname==='/widget.js')return route.fulfill({contentType:'application/javascript',body:source});
   if(u.pathname==='/api'){
    if(route.request().method()==='GET')return route.fulfill({json:{display_name:'The Smash Room',require_name:false,require_email:false,welcome_message:'Ask us about rehearsals, gear, vouchers or repairs.',is_open:false,offline_message:'Closed for Christmas — reopening Monday 4 January 2027.'}});
    const q=route.request().postDataJSON().message;posts++;
    const answer='You can buy a digital voucher towards amplifier servicing. Repair parts and replacement valves are quoted separately. See https://www.thesmashroom.co.uk/gift-vouchers/#amp-service-vouchers for more information. Rehearsals £16/hour.';
    messages.push({id:'in-'+posts,direction:'inbound',body:q,author_type:'customer',created_at:new Date().toISOString()},{id:'out-'+posts,direction:'outbound',body:answer,author_type:'ai',created_at:new Date().toISOString()});
    return route.fulfill({json:{conversationId:'fixture-conversation',visitorToken:'fixture-token',answer}});
   }
   if(u.pathname==='/sync')return route.fulfill({json:{messages:route.request().postDataJSON().after?[]:messages}});
   return route.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;min-height:160vh"><a href="/vouchers">Gift vouchers page</a><script src="/widget.js" data-deskroute-key="fixture" data-deskroute-title="The Smash Room" data-deskroute-endpoint="https://widget.test/api" data-deskroute-sync-endpoint="https://widget.test/sync"></script></body></html>'});
  });
  const p=await c.newPage();p.setDefaultTimeout(10000);await p.goto('https://widget.test/');
  const launch=p.getByRole('button',{name:'Open support chat'});await launch.waitFor();
  const dlg=p.getByRole('dialog',{name:'Support chat'});assert.equal(await dlg.isVisible(),false);
  const launchBox=await launch.boundingBox();
  await launch.click();await p.getByText('Closed for Christmas — reopening Monday 4 January 2027.',{exact:true}).waitFor();const box=await dlg.boundingBox();
  const input=p.getByRole('textbox',{name:'How can we help?'}),send=p.getByRole('button',{name:'Send'}),close=p.getByRole('button',{name:'Close chat'});
  await input.fill('Do vouchers cover replacement valves?');await send.click();await p.getByText(/You can buy a digital voucher/).waitFor();await p.waitForFunction(()=>!document.querySelector('#deskroute-widget-host').shadowRoot.querySelector('.dr-send').disabled);
  const layout=await p.evaluate(()=>{const s=document.querySelector('#deskroute-widget-host').shadowRoot;const b=s.querySelector('.dr-msgs'),input=s.querySelector('.dr-ta'),send=s.querySelector('.dr-send'),panel=s.querySelector('.dr-panel'),close=s.querySelector('.dr-close');const rect=e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height,width:r.width}};return {clientWidth:document.documentElement.clientWidth,bubbleScroll:b.scrollWidth,bubbleClient:b.clientWidth,input:rect(input),send:rect(send),close:rect(close),panel:rect(panel),font:getComputedStyle(input).fontSize,bubbleCount:s.querySelectorAll('.dr-msg:not(.me)').length}});
  const errs=[];
  if(box.x<0||box.y<0||box.x+box.width>layout.clientWidth+1||box.y+box.height>height+1)errs.push('panel outside viewport');
  if(launchBox.height<44||launchBox.width<44)errs.push('launcher <44px');
  if(layout.bubbleScroll>layout.bubbleClient+1)errs.push('message horizontal overflow');
  if(layout.input.bottom>layout.panel.bottom||layout.send.bottom>layout.panel.bottom)errs.push('composer clipped');
  if(layout.send.height<44||layout.close.height<44||layout.close.width<44)errs.push('touch target <44px');
  if(width<520&&parseInt(layout.font)<16)errs.push('mobile input font <16px');
  if(layout.bubbleCount!==1)errs.push('reply duplicate');
  await close.click();assert.equal(await dlg.isVisible(),false);
  await p.getByRole('link',{name:'Gift vouchers page'}).click();await launch.waitFor();assert.equal(await dlg.isVisible(),false);await launch.click();await p.getByText(/You can buy a digital voucher/).waitFor();assert.equal(await p.getByText(/You can buy a digital voucher/).count(),1);assert.equal(posts,1);
  if(errs.length)failures.push({width,height,errs});
  console.log(JSON.stringify({width,height,errs,layout,launchBox}));
  await c.close();
 }
 console.log('RESULT '+JSON.stringify({passed:7-failures.length,failures}));if(failures.length)process.exitCode=1;
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
