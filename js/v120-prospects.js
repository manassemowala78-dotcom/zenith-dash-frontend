(function(){
  const ZPR={d:null,at:0};
  window.ZPR=ZPR;
  const PAGES={hotel:"hotelfront",school:"schoolstudents",beauty:"beautyagenda",cold:"coldlots",garage:"garagejobs"};
  function tr(k,v){let s=t(k);Object.entries(v||{}).forEach(([a,b])=>{s=s.split("{"+a+"}").join(b);});return s;}
  function sec(){try{return typeof sectorOf==="function"?sectorOf():(State.tenant?.sector||"pme");}catch(_){return "pme";}}
  function mgr(){try{return !!(State.token&&State.tenant&&State.tenant.account_type!=="client"&&(typeof memberCanOpen!=="function"||memberCanOpen("clients")||memberCanOpen("messaging")));}catch(_){return false;}}
  function word(k,n){const s=sec();const key=`zpr_${k}_${s}`;const v=t(key);return v&&v!==key?v:t(`zpr_${k}`);}
  const hue=s=>{let h=0;for(const c of String(s||""))h=(h*31+c.charCodeAt(0))%360;return h;};
  const av=(n,id,sz)=>`<span class="zpr-av" style="width:${sz||36}px;height:${sz||36}px;background:hsl(${hue(id)} 32% 34%)">${esc((String(n||"?").trim().charAt(0)||"?").toUpperCase())}</span>`;
  function ago(iso){try{const d=parseServerDate(iso);const s=(Date.now()-d.getTime())/1000;if(s<3600)return tr("zf_min_ago",{n:Math.max(1,Math.floor(s/60))});if(s<86400)return tr("zf_h_ago",{n:Math.floor(s/3600)});return fmtDate(iso);}catch(_){return "";}}
  async function load(force){
    if(!mgr())return null;
    if(!force&&ZPR.d&&Date.now()-ZPR.at<60000)return ZPR.d;
    try{ZPR.d=await api("GET","/prospects/summary");ZPR.at=Date.now();}catch(_){}
    return ZPR.d;
  }
  function seenKey(){return "zpr_seen_"+(State.tenant?.id||"");}
  function becameKey(){return "zpr_became_"+(State.tenant?.id||"");}
  async function card(){
    const dash=document.getElementById("page-dashboard");if(!dash||!mgr())return;
    const d=await load();if(!d)return;
    let box=document.getElementById("zpr-card");
    const newest=d.items[0]?.id||"";
    let seen="";try{seen=localStorage.getItem(seenKey())||"";}catch(_){}
    const week=d.items.filter(x=>x.created_at&&Date.now()-parseServerDate(x.created_at).getTime()<7*864e5);
    const show=week.length>0&&seen!==newest;
    let bseen="";try{bseen=localStorage.getItem(becameKey())||"";}catch(_){}
    const became=(d.became||[]).filter(b=>b.id!==bseen).slice(0,1);
    if(!show&&!became.length){box?.remove();return;}
    if(!box){box=document.createElement("section");box.id="zpr-card";box.className="zpr-wrap";const st=document.getElementById("zp-start");if(st&&st.parentElement===dash)st.after(box);else dash.prepend(box);}
    const names=week.slice(0,3).map(x=>x.name.split(" ")[0]).join(", ")+(week.length>3?"…":"");
    box.innerHTML=`${show?`<div class="card zpr-card"><div class="zpr-h"><span class="zpr-ic"><i class="ti ti-user-plus"></i></span><div><b>${esc(tr(week.length>1?"zpr_new_n":"zpr_new_1",{n:week.length,w:word("word",week.length)}))}</b><small>${esc(t("zpr_new_s"))}</small></div>
        <button type="button" class="zpr-x" aria-label="${esc(t("mm_close"))}" data-act="hide"><i class="ti ti-x"></i></button></div>
      <div class="zpr-avs">${week.slice(0,3).map((x,i)=>`<span style="margin-left:${i?-8:0}px">${av(x.name,x.id,32)}</span>`).join("")}<small>${esc(names)}</small></div>
      <div class="zpr-btns"><button type="button" class="btn btn-o zpr-reply" data-act="reply"><i class="ti ti-message-circle"></i> ${esc(t("zpr_reply"))}</button><button type="button" class="btn btn-o" data-act="list">${esc(t("zpr_list"))}</button></div></div>`:""}
      ${became.map(b=>`<div class="card zpr-became"><i class="ti ti-check"></i><div>${esc(tr("zpr_became",{n:b.name}))}</div><button type="button" class="zpr-x" data-act="hideb" data-id="${esc(b.id)}" aria-label="${esc(t("mm_close"))}"><i class="ti ti-x"></i></button></div>`).join("")}`;
    box.querySelector('[data-act="hide"]')?.addEventListener("click",()=>{try{localStorage.setItem(seenKey(),newest);}catch(_){}card();});
    box.querySelector('[data-act="reply"]')?.addEventListener("click",()=>{try{localStorage.setItem(seenKey(),newest);}catch(_){}openList();});
    box.querySelector('[data-act="list"]')?.addEventListener("click",()=>{try{localStorage.setItem(seenKey(),newest);}catch(_){}
      if(typeof memberCanOpen==="function"&&memberCanOpen("clients")&&!["school","hotel","cold"].includes(sec())){try{window.ZC&&(ZC.tab="prospect");}catch(_){}navigate("clients");}else openList();});
    box.querySelectorAll('[data-act="hideb"]').forEach(b=>b.addEventListener("click",()=>{try{localStorage.setItem(becameKey(),b.dataset.id);}catch(_){}card();}));
  }
  async function openList(){
    const d=await load(true);if(!d)return;
    document.getElementById("zpr-sheet")?.remove();
    const ov=document.createElement("div");ov.id="zpr-sheet";ov.className="zf-ov";
    const rows=d.items.map(x=>`<div class="zpr-row" data-id="${esc(x.id)}">${av(x.name,x.id,40)}<div class="zpr-rb"><b>${esc(x.name)}</b> <span class="zf-tag zf-warn">${esc(word("tag",1))}</span>
        <small>${x.last_at?esc(tr(x.messages>1?"zpr_wrote_n":"zpr_wrote_1",{d:ago(x.last_at),n:x.messages})):esc(tr("zpr_added",{d:fmtDate(x.created_at)}))}${x.waiting_since?` · <b class="zpr-wait">${esc(t("zpr_waiting"))}</b>`:""}</small></div>
        ${x.account_id?`<button type="button" class="btn btn-o btn-sm" data-w="${esc(x.account_id)}" data-n="${esc(x.name)}"><i class="ti ti-message-circle"></i> ${esc(t(PAGES[sec()]?"zpr_propose":"zpr_answer"))}</button>`:""}</div>`).join("");
    ov.innerHTML=`<div class="zf-sh zf-tall" role="dialog" aria-modal="true"><div class="zf-grab"></div><div class="zf-oh"><div><div class="zf-sh-t">${esc(word("list",2))}</div><p class="zf-sh-s">${esc(t("zpr_rule_"+(d.rule||"invoice")))}</p></div><button type="button" class="zpf-x" aria-label="${esc(t("mm_close"))}"><i class="ti ti-x"></i></button></div>
      ${rows||`<div class="zf-empty">${esc(t("zpr_none"))}</div>`}</div>`;
    document.body.appendChild(ov);
    const close=()=>ov.remove();
    ov.addEventListener("click",e=>{if(e.target===ov)close();});
    ov.querySelector(".zpf-x").addEventListener("click",close);
    ov.querySelectorAll("[data-w]").forEach(b=>b.addEventListener("click",ev=>{ev.stopPropagation();close();if(window.zcWrite)zcWrite(b.dataset.w,b.dataset.n);else navigate("messaging");}));
    ov.querySelectorAll(".zpr-row").forEach(r=>r.addEventListener("click",()=>{if(window.zcOpenFiche){close();zcOpenFiche(r.dataset.id);}}));
  }
  window.zprOpenList=openList;
  async function chip(p){
    if(PAGES[sec()]!==p||!mgr())return;
    const el=document.getElementById("page-"+p);if(!el)return;
    const d=await load();if(!d||!d.total){el.querySelector(".zpr-chipbar")?.remove();return;}
    let bar=el.querySelector(".zpr-chipbar");
    if(!bar){bar=document.createElement("div");bar.className="zpr-chipbar";el.prepend(bar);}
    else if(bar!==el.firstElementChild)el.prepend(bar);
    bar.innerHTML=`<button type="button" class="zpr-chip"><i class="ti ti-user-plus"></i><span>${esc(word("list",d.total))}</span><b>${d.total}</b>${d.waiting?`<em>${esc(tr("zpr_wait_n",{n:d.waiting}))}</em>`:""}</button>`;
    bar.querySelector("button").addEventListener("click",openList);
  }
  if(typeof loadPage==="function"){
    const _lp=loadPage;
    loadPage=async function(p){const r=await _lp.apply(this,arguments);try{if(p==="dashboard")card();else if(PAGES[sec()]===p)setTimeout(()=>chip(p),200);}catch(_){}return r;};
  }
  if(typeof applyLanguage==="function"){const _al=applyLanguage;applyLanguage=function(){const r=_al.apply(this,arguments);try{if(document.getElementById("zpr-card"))card();const a=document.querySelector(".page.active")?.id?.replace("page-","");if(a&&PAGES[sec()]===a)chip(a);}catch(_){}return r;};}
  try{if(State.token&&document.getElementById("page-dashboard")?.classList.contains("active"))setTimeout(card,1200);}catch(_){}
})();
