(function(){
  if(typeof zxPublish!=="function"||typeof zxPick!=="function")return;
  const tt=(k,fb,v)=>{let s=fb;try{const x=t(k);if(x&&x!==k)s=x;}catch(_){}if(v)Object.keys(v).forEach(n=>{s=s.split("{"+n+"}").join(v[n]);});return s;};
  const escH=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const ST=()=>{try{return typeof State!=="undefined"?State:null;}catch(_){return null;}};
  const me=()=>{const s=ST();return (s&&s.tenant&&s.tenant.id)||"";};
  const tok=()=>{const s=ST();return (s&&s.token)||"";};
  const DBN="zd_posts_out",STN="posts";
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
    return new Promise((ok,ko)=>{let out;const x=d.transaction(STN,mode);const r=fn(x.objectStore(STN));if(r)r.onsuccess=()=>{out=r.result;};x.oncomplete=()=>ok(out);x.onerror=()=>ko(x.error);x.onabort=()=>ko(x.error);});
  }
  async function all(){
    let l=[];
    if(idbOK){try{l=(await run("readonly",s=>s.getAll()))||[];}catch(_){l=[];}}
    const ids=new Set(l.map(r=>r.id));MEM.forEach((r,id)=>{if(!ids.has(id))l.push(r);});
    return l;
  }
  async function mine(){const u=me();if(!u)return [];return (await all()).filter(r=>r&&r.u===u).sort((a,b)=>b.at-a.at);}
  const PEND=new Map();
  async function save(r){if(r&&r.u===me())PEND.set(r.id,r);MEM.set(r.id,r);if(!idbOK)return;try{await run("readwrite",s=>s.put(r));MEM.delete(r.id);}catch(_){}}
  async function get(id){if(MEM.has(id))return MEM.get(id);if(!idbOK)return null;try{return (await run("readonly",s=>s.get(id)))||null;}catch(_){return null;}}
  async function drop(id){PEND.delete(id);MEM.delete(id);if(!idbOK)return;try{await run("readwrite",s=>s.delete(id));}catch(_){}}

  const PERM=new Set([400,402,403,404,409,413,415,422]);
  function detail(j){let d=j&&j.detail;if(Array.isArray(d))d=d.map(x=>x&&x.msg).filter(Boolean).join(" · ");else if(d&&typeof d==="object")d=d.message||d.error;return typeof d==="string"?d.slice(0,200):null;}
  function uid(){try{return crypto.randomUUID();}catch(_){return Date.now().toString(36)+Math.random().toString(36).slice(2,12);}}
  function sendFile(blob,name,onp){
    return new Promise(res=>{
      let x;try{x=new XMLHttpRequest();}catch(_){res({ok:false,net:true});return;}
      x.open("POST",API_BASE+"/files/upload?category=post",true);
      if(tok())x.setRequestHeader("Authorization",`Bearer ${tok()}`);
      x.upload.onprogress=e=>{if(e.lengthComputable&&onp)onp(e.loaded/e.total);};
      x.onload=()=>{let j=null;try{j=JSON.parse(x.responseText||"null");}catch(_){}if(x.status>=200&&x.status<300&&j&&j.id)res({ok:true,id:j.id});else res({ok:false,status:x.status,net:x.status===0||x.status>=500||x.status===408||x.status===429,msg:detail(j)});};
      x.onerror=()=>res({ok:false,net:true});x.ontimeout=()=>res({ok:false,net:true});x.timeout=180000;
      const fd=new FormData();fd.append("file",blob,name||"photo.jpg");
      try{x.send(fd);}catch(_){res({ok:false,net:true});}
    });
  }
  function shrink(m){
    if(m.shrinkP)return m.shrinkP;
    m.shrinkP=(async()=>{
      let f=m.file;
      if(!m.video&&typeof zdShrinkImage==="function"){try{f=await zdShrinkImage(f);}catch(_){f=m.file;}}
      m.blob=f;return f;
    })();
    return m.shrinkP;
  }
  function preUpload(m){
    if(m.pre)return m.pre.p;
    m.pre={pct:0,fid:null,net:false,status:0,msg:null};
    m.pre.p=(async()=>{
      const f=await shrink(m);
      const r=await sendFile(f,f.name||m.file.name||"photo.jpg",p=>{m.pre.pct=p;badges();});
      if(r.ok){m.pre.fid=r.id;m.pre.pct=1;}else{m.pre.net=!!r.net;m.pre.status=r.status||0;m.pre.msg=r.msg||null;}
      badges();return r;
    })();
    return m.pre.p;
  }
  function badges(){
    const box=document.getElementById("zx-cm-media");if(!box)return;
    const ths=box.querySelectorAll(".zx-th");
    (ZX.media||[]).forEach((m,i)=>{
      const th=ths[i];if(!th)return;
      let b=th.querySelector(".zp-up");
      if(!b){th.insertAdjacentHTML("beforeend",`<span class="zp-up" aria-hidden="true"></span>`);b=th.querySelector(".zp-up");}
      const pre=m.pre||{};
      if(pre.fid){b.className="zp-up ok";b.textContent="✓";}
      else if(pre.msg&&!pre.net){b.className="zp-up ko";b.textContent="!";}
      else{b.className="zp-up";b.textContent=Math.round((pre.pct||0)*100)+" %";}
    });
  }
  const prevPick=zxPick;
  zxPick=function(inp){
    const r=prevPick.apply(this,arguments);
    (ZX.media||[]).forEach(m=>{if(!m.pre)preUpload(m);});
    badges();return r;
  };
  const prevRender=zxMediaRender;
  zxMediaRender=function(){const r=prevRender.apply(this,arguments);badges();return r;};

  function rmFile(fid){if(!fid||!tok())return;try{fetch(`${API_BASE}/files/${encodeURIComponent(fid)}`,{method:"DELETE",headers:{"Authorization":`Bearer ${tok()}`},keepalive:true}).catch(()=>{});}catch(_){}}
  function discardMedia(m){if(!m||!m.pre)return;m.dead=true;if(m.pre.fid)rmFile(m.pre.fid);else Promise.resolve(m.pre.p).then(()=>{if(m.pre.fid)rmFile(m.pre.fid);}).catch(()=>{});}
  const prevUnpick=zxUnpick;
  zxUnpick=function(i){const m=(ZX.media||[])[i];const r=prevUnpick.apply(this,arguments);discardMedia(m);return r;};
  const prevClose=zxComposeClose;
  zxComposeClose=function(){(ZX.media||[]).forEach(discardMedia);return prevClose.apply(this,arguments);};
  const LIVE=new Map();const URLS=new Map();const RUN=new Set();
  function urls(r){
    if(URLS.has(r.id))return URLS.get(r.id);
    const l=(r.items||[]).map(it=>{try{return URL.createObjectURL(it.blob);}catch(_){return "";}});
    URLS.set(r.id,l);return l;
  }
  function freeUrls(id){const l=URLS.get(id);URLS.delete(id);if(l)setTimeout(()=>l.forEach(u=>{try{URL.revokeObjectURL(u);}catch(_){}}),60000);}
  const CLOCK='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const ALERT='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16.3h.01"/></svg>';
  function lists(){
    const out=[];const f=document.getElementById("zx-feed-list");if(f)out.push(f);
    try{if(ZX.person&&ZX.person.person&&ZX.person.person.is_me){const p=document.getElementById("zx-person-list");if(p)out.push(p);}}catch(_){}
    return out;
  }
  function stLabel(r,sending){
    if(r.st==="fail")return `${ALERT} ${escH(tt("zp_failed","Non publiée"))}`;
    if(sending)return `${CLOCK} ${escH(tt("zm_sending","Envoi…"))} <span class="zp-pct"></span>`;
    return `${CLOCK} ${escH(tt("zm_waiting","En attente du réseau"))}`;
  }
  function localHtml(r,sending){
    const s=ST()||{};const t0=s.tenant||{};
    const u=urls(r);
    const media=(r.items||[]).map((it,i)=>it.video?`<video class="zx-pm" src="${escH(u[i]||"")}" muted playsinline preload="metadata"></video>`:`<img class="zx-pm" src="${escH(u[i]||"")}" alt="">`).join("");
    let ago="";try{ago=zxAgo(new Date(r.at).toISOString());}catch(_){}
    let aud="";try{aud=zxAudLbl(r.aud);}catch(_){}
    let av="";try{av=zxAv({name:t0.name,avatar_url:t0.avatar_url,id:t0.id},40);}catch(_){}
    const cls=r.st==="fail"?"fail":(sending?"send":"wait");
    const fail=r.st==="fail"?`<div class="zp-fail"><span>${escH(r.err||tt("zp_failed","Non publiée"))}</span><span class="zp-fail-b"><button type="button" class="btn btn-o btn-sm" data-zp-retry="${escH(r.id)}">${escH(tt("zm_retry","Réessayer"))}</button><button type="button" class="btn btn-o btn-sm" data-zp-del="${escH(r.id)}">${escH(tt("zm_discard","Supprimer"))}</button></span></div>`:"";
    const note=(!sending&&r.st!=="fail")?`<div class="zp-note">${escH(tt("zp_offline","Pas de connexion : ta publication partira toute seule dès le retour du réseau."))}</div>`:"";
    return `<article class="zx-post zp-local ${cls}" id="zxp-${escH(r.id)}" data-zp="${escH(r.id)}" aria-busy="${r.st==="fail"?"false":"true"}">
      <header><span class="zx-who">${av}<span><b>${escH(t0.name||"")}</b><small>${escH(ago)}${aud?" · "+escH(aud):""}</small></span></span><span class="zp-badge" role="status">${stLabel(r,sending)}</span></header>
      ${r.text?`<div class="zx-ptext">${escH(r.text)}</div>`:""}
      ${media?`<div class="zx-pmedia n${Math.min(4,(r.items||[]).length)}">${media}</div>`:""}
      ${r.st==="fail"?"":`<div class="zp-bar"><i style="width:${Math.round((r._p||0.03)*100)}%"></i></div>`}${note}${fail}</article>`;
  }
  function bind(el){
    el.querySelector("[data-zp-retry]")?.addEventListener("click",ev=>{ev.stopPropagation();zpRetry(el.getAttribute("data-zp"));});
    el.querySelector("[data-zp-del]")?.addEventListener("click",ev=>{ev.stopPropagation();zpDiscard(el.getAttribute("data-zp"));});
  }
  function paint(r,sending){
    lists().forEach(l=>{
      let el=l.querySelector(`[data-zp="${CSS.escape(r.id)}"]`);
      const html=localHtml(r,sending);
      if(el){
        const old=el;old.insertAdjacentHTML("afterend",html);el=old.nextElementSibling;
        const om=old.querySelectorAll(".zx-pm"),nm=el.querySelectorAll(".zx-pm");
        if(om.length===nm.length){nm.forEach((n,i)=>n.replaceWith(om[i]));}
        old.remove();
      }else{
        l.querySelector(".zx-empty")?.remove();l.querySelector(".zx-muted.zx-pad")?.remove();
        l.insertAdjacentHTML("afterbegin",html);el=l.firstElementChild;
      }
      bind(el);
    });
  }
  function bar(r,p){
    r._p=p;
    lists().forEach(l=>{
      const el=l.querySelector(`[data-zp="${CSS.escape(r.id)}"]`);if(!el)return;
      const i=el.querySelector(".zp-bar>i");if(i)i.style.width=Math.round(Math.max(0.03,Math.min(1,p))*100)+"%";
      const pc=el.querySelector(".zp-pct");if(pc)pc.textContent=Math.round(Math.min(1,p)*100)+" %";
    });
  }
  function done(r,p){
    freeUrls(r.id);
    try{ZX.feed=[p].concat((ZX.feed||[]).filter(x=>x&&x.id!==p.id));}catch(_){}
    lists().forEach(l=>{
      const el=l.querySelector(`[data-zp="${CSS.escape(r.id)}"]`);
      let html="";try{html=zxPostHtml(p);}catch(_){}
      if(el){if(html)el.outerHTML=html;else el.remove();}
      else if(html&&!l.querySelector(`#zxp-${CSS.escape(String(p.id))}`)){l.querySelector(".zx-empty")?.remove();l.insertAdjacentHTML("afterbegin",html);}
    });
  }
  async function postIt(r,ids){
    const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),25000);
    try{
      const resp=await fetch(`${API_BASE}/posts`,{method:"POST",signal:ctl.signal,headers:{"Content-Type":"application/json","Authorization":`Bearer ${tok()}`,"Idempotency-Key":"zp-"+r.id},body:JSON.stringify({text:r.text||null,media:ids,audience:r.aud})});
      let j=null;try{j=await resp.json();}catch(_){}
      if(resp.ok&&j&&j.id)return {ok:true,data:j};
      if(resp.status===402){try{enterRestrictedMode();}catch(_){}}
      return {ok:false,status:resp.status,net:resp.status>=500||resp.status===408||resp.status===429,msg:detail(j)};
    }catch(_){return {ok:false,net:true};}
    finally{clearTimeout(tm);}
  }
  async function wait(r){r.st="wait";await save(r);paint(r,false);arm();}
  async function fail(r,msg){r.st="fail";r.err=msg||tt("zp_failed","Non publiée");await save(r);paint(r,false);}
  async function process(id){
    if(RUN.has(id)||!tok())return;RUN.add(id);
    try{
      const r=await get(id);if(!r||r.u!==me())return;
      if(r.st==="fail")return;
      r.st="send";paint(r,true);
      const n=(r.items||[]).length||1;
      const live=LIVE.get(id)||[];
      const ids=[];
      for(let i=0;i<(r.items||[]).length;i++){
        const it=r.items[i];
        if(!it.fid&&live[i]&&live[i].pre){
          bar(r,(i+(live[i].pre.pct||0))/n);
          const tick=setInterval(()=>bar(r,(i+(live[i].pre.pct||0))/n),300);
          try{await live[i].pre.p;}catch(_){}
          clearInterval(tick);
          if(live[i].pre.fid){it.fid=live[i].pre.fid;await save(r);}
        }
        if(!it.fid){
          if(typeof navigator!=="undefined"&&navigator.onLine===false){await wait(r);return;}
          const up=await sendFile(it.blob,it.name,p=>bar(r,(i+p)/n));
          if(up.ok){it.fid=up.id;await save(r);}
          else if(up.net){await wait(r);return;}
          else{await fail(r,up.msg);return;}
        }
        ids.push(it.fid);bar(r,(i+1)/n);
      }
      bar(r,0.97);
      const res=await postIt(r,ids);
      if(res.ok){LIVE.delete(id);await drop(id);done(r,res.data);try{showToast(tt("zx_p_posted","Publié ✓"));}catch(_){}return;}
      if(res.net){await wait(r);return;}
      if(res.status===400&&!r.reup&&(r.items||[]).length&&(r.items||[]).every(it=>it.blob)){
        r.reup=true;r.items.forEach(it=>{it.fid=null;});LIVE.delete(id);await save(r);
        setTimeout(()=>process(id),50);return;
      }
      await fail(r,res.msg);
    }finally{RUN.delete(id);}
  }
  let timer=null;
  function arm(){if(timer)return;timer=setInterval(async()=>{const l=(await mine()).filter(r=>r.st!=="fail");if(!l.length){clearInterval(timer);timer=null;return;}if(navigator.onLine===false)return;l.forEach(r=>process(r.id));},20000);}
  async function flush(){if(!tok())return;const l=(await mine()).filter(r=>r.st!=="fail");l.reverse().forEach(r=>process(r.id));}
  async function paintPending(){const l=await mine();l.slice().reverse().forEach(r=>paint(r,RUN.has(r.id)));}
  window.zpRetry=async function(id){const r=await get(id);if(!r)return;r.st="wait";r.err=null;await save(r);process(id);};
  window.zpDiscard=async function(id){const r=await get(id);if(r)(r.items||[]).forEach(it=>rmFile(it.fid));const lv=LIVE.get(id);if(lv)lv.forEach(discardMedia);LIVE.delete(id);await drop(id);freeUrls(id);lists().forEach(l=>l.querySelector(`[data-zp="${CSS.escape(id)}"]`)?.remove());};

  zxPublish=async function(){
    if(ZX.busy)return;
    const text=(document.getElementById("zx-cm-text")?.value||"").trim();
    const media=(ZX.media||[]).slice();
    if(!text&&!media.length){showToast(t("zx_p_empty_post"),"error");return;}
    const bad=media.find(m=>m.pre&&m.pre.msg&&!m.pre.net&&!m.pre.fid);
    if(bad){showToast(bad.pre.msg,"error");return;}
    ZX.busy=true;
    try{
      const items=[];
      try{await Promise.race([Promise.all(media.map(m=>shrink(m).catch(()=>m.file))),new Promise(z=>setTimeout(z,1200))]);}catch(_){}
      for(const m of media){const b=m.blob||m.file;items.push({blob:b,name:(b&&b.name)||m.file.name||"photo.jpg",type:(b&&b.type)||m.file.type||"",video:!!m.video,fid:(m.pre&&m.pre.fid)||null});}
      const r={id:uid(),u:me(),at:Date.now(),text,aud:ZX.aud||"contacts",items,st:"send"};
      LIVE.set(r.id,media);
      await save(r);
      ZX.media=[];
      media.forEach(m=>{if(!m.pre)preUpload(m);});
      zxComposeClose();
      setTimeout(()=>media.forEach(m=>{try{URL.revokeObjectURL(m.prev);}catch(_){}}),60000);
      const act=document.querySelector(".page.active")?.id;
      const onMe=act==="page-person"&&ZX.person&&ZX.person.person&&ZX.person.person.is_me;
      if(act==="page-feed"||onMe){paint(r,true);process(r.id);}
      else{try{await navigate("feed");}catch(_){}setTimeout(()=>{paintPending();process(r.id);},50);}
    }finally{ZX.busy=false;}
  };

  const prevLoad=zxFeedLoad;
  zxFeedLoad=async function(more){const out=await prevLoad.apply(this,arguments);if(!more)await paintPending();return out;};
  window.addEventListener("online",()=>flush());
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")flush();});
  setTimeout(()=>{flush();mine().then(l=>{if(l.some(r=>r.st!=="fail"))arm();});},4000);
  let obsT=null;
  function heal(){
    obsT=null;if(!PEND.size)return;
    const u=me();
    lists().forEach(l=>{
      [...PEND.values()].filter(r=>r.u===u).sort((a,b)=>a.at-b.at).forEach(r=>{
        if(!l.querySelector(`[data-zp="${CSS.escape(r.id)}"]`))paint(r,RUN.has(r.id));
      });
    });
  }
  try{new MutationObserver(()=>{if(PEND.size&&!obsT)obsT=setTimeout(heal,120);}).observe(document.body,{childList:true,subtree:true});}catch(_){}
  setTimeout(()=>{mine().then(l=>{l.forEach(r=>PEND.set(r.id,r));heal();});},300);
  window.ZP13108={mine,get,process,flush,all,paintPending};
})();
