(function(){
  try{if(typeof ZD_CLIENT_PAGES==="object"&&!ZD_CLIENT_PAGES.includes("mydeliveries"))ZD_CLIENT_PAGES.push("mydeliveries");}catch(_){}
  try{if(typeof RESTRICTED_ALLOWED_PAGES==="object"&&!RESTRICTED_ALLOWED_PAGES.includes("mydeliveries"))RESTRICTED_ALLOWED_PAGES.push("mydeliveries");}catch(_){}
  const ZF=window.ZFO||window.ZF||{};
  const IC=ZF.IC||{};
  const money=ZF.money||((v,c)=>`${v} ${c||""}`);
  const sheet=ZF.sheet||function(h){const o=document.createElement("div");o.className="zf-sheet-ov";o.innerHTML=`<div class="zf-sheet">${h}</div>`;document.body.appendChild(o);o.addEventListener("click",e=>{if(e.target===o)o.remove();});return o;};
  const closeSheet=ZF.closeSheet||function(){document.querySelectorAll(".zf-sheet-ov").forEach(x=>x.remove());};
  const tr=ZF.tr||function(k,o){let s=t(k);if(o)for(const kk in o)s=s.replace(new RegExp("\\{"+kk+"\\}","g"),o[kk]);return s;};
  function isPme(){try{return ZF.isPme?ZF.isPme():false;}catch(_){return false;}}
  function isClient(){try{return !!(State&&State.tenant&&State.tenant.account_type==="client");}catch(_){return false;}}
  const TRUCK=IC.truck||'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13l2-5a2 2 0 0 1 2-1.3h7l3 4h2a2 2 0 0 1 2 2v3h-3"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>';
  const PHONE=IC.phone||'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 4h3l1.5 4-2 1.2a10 10 0 0 0 5.8 5.8l1.2-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 6a2 2 0 0 1 2-2z"/></svg>';
  const CHECK=IC.check||'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  const HELP='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z"/><path d="M12 7v4M12 14h.01"/></svg>';
  function telLink(p){return "tel:"+String(p||"").replace(/[^\d+]/g,"");}
  function page(id){const el=ensureSectorPage(id);document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x===el));return el;}
  function head(ti,sub,right){return `<div class="zf-head"><div class="zf-ht"><h1>${esc(ti)}</h1>${sub?`<p>${esc(sub)}</p>`:""}</div>${right||""}</div>`;}
  function initials(n){return String(n||"").trim().split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase();}

  let _L=null;
  function loadLeaflet(){
    if(window.L)return Promise.resolve(window.L);
    if(_L)return _L;
    _L=new Promise(res=>{try{
      const c=document.createElement("link");c.rel="stylesheet";c.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";document.head.appendChild(c);
      const s=document.createElement("script");s.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";s.onload=()=>res(window.L||null);s.onerror=()=>res(null);document.head.appendChild(s);
      setTimeout(()=>res(window.L||null),6000);
    }catch(_){res(null);}});
    return _L;
  }

  /* ───────── GÉRANT : page Livreurs ───────── */
  function courierStatus(c){
    if(c.status==="disabled")return `<span class="zl-dot zl-off"></span>${esc(t("zl_st_disabled"))}`;
    if(c.en_route)return `<span class="zl-dot zl-on"></span>${esc(tr("zl_en_route_n",{n:c.en_route}))}`;
    if(c.active_count)return `<span class="zl-dot zl-idle"></span>${esc(tr("zl_assigned_n",{n:c.active_count}))}`;
    return `<span class="zl-dot zl-idle"></span>${esc(t("zl_available"))}`;
  }
  async function pageCouriers(){
    const el=page("couriers");
    if(!isPme()){el.innerHTML=head(t("zl_couriers_t"))+`<div class="zf-empty">${esc(t("zf_pme_only"))}</div>`;return;}
    el.innerHTML=head(t("zl_couriers_t"),t("zl_couriers_s"))+`<div class="zf-wrap"><div class="zf-empty">${esc(t("loading"))}</div></div>`;
    let d;try{d=await api("GET","/couriers");}catch(e){el.innerHTML=head(t("zl_couriers_t"))+`<div class="zf-empty">${esc(e.message)}</div>`;return;}
    const list=d.couriers||[];
    const anyLive=list.some(c=>c.position);
    const cards=list.length?list.map(c=>`<div class="zl-cour">
        <span class="zl-av">${esc(initials(c.name))}</span>
        <div class="zl-cour-m"><b>${esc(c.name)}</b>${c.real_name&&c.real_name!==c.name?`<div style="font-size:11.5px;color:var(--muted,#A79F94)">${esc(c.real_name)}</div>`:""}<div class="zl-cour-s">${courierStatus(c)}</div>${c.phone?`<div class="zl-cour-p">${esc(c.phone)}</div>`:""}</div>
        <button type="button" class="zl-more" data-more="${esc(c.id)}" aria-label="${esc(t("zf_more"))}">⋯</button>
      </div>`).join(""):`<div class="zf-empty zf-empty-big">${TRUCK}<b>${esc(t("zl_none_yet"))}</b><span>${esc(t("zl_none_yet_s"))}</span></div>`;
    el.innerHTML=head(t("zl_couriers_t"),t("zl_couriers_s"))+`<div class="zf-wrap">
      <button type="button" class="btn btn-g zl-add zf-full">${IC.plus||"+"}<span>${esc(t("zl_add"))}</span></button>
      ${anyLive?`<button type="button" class="btn btn-o zf-full zl-mapbtn">${TRUCK}<span>${esc(t("zl_live_map"))}</span></button>`:""}
      <div class="zl-list">${cards}</div>
      <p class="zl-foot">${esc(t("zl_couriers_foot"))}</p></div>`;
    el.querySelector(".zl-add").addEventListener("click",addCourierSheet);
    el.querySelector(".zl-mapbtn")?.addEventListener("click",liveMapSheet);
    el.querySelectorAll("[data-more]").forEach(b=>b.addEventListener("click",()=>{const c=list.find(x=>x.id===b.dataset.more);if(c)courierMenu(c);}));
  }
  function addCourierSheet(){
    const ov=sheet(`<div class="zf-sh-t">${esc(t("zl_add"))}</div>
      <p class="zf-sh-s">${esc(t("zl_add_note2"))}</p>
      <label class="zf-l">${esc(t("zl_contact"))}<input type="text" id="zl-c" maxlength="200" placeholder="${esc(t("zl_contact_ph"))}"></label>
      <div id="zl-found"></div>
      <label class="zf-l">${esc(t("zl_name_opt"))}<input type="text" id="zl-n" maxlength="120" placeholder="${esc(t("zl_pseudo_ph"))}"></label>
      <div id="zl-msg" style="display:none;margin:4px 0 10px;padding:9px 11px;border-radius:9px;font-size:12.5px;line-height:1.4"></div>
      <button type="button" class="btn btn-g zf-full" data-ok>${esc(t("zl_add_btn"))}</button>
      <button type="button" class="btn btn-o zf-full" data-x>${esc(t("zf_cancel"))}</button>`);
    const cEl=ov.querySelector("#zl-c"),foundEl=ov.querySelector("#zl-found"),msgEl=ov.querySelector("#zl-msg");
    const showMsg=(txt)=>{if(!txt){msgEl.style.display="none";msgEl.textContent="";return;}msgEl.style.display="block";msgEl.textContent=txt;msgEl.style.background="rgba(224,137,123,.13)";msgEl.style.color="#E0897B";msgEl.style.border="1px solid rgba(224,137,123,.4)";};
    let lkTimer=null,lkSeq=0;
    cEl.addEventListener("input",()=>{
      showMsg("");foundEl.innerHTML="";
      const c=cEl.value.trim();clearTimeout(lkTimer);
      if(c.length<3)return;
      lkTimer=setTimeout(async()=>{
        const seq=++lkSeq;
        try{const r=await api("GET","/couriers/lookup?contact="+encodeURIComponent(c));if(seq!==lkSeq)return;
          if(r.found)foundEl.innerHTML=`<div style="display:flex;gap:10px;align-items:center;background:#2A2824;border:1px solid #3A3632;border-radius:10px;padding:9px;margin:8px 0"><span class="zl-av">${esc(initials(r.name))}</span><div style="flex:1"><b>${esc(r.name)}</b>${r.phone?`<div class="zl-cour-p">${esc(r.phone)}</div>`:""}</div><span style="color:#8CC2A3;font-weight:800">✓</span></div>`;
          else showMsg(t("zl_not_found"));
        }catch(_){}
      },350);
    });
    ov.querySelector("[data-x]").addEventListener("click",closeSheet);
    ov.querySelector("[data-ok]").addEventListener("click",async()=>{
      const contact=cEl.value.trim(),name=ov.querySelector("#zl-n").value.trim();
      if(contact.length<3){showMsg(t("zl_need_contact"));cEl.focus();return;}
      const btn=ov.querySelector("[data-ok]");btn.disabled=true;showMsg("");
      try{await api("POST","/couriers",{contact,name:name||null});showToast(t("zl_added_ok"));closeSheet();pageCouriers();}
      catch(e){btn.disabled=false;showMsg(e.message);}
    });
  }
  function courierMenu(c){
    const ov=sheet(`<div class="zf-sh-t">${esc(c.name)}</div>${c.phone?`<p class="zf-sh-s">${esc(c.phone)}</p>`:""}
      ${c.status!=="disabled"?`<button type="button" class="btn btn-o zf-full zf-danger" data-dis>${esc(t("zl_disable"))}</button>`:`<button type="button" class="btn btn-o zf-full" data-re>${esc(t("zl_reactivate"))}</button>`}
      <button type="button" class="btn btn-o zf-full" data-x>${esc(t("zf_cancel"))}</button>`);
    ov.querySelector("[data-x]").addEventListener("click",closeSheet);
    ov.querySelector("[data-dis]")?.addEventListener("click",async()=>{if(!confirmBox(t("zl_disable_q")))return;try{await api("POST",`/couriers/${c.id}/disable`);showToast(t("zl_disabled"));closeSheet();pageCouriers();}catch(e){showToast(e.message,"error");}});
    ov.querySelector("[data-re]")?.addEventListener("click",async()=>{try{await api("POST","/couriers",{contact:c.phone||""});showToast(t("zl_added_ok"));closeSheet();pageCouriers();}catch(e){showToast(e.message,"error");}});
  }
  async function liveMapSheet(){
    const ov=sheet(`<div class="zf-sh-t">${esc(t("zl_live_map"))}</div><div id="zl-map" class="zl-map"></div><div id="zl-map-list" class="zl-map-list"></div><button type="button" class="btn btn-o zf-full" data-x>${esc(t("zf_done"))}</button>`);
    ov.querySelector("[data-x]").addEventListener("click",closeSheet);
    let map=null,marks={};
    const refresh=async()=>{
      let d;try{d=await api("GET","/couriers/live");}catch(_){return;}
      const cs=d.couriers||[];const listEl=document.getElementById("zl-map-list");
      if(listEl)listEl.innerHTML=cs.length?cs.map(c=>`<div class="zl-ml-i"><span class="zl-dot zl-on"></span><b>${esc(c.courier)}</b><small>${esc(c.customer||"")}</small></div>`).join(""):`<div class="zf-empty">${esc(t("zl_no_live"))}</div>`;
      if(!document.getElementById("zl-map"))return;
      const L=await loadLeaflet();if(!L){const m=document.getElementById("zl-map");if(m)m.style.display="none";return;}
      if(!map){const c0=cs[0]||{lat:-4.32,lng:15.31};map=L.map("zl-map").setView([c0.lat,c0.lng],12);L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);}
      cs.forEach(c=>{if(marks[c.courier_id])marks[c.courier_id].setLatLng([c.lat,c.lng]);else marks[c.courier_id]=L.circleMarker([c.lat,c.lng],{radius:9,color:"#2E6B45",fillColor:"#8CC2A3",fillOpacity:.9}).addTo(map).bindTooltip(c.courier);});
    };
    await refresh();const iv=setInterval(()=>{if(document.getElementById("zl-map"))refresh();else clearInterval(iv);},12000);
  }

  /* ───────── LIVREUR (compte client) : Mes livraisons ───────── */
  let _watch=null,_posTimer=null,_lastPos=null;
  function stopShare(){if(_watch!=null){try{navigator.geolocation.clearWatch(_watch);}catch(_){}_watch=null;}if(_posTimer){clearInterval(_posTimer);_posTimer=null;}}
  function startShare(){
    if(_watch!=null||!navigator.geolocation)return;
    _watch=navigator.geolocation.watchPosition(p=>{_lastPos={lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy};},()=>{},{enableHighAccuracy:true,maximumAge:5000,timeout:15000});
    const send=async()=>{if(!_lastPos)return;try{await api("POST","/me/courier/pos",_lastPos);}catch(_){}};
    _posTimer=setInterval(send,8000);setTimeout(send,2500);
  }
  let _isCourier=null;
  async function refreshCourierFlag(){try{const d=await api("GET","/me/courier");_isCourier=!!d.is_courier;return d;}catch(_){_isCourier=false;return{is_courier:false,deliveries:[]};}}
  async function pageMyDeliveries(){
    const el=page("mydeliveries");
    el.innerHTML=head(t("zl_my_deliveries"))+`<div class="zf-wrap"><div class="zf-empty">${esc(t("loading"))}</div></div>`;
    let d;try{d=await api("GET","/me/courier");}catch(e){el.innerHTML=head(t("zl_my_deliveries"))+`<div class="zf-empty">${esc(e.message)}</div>`;return;}
    _isCourier=!!d.is_courier;
    if(!d.is_courier){el.innerHTML=head(t("zl_my_deliveries"))+`<div class="zf-empty zf-empty-big">${TRUCK}<b>${esc(t("zl_not_courier"))}</b><span>${esc(t("zl_not_courier_s"))}</span></div>`;stopShare();return;}
    const list=d.deliveries||[];
    if(d.sharing)startShare();else stopShare();
    const card=(x,active)=>`<div class="zlapp-d-card${active?" on":""}">
      <div class="zlapp-dc-top">${active?`<span class="zlapp-badge">${esc(t("zl_en_route"))}</span>`:""}<b>${esc(x.customer)}</b><span class="zl-biz">${esc(x.business||"")}</span></div>
      ${x.address?`<div class="zlapp-dc-a">${esc(x.address)}</div>`:""}
      <div class="zlapp-dc-m">${esc(x.offer||"")}${x.total?` · <b>${esc(money(x.total,x.currency))} ${esc(t("zl_to_collect"))}</b>`:""}</div>
      <div class="zlapp-dc-btns">
        ${active?`<button type="button" class="btn btn-g" data-done="${esc(x.order_id)}">${CHECK}<span>${esc(t("zl_delivered_btn"))}</span></button>`:`<button type="button" class="btn btn-o" data-start="${esc(x.order_id)}">${esc(t("zl_start_btn"))}</button>`}
        <a class="btn btn-o zlapp-call" href="${esc(telLink(x.phone))}" aria-label="${esc(t("zf_call"))}">${PHONE}</a>
      </div></div>`;
    const cur=list.filter(x=>x.state==="en_route"),next=list.filter(x=>x.state!=="en_route");
    el.innerHTML=head(t("zl_my_deliveries"))+`<div class="zf-wrap">
      ${d.sharing?`<div class="zlapp-share"><span class="zl-pulse"></span><div>${esc(t("zl_sharing_on2"))}</div></div>`:""}
      ${cur.map(x=>card(x,true)).join("")}
      ${next.length?`<div class="zlapp-sec">${esc(tr("zl_next_n",{n:next.length}))}</div>`:""}
      ${next.map(x=>card(x,false)).join("")}
      ${list.length?"":`<div class="zf-empty zf-empty-big">${TRUCK}<b>${esc(t("zl_no_deliv"))}</b><span>${esc(t("zl_no_deliv_s"))}</span></div>`}
    </div>`;
    el.querySelectorAll("[data-start]").forEach(b=>b.addEventListener("click",async()=>{b.disabled=true;try{await api("POST",`/me/courier/deliveries/${b.dataset.start}/start`);pageMyDeliveries();}catch(e){b.disabled=false;showToast(e.message,"error");}}));
    el.querySelectorAll("[data-done]").forEach(b=>b.addEventListener("click",async()=>{if(!confirmBox(t("zl_delivered_q")))return;b.disabled=true;try{await api("POST",`/me/courier/deliveries/${b.dataset.done}/delivered`);showToast(t("zl_delivered_ok"));pageMyDeliveries();}catch(e){b.disabled=false;showToast(e.message,"error");}}));
  }

  /* ───────── AIDE : « Dis-nous ce qui te bloque » ───────── */
  function currentPageName(){try{const a=document.querySelector(".page.active");return a?a.id.replace("page-",""):"";}catch(_){return"";}}
  function openBlocker(){
    const media=[];
    const ov=sheet(`<div class="zf-sh-t">${esc(t("zl_help_t"))}</div>
      <p class="zf-sh-s">${esc(t("zl_help_s"))}</p>
      <label class="zf-l">${esc(t("zl_help_where"))}<input type="text" id="zb-page" maxlength="120" value="${esc(currentPageName())}"></label>
      <label class="zf-l">${esc(t("zl_help_what"))}<textarea id="zb-txt" rows="4" style="width:100%;box-sizing:border-box;border-radius:12px;border:1px solid var(--border,#3A3632);background:var(--card);color:var(--text,#ECE6DC);padding:12px;font-size:15px;resize:none" placeholder="${esc(t("zl_help_ph"))}"></textarea></label>
      <input type="file" id="zb-file" accept="image/*,video/*" multiple style="display:none">
      <button type="button" class="btn btn-o zf-full" data-attach>${esc(t("zl_help_attach"))}</button>
      <div id="zb-media" class="zb-media"></div>
      <button type="button" class="btn btn-g zf-full" data-ok>${esc(t("zl_help_send"))}</button>
      <button type="button" class="btn btn-o zf-full" data-x>${esc(t("zf_cancel"))}</button>`);
    ov.querySelector("[data-x]").addEventListener("click",closeSheet);
    ov.querySelector("[data-attach]").addEventListener("click",()=>ov.querySelector("#zb-file").click());
    ov.querySelector("#zb-file").addEventListener("change",async e=>{
      for(const f of Array.from(e.target.files||[]).slice(0,6)){
        try{const fd=new FormData();fd.append("file",f);const r=await apiUpload("/files/upload",fd);
          media.push({url:r.download_url||r.url,name:r.filename||f.name,type:(r.content_type||f.type||"")});
        }catch(_){showToast(t("zl_help_upfail"),"error");}
      }
      const md=ov.querySelector("#zb-media");if(md)md.innerHTML=media.map(m=>`<span class="zb-chip">${esc(m.name||"fichier")}</span>`).join("");
    });
    ov.querySelector("[data-ok]").addEventListener("click",async()=>{
      const text=ov.querySelector("#zb-txt").value.trim(),pg=ov.querySelector("#zb-page").value.trim();
      if(text.length<1){showToast(t("zl_help_need"),"error");return;}
      const btn=ov.querySelector("[data-ok]");btn.disabled=true;
      try{await api("POST","/support/blocker",{text,page:pg||null,media});closeSheet();showToast(t("zl_help_sent"));}
      catch(e){btn.disabled=false;showToast(e.message,"error");}
    });
  }
  window.openBlocker=openBlocker;

  /* ───────── Branchements ───────── */
  if(typeof V93_PAGES==="object"){V93_PAGES.couriers=pageCouriers;V93_PAGES.mydeliveries=pageMyDeliveries;}
  if(typeof PAGE_MODULES==="object")PAGE_MODULES.couriers="sales";
  function tileHTML(pageId,icon,label,color){return `<div onclick="navigate('${pageId}');closeMoreMenu&&closeMoreMenu()" data-zl="${pageId}" style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border-radius:10px;background:var(--card);cursor:pointer" role="button" tabindex="0"><span style="color:${color}">${icon}</span><span style="font-size:10px;font-family:var(--mono)">${esc(label)}</span></div>`;}
  function injectMenu(){
    const grids=document.querySelectorAll(".mm-grid");if(!grids.length)return;
    const g=document.querySelector("#mm-s-sales .mm-grid")||grids[grids.length-1];
    if(isPme()&&g&&!g.querySelector('[data-zl="couriers"]')){const d=document.createElement("div");d.innerHTML=tileHTML("couriers",TRUCK,t("zl_couriers_t"),"var(--green)");g.appendChild(d.firstElementChild);}
    if(_isCourier&&g&&!g.querySelector('[data-zl="mydeliveries"]')){const d=document.createElement("div");d.innerHTML=tileHTML("mydeliveries",TRUCK,t("zl_my_deliveries"),"var(--green)");g.appendChild(d.firstElementChild);}
    const any=grids[grids.length-1];
    if(any&&!any.querySelector('[data-zl="help"]')){const d=document.createElement("div");d.innerHTML=`<div onclick="openBlocker();closeMoreMenu&&closeMoreMenu()" data-zl="help" style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border-radius:10px;background:var(--card);cursor:pointer" role="button" tabindex="0"><span style="color:var(--green)">${HELP}</span><span style="font-size:10px;font-family:var(--mono)">${esc(t("zl_help_menu"))}</span></div>`;any.appendChild(d.firstElementChild);}
  }
  if(typeof toggleMoreMenu==="function"){const _tm=toggleMoreMenu;toggleMoreMenu=function(){const r=_tm.apply(this,arguments);try{injectMenu();setTimeout(injectMenu,150);}catch(_){}return r;};}
  if(typeof closeMoreMenu!=="function")window.closeMoreMenu=function(){try{document.getElementById("more-menu").style.display="none";}catch(_){}};
  if(isClient()){setTimeout(()=>{refreshCourierFlag();},2500);}
})();
