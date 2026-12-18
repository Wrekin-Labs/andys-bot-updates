const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/../widget/deskroute-widget.js','utf8');
function memoryStorage(){const d=new Map();return{getItem:k=>d.get(k)??null,setItem:(k,v)=>d.set(k,String(v)),removeItem:k=>d.delete(k)}}
function el(){let cl=new Set();return {children:[],value:'',textContent:'',required:false,style:{},disabled:false,isConnected:true,classList:{add:x=>cl.add(x),remove:x=>cl.delete(x),contains:x=>cl.has(x),toggle:(x,force)=>{if(force)cl.add(x);else cl.delete(x)}},setAttribute(){},focus(){},appendChild(n){this.children.push(n);n.parent=this},replaceChildren(){this.children=[]},remove(){this.isConnected=false;if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}}}
async function run(scenario){
const key='fixture-key', storageKey='deskroute-state-'+key, legacyKey='deskroute-conversation-'+key, localStorage=memoryStorage(),sessionStorage=memoryStorage(),posts=[],syncs=[],nodes={};
if(scenario==='legacy-id')sessionStorage.setItem(legacyKey,'obsolete');
else if(scenario==='missing-token')localStorage.setItem(storageKey,JSON.stringify({conversationId:'obsolete',visitorToken:'',expiresAt:Date.now()+60000}));
else if(scenario==='expired')localStorage.setItem(storageKey,JSON.stringify({conversationId:'obsolete',visitorToken:'old',expiresAt:Date.now()-1000}));
else localStorage.setItem(storageKey,JSON.stringify({conversationId:'old-conversation',visitorToken:'old-token',name:'QA fixture',expiresAt:Date.now()+60000}));
const shadow={appendChild(){},querySelector(sel){return nodes[sel]??(nodes[sel]=el())},addEventListener(){}};
const document={currentScript:{getAttribute(attr){return({'data-cxroute-key':key,'data-cxroute-endpoint':'https://fixture.invalid/api','data-cxroute-sync-endpoint':'https://fixture.invalid/sync'})[attr]??null}},hidden:false,body:{appendChild(){}},createElement(){return {...el(),attachShadow(){return shadow},firstChild:null}}};
let denied=false;
const fetch=async(url,options={})=>{
const u=new URL(url);assert.equal(u.hostname,'fixture.invalid');const body=options.body?JSON.parse(options.body):null;
if(u.pathname==='/api'){
 if(!body)return {ok:true,json:async()=>({display_name:'Fixture',require_name:true,require_email:false,welcome_message:'Fixture support'})};
 posts.push(body);
 if(scenario==='post-denial'&&body.conversationId==='old-conversation'&&!denied){denied=true;return {ok:false,status:403,json:async()=>({error:'Conversation access denied'})}}
 return {ok:true,json:async()=>({conversationId:'new-conversation',visitorToken:'new-token',answer:'Fixture answer'})}
}
syncs.push(body);
if(scenario==='sync-denial'&&body.conversationId==='old-conversation')return {ok:false,status:403,json:async()=>({error:'Conversation access denied'})};
return {ok:true,json:async()=>({messages:body.conversationId==='new-conversation'?[{direction:'outbound',body:'Fixture answer',author_type:'system',created_at:'2026-12-18T23:00:00Z'}]:[]})};
};
vm.runInNewContext(source,{document,localStorage,sessionStorage,URL,Date,fetch,navigator:{language:'en-GB'},setInterval:()=>1,clearInterval(){},setTimeout,console});
await new Promise(r=>setImmediate(r));
await nodes['.dr-btn'].onclick();
const name=nodes['.dr-name'],input=nodes['.dr-ta'],form=nodes['.dr-form'],note=nodes['.dr-note'];
if(scenario==='sync-denial')assert.match(note.textContent,/chat session expired/);
name.value='QA fixture';input.value='How much is delivery?';
await form.onsubmit({preventDefault(){}});
if(scenario==='post-denial'){
 assert.match(note.textContent,/chat session expired/);assert.equal(posts.length,1);assert.equal(posts[0].conversationId,'old-conversation');assert.equal(input.value,'How much is delivery?');assert.equal(localStorage.getItem(storageKey),null);assert.equal(name.required,true);
 await form.onsubmit({preventDefault(){}});
}
const p=posts.at(-1);
if(scenario==='valid'){assert.equal(p.conversationId,'old-conversation');assert.equal(p.visitorToken,'old-token')}
else{assert.equal(p.conversationId,undefined);assert.equal(p.visitorToken,undefined)}
const saved=JSON.parse(localStorage.getItem(storageKey));assert.equal(saved.visitorToken,'new-token');assert.equal(saved.conversationId,'new-conversation');
assert.equal(posts.length,scenario==='post-denial'?2:1);assert.ok(nodes['.dr-msgs'].children.some(n=>n.textContent==='Fixture answer'));
console.log('PASS '+scenario+' — no credential bypass, no automatic replay, valid new reply');
}
(async()=>{for(const scenario of ['legacy-id','missing-token','expired','post-denial','sync-denial','valid'])await run(scenario)})().catch(e=>{console.error(e);process.exit(1)});
