(function(){
  const tt=(k,fb,v)=>{let s=fb;try{const x=t(k);if(x&&x!==k)s=x;}catch(_){}if(v)Object.keys(v).forEach(n=>{s=s.split("{"+n+"}").join(v[n]);});return s;};
  const escH=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const ST=()=>{try{return typeof State!=="undefined"?State:null;}catch(_){return null;}};
  const me=()=>{const s=ST();return (s&&s.tenant&&s.tenant.id)||"";};
  const DBN="zd_outbox",STN="files";
  const MEM=new Map();let dbp=null,idbOK=true;
  function idb(){
    if(dbp)return dbp;
    dbp=new Promise((ok,ko)=>{
      try{const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>{try{r.result.createObjectStore(STN,{keyPath:"id"});}catch(_){}};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error);r.onblocked=()=>ko(new Error("blocked"));}
      catch(e){ko(e);}
    }).catch(e=>{idbOK=false;throw e;});
    return dbp;
  }
  async function run(mode,fn){
    const d=await idb();
    return new Promise((ok,ko)=>{let out;const x=d.transaction(STN,mode);const st=x.objectStore(STN);const r=fn(st);if(r)r.onsuccess=()=>{out=r.result;};x.oncomplete=()=>ok(out);x.onerror=()=>ko(x.error);x.onabort=()=>ko(x.error);});
  }
  async function all(){
    let l=[];
    if(idbOK){try{l=(await run("readonly",s=>s.getAll()))||[];}catch(_){l=[];}}
    const ids=new Set(l.map(r=>r.id));MEM.forEach((r,id)=>{if(!ids.has(id))l.push(r);});
    return l;
  }
  async function mine(){return (await all()).filter(r=>r&&r.u===me()).sort((a,b)=>a.at-b.at);}
  async function save(r){MEM.set(r.id,r);if(!idbOK)return;try{await run("readwrite",s=>s.put(r));MEM.delete(r.id);}catch(_){}}
  async function get(id){if(MEM.has(id))return MEM.get(id);if(!idbOK)return null;try{return (await run("readonly",s=>s.get(id)))||null;}catch(_){return null;}}
  async function drop(id){MEM.delete(id);if(!idbOK)return;try{await run("readwrite",s=>s.delete(id));}catch(_){}}
  async function patch(id,p){const r=await get(id);if(!r)return null;Object.assign(r,p);await save(r);return r;}

  const CLOCK='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const ALERT='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16.3h.01"/></svg>';
  const RETRY='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4.5h-4.5"/></svg>';
  const URLS=new Map();
  const isVoice=r=>/^audio\//.test(r.type||"");
  const isImg=r=>/^image\//.test(r.type||"")&&!/gif|svg/i.test(r.type||"");
  const isVid=r=>/^video\//.test(r.type||"");
  function localUrl(r){
    if(!(isImg(r)||isVid(r)||/gif/i.test(r.type||"")))return null;
    if(URLS.has(r.id))return URLS.get(r.id);
    try{const u=URL.createObjectURL(r.blob);URLS.set(r.id,u);return u;}catch(_){return null;}
  }
  function freeUrl(id,later){const u=URLS.get(id);if(!u)return;URLS.delete(id);setTimeout(()=>{try{URL.revokeObjectURL(u);}catch(_){}},later?60000:0);}
  function durOf(r){try{return typeof zvDurFromName==="function"?zvDurFromName(r.name):0;}catch(_){return 0;}}
  function fmt(s){s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");}
  function bodyHtml(r){
    const local=localUrl(r);
    if(local)return isVid(r)?`<div class="mb-upm"><video src="${local}" muted playsinline preload="metadata"></video></div>`:`<div class="mb-upm"><img src="${local}" alt=""></div>`;
    const d=isVoice(r)?durOf(r):0;
    const label=isVoice(r)?tt("preview_voice","Message vocal")+(d?" · "+fmt(d):""):(r.name||tt("msg_file_label","Fichier"));
    return `<div class="mb-upf"><span class="mb-card-ic"><i class="ti ${isVoice(r)?"ti-microphone":"ti-file"}" aria-hidden="true"></i></span><span class="mb-card-tx"><b>${escH(label)}</b></span></div>`;
  }
  function stHtml(r,sending){
    if(r.st==="fail")return `<span class="zm-st fail zo-st">${ALERT} ${escH(tt("zm_failed","Non envoyé"))}</span>`;
    const lab=sending?tt("zm_sending","Envoi…"):tt("zm_waiting","En attente du réseau");
    return `<span class="zm-st wait zo-st" title="${escH(lab)}">${CLOCK} ${escH(lab)}</span>`;
  }
  function paint(r,sending){
    if(typeof _currentConvId==="undefined"||_currentConvId!==r.conv)return null;
    let b=document.getElementById("msg-bubble-"+r.id);
    if(!b){
      const cap=r.caption?`<span class="mb-tx mb-cap">${escH(r.caption)}</span>`:"";
      try{appendMessageBubble({id:r.id,sender_tenant_id:State.tenant?.id,sender_name:State.tenant?.name,content:bodyHtml(r)+cap,message_type:"text",created_at:new Date(r.at).toISOString(),is_mine:true,reactions:[],_raw:true});}catch(e){console.error(e);}
      b=document.getElementById("msg-bubble-"+r.id);
      if(!b)return null;
      if(localUrl(r))b.classList.add("media");
    }
    b.classList.add("zm-local","zo-local");b.classList.remove("uploading","failed");b.classList.toggle("zm-failed",r.st==="fail");
    b.querySelector(".mb-acts")?.remove();b.querySelector(".mb-tr")?.remove();b.querySelector(".mb-fail")?.remove();
    b.querySelector(".zo-st")?.remove();b.querySelector(".zm-fail")?.remove();
    if(!sending)b.querySelector(".mb-up")?.remove();
    const meta=b.querySelector(".mb-meta");
    if(meta)meta.insertAdjacentHTML("beforeend",stHtml(r,sending));else b.insertAdjacentHTML("beforeend",`<div class="mb-meta">${stHtml(r,sending)}</div>`);
    if(r.st==="fail"){
      b.insertAdjacentHTML("beforeend",`<div class="zm-fail"><span>${escH(r.err||tt("zm_failed","Non envoyé"))}</span><span class="zm-fail-b"><button type="button" class="zm-retry" data-zo-retry="${escH(r.id)}">${RETRY} ${escH(tt("zm_retry","Réessayer"))}</button><button type="button" class="zm-del" data-zo-del="${escH(r.id)}">${escH(tt("zm_discard","Supprimer"))}</button></span></div>`);
      b.querySelector("[data-zo-retry]").addEventListener("click",ev=>{ev.stopPropagation();zoRetry(r.id);});
      b.querySelector("[data-zo-del]").addEventListener("click",ev=>{ev.stopPropagation();zoDiscard(r.id);});
    }
    return b;
  }
  function progress(r,p){
    const b=document.getElementById("msg-bubble-"+r.id);if(!b)return;
    let u=b.querySelector(".mb-up");
    if(!u){(b.querySelector(".mb-upm")||b.querySelector(".mb-upf")||b).insertAdjacentHTML("beforeend",`<div class="mb-up"><span class="mb-up-bar"><i></i></span><span class="mb-up-tx"></span></div>`);u=b.querySelector(".mb-up");}
    const bar=u.querySelector(".mb-up-bar>i"),tx=u.querySelector(".mb-up-tx");
    if(bar)bar.style.width=`${Math.round(Math.max(0.03,Math.min(1,p))*100)}%`;
    if(tx){try{tx.textContent=abTr("mv_sending",{p:Math.round(Math.min(1,p)*100)});}catch(_){tx.textContent=Math.round(p*100)+" %";}}
  }
  const PERM=new Set([400,402,403,404,409,413,415,422]);
  function detail(j){let d=j&&j.detail;if(Array.isArray(d))d=d.map(x=>x&&x.msg).filter(Boolean).join(" · ");else if(d&&typeof d==="object")d=d.message||d.error;return typeof d==="string"?d:null;}
  function upload(r,file,onp){
    return new Promise(res=>{
      let x;try{x=new XMLHttpRequest();}catch(_){res({ok:false,net:true});return;}
      x.open("POST",API_BASE+"/files/upload",true);
      if(State.token)x.setRequestHeader("Authorization",`Bearer ${State.token}`);
      x.upload.onprogress=e=>{if(e.lengthComputable&&onp)onp(e.loaded/e.total);};
      x.onload=()=>{let j=null;try{j=JSON.parse(x.responseText||"null");}catch(_){}if(x.status>=200&&x.status<300&&j&&j.r2_key)res({ok:true,data:j});else res({ok:false,status:x.status,net:x.status===0,msg:detail(j)});};
      x.onerror=()=>res({ok:false,net:true});x.ontimeout=()=>res({ok:false,net:true});x.timeout=180000;
      const fd=new FormData();fd.append("file",file,file.name||r.name||"fichier");
      try{x.send(fd);}catch(_){res({ok:false,net:true});}
    });
  }
  async function postMsg(r){
    const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),25000);
    try{
      const o=r.opts||{};
      const resp=await fetch(`${API_BASE}/messaging/conversations/${encodeURIComponent(r.conv)}/messages`,{method:"POST",signal:ctl.signal,
        headers:{"Content-Type":"application/json","Authorization":`Bearer ${State.token}`,"Idempotency-Key":"zo-"+r.id},
        body:JSON.stringify({message_type:isVoice(r)?"voice":"file",file_url:r.up.r2_key,file_name:r.up.filename,content:isVoice(r)?null:(r.caption||null),client_msg_id:r.id,
          view_once:!!o.vo,view_once_mode:o.vom||null,ephemeral_seconds:o.eph||null,reply_to_id:o.reply||null})});
      let j=null;try{j=await resp.json();}catch(_){}
      if(resp.ok)return {ok:true,data:j};
      if(resp.status===402){try{enterRestrictedMode();}catch(_){}}
      return {ok:false,status:resp.status,msg:detail(j)};
    }catch(_){return {ok:false,net:true};}
    finally{clearTimeout(tm);}
  }
  function settle(r,saved){
    const temp=document.getElementById("msg-bubble-"+r.id);
    const local=URLS.get(r.id);
    if(typeof _currentConvId!=="undefined"&&_currentConvId===r.conv&&temp){
      let fin=saved&&saved.id?document.getElementById("msg-bubble-"+saved.id):null;
      if(!fin&&saved&&saved.id){
        try{appendMessageBubble({...saved,is_mine:true,reactions:saved.reactions||[]});}catch(e){console.error(e);}
        fin=document.getElementById("msg-bubble-"+saved.id);
        if(fin&&temp.parentNode&&fin!==temp)temp.parentNode.insertBefore(fin,temp);
      }
      if(fin&&local){const im=fin.querySelector(".mb-img img");if(im)im.src=local;const vd=fin.querySelector("video.mb-vid");if(vd&&isVid(r))vd.src=local;}
      if(temp!==fin)temp.remove();
      try{scrollChatToBottom();}catch(_){}
    }else if(temp)temp.remove();
    freeUrl(r.id,true);
    try{if(typeof loadConversations==="function"&&document.getElementById("conv-list"))loadConversations().catch(()=>{});}catch(_){}
  }
  let pumping=false,timer=0,delay=4000;
  function later(ms){clearTimeout(timer);timer=setTimeout(pump,ms);}
  async function pump(){
    if(pumping||!ST()||!ST().token||!me())return;
    pumping=true;
    try{
      for(;;){
        const list=(await mine()).filter(x=>x.st!=="fail");
        const r=list[0];if(!r)break;
        if(!navigator.onLine){paint(r);later(6000);break;}
        paint(r,true);
        if(!r.up){
          let f=r.blob;
          try{if(isImg(r)&&typeof zdShrinkImage==="function")f=await zdShrinkImage(new File([r.blob],r.name||"image",{type:r.type}));}catch(_){f=r.blob;}
          const u=await upload(r,f instanceof File?f:new File([f],r.name||"fichier",{type:r.type||"application/octet-stream"}),p=>progress(r,p*0.95));
          if(!(await get(r.id)))continue;
          if(!u.ok){
            if(u.status===401){paint(r);break;}
            if(!u.net&&PERM.has(u.status)){paint(await patch(r.id,{st:"fail",err:u.msg||null})||r);continue;}
            paint(await patch(r.id,{tries:(r.tries||0)+1})||r);later(delay);delay=Math.min(delay*2,60000);break;
          }
          r.up={r2_key:u.data.r2_key,filename:u.data.filename||r.name};
          await patch(r.id,{up:r.up});
        }
        progress(r,0.98);
        const m=await postMsg(r);
        if(!(await get(r.id)))continue;
        if(m.ok){delay=4000;await drop(r.id);settle(r,m.data);continue;}
        if(m.status===401){paint(r);break;}
        if(!m.net&&PERM.has(m.status)){paint(await patch(r.id,{st:"fail",err:m.msg||null})||r);continue;}
        paint(await patch(r.id,{tries:(r.tries||0)+1})||r);later(delay);delay=Math.min(delay*2,60000);break;
      }
    }finally{pumping=false;}
  }
  window.zoPump=pump;
  window.zoRetry=async function(id){const r=await patch(id,{st:"wait",err:null,tries:0});if(r){delay=4000;paint(r);pump();}};
  window.zoDiscard=async function(id){await drop(id);freeUrl(id);document.getElementById("msg-bubble-"+id)?.remove();};
  window.zoPending=async function(){return (await mine()).length;};
  async function paintConv(conv){(await mine()).filter(r=>r.conv===conv).forEach(r=>paint(r));}

  if(typeof sendFileMessage==="function"){
    sendFileMessage=async function(file,retryId,caption){
      if(!file||typeof _currentConvId==="undefined"||!_currentConvId)return;
      if(retryId&&(await get(retryId))){return window.zoRetry(retryId);}
      const cap=((caption!=null?caption:"")||"").toString().trim().slice(0,2000)||null;
      const o={vo:!!(typeof _pendingViewOnce!=="undefined"&&_pendingViewOnce),vom:(typeof _pendingViewOnce!=="undefined"&&_pendingViewOnce)||null,
        eph:(typeof _pendingEphemeral!=="undefined"&&_pendingEphemeral)||null,reply:(typeof _pendingReplyTo!=="undefined"&&_pendingReplyTo&&_pendingReplyTo.id)||null};
      const r={id:`uploading-${Date.now()}-${Math.random().toString(36).slice(2,9)}`,u:me(),conv:_currentConvId,at:Date.now(),name:file.name||"fichier",type:file.type||"",
        blob:file,caption:cap,st:"wait",tries:0,opts:o,up:null};
      try{const fi=document.getElementById("chat-file-input");if(fi)fi.value="";setViewOnceMode(null);setEphemeralDuration(null);cancelReply();}catch(_){}
      await save(r);
      paint(r,navigator.onLine);
      try{scrollChatToBottom();}catch(_){}
      pump();
    };
  }
  if(typeof zdRetryUpload==="function")zdRetryUpload=function(id){window.zoRetry(id);};
  if(typeof zdCancelUpload==="function"){const prevC=zdCancelUpload;zdCancelUpload=function(id){window.zoDiscard(id);try{prevC(id);}catch(_){}};}

  function netBanner(){
    const box=document.getElementById("chat-messages");
    let n=document.getElementById("zo-net");
    const show=!navigator.onLine&&!!box&&typeof _currentConvId!=="undefined"&&!!_currentConvId;
    if(!show){if(n)n.remove();return;}
    if(!n){n=document.createElement("div");n.id="zo-net";n.className="zo-net";n.setAttribute("role","status");box.parentNode.insertBefore(n,box);}
    n.textContent=tt("zo_offline","Pas de connexion — tes messages partiront dès son retour");
  }
  if(typeof openConversation==="function"){
    const prevO=openConversation;
    openConversation=async function(id){
      const r=await prevO.apply(this,arguments);
      try{if(typeof _currentConvId!=="undefined"&&_currentConvId===id){await paintConv(id);netBanner();try{scrollChatToBottom();}catch(_){}}}catch(e){console.error(e);}
      pump();
      return r;
    };
  }
  window.addEventListener("online",()=>{netBanner();delay=4000;later(500);(async()=>{for(const r of await mine())if(r.st!=="fail")paint(r);})();});
  window.addEventListener("offline",()=>{netBanner();(async()=>{for(const r of await mine())if(r.st!=="fail")paint(r);})();});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)later(600);});
  setInterval(()=>{if(ST()&&ST().token&&navigator.onLine)pump();},20000);
  setTimeout(()=>{try{pump();}catch(_){}},4000);

  function css(){
    if(document.getElementById("zo-css"))return;
    const s=document.createElement("style");s.id="zo-css";
    s.textContent=`.zo-net{margin:6px 10px 0;padding:8px 12px;border-radius:10px;background:#3A2A00;color:#FFD58A;font-size:13px;font-weight:700;text-align:center}
.zo-local .zo-st{display:inline-flex;align-items:center;gap:4px}
.zn-call-test{margin-top:8px;width:100%;display:flex;align-items:center;justify-content:center;gap:8px;background:transparent;border:2px solid var(--green);color:var(--green)}`;
    document.head.appendChild(s);
  }
  css();

  if(typeof zvAudio==="function"){
    const prevA=zvAudio;
    zvAudio=function(el){
      const had=!!el._a;const a=prevA.apply(this,arguments);
      if(!had&&a&&!a._zoBound){
        a._zoBound=true;a._mx=0;
        a.addEventListener("timeupdate",()=>{if(!a._fix&&isFinite(a.currentTime)&&a.currentTime>a._mx)a._mx=a.currentTime;});
        a.addEventListener("ended",()=>{const d=+el.dataset.dur||0;if(a._mx>0.4&&Math.abs(a._mx-d)>0.8){try{zvSetDur(el,a._mx);}catch(_){}}},true);
      }
      return a;
    };
  }

  const PHONE='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2"/><path d="M15 3a6 6 0 0 1 6 6"/><path d="M15 7a2 2 0 0 1 2 2"/></svg>';
  const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,String(v));}catch(_){return null;}};
  async function callTestCheck(){
    const at=+LS("zd_zc_test_at")||0;if(!at)return;
    try{const c=await caches.open("zdmeta");const r=await c.match("/__zd_call_test");if(r){const v=+(await r.text())||0;if(v>=at){LS("zd_zc_test_at",null);LS("zd_zc_test_ok",Date.now());LS("zd_zc_test_fail",null);paintCallTest();return;}}}catch(_){}
    if(Date.now()-at>40000){LS("zd_zc_test_at",null);LS("zd_zc_test_fail",Date.now());LS("zd_zc_test_ok",null);paintCallTest();try{znGuide(true);}catch(_){}}
  }
  window.zcCallTest=async function(btn){
    try{
      const p=typeof znPerm==="function"?znPerm():"granted";
      if(p==="unsupported"||p==="denied"){try{znGuide(true);}catch(_){}return;}
      if(p==="prompt"&&typeof zpermAsk==="function"){const r=await zpermAsk("push");if(r!=="granted"){if(r==="denied")try{znGuide(true);}catch(_){}return;}}
      if(btn)btn.disabled=true;
      try{if(typeof znEnsureSub==="function")await znEnsureSub(true);}catch(_){}
      const r=await api("POST","/push/test-call");
      if(r&&r.scheduled){LS("zd_zc_test_at",Date.now());showToast(tt("zc_test_lock","Verrouille ton téléphone maintenant : un faux appel sonne dans 5 secondes."));setTimeout(callTestCheck,42000);}
      else{showToast(tt("nf_test_nodev","Aucun appareil enregistré pour les notifications."),"error");try{znGuide(true);}catch(_){}}
    }catch(e){showToast(e.message,"error");}
    finally{setTimeout(()=>{if(btn)btn.disabled=false;},8000);paintCallTest();}
  };
  function paintCallTest(){
    const top=document.querySelector("#nf-box .zn-card");if(!top)return;
    let b=top.querySelector(".zn-call-test");
    if(!b){
      const after=top.querySelector("#nf-test-btn");if(!after)return;
      b=document.createElement("button");b.type="button";b.className="btn zn-call-test";b.id="zc-test-btn";
      b.addEventListener("click",()=>window.zcCallTest(b));
      after.insertAdjacentElement("afterend",b);
      const h=document.createElement("small");h.className="nf-hint zn-c zc-test-x";after.parentNode.insertBefore(h,b.nextSibling);
    }
    b.innerHTML=PHONE+" "+escH(tt("zc_test_btn","Tester la sonnerie d'appel"));
    const h=top.querySelector(".zc-test-x");
    const ok=+LS("zd_zc_test_ok")||0,fail=+LS("zd_zc_test_fail")||0,pend=+LS("zd_zc_test_at")||0;
    if(h)h.textContent=pend?tt("zc_test_wait","Faux appel en route… verrouille l'écran."):ok?tt("zc_test_ok","Sonnerie d'appel testée : ça marche sur ce téléphone."):fail?tt("zc_test_fail","Le faux appel n'est pas arrivé. Vérifie les réglages ci-dessous."):tt("zc_test_x","Ferme l'appli ou verrouille l'écran : un faux appel sonne dans 5 secondes, comme un vrai. Personne ne t'appelle vraiment.");
  }
  if(typeof nfRenderCard==="function"){
    const prevN=nfRenderCard;
    nfRenderCard=async function(){const r=await prevN.apply(this,arguments);try{paintCallTest();}catch(_){}return r;};
  }
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")callTestCheck();});
  try{if(/[?&]zn_call_test=ok\b/.test(location.search)){LS("zd_zc_test_ok",Date.now());LS("zd_zc_test_at",null);LS("zd_zc_test_fail",null);}}catch(_){}
  window.ZO13106={all,mine,get,drop,pump,paintConv,netBanner,callTestCheck,paintCallTest,MEM};
})();
