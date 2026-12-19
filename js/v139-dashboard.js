// ── 13.10.0 · Accueil personnalisable : « Mes raccourcis » + bibliothèque d'interfaces ──
(function(){
  const EXCLUDE=new Set(["dashboard","profile","notifications","help"]);
  const MAX=30;
  function key(){
    try{
      const id=(typeof State!=="undefined"&&State&&State.tenant&&State.tenant.id)||"";
      if(!id)return "zd_dash_pins_x";
      const k="zd_dash_pins_"+id;
      if(localStorage.getItem(k)===null){const old=localStorage.getItem("zd_dash_pins_x");if(old!==null){localStorage.setItem(k,old);localStorage.removeItem("zd_dash_pins_x");}}
      return k;
    }catch(_){return "zd_dash_pins_x";}
  }
  function getPins(){try{const a=JSON.parse(localStorage.getItem(key())||"[]");return Array.isArray(a)?a.filter(x=>typeof x==="string"):[];}catch(_){return [];}}
  function setPins(a){try{localStorage.setItem(key(),JSON.stringify(a.slice(0,MAX)));}catch(_){}}

  function library(){
    const seen={},out=[];
    document.querySelectorAll(".nav-i[data-p]").forEach(el=>{
      const k=el.getAttribute("data-p");
      if(!k||EXCLUDE.has(k)||seen[k])return;
      if(el.style.display==="none")return;
      const ic=el.querySelector("i"),sp=el.querySelector("span");
      const txt=((sp&&sp.textContent)||el.textContent||"").replace(/\s+/g," ").trim();
      out.push({key:k,icon:(ic&&ic.className)||"ti ti-app-window",label:txt||k});
      seen[k]=1;
    });
    const ord=document.querySelector('.nav-i[data-p="orders"]');
    if(ord&&ord.style.display!=="none"&&!seen.couriers&&typeof V93_PAGES==="object"&&V93_PAGES&&typeof V93_PAGES.couriers==="function"){
      const i=out.findIndex(x=>x.key==="orders");
      out.splice(i>=0?i+1:out.length,0,{key:"couriers",icon:"ti ti-truck",label:tr("zl_couriers_t","Livreurs")});
    }
    return out;
  }
  function libMap(){const m={};library().forEach(x=>m[x.key]=x);return m;}

  function tr(k,fb){try{const v=t(k);return v&&v!==k?v:fb;}catch(_){return fb;}}

  function injectCss(){
    if(document.getElementById("v139-css"))return;
    const s=document.createElement("style");s.id="v139-css";
    s.textContent=`
    #dash-shortcuts .ds-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
    #dash-shortcuts .ds-h b{font-size:14px}
    #dash-shortcuts .ds-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
    #dash-shortcuts .ds-tile{position:relative;display:flex;align-items:center;gap:10px;text-align:left;padding:14px;cursor:pointer}
    #dash-shortcuts .ds-tile i.dsi{font-size:20px;color:var(--green);flex:0 0 auto}
    #dash-shortcuts .ds-tile b{font-size:13.5px;font-weight:600}
    #dash-shortcuts .ds-x{position:absolute;top:6px;right:6px;width:22px;height:22px;border:0;border-radius:50%;background:rgba(0,0,0,.06);color:var(--muted);font-size:13px;cursor:pointer;line-height:1}
    #dash-shortcuts .ds-add{border:1.5px dashed var(--line,#cbd5c1);background:transparent;border-radius:14px;padding:14px;color:var(--green);font-weight:700;font-size:13.5px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}
    #dash-shortcuts .ds-empty{color:var(--muted);font-size:12.5px;margin:2px 0 10px}
    #ds-lib .dsl-list{display:flex;flex-direction:column;gap:8px;max-height:60vh;overflow:auto;margin-top:6px}
    #ds-lib .dsl-row{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line,#e7e2d6);border-radius:12px;padding:11px 12px}
    #ds-lib .dsl-row i.dli{font-size:19px;color:var(--green);flex:0 0 auto}
    #ds-lib .dsl-row b{font-size:13.5px;flex:1}
    #ds-lib .dsl-btn{border:0;border-radius:999px;width:34px;height:34px;font-size:18px;cursor:pointer;flex:0 0 auto}
    #ds-lib .dsl-btn.add{background:rgba(0,180,110,.14);color:var(--green)}
    #ds-lib .dsl-btn.rm{background:rgba(0,0,0,.06);color:var(--muted)}`;
    document.head.appendChild(s);
  }

  function ensureBox(){
    const page=document.getElementById("page-dashboard");if(!page)return null;
    let box=document.getElementById("dash-shortcuts");
    if(!box){
      box=document.createElement("div");box.id="dash-shortcuts";box.className="card";box.style.marginBottom="14px";
      const anchor=document.getElementById("sector-today");
      if(anchor&&anchor.parentNode===page)anchor.after(box);else page.insertBefore(box,page.firstChild);
    }
    return box;
  }

  window.renderDashShortcuts=function(){
    injectCss();
    const box=ensureBox();if(!box)return;
    const map=libMap();
    const pins=getPins().filter(k=>map[k]);
    let h=`<div class="ds-h"><b><i class="ti ti-layout-grid-add" style="color:var(--green)"></i> ${esc(tr("dash_shortcuts_title","Mes raccourcis"))}</b></div>`;
    if(!pins.length){
      h+=`<div class="ds-empty">${esc(tr("dash_shortcuts_empty","Garde une vue simple, et ajoute ici les interfaces que tu utilises le plus."))}</div>`;
      h+=`<button class="ds-add" style="width:100%" onclick="dashOpenLibrary()"><i class="ti ti-plus"></i> ${esc(tr("dash_add_interface","Ajouter une interface"))}</button>`;
    }else{
      h+=`<div class="ds-grid">`+pins.map(k=>{const m=map[k];return `<div class="card ds-tile" onclick="navigate('${m.key}')"><button class="ds-x" title="${esc(tr("dash_remove","Retirer"))}" onclick="event.stopPropagation();dashTogglePin('${m.key}')">✕</button><i class="${esc(m.icon)} dsi"></i><b>${esc(m.label)}</b></div>`;}).join("")
        +`<button class="ds-add" onclick="dashOpenLibrary()"><i class="ti ti-plus"></i> ${esc(tr("dash_add_interface","Ajouter une interface"))}</button></div>`;
    }
    box.innerHTML=h;
  };

  window.dashTogglePin=function(k){
    const pins=getPins();const i=pins.indexOf(k);
    if(i>=0)pins.splice(i,1);else pins.push(k);
    setPins(pins);
    renderDashShortcuts();
    const lib=document.getElementById("ds-lib");if(lib)dashRenderLibrary();
  };

  function dashRenderLibrary(){
    const wrap=document.getElementById("ds-lib-list");if(!wrap)return;
    const pins=new Set(getPins());
    wrap.innerHTML=library().map(m=>{const on=pins.has(m.key);
      return `<div class="dsl-row"><i class="${esc(m.icon)} dli"></i><b>${esc(m.label)}</b><button class="dsl-btn ${on?"rm":"add"}" onclick="dashTogglePin('${m.key}')" aria-label="${on?esc(tr("dash_remove","Retirer")):esc(tr("dash_add_interface","Ajouter"))}">${on?"✓":"+"}</button></div>`;
    }).join("")||`<div style="color:var(--muted);font-size:12.5px;padding:10px">${esc(tr("dash_lib_none","Aucune interface disponible pour le moment."))}</div>`;
  }
  window.dashRenderLibrary=dashRenderLibrary;

  window.dashOpenLibrary=function(){
    injectCss();
    let ov=document.getElementById("ds-lib");if(ov)ov.remove();
    ov=document.createElement("div");ov.id="ds-lib";ov.className="modal-overlay";ov.style.display="flex";ov.style.zIndex=2000;
    ov.innerHTML=`<div class="modal" role="dialog" aria-modal="true" style="max-width:520px;width:96vw;max-height:92vh;overflow:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><h2 style="margin:0;font-size:18px">${esc(tr("dash_lib_title","Ajouter une interface"))}</h2>
        <button type="button" class="btn btn-o btn-sm" onclick="document.getElementById('ds-lib').remove()" aria-label="${esc(tr("btn_close","Fermer"))}"><i class="ti ti-x"></i></button></div>
      <p style="margin:0 0 4px;font-size:12.5px;color:var(--muted)">${esc(tr("dash_lib_sub","Choisis les interfaces à afficher sur ton accueil. Tu peux en retirer à tout moment."))}</p>
      <div class="dsl-list" id="ds-lib-list"></div>
      <button type="button" class="btn btn-g" style="width:100%;margin-top:12px" onclick="document.getElementById('ds-lib').remove()">${esc(tr("dash_lib_done","Terminé"))}</button></div>`;
    ov.addEventListener("click",e=>{if(e.target===ov)ov.remove();});
    document.body.appendChild(ov);
    dashRenderLibrary();
  };

  if(typeof loadDashboard==="function"){
    const _ld=loadDashboard;
    loadDashboard=async function(){const r=await _ld.apply(this,arguments);try{renderDashShortcuts();}catch(_){}return r;};
  }
  document.addEventListener("DOMContentLoaded",()=>setTimeout(()=>{try{if(document.getElementById("page-dashboard")&&State&&State.token)renderDashShortcuts();}catch(_){}},800));
})();
