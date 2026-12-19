import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
async function runWidgetSyncRegression(source){
  const check=(ok,msg)=>{if(!ok)throw Error(msg);};
  const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
  const event={preventDefault(){}};
  const point=(n,dir,body)=>({id:String(n),direction:dir,author_type:dir==='inbound'?'customer':'system',body,created_at:'2026-12-19T08:00:'+String(n).padStart(2,'0')+'.000Z'});
  function harness(){
    const requests=[],timers=new Map(),created=new Map(),elements=new Map(),storage=new Map(); let nextTimer=0;
    const make=()=>{const attrs=new Map(),classes=new Set();return {attrs,classes,children:[],style:{},textContent:'',value:'',disabled:false,required:false,placeholder:'',isConnected:true,scrollTop:0,scrollHeight:0,focus(){},click(){return this.onclick?.();},setAttribute(k,v){attrs.set(k,String(v));},getAttribute(k){return attrs.get(k)||null;},classList:{add(k){classes.add(k)},remove(k){classes.delete(k)},contains(k){return classes.has(k)},toggle(k,b){if(b)classes.add(k);else classes.delete(k)}},appendChild(e){this.children.push(e);e.parent=this;e.isConnected=true;return e},replaceChildren(...children){this.children.forEach(e=>e.isConnected=false);this.children=children},remove(){if(this.parent)this.parent.children=this.parent.children.filter(e=>e!==this);this.isConnected=false;},set innerHTML(v){this.replaceChildren()},get innerHTML(){return ''}}};
    const el=sel=>{if(!elements.has(sel))elements.set(sel,make());return elements.get(sel);};
    const shadow={appendChild(){},querySelector:el,addEventListener(){}};
    const body=make(),script=make();script.setAttribute('data-deskroute-key','demo-only');script.setAttribute('data-deskroute-endpoint','/chat');script.setAttribute('data-deskroute-sync-endpoint','/sync');
    const doc={currentScript:script,hidden:false,body,getElementById(id){return body.children.find(e=>e.id===id)||null},createElement(){const e=make();e.attachShadow=()=>shadow;return e}};
    const local={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
    local.setItem('deskroute-state-demo-only',JSON.stringify({conversationId:'demo-convo',visitorToken:'demo-token',expiresAt:Date.now()+86400000}));
    const response=(json,status=200)=>({ok:status>=200&&status<300,status,json:async()=>json});
    const fetcher=(url,opt={})=>{
      if(url.startsWith('/chat?'))return Promise.resolve(response({display_name:'Test',welcome_message:'Synthetic only',require_name:false,require_email:false}));
      let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});const info={url,payload:JSON.parse(opt.body||'{}'),done:false,reply(json,status=200){this.done=true;resolve(response(json,status))},fail(){this.done=true;reject(Error('synthetic error'))}};requests.push(info);return promise;
    };
    new Function('document','localStorage','sessionStorage','fetch','navigator','setInterval','clearInterval','setTimeout',source)(doc,local,local,fetcher,{language:'en-GB'},fn=>{let id=++nextTimer;timers.set(id,fn);return id},id=>timers.delete(id),fn=>{fn();return 1});
    return {doc,el,requests,timers,open:()=>el('.dr-btn').onclick(),close:()=>el('.dr-close').onclick(),submit:msg=>{el('.dr-ta').value=msg;return el('.dr-form').onsubmit(event)},tick:()=>{for(const fn of timers.values())fn()},texts:()=>el('.dr-msgs').children.map(x=>x.textContent),latest:kind=>requests.filter(r=>r.url===kind&&!r.done).at(-1)};
  }
  const first=point(1,'inbound','Hi'),old=point(2,'outbound','Welcome'),request=point(3,'inbound','Price?'),reply=point(4,'outbound','£8.50'),otherSame=point(5,'outbound','£8.50');
  const h=harness();await flush();const opening=h.open();await flush();
  h.latest('/sync').reply({messages:[first,old]});await opening;await flush();
  const pre=h.latest('/sync');check(!!pre,'poll starts after opening');
  const count=h.requests.length;h.tick();h.tick();await flush();check(h.requests.length===count,'polls coalesce while a request is in flight');
  const sending=h.submit(request.body);await flush();check(h.timers.size===0,'polling stops during send');
  h.latest('/chat').reply({conversationId:'demo-convo',visitorToken:'demo-token',answer:reply.body,needsHuman:false});
  await flush();
  const full=h.latest('/sync');check(full!==pre&&full.payload.includeHistory===true,'post-send full sync supersedes old poll');
  full.reply({messages:[first,old,request,reply,reply]});await sending;await flush();
  // A stale poll that returns after full history cannot append a duplicate or move the cursor.
  pre.reply({messages:[reply]});await flush();
  check(h.texts().filter(x=>x===reply.body).length===1,'deduplicates repeated IDs and discards stale poll');
  h.latest('/sync').reply({messages:[reply,otherSame]});await flush();
  check(h.texts().filter(x=>x===reply.body).length===2,'preserves genuinely distinct messages with identical text');
  const send2=h.submit('One more question');await flush();
  const request2=point(6,'inbound','One more question'),reply2=point(7,'outbound','New answer');
  h.latest('/chat').reply({conversationId:'demo-convo',visitorToken:'demo-token',answer:reply2.body,needsHuman:false});await flush();
  h.latest('/sync').fail();await send2;await flush();
  check(h.texts().filter(x=>x===reply2.body).length===1,'shows one provisional answer on failed refresh');
  const recovery=h.latest('/sync');check(recovery.payload.includeHistory===true,'next sync replaces provisional answer with full server history');
  recovery.reply({messages:[first,old,request,reply,otherSame,request2,reply2]});await flush();
  check(h.texts().filter(x=>x===reply2.body).length===1,'recovery does not duplicate provisional answer');
  h.tick();await flush();const stale=h.latest('/sync');const send3=h.submit('Last question');await flush();
  stale.reply({error:'Conversation access denied',reset:true},403);await flush();
  check(h.texts().includes('Last question'),'stale error cannot reset the active send');
  h.latest('/chat').reply({conversationId:'demo-convo',visitorToken:'demo-token',answer:'Last answer',needsHuman:false});await flush();
  h.latest('/sync').reply({messages:[first,old,request,reply,otherSame,request2,reply2,point(8,'inbound','Last question'),point(9,'outbound','Last answer')]});await send3;await flush();
  h.close();check(h.timers.size===0,'closing stops polling');
  check(h.texts().filter(x=>x==='Last answer').length===1,'latest reply rendered once');
  return 11;
}
test('widget synchronizes once even when polling overlaps sends',async()=>{const source=await readFile(new URL('../widget/deskroute-widget.js',import.meta.url),'utf8');assert.equal(await runWidgetSyncRegression(source),11);});
