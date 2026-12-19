(function(){
  var script=document.currentScript;
  if(!script)return;
  var key=script.getAttribute('data-deskroute-key')||script.getAttribute('data-cxroute-key')||'';
  var title=script.getAttribute('data-deskroute-title')||script.getAttribute('data-cxroute-title')||'Support';
  var endpoint=script.getAttribute('data-deskroute-endpoint')||script.getAttribute('data-cxroute-endpoint')||'https://dbhwjzznwhukoogjewfl.supabase.co/functions/v1/cxroute-widget-chat';
  var syncEndpoint=script.getAttribute('data-deskroute-sync-endpoint')||script.getAttribute('data-cxroute-sync-endpoint')||'https://dbhwjzznwhukoogjewfl.supabase.co/functions/v1/cxroute-widget-sync';
  if(!key||document.getElementById('deskroute-widget-host'))return;
  var root=document.createElement('div');
  root.id='deskroute-widget-host';
  document.body.appendChild(root);
  var sh=root.attachShadow({mode:'open'});
  var wrap=document.createElement('div');
  wrap.innerHTML='<style>'+
  ':host{all:initial}.dr-btn{position:fixed;right:18px;bottom:18px;z-index:2147483646;border:0;border-radius:999px;padding:13px 16px;background:linear-gradient(135deg,#59ddb7,#78a6ff);color:#07131f;font:800 14px system-ui;box-shadow:0 14px 36px rgba(0,0,0,.28);cursor:pointer}.dr-panel{position:fixed;right:18px;bottom:76px;width:min(380px,calc(100vw - 28px));height:min(580px,calc(100vh - 110px));z-index:2147483647;border:1px solid #2c4567;border-radius:18px;overflow:hidden;background:#0c1727;color:#eef5ff;box-shadow:0 24px 65px rgba(0,0,0,.42);display:none;font:14px/1.45 system-ui}.dr-panel.open{display:grid;grid-template-rows:auto auto 1fr auto}.dr-head{padding:14px 15px;background:#122641;border-bottom:1px solid #28425f;display:flex;align-items:center;justify-content:space-between}.dr-title{font-weight:850}.dr-close{min-width:44px;min-height:44px;margin:-8px;display:grid;place-items:center;border:0;background:transparent;color:#c8d7ea;font-size:20px;cursor:pointer}.dr-pre{padding:10px 12px;background:#0e1d31;border-bottom:1px solid #233a58;color:#aabbd0;font-size:12px}.dr-msgs{padding:13px;overflow:auto;display:flex;flex-direction:column;gap:9px}.dr-msg{max-width:84%;padding:9px 11px;border-radius:13px;background:#173050;white-space:pre-wrap}.dr-msg.me{align-self:flex-end;background:#173b38;border:1px solid #2a6058}.dr-msg.sys{background:#12253e;color:#c9d7e9}.dr-form{padding:11px;border-top:1px solid #253d5b;display:grid;gap:8px}.dr-form.dr-compact{grid-template-columns:minmax(0,1fr) auto;align-items:end}.dr-form.dr-compact .dr-fields{display:none!important}.dr-form.dr-compact .dr-ta{min-height:44px;max-height:88px;resize:none}.dr-form.dr-compact .dr-send{min-width:76px}.dr-form.dr-compact .dr-note{grid-column:1/-1}.dr-fields{display:grid;grid-template-columns:1fr 1fr;gap:7px}.dr-in,.dr-ta{width:100%;box-sizing:border-box;background:#081421;border:1px solid #2c4666;color:#eef5ff;border-radius:9px;padding:9px;font:13px system-ui;outline:none}.dr-ta{min-height:54px;max-height:120px;resize:vertical}.dr-send{border:0;border-radius:9px;padding:10px 12px;background:linear-gradient(135deg,#59ddb7,#78a6ff);color:#06131e;font-weight:850;cursor:pointer}.dr-send[disabled]{opacity:.6;cursor:wait}.dr-note{font-size:11px;color:#91a6bf}.dr-err{color:#ffadb5}.dr-hidden{display:none!important}@media(max-width:520px){.dr-btn{right:12px;bottom:12px}.dr-panel{right:7px;bottom:66px;width:calc(100vw - 14px);height:calc(100vh - 86px);border-radius:15px}.dr-fields{grid-template-columns:1fr}}'+
  '.dr-in:focus-visible,.dr-ta:focus-visible,.dr-btn:focus-visible,.dr-close:focus-visible,.dr-send:focus-visible{outline:2px solid #78a6ff;outline-offset:2px}.dr-send{min-height:44px}.dr-panel{height:min(580px,calc(100dvh - 110px))}@media(max-width:520px){.dr-panel{height:min(72dvh,620px)}.dr-in,.dr-ta{font-size:16px}}'+
  '.dr-panel{box-sizing:border-box}.dr-panel.open{grid-template-rows:auto auto minmax(0,1fr) auto}.dr-btn{min-width:44px;min-height:44px}.dr-msgs{min-height:0}.dr-msg{min-width:0;overflow-wrap:anywhere;word-break:break-word}@media(max-width:520px){.dr-panel{left:7px;right:7px;width:auto;max-width:none}}'+
  '</style><button class="dr-btn" aria-label="Open support chat">Chat</button><section class="dr-panel" role="dialog" aria-label="Support chat"><div class="dr-head"><div class="dr-title"></div><button class="dr-close" aria-label="Close chat">&times;</button></div><div class="dr-pre">Loading support...</div><div class="dr-msgs" aria-live="polite"></div><form class="dr-form"><div class="dr-fields dr-hidden"><input class="dr-in dr-name" aria-label="Your name" autocomplete="name" placeholder="Your name"><input class="dr-in dr-email" aria-label="Email" autocomplete="email" placeholder="Email (optional)" type="email"></div><textarea class="dr-ta" aria-label="How can we help?" maxlength="1000" placeholder="How can we help?"></textarea><button class="dr-send" type="submit">Send</button><div class="dr-note"></div></form></section>';
  while(wrap.firstChild)sh.appendChild(wrap.firstChild);
  var btn=sh.querySelector('.dr-btn'),panel=sh.querySelector('.dr-panel'),close=sh.querySelector('.dr-close'),head=sh.querySelector('.dr-title'),pre=sh.querySelector('.dr-pre'),msgs=sh.querySelector('.dr-msgs'),form=sh.querySelector('.dr-form'),fields=sh.querySelector('.dr-fields'),nameIn=sh.querySelector('.dr-name'),emailIn=sh.querySelector('.dr-email'),ta=sh.querySelector('.dr-ta'),send=sh.querySelector('.dr-send'),note=sh.querySelector('.dr-note');
  var storageKey='deskroute-state-'+key,legacyKey='deskroute-conversation-'+key;
  var conversationId='',visitorToken='',savedName='',savedEmail='';
  function readState(){
    try{
      var raw=localStorage.getItem(storageKey);
      if(raw){
        var state=JSON.parse(raw);
        if(state&&state.conversationId&&state.visitorToken&&Number(state.expiresAt||0)>Date.now()){
          conversationId=String(state.conversationId||'');visitorToken=String(state.visitorToken||'');savedName=String(state.name||'');savedEmail=String(state.email||'');return;
        }
      }
    }catch(e){}
    // A legacy conversation ID alone is not a credential. Start a fresh chat instead.
    clearState();
  }
  function persistState(){if(!conversationId||!visitorToken)return;try{localStorage.setItem(storageKey,JSON.stringify({conversationId:conversationId,visitorToken:visitorToken,name:savedName,email:savedEmail,expiresAt:Date.now()+30*24*60*60*1000}))}catch(e){}}
  function clearState(){conversationId='';visitorToken='';savedName='';savedEmail='';historyLoaded=false;lastSeen='';try{localStorage.removeItem(storageKey);sessionStorage.removeItem(legacyKey);localStorage.removeItem(legacyKey)}catch(e){}}
  var cfg=null,lastSeen='',timer=null,historyLoaded=false,seenMessageIds=new Set();
  // Every accepted sync belongs to exactly one epoch. Discard any superseded response.
  var syncEpoch=0,syncInFlight=null;
  function invalidateSync(){syncEpoch++;syncInFlight=null;}
  function stopPolling(){if(timer){clearInterval(timer);timer=null;}}
  readState();
  function add(text,kind){var d=document.createElement('div');d.className='dr-msg '+(kind||'');d.textContent=text;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d}
  function setError(text){note.textContent=text||'';note.className='dr-note'+(text?' dr-err':'')}
  function recoverExpiredSession(message){
    invalidateSync();stopPolling();clearState();
    msgs.replaceChildren();seenMessageIds.clear();form.classList.remove('dr-compact');
    fields.classList.toggle('dr-hidden',!(cfg&&(cfg.require_name||cfg.require_email)));
    nameIn.required=!!(cfg&&cfg.require_name);emailIn.required=!!(cfg&&cfg.require_email);
    ta.placeholder='How can we help?';if(message&&!ta.value)ta.value=message;
    setError('This chat session expired. Your draft is still here. Send a new message to start again.');
  }
  function compactComposer(){if(!conversationId)return;fields.classList.add('dr-hidden');nameIn.required=false;emailIn.required=false;form.classList.add('dr-compact');ta.placeholder='Type a message...'}
  async function loadConfig(){
    try{
      var r=await fetch(endpoint+'?key='+encodeURIComponent(key)+'&lang='+encodeURIComponent(navigator.language||'en-GB'));
      var j=await r.json();
      if(!r.ok)throw new Error(j.error||'Support unavailable');
      cfg=j;head.textContent=j.display_name||title;pre.textContent=j.is_open===false?(j.offline_message||'The team is currently offline. Send a message and they will reply when support reopens.'):(j.welcome_message||'Hi! How can we help?');
      if((j.require_name||j.require_email)&&!conversationId)fields.classList.remove('dr-hidden');
      nameIn.required=!!j.require_name&&!conversationId;emailIn.required=!!j.require_email&&!conversationId;
      if(conversationId)compactComposer();
      if(j.require_email)emailIn.placeholder='Email';
      nameIn.value=savedName;emailIn.value=savedEmail;
    }catch(e){head.textContent=title;pre.textContent='Support is temporarily unavailable.';setError(e.message)}
  }
  function sync(includeHistory){
    if(!conversationId||!visitorToken||document.hidden)return Promise.resolve(false);
    if(!historyLoaded)includeHistory=true;
    if(syncInFlight){
      // A full refresh may supersede a partial sync; other requests join the existing fetch.
      if(!includeHistory||syncInFlight.full)return syncInFlight.promise;
      invalidateSync();
    }
    var epoch=syncEpoch,syncConversation=conversationId,syncToken=visitorToken;
    var task=(async function(){
      try{
        var payload={widgetKey:key,conversationId:syncConversation,visitorToken:syncToken,after:includeHistory?null:(lastSeen||null)};
        if(includeHistory)payload.includeHistory=true;
        var r=await fetch(syncEndpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
        var j=await r.json();
        if(epoch!==syncEpoch||conversationId!==syncConversation||visitorToken!==syncToken)return false;
        if(!r.ok){if(r.status===403&&(j.reset===true||j.error==='Conversation access denied'))recoverExpiredSession();return false;}
        var items=Array.isArray(j.messages)?j.messages:[];
        if(includeHistory){msgs.replaceChildren();seenMessageIds.clear();historyLoaded=true;lastSeen='';}
        items.forEach(function(m){
          if(!m||typeof m.body!=='string')return;
          var id=m.id?String(m.id):'';
          if(id&&seenMessageIds.has(id))return;
          if(id)seenMessageIds.add(id);
          var kind=m.direction==='inbound'?'me':((m.author_type==='agent'||m.author_type==='ai')?'':'sys');
          add(m.body,kind);
          if(m.created_at&&(!lastSeen||m.created_at>lastSeen))lastSeen=m.created_at;
        });
        return true;
      }catch(e){return false}
    })();
    var current={full:includeHistory,promise:task};syncInFlight=current;
    task.then(function(){if(syncInFlight===current)syncInFlight=null;});
    return task;
  }
  function beginPolling(){
    stopPolling();
    if(!panel.classList.contains('open')||!conversationId||!visitorToken||send.disabled)return;
    timer=setInterval(function(){if(!send.disabled)sync(false)},3000);
    sync(false);
  }
  btn.onclick=async function(){
    panel.classList.add('open');btn.style.display='none';btn.setAttribute('aria-expanded','true');ta.focus();
    if(conversationId&&!send.disabled){if(!historyLoaded)await sync(true);beginPolling()}
  };
  close.onclick=function(){
    panel.classList.remove('open');btn.style.display='block';btn.setAttribute('aria-expanded','false');
    stopPolling();if(!send.disabled)invalidateSync();btn.focus();
  };
  sh.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&panel.classList.contains('open')){ev.preventDefault();close.click()}});
  form.onsubmit=async function(ev){
    ev.preventDefault();if(send.disabled)return;setError('');
    var message=ta.value.trim();if(!message)return;
    if(cfg&&cfg.require_name&&!nameIn.value.trim()){setError('Please enter your name.');return}
    if(cfg&&cfg.require_email&&!emailIn.value.trim()){setError('Please enter your email.');return}
    // Suspend polling and invalidate any pre-send response before adding optimistic UI.
    stopPolling();invalidateSync();send.disabled=true;var pending=add(message,'me');ta.value='';
    savedName=nameIn.value.trim();savedEmail=emailIn.value.trim();
    try{
      var r=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({widgetKey:key,message:message,conversationId:conversationId||undefined,visitorToken:visitorToken||undefined,visitorName:savedName||undefined,visitorEmail:savedEmail||undefined,locale:navigator.language||'en-GB'})});
      var j=await r.json();if(!r.ok){
        // Never accept an invalid session or replay automatically. Preserve the visitor's draft.
        if(r.status===403&&conversationId&&(j.reset===true||j.error==='Conversation access denied')){recoverExpiredSession(message);return;}
        throw new Error(j.error||'Could not send message');
      }
      if(j.conversationId&&j.visitorToken){conversationId=j.conversationId;visitorToken=String(j.visitorToken);persistState();compactComposer()}
      var acknowledgedConversation=conversationId;
      var loaded=await sync(true);
      // If sync failed transiently, show one provisional reply; the next full history
      // refresh replaces it with the authoritative ID-bearing message instead of appending.
      if(!loaded&&conversationId===acknowledgedConversation&&conversationId){historyLoaded=false;if(j.answer)add(j.answer,j.needsHuman?'sys':'');}
    }catch(e){if(pending.isConnected)pending.remove();if(!ta.value)ta.value=message;setError('Your message could not be sent. Please try again.')}
    finally{send.disabled=false;if(panel.classList.contains('open')){ta.focus();beginPolling()}}
  };
  btn.setAttribute('aria-expanded','false');
  loadConfig().then(function(){
    if(script.getAttribute('data-deskroute-auto-open')==='true'){
      setTimeout(function(){btn.click()},0);
    }
  });
})();