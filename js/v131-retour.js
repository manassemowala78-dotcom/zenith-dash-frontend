(function(){
  const LS=window.localStorage,KEY="zd_where",DKEY="zd_drafts",DRAFT_TTL=7*864e5;
  const jget=(k,d)=>{try{const v=JSON.parse(LS.getItem(k));return v==null?d:v;}catch(_){return d;}};
  const jset=(k,v)=>{try{LS.setItem(k,JSON.stringify(v));}catch(_){}};
  const me=()=>(State&&State.tenant&&State.tenant.id)||null;
  const page=()=>{const a=document.querySelector(".page.active");return a?a.id.replace(/^page-/,""):"";};
  const mainEl=()=>document.querySelector("main.main");
  const pref=k=>!(typeof UI==="object"&&UI&&UI.p&&UI.p[k]===false);
  const resumeOn=()=>pref("resume"),draftsOn=()=>pref("drafts");
  const ZR={restoring:false,lastTab:null,saveT:0,draftT:0,pending:null};

  function tabDesc(el){
    if(!el||!el.closest)return null;
    const t=el.closest("[data-tab],[data-t],[data-f],[data-filter],[role=tab],[data-zs],[data-view]");
    if(!t||!t.closest(".page.active"))return null;
    for(const a of ["data-tab","data-t","data-f","data-filter","data-view","data-zs"]){const v=t.getAttribute(a);if(v&&v.length<80)return {a,v};}
    if(t.id&&t.id.length<80)return {id:t.id};
    return null;
  }
  function save(extra){
    try{
      const u=me(),p=page();if(!u||!p||!State.token||ZR.restoring||/lock/.test(p))return;
      const old=jget(KEY,{})||{};
      const m=mainEl();
      const pos=Object.assign({},old,{u,p,at:Date.now(),y:m?Math.round(m.scrollTop):0},extra||{});
      if(old.p!==p){pos.tab=null;if(!extra||!("y" in extra))pos.y=m?Math.round(m.scrollTop):0;}
      if(ZR.lastTab&&ZR.lastTab.p===p)pos.tab=ZR.lastTab.d;
      jset(KEY,pos);
    }catch(_){}
  }
  const saveSoon=()=>{clearTimeout(ZR.saveT);ZR.saveT=setTimeout(()=>save(),250);};

  function fieldKey(el){
    if(!el||!el.id||el.closest(".modal-overlay")||el.closest("#auth-screen"))return null;
    const pg=el.closest(".page");if(!pg)return null;
    const ty=(el.type||"").toLowerCase();
    if(el.tagName!=="TEXTAREA"&&!["text","email","tel","url","number",""].includes(ty))return null;
    if(el.tagName==="SELECT"||el.readOnly||el.disabled)return null;
    if(/pass|pwd|card|cvv|otp|code|token|secret|pin/i.test(el.id+" "+(el.name||"")+" "+(el.autocomplete||"")))return null;
    return pg.id+"#"+el.id;
  }
  function draftsAll(){
    const u=me();const all=jget(DKEY,{})||{};const now=Date.now();let ch=false;
    for(const k of Object.keys(all)){if(!all[k]||now-(all[k].at||0)>DRAFT_TTL){delete all[k];ch=true;}}
    if(ch)jset(DKEY,all);
    return {all,u};
  }
  function saveDraft(el){
    if(!draftsOn())return;
    const k=fieldKey(el);const u=me();if(!k||!u)return;
    const {all}=draftsAll();const key=u+"|"+k;
    const v=String(el.value||"");
    if(!v.trim()){delete all[key];}else{if(v.length>20000)return;all[key]={v,at:Date.now()};}
    jset(DKEY,all);
  }
  function clearDraftsIn(root){
    const u=me();if(!u||!root)return;const {all}=draftsAll();let ch=false;
    root.querySelectorAll("input[id],textarea[id]").forEach(el=>{const k=fieldKey(el);if(k&&all[u+"|"+k]){delete all[u+"|"+k];ch=true;}});
    if(ch)jset(DKEY,all);
  }
  function restoreDrafts(){
    if(!draftsOn())return;
    const u=me();const pg=document.querySelector(".page.active");if(!u||!pg)return;
    const {all}=draftsAll();
    pg.querySelectorAll("input[id],textarea[id]").forEach(el=>{
      const k=fieldKey(el);const d=k&&all[u+"|"+k];if(!d)return;
      if(el.value&&String(el.value).trim())return;
      el.value=d.v;
      try{el.dispatchEvent(new Event("input",{bubbles:true}));}catch(_){}
    });
  }

  let pollI=0;
  function pollDrafts(){clearInterval(pollI);let n=0;pollI=setInterval(()=>{n++;try{restoreDrafts();}catch(_){}if(n>=20)clearInterval(pollI);},500);}
  document.addEventListener("input",e=>{const el=e.target;if(!fieldKey(el))return;clearTimeout(ZR.draftT);ZR.draftT=setTimeout(()=>saveDraft(el),400);},true);
  document.addEventListener("change",e=>{if(fieldKey(e.target))saveDraft(e.target);},true);
  document.addEventListener("submit",e=>{const f=e.target;if(f&&f.closest&&f.closest(".page"))setTimeout(()=>clearDraftsIn(f),50);},true);
  document.addEventListener("click",e=>{
    const t=e.target;if(!t||!t.closest||!e.isTrusted)return;
    const d=tabDesc(t);if(d){ZR.lastTab={p:page(),d};saveSoon();}
    const b=t.closest("button[type=submit],.btn-primary,.btn-g,[data-save],button[onclick*=\"save\" i]");
    if(b){const scope=b.closest("form")||b.closest(".card")||null;if(scope&&scope.closest(".page"))setTimeout(()=>{if(!document.querySelector(".toast.error,.toast-error"))clearDraftsIn(scope);},1500);}
  },true);
  let scT=0;
  document.addEventListener("scroll",e=>{if(e.target===mainEl()){clearTimeout(scT);scT=setTimeout(()=>save(),300);}},true);
  function tryResume(){
    try{
      if(!resumeOn()||ZR.restoring)return;
      const u=me(),cur=page();
      if(!u||!State.token||!cur||/lock/.test(cur))return;
      const ov=document.getElementById("zd-lock");
      if((ov&&ov.style.display!=="none")||document.body.classList.contains("zd-app-locked"))return;
      const pos=jget(KEY,null);
      if(pos&&pos.u===u&&allowed(pos.p)&&pos.p!==cur){navigate(pos.p);applyRest(pos);}
    }catch(_){}
  }
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")save();else setTimeout(tryResume,500);});
  let _wasLocked=false;
  setInterval(()=>{try{const lk=document.body.classList.contains("zd-app-locked")||(document.getElementById("zd-lock")&&document.getElementById("zd-lock").style.display!=="none");if(lk)_wasLocked=true;else if(_wasLocked){_wasLocked=false;setTimeout(tryResume,300);}}catch(_){}} ,800);
  window.addEventListener("pagehide",()=>save());
  window.addEventListener("beforeunload",()=>save());

  if(typeof navigate==="function"){
    const _n=navigate;
    navigate=function(p){
      const before=page();
      const r=_n.apply(this,arguments);
      if(!ZR.restoring&&page()!==before){ZR.lastTab=null;setTimeout(()=>{save({y:0,tab:null});restoreDrafts();},60);pollDrafts();}
      return r;
    };
  }

  function applyRest(pos){
    if(!pos)return;
    let tries=0;
    const step=()=>{
      tries++;
      if(page()!==pos.p){if(tries<20)return setTimeout(step,150);return;}
      if(pos.tab&&tries===1){
        const d=pos.tab;const pg=document.querySelector(".page.active");
        let el=null;try{el=d.id?document.getElementById(d.id):pg.querySelector(`[${d.a}="${CSS.escape(d.v)}"]`);}catch(_){}
        if(el&&pg.contains(el)&&!el.classList.contains("active")&&!el.classList.contains("on")&&el.getAttribute("aria-selected")!=="true"&&!el.disabled){ZR.lastTab={p:pos.p,d};try{el.click();}catch(_){}}
      }
      restoreDrafts();
      const m=mainEl();
      if(m&&pos.y>0){
        if(m.scrollHeight-m.clientHeight>=pos.y-4){m.scrollTop=pos.y;}
        else if(tries<25)return setTimeout(step,200);
        else m.scrollTop=pos.y;
      }
      ZR.restoring=false;
    };
    ZR.restoring=true;setTimeout(step,250);pollDrafts();
    setTimeout(()=>{ZR.restoring=false;},8000);
  }

  function allowed(p){
    if(!p||p==="billing"||p==="landing"||/lock/.test(p))return false;
    if(p==="admin")return !!(State.tenant&&State.tenant.is_creator);
    if(State.restricted)return false;
    return true;
  }

  if(typeof consumeDeepLink==="function"){
    const _c=consumeDeepLink;
    consumeDeepLink=function(){
      const explicit=/[?&](p|c|a|source)=/.test(location.search);
      const d=_c.apply(this,arguments)||{};
      if(!resumeOn())return explicit?d:{page:null,conv:null,action:null};
      const pos=jget(KEY,null);
      const mine=pos&&pos.u&&pos.u===me()&&allowed(pos.p);
      if(explicit&&(d.page||d.conv||d.action)){
        if(mine&&pos.p!==d.page)ZR.prev=pos.p;
        return d;
      }
      if(mine){ZR.pending=pos;let cv=null;if(pos.p==="messaging"){const o=jget("zd_pos",null);if(o&&o.u===pos.u&&o.p==="messaging")cv=o.c||null;}return {page:pos.p,conv:cv,action:null};}
      if(!explicit)return {page:null,conv:null,action:null};
      return d;
    };
  }
  if(typeof showAppLayout==="function"){
    const _s=showAppLayout;
    showAppLayout=async function(){
      const r=await _s.apply(this,arguments);
      if(ZR.pending){const p=ZR.pending;ZR.pending=null;applyRest(p);}
      if(ZR.prev){
        const prev=ZR.prev;ZR.prev=null;
        setTimeout(()=>{
          try{
            if(typeof ZB==="object"&&ZB&&ZB.on&&prev!==page()){
              ZB.entries=[{k:"root",p:""},{k:"home",p:prev},{k:"page",p:page()}];
              history.pushState({zb:2},"");
            }
          }catch(_){}
        },1200);
      }
      return r;
    };
  }

  if(typeof doLogout==="function"){
    const _o=doLogout;
    doLogout=function(){
      let idle=false;
      try{idle=!!(State.tenant&&State.tenant.is_creator&&typeof ZG==="object"&&ZG&&Date.now()-ZG.lastAct>ZG_IDLE);}catch(_){}
      let byUser=false;try{const ev=window.event;byUser=!!(ev&&ev.isTrusted&&/^(click|pointerup|touchend|keydown)$/.test(ev.type));}catch(_){}
      if(byUser&&!idle){try{const u=me();if(u){const all=jget(DKEY,{})||{};Object.keys(all).forEach(k=>{if(k.indexOf(u+"|")===0)delete all[k];});jset(DKEY,all);LS.removeItem(KEY);}}catch(_){}}
      else{try{save();}catch(_){}}
      const r=_o.apply(this,arguments);
      if(idle){try{if(typeof secNote==="function")secNote(true);}catch(_){}}
      try{const n=document.getElementById("auth-expired-note");if(n&&!n.dataset.zr){n.dataset.zr="1";n.textContent=n.textContent+" "+t("zr_back");}}catch(_){}
      return r;
    };
  }

  if("serviceWorker" in navigator){
    let had=!!navigator.serviceWorker.controller,shown=false;
    navigator.serviceWorker.addEventListener("controllerchange",()=>{
      if(!had){had=true;return;}
      if(shown)return;shown=true;
      const b=document.createElement("div");
      b.id="zr-update";b.setAttribute("role","status");
      b.innerHTML=`<span></span><button type="button" class="zr-later"></button><button type="button" class="zr-go"></button>`;
      b.querySelector("span").textContent=t("zr_ready");
      const later=b.querySelector(".zr-later");later.textContent=t("zr_later");
      const go=b.querySelector(".zr-go");go.textContent=t("zr_update");
      go.addEventListener("click",()=>{
        try{const pg=document.querySelector(".page.active");if(pg&&pg.id)sessionStorage.setItem("zd_resume_page",pg.id.replace("page-",""));}catch(_){}
        try{save();}catch(_){}
        location.reload();
      });
      later.addEventListener("click",()=>b.remove());
      document.body.appendChild(b);
    });
  }

  async function nmBoot(){
    const q=new URLSearchParams(location.search);const tk=q.get("notme");
    if(!tk)return false;
    try{history.replaceState(null,"",location.pathname);}catch(_){}
    ["auth-screen","landing","app-screen"].forEach(id=>{try{document.getElementById(id).style.display="none";}catch(_){}});
    document.documentElement.classList.add("zf-public");
    let root=document.getElementById("zf-pub");if(!root){root=document.createElement("div");root.id="zf-pub";document.body.appendChild(root);}
    const box=(h)=>{root.innerHTML=`<div class="zfp zfp-sz-m"><main class="zfp-b zfp-center zr-nm">${h}</main></div>`;};
    const home=`<a class="btn btn-primary" href="/">${esc(t("zr_nm_home"))}</a>`;
    box(`<p class="zfp-d">${esc(t("loading"))}</p>`);
    let info=null;
    try{const r=await fetch(`${API_BASE}/public/security/not-me/check`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:tk})});info=await r.json();if(!r.ok)throw new Error((info&&typeof info.detail==="string"&&info.detail)||t("zr_nm_bad"));}
    catch(e){box(`<div class="zr-nm-ic">⚠️</div><h1>${esc(t("zr_nm_bad"))}</h1><p class="zfp-d">${esc(e.message)}</p>${home}`);return true;}
    if(info.done){box(`<div class="zr-nm-ic">✅</div><h1>${esc(t("zr_nm_done"))}</h1><p class="zfp-d">${esc(t("zr_nm_done_x"))}</p>${home}`);return true;}
    let when="";try{if(info.at)when=new Date(info.at).toLocaleString();}catch(_){}
    box(`<div class="zr-nm-ic">🔐</div><h1>${esc(t("zr_nm_t"))}</h1>
      <p class="zfp-d">${esc(t("zr_nm_x"))}</p>
      ${info.device||when?`<p class="zr-nm-dev">📱 ${esc(info.device||"—")}${when?`<br>🕒 ${esc(when)}`:""}</p>`:""}
      <ul class="zr-nm-l"><li>${esc(t("zr_nm_1"))}</li><li>${esc(t("zr_nm_2"))}</li><li>${esc(t("zr_nm_3"))}</li></ul>
      <button type="button" class="btn zr-nm-go">${esc(t("zr_nm_btn"))}</button>
      <a class="zr-nm-no" href="/">${esc(t("zr_nm_me"))}</a>`);
    root.querySelector(".zr-nm-go").addEventListener("click",async ev=>{
      const b=ev.currentTarget;if(b.disabled)return;b.disabled=true;b.textContent=t("loading");
      try{
        const r=await fetch(`${API_BASE}/public/security/not-me`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:tk})});
        const d=await r.json();if(!r.ok)throw new Error((d&&typeof d.detail==="string"&&d.detail)||t("zr_nm_bad"));
        try{if(State.token){logout();}}catch(_){}
        box(`<div class="zr-nm-ic">✅</div><h1>${esc(t("zr_nm_done"))}</h1><p class="zfp-d">${esc(t("zr_nm_done_x"))}</p><a class="btn btn-primary" href="/">${esc(t("zr_nm_reset"))}</a>`);
      }catch(e){b.disabled=false;b.textContent=t("zr_nm_btn");try{showToast(e.message,"error");}catch(_){alert(e.message);}}
    });
    return true;
  }
  if(typeof checkSectorPublicViews==="function"){
    const _cv=checkSectorPublicViews;
    checkSectorPublicViews=async function(){if(await nmBoot())return true;return _cv.apply(this,arguments);};
  }else{window.checkSectorPublicViews=async function(){return nmBoot();};}

  function wipeDrafts(){try{const u=me();if(!u)return;const all=jget(DKEY,{})||{};Object.keys(all).forEach(k=>{if(k.indexOf(u+"|")===0)delete all[k];});jset(DKEY,all);}catch(_){}}
  window.zrSetPref=function(k,on){
    if(typeof UI!=="object"||!UI)return;UI.p=UI.p||{};
    if(on)delete UI.p[k];else UI.p[k]=false;
    if(k==="drafts"&&!on)wipeDrafts();
    if(k==="resume"&&!on){try{LS.removeItem(KEY);}catch(_){}}
    if(k==="resume"&&on)save();
    try{uiChanged();}catch(_){}
  };
  if(typeof uiOpen==="function"){
    const _uo=uiOpen;
    uiOpen=function(){
      const r=_uo.apply(this,arguments);
      try{
        const g=document.querySelector("#modal-ui .ui-gen");
        if(g&&!document.getElementById("zr-prefs")){
          const box=document.createElement("div");box.id="zr-prefs";box.className="zr-prefs";
          const row=(k,ti,sub)=>`<label class="zr-pr"><span class="zr-pt"><b></b><small></small></span><span class="lk-switch"><input type="checkbox" data-zr="${k}"${pref(k)?" checked":""}><span class="lk-sw" aria-hidden="true"></span></span></label>`;
          box.innerHTML=`<div class="ui-cap"></div>${row("resume")}${row("drafts")}<p class="zr-pn"></p>`;
          box.querySelector(".ui-cap").textContent=t("zr_p_cap");
          const L=box.querySelectorAll(".zr-pr");
          L[0].querySelector("b").textContent=t("zr_p_resume");L[0].querySelector("small").textContent=t("zr_p_resume_x");
          L[1].querySelector("b").textContent=t("zr_p_drafts");L[1].querySelector("small").textContent=t("zr_p_drafts_x");
          box.querySelector(".zr-pn").textContent=t("zr_p_note");
          box.querySelectorAll("input[data-zr]").forEach(i=>i.addEventListener("change",()=>window.zrSetPref(i.dataset.zr,i.checked)));
          g.after(box);
        }
      }catch(_){}
      return r;
    };
  }

  window.ZRT=ZR;window.zrSave=save;
})();
