(function(){
  const ZPF={d:null,at:0,busy:null,admin:null};
  window.ZPF=ZPF;
  const IC={
    lock:'<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
    lockL:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
    check:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  const TIER_CLS=["e","p","v"];
  function tr(k,v){let s=t(k);Object.entries(v||{}).forEach(([a,b])=>{s=s.split("{"+a+"}").join(b);});return s;}
  function isMgr(){try{return !!(State.token&&State.tenant&&!(typeof zdIsClientAcc==="function"&&zdIsClientAcc()));}catch(_){return false;}}
  async function zpfLoad(force){
    if(!isMgr())return null;
    if(!force&&ZPF.d&&Date.now()-ZPF.at<30000)return ZPF.d;
    if(ZPF.busy)return ZPF.busy;
    ZPF.busy=(async()=>{try{ZPF.d=await api("GET","/plan-features");ZPF.at=Date.now();}catch(_){}finally{ZPF.busy=null;}zpfPaint();return ZPF.d;})();
    return ZPF.busy;
  }
  window.zpfLoad=zpfLoad;
  function feat(key){return ZPF.d&&ZPF.d.features.find(f=>f.key===key);}
  function featForPage(p){return ZPF.d&&ZPF.d.features.find(f=>(f.pages||[]).includes(p));}
  function lockedPage(p){
    if(!ZPF.d||ZPF.d.unlimited)return null;
    const f=featForPage(p);
    return f&&!f.allowed?f:null;
  }
  window.zpfLockedPage=lockedPage;
  function trialFeat(p){
    if(!ZPF.d||!ZPF.d.trial)return null;
    const f=featForPage(p);
    return f&&f.tier>0&&f.tier<=2?f:null;
  }
  function badgeHtml(f,trial){
    const lb=f.tier_label||"";
    return `<span class="zpf-b zpf-${TIER_CLS[f.tier]||"p"}${trial?" zpf-tr":""}" title="${esc(trial?tr("zpf_trial_line",{p:lb}):tr("zpf_from",{p:lb}))}">${trial?"":IC.lock}${esc(lb)}</span>`;
  }
  function pageOfEl(el){return ((el.getAttribute("onclick")||"").match(/navigate\('([a-z0-9_-]+)'\)/)||[])[1]||el.dataset.p||el.dataset.bp||el.dataset.zo||"";}
  function paintEl(el){
    const p=pageOfEl(el);if(!p)return;
    const lk=lockedPage(p),tf=lk?null:trialFeat(p);
    const want=lk?badgeHtml(lk,false):tf?badgeHtml(tf,true):"";
    let b=el.querySelector(":scope > .zpf-b");
    const sig=want?(lk?"L":"T")+(lk||tf).tier:"";
    if(!want){if(b)b.remove();el.classList.remove("zpf-locked");return;}
    if(!b||b.dataset.sig!==sig){if(b)b.remove();const d=document.createElement("span");d.innerHTML=want;b=d.firstElementChild;b.dataset.sig=sig;el.appendChild(b);}
    el.classList.toggle("zpf-locked",!!lk);
  }
  function zpfPaint(){
    if(!ZPF.d)return;
    document.querySelectorAll('#more-menu [onclick*="navigate("], .sidebar .nav-i[data-p], .zo-tile[data-zo], .zo-ni[data-zo]').forEach(paintEl);
    const mm=document.getElementById("mm-body");
    if(mm){
      let n=document.getElementById("zpf-trial-note");
      if(ZPF.d.trial&&!ZPF.d.creator){
        if(!n){n=document.createElement("p");n.id="zpf-trial-note";n.className="zpf-note";mm.prepend(n);}
        n.innerHTML=`${esc(t("zpf_trial_note"))}`;
      }else if(n)n.remove();
    }
  }
  window.zpfPaint=zpfPaint;
  function closeSheet(){document.getElementById("zpf-sheet")?.remove();}
  function priceTxt(i){const tt=ZPF.d&&ZPF.d.tiers&&ZPF.d.tiers[i];return tt&&tt.price!=null?tr("zpf_per_month",{p:tt.price}):"";}
  function featuresOfTier(i){return (ZPF.d?.features||[]).filter(f=>f.tier===i).map(f=>t(f.label));}
  function openLock(key,pageHint){
    const f=(key&&feat(key))||(pageHint&&featForPage(pageHint));
    if(!f){showToast(t("zpf_locked_generic"),"error");return;}
    closeSheet();
    const mine=ZPF.d.tier;const mineLbl=ZPF.d.tier_label||t("zpf_none");
    const adds=featuresOfTier(f.tier).filter(x=>x!==t(f.label)).slice(0,5);
    const ov=document.createElement("div");ov.id="zpf-sheet";ov.className="zpf-ov";
    ov.innerHTML=`<div class="zpf-sh" role="dialog" aria-modal="true" aria-labelledby="zpf-t">
      <div class="zpf-grab"></div>
      <div class="zpf-hd"><span class="zpf-ic zpf-${TIER_CLS[f.tier]}">${IC.lockL}</span><div><div class="zpf-t" id="zpf-t">${esc(t(f.label))}</div><div class="zpf-from zpf-${TIER_CLS[f.tier]}">${esc(tr("zpf_from",{p:f.tier_label}))}</div></div>
      <button type="button" class="zpf-x" aria-label="${esc(t("mm_close"))}">${IC.x}</button></div>
      <div class="zpf-cmp"><div class="zpf-c"><small>${esc(t("zpf_yours"))}</small><b>${esc(mineLbl)}</b><span>${esc(mine!=null&&mine>=0?priceTxt(mine):"")}</span></div>
        <div class="zpf-c zpf-need zpf-${TIER_CLS[f.tier]}"><small>${esc(t("zpf_need"))}</small><b>${esc(f.tier_label)}</b><span>${esc(priceTxt(f.tier))}</span></div></div>
      ${adds.length?`<div class="zpf-adds"><b>${esc(tr("zpf_also",{p:f.tier_label}))}</b>${adds.map(a=>`<div>${IC.check}<span>${esc(a)}</span></div>`).join("")}</div>`:""}
      <button type="button" class="btn btn-g zpf-go">${esc(tr("zpf_upgrade",{p:f.tier_label}))}</button>
      <div class="zpf-row"><button type="button" class="btn btn-o zpf-cmpb">${esc(t("zpf_compare"))}</button><button type="button" class="btn btn-o zpf-later">${esc(t("zpf_later"))}</button></div></div>`;
    document.body.appendChild(ov);
    const close=()=>ov.remove();
    ov.addEventListener("click",e=>{if(e.target===ov)close();});
    ov.querySelector(".zpf-x").addEventListener("click",close);
    ov.querySelector(".zpf-later").addEventListener("click",close);
    ov.querySelector(".zpf-go").addEventListener("click",()=>{close();try{closeMoreMenu();}catch(_){}_zpfNav("billing");});
    ov.querySelector(".zpf-cmpb").addEventListener("click",()=>{close();openCompare();});
    setTimeout(()=>ov.querySelector(".zpf-go")?.focus(),50);
  }
  window.zpfOpenLock=openLock;
  async function openCompare(sec){
    await zpfLoad();
    let data=ZPF.d,cur=sec||ZPF.d?.sector||"pme";
    if(sec&&sec!==ZPF.d?.sector){try{data=await api("GET","/plan-features/sector/"+encodeURIComponent(sec));}catch(e){showToast(e.message,"error");return;}}
    closeSheet();
    const tiers=data.tiers||[];
    const mine=ZPF.d?.tier;
    const rows=(data.features||[]).map(f=>`<tr><th scope="row">${esc(t(f.label))}</th>${tiers.map(tt=>`<td class="zpf-${TIER_CLS[tt.index]}">${tt.price==null?"·":f.tier<=tt.index?IC.check:"—"}</td>`).join("")}</tr>`).join("");
    const ov=document.createElement("div");ov.id="zpf-sheet";ov.className="zpf-ov";
    ov.innerHTML=`<div class="zpf-sh zpf-full" role="dialog" aria-modal="true" aria-labelledby="zpf-ct">
      <div class="zpf-hd"><div><div class="zpf-t" id="zpf-ct">${esc(t("zpf_compare_t"))}</div><div class="zpf-sub">${esc(zpfSectorName(cur))}</div></div><button type="button" class="zpf-x" aria-label="${esc(t("mm_close"))}">${IC.x}</button></div>
      <div class="zpf-chips">${zpfSectorKeys().map(k=>`<button type="button" class="zpf-chip${k===cur?" on":""}" data-s="${esc(k)}">${esc(zpfSectorName(k))}</button>`).join("")}</div>
      <div class="zpf-tw"><table class="zpf-tb"><thead><tr><th></th>${tiers.map(tt=>`<th class="zpf-${TIER_CLS[tt.index]}${cur===ZPF.d?.sector&&mine===tt.index?" zpf-mine":""}">${esc(tt.label)}<small>${tt.price==null?esc(t("zpf_na")):esc(tr("zpf_per_month",{p:tt.price}))}</small></th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
      <p class="zpf-foot">${esc(t("zpf_compare_foot"))}</p></div>`;
    document.body.appendChild(ov);
    ov.addEventListener("click",e=>{if(e.target===ov)ov.remove();});
    ov.querySelector(".zpf-x").addEventListener("click",()=>ov.remove());
    ov.querySelectorAll(".zpf-chip").forEach(b=>b.addEventListener("click",()=>openCompare(b.dataset.s)));
  }
  window.zpfOpenCompare=openCompare;
  function zpfSectorKeys(){return ["pme","restaurant","bar","hotel","beauty","retail","pharmacy","cold"];}
  function zpfSectorName(k){const m={pme:"sec_pme",restaurant:"sec_restaurant",bar:"sec_bar",hotel:"sec_hotel",beauty:"sec_beauty",retail:"sec_retail",pharmacy:"sec_pharmacy",cold:"sec_cold"};
    const v=t("zpf_s_"+k);return v&&v!=="zpf_s_"+k?v:k;}
  const _zpfNav=navigate;
  navigate=function(page){
    try{
      if(isMgr()&&ZPF.d){
        const f=lockedPage(page);
        if(f){openLock(f.key);return;}
      }
    }catch(_){}
    return _zpfNav.apply(this,arguments);
  };
  const _zpfApi=api;
  api=async function(method,path,body){
    try{return await _zpfApi.apply(this,arguments);}
    catch(e){
      try{
        const d=e&&e.data&&e.data.detail;
        if(e&&e.status===403&&d&&typeof d==="object"&&d.error==="feature_locked"&&isMgr()){
          await zpfLoad();
          if(feat(d.feature))openLock(d.feature);
          e.zpfShown=true;
        }
      }catch(_){}
      throw e;
    }
  };
  if(typeof showToast==="function"){
    const _st=showToast;
    showToast=function(msg,type){if(type==="error"&&document.getElementById("zpf-sheet")&&/formule|plan|Pro|Premium|Essentiel/i.test(String(msg||"")))return;return _st.apply(this,arguments);};
  }
  if(typeof toggleMoreMenu==="function"){
    const _tm=toggleMoreMenu;
    toggleMoreMenu=function(){const r=_tm.apply(this,arguments);zpfLoad().then(()=>{zpfPaint();setTimeout(zpfPaint,150);});return r;};
  }
  if(typeof applySectorUI==="function"){
    const _as=applySectorUI;
    applySectorUI=function(){const r=_as.apply(this,arguments);try{zpfPaint();}catch(_){}return r;};
  }
  if(typeof applyLanguage==="function"){
    const _al=applyLanguage;
    applyLanguage=function(){const r=_al.apply(this,arguments);try{zpfPaint();zpfBilling();}catch(_){}return r;};
  }
  if(typeof showAppLayout==="function"){
    const _sa=showAppLayout;
    showAppLayout=function(){const r=_sa.apply(this,arguments);ZPF.d=null;setTimeout(()=>zpfLoad(true),400);return r;};
  }
  /* ── Page Abonnements : ce que chaque formule ouvre ── */
  let _zpfBillSec=null;
  async function zpfBilling(){
    const root=document.getElementById("ab-root");if(!root||!root.children.length)return;
    if(!isMgr())return;
    await zpfLoad();if(!ZPF.d)return;
    const sec=_zpfBillSec||ZPF.d.sector;
    let data=ZPF.d;
    if(sec!==ZPF.d.sector){try{data=await api("GET","/plan-features/sector/"+encodeURIComponent(sec));}catch(_){data=ZPF.d;}}
    let box=document.getElementById("zpf-bill");
    if(!box){box=document.createElement("section");box.id="zpf-bill";box.className="zpf-bill";}
    const anchor=root.children[1]||root.firstElementChild;
    if(box.parentElement!==root||box.previousElementSibling!==root.children[0]){if(anchor&&anchor!==box)root.insertBefore(box,anchor);else root.appendChild(box);}
    const mine=sec===ZPF.d.sector?ZPF.d.tier:null;
    const cards=(data.tiers||[]).filter(tt=>tt.price!=null).map(tt=>{
      const fs=(data.features||[]).filter(f=>f.tier<=tt.index);
      const more=(data.features||[]).filter(f=>f.tier>tt.index).length;
      const nx=(data.tiers||[]).find(x=>x.index===tt.index+1&&x.price!=null);
      return `<div class="zpf-card zpf-${TIER_CLS[tt.index]}${mine===tt.index?" zpf-mine":""}"><div class="zpf-card-h"><b>${esc(tt.label)}</b>${mine===tt.index?`<span class="zpf-tag">${esc(t("zpf_yours_tag"))}</span>`:""}<span class="zpf-price">${esc(tr("zpf_per_month",{p:tt.price}))}</span></div>
        <ul>${fs.map(f=>`<li>${IC.check}<span>${esc(t(f.label))}</span></li>`).join("")}</ul>${more&&nx?`<div class="zpf-more">${esc(tr("zpf_more_from",{n:more,p:nx.label}))}</div>`:""}</div>`;}).join("");
    box.innerHTML=`<h3 class="zpf-bt">${esc(t("zpf_bill_t"))}</h3><p class="zpf-bs">${esc(t("zpf_bill_s"))}</p>
      <div class="zpf-chips">${zpfSectorKeys().map(k=>`<button type="button" class="zpf-chip${k===sec?" on":""}" data-s="${esc(k)}">${esc(zpfSectorName(k))}</button>`).join("")}</div>
      <div class="zpf-cards">${cards}</div><button type="button" class="btn btn-o zpf-cmp-all">${esc(t("zpf_compare3"))}</button>`;
    box.querySelectorAll(".zpf-chip").forEach(b=>b.addEventListener("click",()=>{_zpfBillSec=b.dataset.s;zpfBilling();}));
    box.querySelector(".zpf-cmp-all").addEventListener("click",()=>openCompare(sec));
  }
  window.zpfBilling=zpfBilling;
  if(typeof abLoadBilling==="function"){
    const _ab=abLoadBilling;
    abLoadBilling=async function(){const r=await _ab.apply(this,arguments);try{await zpfBilling();}catch(_){}
      const root=document.getElementById("ab-root");
      if(root&&!root.dataset.zpfObs){root.dataset.zpfObs="1";let tm=null;new MutationObserver(()=>{if(document.getElementById("zpf-bill"))return;clearTimeout(tm);tm=setTimeout(()=>zpfBilling(),120);}).observe(root,{childList:true});}
      return r;};
  }
  /* ── Admin : choisir la formule de chaque fonction ── */
  async function zpfAdmin(){
    const page=document.getElementById("page-admin");if(!page||!State.tenant?.is_creator)return;
    let box=document.getElementById("zpf-admin");
    if(!box){box=document.createElement("div");box.id="zpf-admin";box.className="card zpf-admin";page.appendChild(box);}
    let d;
    try{d=await api("GET","/admin/plan-features");}catch(e){box.innerHTML=`<div class="zpf-at">${esc(t("zpf_admin_t"))}</div><p class="zpf-bs">${esc(e.message)}</p>`;return;}
    const sec=box.dataset.sec||"pme";
    const list=d.features.filter(f=>f.sectors.includes("*")||f.sectors.includes(sec));
    box.innerHTML=`<div class="zpf-at">${esc(t("zpf_admin_t"))}</div><p class="zpf-bs">${esc(t("zpf_admin_s"))}</p>
      <div class="zpf-chips">${zpfSectorKeys().map(k=>`<button type="button" class="zpf-chip${k===sec?" on":""}" data-s="${esc(k)}">${esc(zpfSectorName(k))}</button>`).join("")}</div>
      ${list.map(f=>`<div class="zpf-ar"><div class="zpf-al">${esc(t(f.label))}${f.changed?` <small>${esc(t("zpf_changed"))}</small>`:""}</div><div class="zpf-seg" role="radiogroup" aria-label="${esc(t(f.label))}">${d.tiers.map((n,i)=>`<button type="button" role="radio" aria-checked="${f.tier===i}" class="zpf-${TIER_CLS[i]}${f.tier===i?" on":""}" data-f="${esc(f.key)}" data-i="${i}">${esc(n)}</button>`).join("")}</div></div>`).join("")}`;
    box.querySelectorAll(".zpf-chip").forEach(b=>b.addEventListener("click",()=>{box.dataset.sec=b.dataset.s;zpfAdmin();}));
    box.querySelectorAll(".zpf-seg button").forEach(b=>b.addEventListener("click",async()=>{
      if(b.classList.contains("on"))return;
      b.disabled=true;
      try{await api("PUT","/admin/plan-features",{feature:b.dataset.f,tier:+b.dataset.i});showToast(t("zpf_saved"));ZPF.at=0;zpfAdmin();}
      catch(e){b.disabled=false;showToast(e.message,"error");}
    }));
  }
  if(typeof loadPage==="function"){
    const _lp=loadPage;
    loadPage=async function(p){const r=await _lp.apply(this,arguments);try{if(p==="admin")zpfAdmin();}catch(_){}return r;};
  }
  if(typeof uiNavName==="function"){uiNavName=function(id){const el=document.querySelector(`.sidebar .nav-i[data-p="${id}"]`);if(!el)return id;const sp=el.querySelector("span[data-i18n]");if(sp)return (sp.textContent||id).trim();const c=el.cloneNode(true);c.querySelectorAll(".zpf-b,.nav-badge,.badge").forEach(x=>x.remove());return ((c.textContent||id).replace(/\s+\d+$/,"").trim())||id;};}
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&isMgr())zpfLoad(true);});
  try{if(isMgr())setTimeout(()=>zpfLoad(),800);}catch(_){}
})();
