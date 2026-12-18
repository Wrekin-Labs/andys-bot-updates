(function(){
  var script=document.currentScript;
  if(!script)return;
  var key=script.getAttribute('data-deskroute-key')||script.getAttribute('data-cxroute-key')||'';
  var title=script.getAttribute('data-deskroute-title')||script.getAttribute('data-cxroute-title')||'Support';
  var endpoint=script.getAttribute('data-deskroute-endpoint')||script.getAttribute('data-cxroute-endpoint')||'https://dbhwjzznwhukoogjewfl.supabase.co/functions/v1/cxroute-widget-chat';
  var syncEndpoint=script.getAttribute('data-deskroute-sync-endpoint')||script.getAttribute('data-cxroute-sync-endpoint')||'https://dbhwjzznwhukoogjewfl.supabase.co/functions/v1/cxroute-widget-sync';
  if(!key||document.getElementById('deskroute-widget-host'))return;
  var launcherLabel=(script.getAttribute('data-deskroute-launcher-label')||'Ask us').trim().slice(0,24)||'Ask us';
  var experience=script.getAttribute('data-deskroute-experience')||'default';
  var music=experience==='music';
  var suggested=music?[['Book a rehearsal','How can I book a rehearsal room?'],['Gear advice','Can you help me choose music gear?'],['Gift vouchers','How can I buy a gift voucher?'],['Repairs','How can I enquire about a repair?']]:[['Opening hours','What are your opening hours?'],['Services','What services do you offer?'],['Contact','How can I contact your team?']];
  try{
    var custom=JSON.parse(script.getAttribute('data-deskroute-prompts')||'null');
    if(Array.isArray(custom))suggested=custom.filter(function(p){return Array.isArray(p)&&typeof p[0]==='string'&&typeof p[1]==='string'&&p[0].trim()&&p[1].trim()}).slice(0,4).map(function(p){return [p[0].trim().slice(0,36),p[1].trim().slice(0,240)]});
  }catch(e){}
  var root=document.createElement('div');
  root.id='deskroute-widget-host';
  document.body.appendChild(root);
  var sh=root.attachShadow({mode:'open'});
  var wrap=document.createElement('div');
  wrap.innerHTML='<style>'+
  ':host{all:initial}.dr-btn{position:fixed;right:18px;bottom:18px;z-index:2147483646;border:0;border-radius:999px;padding:13px 16px;background:linear-gradient(135deg,#59ddb7,#78a6ff);color:#07131f;font:800 14px system-ui;box-shadow:0 14px 36px rgba(0,0,0,.28);cursor:pointer}.dr-panel{position:fixed;right:18px;bottom:76px;width:min(380px,calc(100vw - 28px));height:min(580px,calc(100vh - 110px));z-index:2147483647;border:1px solid #2c4567;border-radius:18px;overflow:hidden;background:#0c1727;color:#eef5ff;box-shadow:0 24px 65px rgba(0,0,0,.42);display:none;font:14px/1.45 system-ui}.dr-panel.open{display:grid;grid-template-rows:auto auto 1fr auto}.dr-head{padding:14px 15px;background:#122641;border-bottom:1px solid #28425f;display:flex;align-items:center;justify-content:space-between}.dr-title{font-weight:850}.dr-close{min-width:44px;min-height:44px;margin:-8px;display:grid;place-items:center;border:0;background:transparent;color:#c8d7ea;font-size:20px;cursor:pointer}.dr-pre{padding:10px 12px;background:#0e1d31;border-bottom:1px solid #233a58;color:#aabbd0;font-size:12px}.dr-msgs{padding:13px;overflow:auto;display:flex;flex-direction:column;gap:9px}.dr-msg{max-width:84%;padding:9px 11px;border-radius:13px;background:#173050;white-space:pre-wrap}.dr-msg.me{align-self:flex-end;background:#173b38;border:1px solid #2a6058}.dr-msg.sys{background:#12253e;color:#c9d7e9}.dr-form{padding:11px;border-top:1px solid #253d5b;display:grid;gap:8px}.dr-form.dr-compact{grid-template-columns:minmax(0,1fr) auto;align-items:end}.dr-form.dr-compact .dr-fields{display:none!important}.dr-form.dr-compact .dr-ta{min-height:44px;max-height:88px;resize:none}.dr-form.dr-compact .dr-send{min-width:76px}.dr-form.dr-compact .dr-note{grid-column:1/-1}.dr-fields{display:grid;grid-template-columns:1fr 1fr;gap:7px}.dr-in,.dr-ta{width:100%;box-sizing:border-box;background:#081421;border:1px solid #2c4666;color:#eef5ff;border-radius:9px;padding:9px;font:13px system-ui;outline:none}.dr-ta{min-height:54px;max-height:120px;resize:vertical}.dr-send{border:0;border-radius:9px;padding:10px 12px;background:linear-gradient(135deg,#59ddb7,#78a6ff);color:#06131e;font-weight:850;cursor:pointer}.dr-send[disabled]{opacity:.6;cursor:wait}.dr-note{font-size:11px;color:#91a6bf}.dr-err{color:#ffadb5}.dr-hidden{display:none!important}@media(max-width:520px){.dr-btn{right:12px;bottom:12px}.dr-panel{right:7px;bottom:66px;width:calc(100vw - 14px);height:calc(100vh - 86px);border-radius:15px}.dr-fields{grid-template-columns:1fr}}'+
  '.dr-in:focus-visible,.dr-ta:focus-visible,.dr-btn:focus-visible,.dr-close:focus-visible,.dr-send:focus-visible{outline:2px solid #78a6ff;outline-offset:2px}.dr-send{min-height:44px}.dr-panel{height:min(580px,calc(100dvh - 110px))}@media(max-width:520px){.dr-panel{height:min(72dvh,620px)}.dr-in,.dr-ta{font-size:16px}}'+
  '.dr-btn{display:flex;align-items:center;gap:8px;min-height:44px;bottom:calc(14px + env(safe-area-inset-bottom,0px));right:calc(14px + env(safe-area-inset-right,0px));padding:12px 16px}.dr-icon{position:relative;display:inline-block;width:18px;height:15px;border:2px solid currentColor;border-radius:5px;box-sizing:border-box}.dr-icon::after{content:"";position:absolute;bottom:-4px;left:3px;width:5px;height:5px;border-left:2px solid currentColor;transform:skewY(-35deg);background:inherit}.dr-panel{max-width:calc(100vw - 20px);box-sizing:border-box;bottom:calc(70px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 84px - env(safe-area-inset-bottom,0px));}.dr-panel.open{grid-template-rows:auto auto minmax(0,1fr) auto}.dr-panel:focus{outline:none}.dr-head{gap:12px}.dr-title{font-size:16px}.dr-sub{color:#b6c6d8;font-size:12px;font-weight:500;margin-top:3px}.dr-msgs{min-height:0;overscroll-behavior:contain;overflow-wrap:anywhere}.dr-intro{padding:4px 1px 10px}.dr-intro h3{font-size:17px;line-height:1.3;color:#eef5ff;margin:0 0 8px}.dr-intro p{color:#c2d0df;font-size:13px;margin:0 0 10px}.dr-prompts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.dr-prompt{font:700 13px/1.2 system-ui;color:#edf5ff;background:#172a43;border:1px solid #496686;border-radius:10px;padding:11px 8px;min-height:46px;cursor:pointer;text-align:left;overflow-wrap:anywhere}.dr-prompt:hover{background:#233e60}.dr-prompt:focus-visible,.dr-privacy:focus-visible{outline:2px solid #78a6ff;outline-offset:2px}.dr-notice{font-size:11px;color:#b7c6d8;line-height:1.35;grid-column:1/-1}.dr-privacy{color:#a5caff;text-decoration:underline}.dr-note{grid-column:1/-1;line-height:1.4}.dr-note:empty{display:none}.dr-send{min-height:44px}.dr-music.dr-btn,.dr-music .dr-send{background:#f3cb78;color:#251814;box-shadow:0 7px 24px #0004}.dr-music.dr-panel{background:#101722;border-color:#535359}.dr-music .dr-head{background:#201f29;border-color:#5a4146}.dr-music .dr-prompt{background:#272634;border-color:#63535e}.dr-music .dr-prompt:hover{background:#46313a}.dr-music .dr-msg.me{background:#47262d;border-color:#8b4853}@media(max-width:520px){.dr-btn{right:calc(10px + env(safe-area-inset-right,0px));bottom:calc(10px + env(safe-area-inset-bottom,0px));padding:10px 13px}.dr-panel{right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));width:calc(100vw - 16px);max-width:none;height:min(78dvh,640px);max-height:calc(100dvh - 16px - env(safe-area-inset-bottom,0px))}.dr-head{padding:12px}.dr-msgs{padding:11px}.dr-in,.dr-ta{font-size:16px}.dr-form{padding:9px}.dr-msg{max-width:87%}}@media(max-width:340px){.dr-prompts{grid-template-columns:1fr}}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}'+
  '</style><button class="dr-btn" aria-label="Open support chat" aria-haspopup="dialog"><span class="dr-icon" aria-hidden="true"></span><span class="dr-label"></span></button><section class="dr-panel" role="dialog" aria-label="Support chat" tabindex="-1"><div class="dr-head"><div><div class="dr-title"></div><div class="dr-sub">Digital assistant · team support</div></div><button class="dr-close" aria-label="Close chat">&times;</button></div><div class="dr-pre" role="status">Loading support...</div><div class="dr-msgs" aria-live="polite"></div><form class="dr-form"><div class="dr-fields dr-hidden"><input class="dr-in dr-name" aria-label="Your name" autocomplete="name" placeholder="Your name"><input class="dr-in dr-email" aria-label="Email" autocomplete="email" placeholder="Email (optional)" type="email"></div><textarea class="dr-ta" aria-label="How can we help?" maxlength="1000" placeholder="How can we help?"></textarea><button class="dr-send" type="submit">Send</button><div class="dr-notice">Do not enter payment details or passwords. <a class="dr-privacy dr-hidden" target="_blank" rel="noopener noreferrer">Privacy notice</a></div><div class="dr-note" role="status"></div></form></section>';
  while(wrap.firstChild)sh.appendChild(wrap.firstChild);
  var btn=sh.querySelector('.dr-btn'),panel=sh.querySelector('.dr-panel'),close=sh.querySelector('.dr-close'),head=sh.querySelector('.dr-title'),pre=sh.querySelector('.dr-pre'),msgs=sh.querySelector('.dr-msgs'),form=sh.querySelector('.dr-form'),fields=sh.querySelector('.dr-fields'),nameIn=sh.querySelector('.dr-name'),emailIn=sh.querySelector('.dr-email'),ta=sh.querySelector('.dr-ta'),send=sh.querySelector('.dr-send'),note=sh.querySelector('.dr-note');
  var privacy=sh.querySelector('.dr-privacy'),lastTrigger=null;
  var clearButton=document.createElement('button');clearButton.type='button';clearButton.className='dr-clear dr-hidden';clearButton.textContent='Clear chat on this device';form.appendChild(clearButton);
  var clearConfirm=false;
  var supportLink=document.createElement('a');supportLink.className='dr-human dr-hidden';supportLink.textContent='Contact the team';supportLink.rel='noopener noreferrer';
  var style=sh.querySelector('style');style.textContent+='.dr-author{display:block;font:700 11px/1.35 system-ui;color:#b6c8dc;margin-bottom:3px}.dr-body{display:block}.dr-clear,.dr-human{font:650 12px/1.4 system-ui;color:#b9d4fb;background:transparent;border:0;text-decoration:underline;min-height:44px;text-align:left;padding:7px 2px;cursor:pointer}.dr-clear{grid-column:1/-1}.dr-human{display:inline-flex;align-items:center;margin-top:2px}.dr-clear:focus-visible,.dr-human:focus-visible{outline:2px solid #78a6ff;outline-offset:2px}.dr-prompt{min-height:48px}';
  sh.querySelector('.dr-label').textContent=launcherLabel;
  btn.setAttribute('aria-label','Open support chat — '+launcherLabel);
  if(music){btn.classList.add('dr-music');panel.classList.add('dr-music')}
  head.textContent=title;
  var intro=document.createElement('div');intro.className='dr-intro';
  var introHeading=document.createElement('h3');introHeading.textContent=music?'What can we help you with?':'How can we help?';intro.appendChild(introHeading);
  var introCopy=document.createElement('p');introCopy.textContent='Choose a question or write your own. Our team can follow up when needed.';intro.appendChild(introCopy);
  var promptGrid=document.createElement('div');promptGrid.className='dr-prompts';promptGrid.setAttribute('aria-label','Suggested questions');intro.appendChild(promptGrid);
  suggested.forEach(function(p){var suggest=document.createElement('button');suggest.type='button';suggest.className='dr-prompt';suggest.textContent=p[0];suggest.addEventListener('click',function(){ta.value=p[1];ta.focus()});promptGrid.appendChild(suggest)});
  intro.appendChild(supportLink);msgs.appendChild(intro);
  var helpURL=safePrivacy(script.getAttribute('data-deskroute-help-url'));
  if(helpURL){supportLink.href=helpURL;supportLink.classList.remove('dr-hidden')}
  function resetConfirm(){clearConfirm=false;clearButton.textContent='Clear chat on this device'}
  clearButton.addEventListener('click',function(){
    if(send.disabled)return;
    if(!clearConfirm){clearConfirm=true;clearButton.textContent='Confirm clear on this device';note.className='dr-note';note.textContent='This removes the chat from this browser, not the team’s records. Click again to confirm.';return}
    if(timer){clearInterval(timer);timer=null}clearState();msgs.replaceChildren();showIntro(true);nameIn.value='';emailIn.value='';ta.value='';fields.classList.toggle('dr-hidden',!(cfg&&(cfg.require_name||cfg.require_email)));nameIn.required=!!(cfg&&cfg.require_name);emailIn.required=!!(cfg&&cfg.require_email);form.classList.remove('dr-compact');ta.placeholder='How can we help?';clearButton.classList.add('dr-hidden');resetConfirm();note.className='dr-note';note.textContent='Chat cleared on this device. Start a new conversation whenever you’re ready.';panel.focus();
  });
  function showIntro(show){intro.hidden=!show;if(show&&!intro.isConnected)msgs.prepend(intro)}
  function safePrivacy(value){try{var url=new URL(String(value||''),location.href);return /^https?:$/.test(url.protocol)&&String(value||'').trim()?url.href:''}catch(e){return ''}}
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
    // A legacy conversation ID without a visitor token cannot be resumed.
    clearState();
  }
  function persistState(){if(!conversationId||!visitorToken)return;try{localStorage.setItem(storageKey,JSON.stringify({conversationId:conversationId,visitorToken:visitorToken,expiresAt:Date.now()+30*24*60*60*1000}))}catch(e){}}
  function clearState(){conversationId='';visitorToken='';savedName='';savedEmail='';historyLoaded=false;lastSeen='';try{localStorage.removeItem(storageKey);sessionStorage.removeItem(legacyKey);localStorage.removeItem(legacyKey);sessionStorage.removeItem('deskroute-name-'+key);sessionStorage.removeItem('deskroute-email-'+key);localStorage.removeItem('deskroute-name-'+key);localStorage.removeItem('deskroute-email-'+key)}catch(e){}}
  var cfg=null,lastSeen='',timer=null,historyLoaded=false;
  readState();showIntro(!conversationId);if(conversationId)clearButton.classList.remove('dr-hidden');
  function add(text,kind,author){var d=document.createElement('div');d.className='dr-msg '+(kind||'');var label=document.createElement('span');label.className='dr-author';label.textContent=author||(kind==='me'?'You':kind==='sys'?'Automatic update':'Digital assistant');var body=document.createElement('span');body.className='dr-body';body.textContent=text;d.appendChild(label);d.appendChild(body);msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d}
  function setError(text){note.textContent=text||'';note.className='dr-note'+(text?' dr-err':'')}
  function recoverExpiredSession(message){
    clearState();if(timer){clearInterval(timer);timer=null;}
    msgs.replaceChildren();clearButton.classList.add('dr-hidden');resetConfirm();showIntro(true);
    fields.classList.toggle('dr-hidden',!(cfg&&(cfg.require_name||cfg.require_email)));
    nameIn.required=!!(cfg&&cfg.require_name);emailIn.required=!!(cfg&&cfg.require_email);
    form.classList.remove('dr-compact');ta.placeholder='How can we help?';if(message&&!ta.value)ta.value=message;
    setError('This chat session expired. Your draft is still here. Send a new message to start again.');
  }
  function compactComposer(){if(!conversationId)return;showIntro(false);clearButton.classList.remove('dr-hidden');fields.classList.add('dr-hidden');nameIn.required=false;emailIn.required=false;form.classList.add('dr-compact');ta.placeholder='Type a message...'}
  async function loadConfig(){
    try{
      var r=await fetch(endpoint+'?key='+encodeURIComponent(key)+'&lang='+encodeURIComponent(navigator.language||'en-GB'));
      var j=await r.json();
      if(!r.ok)throw new Error(j.error||'Support unavailable');
      cfg=j;head.textContent=j.display_name||title;var privacyURL=safePrivacy(j.privacy_url);if(privacyURL){privacy.href=privacyURL;privacy.classList.remove('dr-hidden')}else{privacy.removeAttribute('href');privacy.classList.add('dr-hidden')}pre.textContent=j.is_open===false?(j.offline_message||'The team is currently offline. Send a message and they will reply when support reopens.'):(j.welcome_message||'Hi! How can we help?');
      if((j.require_name||j.require_email)&&!conversationId)fields.classList.remove('dr-hidden');
      nameIn.required=!!j.require_name&&!conversationId;emailIn.required=!!j.require_email&&!conversationId;
      if(conversationId)compactComposer();
      if(j.require_email)emailIn.placeholder='Email';
      nameIn.value=savedName;emailIn.value=savedEmail;
    }catch(e){head.textContent=title;pre.textContent='Support is temporarily unavailable.';setError('Please try again in a moment.');}
  }
  async function sync(includeHistory){
    if(!conversationId||!visitorToken||document.hidden)return false;
    var syncConversation=conversationId;
    try{
      var payload={widgetKey:key,conversationId:syncConversation,visitorToken:visitorToken||undefined,after:includeHistory?null:(lastSeen||null)};
      if(includeHistory)payload.includeHistory=true;
      var r=await fetch(syncEndpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
      var j=await r.json();if(conversationId!==syncConversation)return false;if(!r.ok){if(r.status===403&&(j.reset===true||j.error==='Conversation access denied'))recoverExpiredSession();return false;}
      var items=j.messages||[];
      if(includeHistory){msgs.replaceChildren();historyLoaded=true;lastSeen='';}
      items.forEach(function(m){
        var kind=m.direction==='inbound'?'me':((m.author_type==='agent'||m.author_type==='ai')?'':'sys');
        add(m.body,kind,m.direction==='inbound'?'You':m.author_type==='agent'?'The team':m.author_type==='ai'?'Digital assistant':'Automatic update');
        if(m.created_at)lastSeen=m.created_at;
      });
      return true;
    }catch(e){return false}
  }
  function beginPolling(){if(timer)clearInterval(timer);if(!conversationId||!visitorToken||!panel.classList.contains('open'))return;timer=setInterval(function(){sync(false)},3000);sync(false)}
  async function openPanel(trigger){
    if(panel.classList.contains('open'))return;
    lastTrigger=trigger||btn;panel.classList.add('open');btn.style.display='none';btn.setAttribute('aria-expanded','true');
    if(lastTrigger!==btn)lastTrigger.setAttribute('aria-expanded','true');
    if(window.matchMedia('(max-width:520px)').matches)panel.focus();else ta.focus();
    if(conversationId){if(!historyLoaded)await sync(true);beginPolling()}
  }
  btn.onclick=function(){openPanel(btn)};
  document.addEventListener('click',function(ev){var trigger=ev.target instanceof Element?ev.target.closest('[data-deskroute-open]'):null;if(!trigger||trigger.matches('[disabled],[aria-disabled="true"]'))return;ev.preventDefault();openPanel(trigger)});
  close.onclick=function(){resetConfirm();panel.classList.remove('open');btn.style.display='flex';btn.setAttribute('aria-expanded','false');if(lastTrigger&&lastTrigger!==btn)lastTrigger.setAttribute('aria-expanded','false');if(timer){clearInterval(timer);timer=null}var target=lastTrigger&&lastTrigger.isConnected?lastTrigger:btn;target.focus();lastTrigger=null};
  sh.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&panel.classList.contains('open')){ev.preventDefault();close.click()}});
  form.onsubmit=async function(ev){
    ev.preventDefault();if(send.disabled)return;resetConfirm();setError('');
    var message=ta.value.trim();if(!message)return;
    if(cfg&&cfg.require_name&&!nameIn.value.trim()){setError('Please enter your name.');return}
    if(cfg&&cfg.require_email&&!emailIn.value.trim()){setError('Please enter your email.');return}
    send.disabled=true;send.textContent='Sending…';showIntro(false);var pending=add(message,'me');ta.value='';
    savedName=nameIn.value.trim();savedEmail=emailIn.value.trim();
    try{
      var r=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({widgetKey:key,message:message,conversationId:conversationId||undefined,visitorToken:visitorToken||undefined,visitorName:savedName||undefined,visitorEmail:savedEmail||undefined,locale:navigator.language||'en-GB'})});
      var j=await r.json();if(!r.ok){if(r.status===403&&conversationId&&(j.reset===true||j.error==='Conversation access denied')){recoverExpiredSession(message);return;}throw new Error(j.error||'Could not send message');}
      if(j.conversationId&&j.visitorToken){conversationId=j.conversationId;visitorToken=String(j.visitorToken);persistState();compactComposer()}
      var loaded=await sync(true);
      if(!loaded&&j.answer)add(j.answer,j.needsHuman?'sys':'');
      beginPolling();
    }catch(e){if(pending.isConnected)pending.remove();if(!ta.value)ta.value=message;if(!conversationId)showIntro(true);setError('Your message could not be sent. Please try again.')}
    finally{send.disabled=false;send.textContent='Send';if(panel.classList.contains('open'))ta.focus()}
  };
  btn.setAttribute('aria-expanded','false');
  loadConfig().then(function(){
    if(script.getAttribute('data-deskroute-auto-open')==='true'){
      setTimeout(function(){btn.click()},0);
    }
  });
})();