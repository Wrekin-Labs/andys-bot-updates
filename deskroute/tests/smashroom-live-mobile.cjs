
// Read-only smoke tests for a public website. No forms, bookings, purchases or chat messages are submitted.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root='https://www.thesmashroom.co.uk';
const paths=['/','/rooms/','/book-a-rehearsal/','/gift-vouchers/','/merchandise/','/contact/','/studio/','/smashroom-music-wellbeing-cic/'];
const profiles=[[320,568],[360,800],[390,844],[412,915],[768,1024],[640,360]];
const tests=profiles.flatMap(([width,height])=>paths.map(path=>({width,height,path})));
(async()=>{
 const browser=await chromium.launch({headless:true});
 const results=[];
 try{
  for(const {width,height,path} of tests){
   const ctx=await browser.newContext({viewport:{width,height},isMobile:width<520,hasTouch:true,deviceScaleFactor:1});
   const p=await ctx.newPage();p.setDefaultTimeout(12000);
   const issues=[];
   try{
    const response=await p.goto(root+path,{waitUntil:'domcontentloaded',timeout:25000});
    if(!response||response.status()>=400)throw Error('Page HTTP '+(response?.status()??'no response'));
    const launch=p.getByRole('button',{name:'Open support chat',exact:true});
    await launch.waitFor({state:'visible'});
    const diag=p.getByRole('dialog',{name:'Support chat'});
    if(await diag.isVisible())issues.push('chat auto-opened on navigation');
    const doc=await p.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth,title:document.title,body:document.body.innerText.slice(0,300)}));
    if(doc.scroll>doc.viewport+2)issues.push('document horizontal overflow '+doc.scroll+'/'+doc.viewport);
    if(path==='/'||path==='/rooms/'||path==='/book-a-rehearsal/'){
      if(!await p.getByText(/£16/).count())issues.push('current rehearsal price missing');
    }
    if(path==='/'){
      const header=p.getByRole('link',{name:'Ask AI or the Smash Room team'});
      if(await header.isVisible())await header.click();else {issues.push('Ask AI header button hidden');await launch.click()}
      await diag.waitFor({state:'visible'});
      const layout=await p.evaluate(()=>{const s=document.querySelector('#deskroute-widget-host').shadowRoot;const rect=e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,h:r.height,w:r.width}};return {panel:rect(s.querySelector('.dr-panel')),close:rect(s.querySelector('.dr-close')),send:rect(s.querySelector('.dr-send')),input:rect(s.querySelector('.dr-ta')),font:getComputedStyle(s.querySelector('.dr-ta')).fontSize,viewport:{w:innerWidth,h:innerHeight}}});
      if(layout.panel.left<0||layout.panel.top<0||layout.panel.right>layout.viewport.w+1||layout.panel.bottom>layout.viewport.h+1)issues.push('chat panel outside viewport');
      if(layout.send.bottom>layout.panel.bottom||layout.input.bottom>layout.panel.bottom)issues.push('chat composer clipped');
      if(layout.close.h<44||layout.close.w<44||layout.send.h<44)issues.push('chat touch target below 44px');
      if(width<520&&Number(layout.font.replace('px',''))<16)issues.push('phone input text below 16px');
      await diag.getByRole('button',{name:'Close chat',exact:true}).click();
      if(await diag.isVisible())issues.push('chat stayed open after closing');
      const colours=await p.evaluate(()=>Array.from(document.querySelectorAll('.sr-cinema-service__num,.sr-new-news .sr-new-kicker,.sr-new-archive .sr-new-text-link')).map(e=>getComputedStyle(e).color));
      if(!colours.includes('rgb(255, 119, 123)')||!colours.includes('rgb(168, 32, 39)')||!colours.includes('rgb(255, 150, 152)'))issues.push('updated accessible colours missing');
      const hamburger=p.locator('.elementskit-menu-hamburger').first();
      if(await hamburger.isVisible()){
       await hamburger.click();
       const closeMenu=p.locator('.elementskit-menu-close').first();
       if(await closeMenu.isVisible())await closeMenu.click();else issues.push('mobile navigation did not open or close control missing');
      }
    }
    console.log(JSON.stringify({width,height,path,title:doc.title,issues}));
   }catch(e){issues.push(String(e.message).slice(0,300));console.log(JSON.stringify({width,height,path,issues}));}
   results.push({width,height,path,issues});
   await ctx.close();
  }
 }finally{await browser.close();}
 const failures=results.filter(x=>x.issues.length);
 console.log('LIVE_MOBILE_RESULT '+JSON.stringify({passed:results.length-failures.length,total:results.length,failures}));
 assert.equal(failures.length,0,'Some live mobile checks failed');
})().catch(e=>{console.error(e);process.exitCode=1});
