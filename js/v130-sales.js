(function(){
  const ZS={links:null,offers:null,zones:null,ed:null,pub:null};
  window.ZSL=ZS;
  const F=()=>window.ZFO||{};
  const tr=(k,v)=>{let s=t(k);Object.entries(v||{}).forEach(([a,b])=>{s=s.split("{"+a+"}").join(b);});return s;};
  const money=(a,c)=>{try{return fmtMoney(a,c);}catch(_){return `${a} ${c||""}`;}};
  const IC=k=>(F().IC||{})[k]||"";
  const isPme=()=>{try{return !!(F().isPme&&F().isPme());}catch(_){return false;}};
  const isMgr=()=>{const tn=State.tenant||{};return tn.account_type!=="client"&&!(tn.parent_tenant_id&&!tn.linked_account_id);};
  function sheet(h,c){return F().sheet(h,c);}
  function closeSheet(){F().closeSheet&&F().closeSheet();}
  function sw(on,a){return F().sw(on,a);}
  function apiRoot(){return API_BASE.replace(/\/v1$/,"");}
  function lpad(n){return String(n).padStart(2,"0");}
  function localInput(d){return `${d.getFullYear()}-${lpad(d.getMonth()+1)}-${lpad(d.getDate())}T${lpad(d.getHours())}:${lpad(d.getMinutes())}`;}
  function parseD(iso){try{return typeof parseServerDate==="function"?parseServerDate(iso):new Date(iso);}catch(_){return new Date(iso);}}
  function left(iso){
    const ms=parseD(iso)-Date.now();if(ms<=0)return null;
    const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60;
    return (d?tr("zs_d",{n:d})+" ":"")+`${lpad(h)}:${lpad(m)}:${lpad(x)}`;
  }
  async function loadLinks(force){
    if(ZS.links&&!force)return ZS.links;
    try{const h={};if(State.token)h["Authorization"]=`Bearer ${State.token}`;const r=typeof apiFetch==="function"?await apiFetch(API_BASE+"/sale-links",{method:"GET",headers:h},false):await fetch(API_BASE+"/sale-links",{headers:h});const j=r.ok?await r.json():{items:[]};ZS.links=j.items||[];}catch(_){ZS.links=ZS.links||[];}
    return ZS.links;
  }
  function linkOfPost(pid){return (ZS.links||[]).find(l=>l.post_id===pid)||null;}

  /* ═══ 1. Bouton sous la publication ═══ */
  if(typeof zxPostHtml==="function"){
    const _ph=zxPostHtml;
    zxPostHtml=function(p){
      let h=_ph.apply(this,arguments);
      try{
        if(p&&p.mine&&isPme()&&isMgr()&&(p.media||[]).length){
          const l=linkOfPost(p.id);
          const n=l&&l.stats?l.stats.orders:0;
          const b=`<button type="button" class="zs-sell${l?" on":""}" onclick="ZSL.open('${esc(p.id)}')">${IC("link")}<span>${esc(l?tr("zs_sell_has",{n}):t("zs_sell"))}</span></button>`;
          h=h.replace(/<\/article>\s*$/,b+"</article>");
        }
      }catch(_){}
      return h;
    };
  }
  async function repaintFeed(){
    if(!isPme()||!isMgr())return;
    await loadLinks();
    try{
      const Z=(typeof ZX!=="undefined")?ZX:null;const L=document.getElementById("zx-feed-list");if(L&&Z&&Z.feed)L.innerHTML=Z.feed.length?Z.feed.map(zxPostHtml).join(""):L.innerHTML;
      const P=document.getElementById("zx-person-list");if(P&&Z&&Z.person&&Z.person.person&&Z.person.person.is_me)P.innerHTML=(Z.personItems||[]).map(zxPostHtml).join("")||P.innerHTML;
    }catch(_){}
  }
  ["feed","person"].forEach(k=>{
    if(typeof V93_PAGES==="object"&&V93_PAGES[k]){const _o=V93_PAGES[k];V93_PAGES[k]=async function(){const r=await _o.apply(this,arguments);repaintFeed();return r;};}
  });
  function findPost(pid){
    const Z=(typeof ZX!=="undefined")?ZX:(window.ZX||null);const all=[].concat((Z&&Z.feed)||[],(Z&&Z.personItems)||[]);
    return all.find(p=>p.id===pid)||null;
  }

  ZS.open=async function(pid){
    if(!isPme())return;
    let l=null;
    try{const r=await api("GET",`/sale-links/by-post/${encodeURIComponent(pid)}`);l=r.link;}catch(e){showToast(e.message,"error");return;}
    if(l){shareLink(l);return;}
    edit(pid,null);
  };

  /* ═══ 2. Réglages du lien ═══ */
  async function edit(pid,link){
    const post=findPost(pid)||{media:[],text:""};
    let prods=[],forms=[],zones={zones:[],other:"refuse"};
    try{const r=await api("GET","/stock/products?limit=500");prods=Array.isArray(r)?r:(r.items||r.products||[]);}catch(_){}
    try{const r=await api("GET","/forms");forms=(r.forms||r.items||[]).filter(f=>f.kind!=="sale");}catch(_){}
    try{zones=await api("GET","/delivery-zones");}catch(_){}
    const first=(post.text||"").split("\n")[0].replace(/\s+/g," ").trim().slice(0,80);
    ZS.ed={pid,id:link?link.id:null,title:link?link.title:(first||t("zs_def_title")),items:link?link.items.map(i=>i.product_id):[],
      cover:link?link.cover:0,show_stock:link?link.show_stock:true,multi:link?link.multi:true,soldout_block:link?link.soldout_block:true,
      form_id:null,status:link?link.status:"active",media:post.media||[],prods,forms,zones};
    const med=ZS.ed.media,all=med.map((_,i)=>i);
    if(link&&Array.isArray(link.images)&&link.images.length){
      ZS.ed.images=link.images.filter(i=>i>=0&&i<med.length);
    }else{
      const cov=link?(link.cover||0):0;
      ZS.ed.images=(med[cov]&&med[cov].kind==="image")?[cov].concat(all.filter(i=>i!==cov)):all.slice();
    }
    if(!ZS.ed.images.length)ZS.ed.images=all.slice();
    renderEdit();
  }
  function renderEdit(){
    const e=ZS.ed;const byId=Object.fromEntries(e.prods.map(p=>[p.id,p]));
    const inc=new Set(e.images),coverI=e.images[0];
    const incImgs=e.images.filter(j=>e.media[j]&&e.media[j].kind==="image");
    const thumbs=e.media.map((m,i)=>{
      const on=inc.has(i),isCov=i===coverI;
      const canRm=on&&!(m.kind==="image"&&incImgs.length<=1);
      return `<div class="zs-th2${isCov?" cov":""}${on?"":" off"}${m.kind==="video"?" vid":""}" data-th="${i}" role="button" tabindex="0" aria-label="${esc(tr("zs_cover_n",{n:i+1}))}">`
        +(m.kind==="video"?`<video src="${esc(m.url||"")}" muted preload="metadata"></video><i class="zs-play">▶</i>`:`<img src="${esc(m.url||"")}" alt="">`)
        +(isCov?`<span class="zs-cov">${esc(t("zs_cover_badge"))}</span>`:on?`<span class="zs-chk">✓</span>`:`<span class="zs-plus">+</span>`)
        +(canRm?`<button type="button" class="zs-rmimg" data-rmimg="${i}" aria-label="${esc(t("zs_remove_photo"))}">×</button>`:"")
        +`</div>`;
    }).join("");
    const items=e.items.map(id=>{const p=byId[id];if(!p)return "";return `<div class="zs-it"><div><b>${esc(p.name)}</b><small>${esc(money(p.unit_price,p.currency))} · ${esc(tr("zs_stock_n",{n:Math.max(0,Math.floor(p.stock_qty||0))}))}</small></div><button type="button" class="zs-x" data-rm="${esc(id)}" aria-label="${esc(t("zs_remove"))}">${IC("x")}</button></div>`;}).join("");
    const zc=(e.zones.zones||[]).length;
    const ov=sheet(`<div class="zf-sh-t">${esc(t("zs_ed_t"))}</div><div class="zs-sub">${esc(tr("zs_media_n",{n:e.media.length}))}</div>
      <div class="zs-ths">${thumbs}</div><div class="zs-hint">${esc(t("zs_media_hint"))}</div>
      <label class="zs-l"><span>${esc(t("zs_name"))}</span><input id="zs-title" maxlength="200" value="${esc(e.title)}"></label>
      <div class="zs-lbl">${esc(t("zs_products"))}</div><div class="zs-items">${items||`<div class="zs-empty">${esc(t("zs_no_products"))}</div>`}</div>
      <button type="button" class="zs-add" data-act="pick">${IC("plus")}<span>${esc(t("zs_add_product"))}</span></button>
      <div class="zs-row"><div><b>${esc(t("zs_show_stock"))}</b><small>${esc(t("zs_show_stock_s"))}</small></div>${sw(e.show_stock,'data-k="show_stock"')}</div>
      <div class="zs-row"><div><b>${esc(t("zs_multi"))}</b><small>${esc(t("zs_multi_s"))}</small></div>${sw(e.multi,'data-k="multi"')}</div>
      <div class="zs-row"><div><b>${esc(t("zs_soldout"))}</b><small>${esc(t("zs_soldout_s"))}</small></div>${sw(e.soldout_block,'data-k="soldout_block"')}</div>
      <label class="zs-l"><span>${esc(t("zs_form"))}</span><select id="zs-form"><option value="">${esc(t("zs_form_def"))}</option>${e.forms.map(f=>`<option value="${esc(f.id)}"${e.form_id===f.id?" selected":""}>${esc(f.title)}</option>`).join("")}</select></label>
      <button type="button" class="zs-row zs-rowb" data-act="zones"><div><b>${esc(t("zs_zones"))}</b><small>${esc(zc?tr("zs_zones_n",{n:zc}):t("zs_zones_none"))}</small></div><span class="zs-chev">›</span></button>
      <div class="zf-err" role="alert" hidden></div>
      <button type="button" class="btn btn-g zf-full" data-act="save">${IC("link")}<span>${esc(e.id?t("zs_save"):t("zs_create"))}</span></button>
      ${e.id?`<button type="button" class="zf-link zs-red" data-act="del">${esc(t("zs_delete"))}</button>`:""}`,"zf-tall");
    const ensureCover=a=>{if(a.length&&e.media[a[0]]&&e.media[a[0]].kind!=="image"){const fi=a.findIndex(j=>e.media[j]&&e.media[j].kind==="image");if(fi>0)a=[a[fi]].concat(a.filter((_,k)=>k!==fi));}return a;};
    ov.querySelectorAll("[data-th]").forEach(el=>el.addEventListener("click",ev=>{
      if(ev.target.closest("[data-rmimg]"))return;
      e.title=ov.querySelector("#zs-title").value;
      const i=+el.dataset.th,m=e.media[i];
      if(!e.images.includes(i))e.images=ensureCover(e.images.concat(i));
      else if(m.kind==="image")e.images=[i].concat(e.images.filter(x=>x!==i));
      renderEdit();
    }));
    ov.querySelectorAll("[data-rmimg]").forEach(b=>b.addEventListener("click",ev=>{
      ev.stopPropagation();e.title=ov.querySelector("#zs-title").value;
      const i=+b.dataset.rmimg,imgs=e.images.filter(x=>x!==i);
      if(!imgs.some(j=>e.media[j]&&e.media[j].kind==="image"))return;
      e.images=ensureCover(imgs);renderEdit();
    }));
    ov.querySelectorAll("[data-rm]").forEach(b=>b.addEventListener("click",()=>{e.title=ov.querySelector("#zs-title").value;e.items=e.items.filter(x=>x!==b.dataset.rm);renderEdit();}));
    ov.querySelectorAll(".zf-sw[data-k]").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.k;e[k]=!e[k];b.classList.toggle("on",e[k]);b.setAttribute("aria-checked",String(e[k]));}));
    ov.querySelector("#zs-form").addEventListener("change",x=>{e.form_id=x.target.value||null;});
    ov.querySelector('[data-act="pick"]').addEventListener("click",()=>{e.title=ov.querySelector("#zs-title").value;pick();});
    ov.querySelector('[data-act="zones"]').addEventListener("click",()=>{closeSheet();navigate("zones");});
    ov.querySelector('[data-act="del"]')?.addEventListener("click",async()=>{
      if(!confirm(t("zs_del_confirm")))return;
      try{await api("DELETE",`/sale-links/${encodeURIComponent(e.id)}`);closeSheet();showToast(t("zs_deleted"));await loadLinks(true);repaintFeed();}catch(x){showToast(x.message,"error");}
    });
    ov.querySelector('[data-act="save"]').addEventListener("click",async ev=>{
      const err=ov.querySelector(".zf-err");err.hidden=true;
      e.title=ov.querySelector("#zs-title").value.trim();
      if(e.title.length<2){err.textContent=t("zs_err_title");err.hidden=false;return;}
      if(!e.items.length){err.textContent=t("zs_err_items");err.hidden=false;return;}
      const b=ev.currentTarget;b.disabled=true;
      const body={post_id:e.pid,title:e.title,items:e.items,cover:e.images[0]||0,images:e.images,show_stock:e.show_stock,multi:e.multi,soldout_block:e.soldout_block,form_id:e.form_id,status:e.status};
      try{
        const l=e.id?await api("PUT",`/sale-links/${encodeURIComponent(e.id)}`,body):await api("POST","/sale-links",body);
        await loadLinks(true);repaintFeed();shareLink(l,true);
      }catch(x){err.textContent=x.message;err.hidden=false;b.disabled=false;}
    });
  }
  function pick(){
    const e=ZS.ed;let q="";
    const draw=ov=>{
      const list=e.prods.filter(p=>!q||String(p.name||"").toLowerCase().includes(q)).slice(0,120);
      ov.querySelector(".zs-pl").innerHTML=list.length?list.map(p=>`<button type="button" class="zs-pi${e.items.includes(p.id)?" on":""}" data-p="${esc(p.id)}"><div><b>${esc(p.name)}</b><small>${esc(money(p.unit_price,p.currency))} · ${esc(tr("zs_stock_n",{n:Math.max(0,Math.floor(p.stock_qty||0))}))}</small></div><span>${e.items.includes(p.id)?IC("check"):IC("plus")}</span></button>`).join("")
        :`<div class="zs-empty">${esc(e.prods.length?t("zs_no_match"):t("zs_no_stock"))}</div>`;
      ov.querySelectorAll("[data-p]").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.p;e.items=e.items.includes(id)?e.items.filter(x=>x!==id):e.items.concat(id).slice(0,20);draw(ov);}));
    };
    const ov=sheet(`<div class="zf-sh-t">${esc(t("zs_pick_t"))}</div><input class="zs-search" type="search" placeholder="${esc(t("zs_search"))}"><div class="zs-pl"></div>
      <button type="button" class="btn btn-g zf-full" data-act="ok">${esc(t("zs_done"))}</button>`,"zf-tall");
    draw(ov);
    ov.querySelector(".zs-search").addEventListener("input",x=>{q=x.target.value.trim().toLowerCase();draw(ov);});
    ov.querySelector('[data-act="ok"]').addEventListener("click",renderEdit);
  }
  function shareLink(l,fresh){
    if(!F().shareSheet)return;
    F().shareSheet({link:l.url,title:l.title,slug:l.slug,stats:l.stats,saleLinkId:l.id});
    const ov=document.getElementById("zf-sheet");if(!ov)return;
    const head=ov.querySelector(".zf-sh-t");
    if(head&&fresh)head.insertAdjacentHTML("beforebegin",`<div class="zs-ready">${IC("check")}<b>${esc(t("zs_ready"))}</b></div>`);
    const tip=`<div class="zs-ig">${esc(t("zs_ig_tip"))}</div>`;
    ov.querySelector(".zf-qr")?.insertAdjacentHTML("afterend",tip);
    const done=ov.querySelector("[data-close]");
    if(done){done.insertAdjacentHTML("beforebegin",`<button type="button" class="btn btn-o zf-full" data-act="edit">${esc(t("zs_edit"))}</button>`);
      ov.querySelector('[data-act="edit"]').addEventListener("click",()=>edit(l.post_id,l));}
  }

  /* ═══ 3. Pages : liens, offres, zones ═══ */
  function page(id){const el=ensureSectorPage(id);document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x===el));return el;}
  function head(ti,sub){return `<div class="zf-head"><div class="zf-ht"><h1>${esc(ti)}</h1>${sub?`<p>${esc(sub)}</p>`:""}</div></div>`;}
  async function pageLinks(){
    const el=page("salelinks");el.innerHTML=head(t("zs_links_t"),t("zs_links_s"))+`<div class="zs-pad">${esc(t("loading"))}</div>`;
    const ls=await loadLinks(true);
    el.innerHTML=head(t("zs_links_t"),t("zs_links_s"))+`<div class="zs-pad">${ls.length?ls.map(l=>`<div class="zs-card"><div class="zs-ct"><b>${esc(l.title)}</b>${l.status!=="active"?`<span class="zs-tag">${esc(t("zs_paused"))}</span>`:""}</div>
      <div class="zs-url">${esc(l.url.replace(/^https?:\/\//,""))}</div>
      <div class="zs-st"><span>${esc(tr("zs_views",{n:l.stats.views}))}</span><span>${esc(tr("zs_orders",{n:l.stats.orders}))}</span>${Object.entries(l.stats.by_source||{}).map(([k,n])=>`<span>${esc(t("zf_src_"+k))} · ${n}</span>`).join("")}</div>
      <div class="zs-acts"><button type="button" class="btn btn-o btn-sm" data-share="${esc(l.id)}">${IC("link")} ${esc(t("zs_share"))}</button><button type="button" class="btn btn-o btn-sm" data-pause="${esc(l.id)}">${esc(l.status==="active"?t("zs_pause"):t("zs_resume"))}</button></div></div>`).join("")
      :`<div class="zs-empty zs-big"><b>${esc(t("zs_links_none"))}</b><p>${esc(t("zs_links_none_s"))}</p><button type="button" class="btn btn-g" onclick="navigate('feed')">${esc(t("zs_go_feed"))}</button></div>`}
      <div class="zs-grid"><button type="button" class="zs-tile" onclick="navigate('saleoffers')">${IC("megaphone")}<b>${esc(t("zs_offers_t"))}</b><small>${esc(t("zs_offers_s"))}</small></button>
      <button type="button" class="zs-tile" onclick="navigate('zones')">${IC("truck")}<b>${esc(t("zs_zones"))}</b><small>${esc(t("zs_zones_s"))}</small></button></div></div>`;
    el.querySelectorAll("[data-share]").forEach(b=>b.addEventListener("click",()=>{const l=ls.find(x=>x.id===b.dataset.share);if(l)shareLink(l);}));
    el.querySelectorAll("[data-pause]").forEach(b=>b.addEventListener("click",async()=>{const l=ls.find(x=>x.id===b.dataset.pause);if(!l)return;
      try{await api("PUT",`/sale-links/${encodeURIComponent(l.id)}`,{post_id:l.post_id,title:l.title,items:l.items.map(i=>i.product_id),cover:l.cover,images:l.images||undefined,show_stock:l.show_stock,multi:l.multi,soldout_block:l.soldout_block,status:l.status==="active"?"paused":"active"});pageLinks();}
      catch(x){showToast(x.message,"error");}}));
  }
  const KINDS=[["black_friday","zs_k_bf"],["christmas","zs_k_xmas"],["mothers_day","zs_k_mum"],["other","zs_k_other"]];
  async function pageOffers(){
    const el=page("saleoffers");el.innerHTML=head(t("zs_offers_t"),t("zs_offers_s"))+`<div class="zs-pad">${esc(t("loading"))}</div>`;
    let r={items:[]};try{r=await api("GET","/sale-offers");}catch(x){el.innerHTML=head(t("zs_offers_t"))+`<div class="zs-pad zf-err">${esc(x.message)}</div>`;return;}
    ZS.offers=r.items;
    const st=o=>t("zs_state_"+o.state);
    el.innerHTML=head(t("zs_offers_t"),t("zs_offers_s"))+`<div class="zs-pad"><button type="button" class="btn btn-g zf-full" data-act="new">${IC("plus")}<span>${esc(t("zs_offer_new"))}</span></button>
      ${r.items.map(o=>`<div class="zs-card"><div class="zs-ct"><b>${esc(o.title)}</b><span class="zs-tag zs-${esc(o.state)}">${esc(st(o))}</span></div>
        <div class="zs-st"><span>−${esc(String(o.pct))} %</span><span>${esc(fmtDate(o.starts_at))} → ${esc(fmtDate(o.ends_at))}</span><span>${esc(o.scope==="all"?t("zs_scope_all"):tr("zs_scope_n",{n:o.scope.length}))}</span></div>
        <div class="zs-acts"><button type="button" class="btn btn-o btn-sm" data-ed="${esc(o.id)}">${esc(t("zs_edit_s"))}</button>${o.state==="live"||o.state==="scheduled"?`<button type="button" class="btn btn-o btn-sm" data-stop="${esc(o.id)}">${esc(t("zs_stop"))}</button>`:""}<button type="button" class="btn btn-o btn-sm" data-del="${esc(o.id)}">${esc(t("zs_delete_s"))}</button></div></div>`).join("")}</div>`;
    el.querySelector('[data-act="new"]').addEventListener("click",()=>offerSheet(null));
    el.querySelectorAll("[data-ed]").forEach(b=>b.addEventListener("click",()=>offerSheet(r.items.find(o=>o.id===b.dataset.ed))));
    el.querySelectorAll("[data-stop]").forEach(b=>b.addEventListener("click",async()=>{const o=r.items.find(x=>x.id===b.dataset.stop);try{await api("PUT",`/sale-offers/${encodeURIComponent(o.id)}`,{...o,status:"stopped"});pageOffers();}catch(x){showToast(x.message,"error");}}));
    el.querySelectorAll("[data-del]").forEach(b=>b.addEventListener("click",async()=>{if(!confirm(t("zs_offer_del")))return;try{await api("DELETE",`/sale-offers/${encodeURIComponent(b.dataset.del)}`);pageOffers();}catch(x){showToast(x.message,"error");}}));
  }
  async function offerSheet(o){
    const ls=await loadLinks();
    const now=new Date();const end=new Date(now.getTime()+3*86400000);end.setHours(23,59,0,0);
    const s={kind:o?o.kind:"black_friday",title:o?o.title:t("zs_k_bf_title"),pct:o?o.pct:20,start:o?localInput(parseD(o.starts_at)):localInput(now),end:o?localInput(parseD(o.ends_at)):localInput(end),
      banner:o?o.banner:"",scope:o?o.scope:"all"};
    const ov=sheet(`<div class="zf-sh-t">${esc(o?t("zs_offer_edit"):t("zs_offer_new"))}</div>
      <div class="zs-chips">${KINDS.map(([k,l])=>`<button type="button" class="zs-chip${s.kind===k?" on":""}" data-kind="${k}">${esc(t(l))}</button>`).join("")}</div>
      <label class="zs-l"><span>${esc(t("zs_o_title"))}</span><input id="zs-ot" maxlength="120" value="${esc(s.title)}"></label>
      <label class="zs-l"><span>${esc(t("zs_o_pct"))}</span><input id="zs-op" type="number" min="1" max="90" step="1" inputmode="numeric" value="${esc(String(s.pct))}"></label>
      <div class="zs-two"><label class="zs-l"><span>${esc(t("zs_o_start"))}</span><input id="zs-os" type="datetime-local" value="${esc(s.start)}"></label>
      <label class="zs-l"><span>${esc(t("zs_o_end"))}</span><input id="zs-oe" type="datetime-local" value="${esc(s.end)}"></label></div>
      <label class="zs-l"><span>${esc(t("zs_o_banner"))}</span><input id="zs-ob" maxlength="200" value="${esc(s.banner)}" placeholder="${esc(t("zs_o_banner_ph"))}"></label>
      <div class="zs-lbl">${esc(t("zs_o_scope"))}</div>
      <div class="zs-chips"><button type="button" class="zs-chip${s.scope==="all"?" on":""}" data-scope="all">${esc(t("zs_scope_all"))}</button>${ls.map(l=>`<button type="button" class="zs-chip${Array.isArray(s.scope)&&s.scope.includes(l.id)?" on":""}" data-scope="${esc(l.id)}">${esc(l.title)}</button>`).join("")}</div>
      <div class="zs-honest"><b>${esc(t("zs_honest_t"))}</b> ${esc(t("zs_honest"))}</div>
      <div class="zf-err" role="alert" hidden></div>
      <button type="button" class="btn btn-g zf-full" data-act="go">${IC("megaphone")}<span>${esc(o?t("zs_save"):t("zs_launch"))}</span></button>`,"zf-tall");
    const titles={black_friday:"zs_k_bf_title",christmas:"zs_k_xmas_title",mothers_day:"zs_k_mum_title",other:""};
    ov.querySelectorAll("[data-kind]").forEach(b=>b.addEventListener("click",()=>{s.kind=b.dataset.kind;ov.querySelectorAll("[data-kind]").forEach(x=>x.classList.toggle("on",x===b));
      const ti=ov.querySelector("#zs-ot");if(titles[s.kind]&&(!ti.value||Object.values(titles).some(k=>k&&t(k)===ti.value)))ti.value=t(titles[s.kind]);}));
    ov.querySelectorAll("[data-scope]").forEach(b=>b.addEventListener("click",()=>{const v=b.dataset.scope;
      if(v==="all")s.scope="all";else{let a=Array.isArray(s.scope)?s.scope.slice():[];a=a.includes(v)?a.filter(x=>x!==v):a.concat(v);s.scope=a.length?a:"all";}
      ov.querySelectorAll("[data-scope]").forEach(x=>x.classList.toggle("on",x.dataset.scope==="all"?s.scope==="all":Array.isArray(s.scope)&&s.scope.includes(x.dataset.scope)));}));
    ov.querySelector('[data-act="go"]').addEventListener("click",async ev=>{
      const err=ov.querySelector(".zf-err");err.hidden=true;
      const st=new Date(ov.querySelector("#zs-os").value),en=new Date(ov.querySelector("#zs-oe").value);
      if(isNaN(st)||isNaN(en)){err.textContent=t("zs_err_dates");err.hidden=false;return;}
      const body={kind:s.kind,title:ov.querySelector("#zs-ot").value.trim(),pct:Number(ov.querySelector("#zs-op").value),starts_at:st.toISOString(),ends_at:en.toISOString(),banner:ov.querySelector("#zs-ob").value.trim(),scope:s.scope,status:"active"};
      const b=ev.currentTarget;b.disabled=true;
      try{o?await api("PUT",`/sale-offers/${encodeURIComponent(o.id)}`,body):await api("POST","/sale-offers",body);closeSheet();showToast(t("zs_offer_ok"));pageOffers();}
      catch(x){err.textContent=x.message;err.hidden=false;b.disabled=false;}
    });
  }
  async function pageZones(){
    const el=page("zones");el.innerHTML=head(t("zs_zones"),t("zs_zones_s"))+`<div class="zs-pad">${esc(t("loading"))}</div>`;
    let z={zones:[],other:"refuse"};try{z=await api("GET","/delivery-zones");}catch(x){el.innerHTML=head(t("zs_zones"))+`<div class="zs-pad zf-err">${esc(x.message)}</div>`;return;}
    const rows=z.zones.map(x=>({...x}));let other=z.other;
    const cur=(State.tenant&&State.tenant.currency)||"";
    const draw=()=>{
      el.innerHTML=head(t("zs_zones"),t("zs_zones_s"))+`<div class="zs-pad"><div class="zs-zt"><span>${esc(t("zs_z_country"))}</span><span>${esc(t("zs_z_city"))}</span><span>${esc(tr("zs_z_fee",{c:cur}))}</span><span></span></div>
        ${rows.map((r,i)=>`<div class="zs-zr"><input data-i="${i}" data-f="country" maxlength="60" value="${esc(r.country||"")}" placeholder="${esc(t("zs_z_country_ph"))}" aria-label="${esc(t("zs_z_country"))}"><input data-i="${i}" data-f="city" maxlength="80" value="${esc(r.city||"")}" placeholder="${esc(t("zs_z_city_ph"))}" aria-label="${esc(t("zs_z_city"))}"><input data-i="${i}" data-f="fee" type="number" min="0" step="any" inputmode="decimal" value="${esc(String(r.fee||0))}" aria-label="${esc(t("zs_z_fee_a"))}"><button type="button" class="zs-x" data-rm="${i}" aria-label="${esc(t("zs_remove"))}">${IC("x")}</button></div>`).join("")}
        <button type="button" class="zs-add" data-act="add">${IC("plus")}<span>${esc(t("zs_z_add"))}</span></button>
        <div class="zs-lbl">${esc(t("zs_z_other"))}</div>
        <label class="zs-radio"><input type="radio" name="zs-oth" value="refuse"${other==="refuse"?" checked":""}><span><b>${esc(t("zs_z_refuse"))}</b><small>${esc(t("zs_z_refuse_s"))}</small></span></label>
        <label class="zs-radio"><input type="radio" name="zs-oth" value="call"${other==="call"?" checked":""}><span><b>${esc(t("zs_z_call"))}</b><small>${esc(t("zs_z_call_s"))}</small></span></label>
        <div class="zs-hint">${esc(t("zs_z_hint"))}</div><div class="zf-err" role="alert" hidden></div>
        <button type="button" class="btn btn-g zf-full" data-act="save">${IC("check")}<span>${esc(t("zs_save"))}</span></button></div>`;
      el.querySelectorAll("input[data-i]").forEach(x=>x.addEventListener("input",()=>{rows[+x.dataset.i][x.dataset.f]=x.dataset.f==="fee"?Number(x.value||0):x.value;}));
      el.querySelectorAll("[data-rm]").forEach(b=>b.addEventListener("click",()=>{rows.splice(+b.dataset.rm,1);draw();}));
      el.querySelectorAll('input[name="zs-oth"]').forEach(x=>x.addEventListener("change",()=>{other=x.value;}));
      el.querySelector('[data-act="add"]').addEventListener("click",()=>{rows.push({country:rows.length?rows[rows.length-1].country:"",city:"",fee:0});draw();el.querySelector(`input[data-i="${rows.length-1}"][data-f="city"]`)?.focus();});
      el.querySelector('[data-act="save"]').addEventListener("click",async ev=>{
        const err=el.querySelector(".zf-err");err.hidden=true;
        const body={zones:rows.filter(r=>String(r.city||"").trim()).map(r=>({country:String(r.country||"").trim(),city:String(r.city).trim(),fee:Math.max(0,Number(r.fee)||0)})),other};
        const b=ev.currentTarget;b.disabled=true;
        try{await api("PUT","/delivery-zones",body);showToast(t("zs_z_saved"));pageZones();}catch(x){err.textContent=x.message;err.hidden=false;b.disabled=false;}
      });
    };
    draw();
  }
  V93_PAGES.salelinks=pageLinks;V93_PAGES.saleoffers=pageOffers;V93_PAGES.zones=pageZones;
  if(typeof PAGE_MODULES==="object"){PAGE_MODULES.salelinks="sales";PAGE_MODULES.saleoffers="sales";PAGE_MODULES.zones="sales";}
  function zsMenu(){
    const g=document.querySelector("#mm-s-sales .mm-grid");if(!g)return;
    const want=isPme()&&isMgr();
    let el=g.querySelector('[data-zs="salelinks"]');
    if(!want){el?.remove();return;}
    if(!el){const d=document.createElement("div");d.innerHTML=`<div onclick="navigate('salelinks');closeMoreMenu()" data-zs="salelinks" style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border-radius:10px;background:var(--card);cursor:pointer" role="button" tabindex="0"><i class="ti ti-link" style="font-size:22px;color:var(--green)"></i><span style="font-size:10px;font-family:var(--mono)"></span></div>`;el=d.firstElementChild;
      const after=g.querySelector('[data-zf="forms"]');if(after)after.after(el);else g.prepend(el);}
    el.querySelector("span").textContent=t("zs_links_t");
  }
  if(typeof toggleMoreMenu==="function"){const _tm=toggleMoreMenu;toggleMoreMenu=function(){const r=_tm.apply(this,arguments);try{setTimeout(zsMenu,160);}catch(_){}return r;};}
  if(typeof updateFabVisibility==="function"){const _uf=updateFabVisibility;updateFabVisibility=function(pg){const r=_uf.apply(this,arguments);try{if(["salelinks","saleoffers","zones"].includes(pg)){const fab=document.getElementById("zd-fab");if(fab)fab.style.display="none";}}catch(_){}return r;};}
  if(typeof applyLanguage==="function"){const _al=applyLanguage;applyLanguage=function(){const r=_al.apply(this,arguments);try{zsMenu();const a=document.querySelector(".page.active")?.id;if(a==="page-salelinks")pageLinks();else if(a==="page-saleoffers")pageOffers();else if(a==="page-zones")pageZones();}catch(_){}return r;};}

  /* ═══ 4. Page publique du lien ═══ */
  function pubShell(inner){return `<div class="zfp zfp-sz-m zsp">${inner}</div>`;}
  function renderPub(root,d){
    const co=d.company||{};const color=/^#[0-9a-fA-F]{6}$/.test(co.brand_color||"")?co.brand_color:"#2F6B4F";
    const media=(d.media||[]).map(m=>({kind:m.kind,url:apiRoot()+m.url}));
    const start=d.cover!=null?d.cover:0;
    const order=media.length?[start].concat(media.map((_,i)=>i).filter(i=>i!==start)):[];
    const q={};(d.items||[]).forEach((it,i)=>{q[it.id]=(!it.soldout&&(i===0||!d.multi)&&i===0)?1:0;});
    const C=zsCart(d);
    const fields=d.fields||[];
    const zones=d.zones||[];
    const cityOpts=zones.map(z=>z.city);
    const slide=i=>{const m=media[i];return m.kind==="video"?`<div class="zsp-sl"><video src="${esc(m.url)}" controls playsinline preload="metadata"></video></div>`:`<div class="zsp-sl"><img src="${esc(m.url)}" alt="" loading="${i===start?"eager":"lazy"}"></div>`;};
    const cityInput=(fd,i)=>{
      if(!cityOpts.length)return F().fieldInput(fd,"","zsq"+i,false);
      return `<select id="zsq${i}" required><option value="">${esc(t("zs_p_city_pick"))}</option>${zones.map(z=>`<option value="${esc(z.city)}">${esc(z.city)}${z.country?` (${esc(z.country)})`:""} · ${esc(Number(z.fee)>0?money(z.fee,d.currency):t("zs_p_free"))}</option>`).join("")}${d.other==="call"?`<option value="__other">${esc(t("zs_p_city_other"))}</option>`:""}</select>
        ${d.other==="call"?`<input id="zsq${i}o" type="text" maxlength="80" placeholder="${esc(t("zs_p_city_type"))}" hidden>`:""}`;
    };
    root.innerHTML=pubShell(`${d.offer?`<div class="zsp-bar" style="--zfc:${esc(color)}">⚡ <b>${esc(d.offer.title)}</b> · <span>${esc(t("zs_p_ends"))} <b id="zsp-cd"></b></span></div>`:""}
      ${d.offer&&d.offer.banner?`<div class="zsp-mq"><div><span>${esc(d.offer.banner)}</span><span aria-hidden="true">${esc(d.offer.banner)}</span><span aria-hidden="true">${esc(d.offer.banner)}</span></div></div>`:""}
      ${media.length?`<div class="zsp-gal"><div class="zsp-track">${order.map(slide).join("")}</div>${media.length>1?`<span class="zsp-cnt" id="zsp-cnt">1 / ${media.length}</span>`:""}</div>
        ${media.length>1?`<div class="zsp-ths">${order.map((i,k)=>`<button type="button" class="${k===0?"on":""}" data-go="${k}" aria-label="${esc(tr("zs_cover_n",{n:k+1}))}">${media[i].kind==="video"?`<video src="${esc(media[i].url)}" muted preload="metadata"></video><i>▶</i>`:`<img src="${esc(media[i].url)}" alt="" loading="lazy">`}</button>`).join("")}</div>`:""}`:""}
      <main class="zfp-b" style="--zfc:${esc(color)}"><div class="zsp-co">${esc(co.name||"")}</div><h1>${esc(d.title)}</h1>
        ${d.description||d.text?`<p class="zfp-d zsp-txt">${esc(d.description||d.text)}</p>`:""}
        <div class="zsp-lbl">${esc(d.multi&&d.items.length>1?t("zs_p_choose_many"):t("zs_p_choose"))}</div>
        <div class="zsp-items">${(d.items||[]).map(it=>`<div class="zsp-it${it.soldout?" out":""}" data-id="${esc(it.id)}"><div class="zsp-in"><b>${esc(it.name)}</b>
          <div><span class="zsp-pr">${esc(money(it.price,d.currency))}</span>${it.old_price?` <s>${esc(money(it.old_price,d.currency))}</s>`:""}</div>
          ${it.soldout?`<small class="zsp-low">${esc(t("zs_p_soldout"))}</small>`:d.show_stock&&it.stock!=null?`<small class="${it.stock<=5?"zsp-low":""}">${esc(it.stock<=5?tr("zs_p_only",{n:it.stock}):tr("zs_p_stock",{n:it.stock}))}</small>`:""}</div>
          ${it.soldout?"":`<div class="zsp-q"><button type="button" data-m="-1" aria-label="${esc(t("zs_p_less"))}">−</button><b data-q>0</b><button type="button" data-m="1" aria-label="${esc(t("zs_p_more"))}">+</button></div>`}</div>`).join("")}</div>
        <div id="zsp-cart" class="zsp-cart" hidden></div>
        <section id="zsp-more" class="zsp-more" hidden></section>
        <form class="zfp-f" novalidate>${fields.map((fd,i)=>`<label class="zfp-l" for="zsq${i}"><span>${esc(fd.label)}${fd.required?' <i class="zfp-req">*</i>':` <em>${esc(t("zf_pub_optional"))}</em>`}</span>${fd.id==="city"?cityInput(fd,i):F().fieldInput(fd,"","zsq"+i,false)}</label>`).join("")}
          <input type="text" name="website" id="zsp-hp" tabindex="-1" autocomplete="off" class="zfp-hp" aria-hidden="true"><div class="zfp-err" role="alert" hidden></div></form></main>
      <footer class="zfp-foot" style="--zfc:${esc(color)}"><div class="zfp-tot"><span id="zsp-sum"></span><b id="zsp-total"></b></div><button type="button" class="zfp-send">${esc(t("zs_p_send"))}</button><small>${IC("shield")}<span>${esc(t("zs_p_cod"))}</span></small></footer>`);
    const first=(d.items||[]).find(i=>!i.soldout);if(first)q[first.id]=1;
    const mine=C.lines.filter(l=>l.s===d.slug);
    if(mine.length||C.lines.length){Object.keys(q).forEach(k=>q[k]=0);mine.forEach(l=>{const it=(d.items||[]).find(x=>x.id===l.id);if(it&&!it.soldout)q[l.id]=Math.min(99,l.q);});}
    const ci=fields.findIndex(f=>f.id==="city");
    const cityVal=()=>{if(ci<0)return "";const s=root.querySelector("#zsq"+ci);if(!s)return "";if(s.value==="__other")return (root.querySelector(`#zsq${ci}o`)?.value||"").trim();return (s.value||"").trim();};
    const feeOf=()=>{if(!zones.length)return {fee:0,call:false};const v=cityVal().toLowerCase();if(!v)return {fee:0,call:false,none:true};const z=zones.find(x=>x.city.toLowerCase()===v);return z?{fee:Number(z.fee)||0,call:false}:{fee:0,call:true};};
    const upd=()=>{
      C.sync(d,q);
      let n=0,sub=0;C.others(d.slug).forEach(l=>{n+=l.q;sub+=l.q*l.p;});(d.items||[]).forEach(it=>{const k=q[it.id]||0;n+=k;sub+=k*it.price;const el=root.querySelector(`.zsp-it[data-id="${CSS.escape(it.id)}"] [data-q]`);if(el)el.textContent=k;
        const row=root.querySelector(`.zsp-it[data-id="${CSS.escape(it.id)}"]`);if(row)row.classList.toggle("on",k>0);});
      const f=feeOf();
      root.querySelector("#zsp-sum").textContent=n?tr(n>1?"zs_p_n_items":"zs_p_n_item",{n})+(f.call?` · ${t("zs_p_fee_call")}`:f.fee?` · ${tr("zs_p_fee",{f:money(f.fee,d.currency)})}`:zones.length&&!f.none?` · ${t("zs_p_free_l")}`:""):t("zs_p_none");
      root.querySelector("#zsp-total").textContent=money(sub+f.fee,d.currency);
      C.paint(root,d,upd);
    };
    root.querySelectorAll(".zsp-it").forEach(row=>{
      const id=row.dataset.id;const it=d.items.find(x=>x.id===id);
      row.querySelectorAll("[data-m]").forEach(b=>b.addEventListener("click",()=>{
        let k=(q[id]||0)+Number(b.dataset.m);const max=Math.min(99,d.show_stock&&it.stock!=null?it.stock:99);k=Math.max(0,Math.min(max,k));
        if(!d.multi&&k>0)Object.keys(q).forEach(x=>{if(x!==id)q[x]=0;});
        q[id]=k;upd();}));
    });
    if(ci>=0){const s=root.querySelector("#zsq"+ci);s?.addEventListener("change",()=>{const o=root.querySelector(`#zsq${ci}o`);if(o)o.hidden=s.value!=="__other";upd();});root.querySelector(`#zsq${ci}o`)?.addEventListener("input",upd);s?.addEventListener("input",upd);}
    root.querySelectorAll(".zf-ch").forEach(g=>g.querySelectorAll(".zf-ch-b").forEach(b=>b.addEventListener("click",()=>{g.querySelectorAll(".zf-ch-b").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",String(x===b));});g.querySelector("input").value=b.dataset.v;})));
    upd();
    C.loadMore(root,d,upd);
    const tr_=root.querySelector(".zsp-track");
    const go=k=>{if(!tr_)return;tr_.scrollTo({left:k*tr_.clientWidth,behavior:"smooth"});};
    root.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(+b.dataset.go)));
    if(tr_)tr_.addEventListener("scroll",()=>{const k=Math.round(tr_.scrollLeft/Math.max(1,tr_.clientWidth));const c=root.querySelector("#zsp-cnt");if(c)c.textContent=`${k+1} / ${media.length}`;
      root.querySelectorAll("[data-go]").forEach((b,i)=>b.classList.toggle("on",i===k));
      tr_.querySelectorAll("video").forEach((v,i)=>{if(i!==k)try{v.pause();}catch(_){}});},{passive:true});
    if(d.offer){const cd=root.querySelector("#zsp-cd");const tick=()=>{const s=left(d.offer.ends_at);if(!s){root.querySelector(".zsp-bar")?.remove();clearInterval(ZS._cd);return;}if(cd)cd.textContent=s;};clearInterval(ZS._cd);tick();ZS._cd=setInterval(tick,1000);}
    root.querySelector(".zfp-send").addEventListener("click",async ev=>{
      const err=root.querySelector(".zfp-err");err.hidden=true;
      const lines=Object.entries(q).filter(([,k])=>k>0).map(([id,k])=>({id,qty:k}));
      const extra=C.others(d.slug);
      if(!lines.length&&!extra.length){err.textContent=t("zs_p_pick_one");err.hidden=false;root.querySelector(".zsp-items")?.scrollIntoView({behavior:"smooth",block:"center"});return;}
      const answers={};let bad=null;
      fields.forEach((fd,i)=>{let v;if(fd.id==="city")v=cityVal();else{const el=root.querySelector("#zsq"+i);v=(el?.value||"").trim();}answers[fd.id]=v;
        const el=root.querySelector("#zsq"+i);el?.closest(".zfp-l")?.classList.remove("zfp-bad");
        if(fd.required&&!v&&!bad)bad=[fd,el];
        if(v&&fd.type==="phone"&&!/^\+?[0-9 ().\-]{6,30}$/.test(v)&&!bad)bad=[fd,el,t("zf_pub_bad_phone")];});
      if(bad){err.textContent=bad[2]||tr("zf_pub_missing",{f:bad[0].label});err.hidden=false;bad[1]?.closest(".zfp-l")?.classList.add("zfp-bad");bad[1]?.focus?.();return;}
      const b=ev.currentTarget;b.disabled=true;b.textContent=t("zf_pub_sending");
      try{
        const src=(new URLSearchParams(location.search).get("s")||"").slice(0,10);
        const body={answers,src:src||(document.referrer?"web":"direct"),hp:root.querySelector("#zsp-hp").value||null};
        const r=extra.length
          ?await fetch(`${API_BASE}/public/p/${encodeURIComponent(d.slug)}/cart`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...body,lines:lines.map(l=>({slug:d.slug,id:l.id,qty:l.qty})).concat(extra.map(l=>({slug:l.s,id:l.id,qty:l.q})))})})
          :await fetch(`${API_BASE}/public/p/${encodeURIComponent(d.slug)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...body,lines})});
        const j=await r.json().catch(()=>({}));
        if(!r.ok){const det=j&&j.detail;throw new Error(typeof det==="string"?det:Array.isArray(det)?t("zf_pub_check"):t("zf_pub_err"));}
        clearInterval(ZS._cd);
        C.clear();
        try{if(j.track)history.replaceState(null,"","/?suivi="+encodeURIComponent(j.track));else history.replaceState(null,"",location.pathname+"?sl="+encodeURIComponent(d.slug)+"&done=1");}catch(_){}
        try{window.zdRememberOrder&&window.zdRememberOrder(j,(d.company||{}).name||j.company||"");}catch(_){}
        j.offer=(j.lines||[]).map(l=>`${l.qty} × ${l.name}`).join(", ");
        F().renderThanks(root,j,d);
      }catch(x){err.textContent=x.message||t("zf_pub_err");err.hidden=false;b.disabled=false;b.textContent=t("zs_p_send");}
    });
  }
  function zsCart(d){
    const key="zd_cart_"+String(d.seller||d.company?.name||"x").replace(/[^A-Za-z0-9_-]/g,"").slice(0,40);
    let st={cur:d.currency,lines:[],at:Date.now()};
    try{const o=JSON.parse(localStorage.getItem(key)||"null");if(o&&Array.isArray(o.lines)&&o.cur===d.currency&&Date.now()-(o.at||0)<7*864e5)st=o;}catch(_){}
    st.lines=(st.lines||[]).filter(l=>l&&typeof l.s==="string"&&/^[a-z0-9-]{3,60}$/.test(l.s)&&typeof l.id==="string"&&l.id.length<=64&&Number(l.q)>0&&isFinite(Number(l.p))).map(l=>({...l,q:Math.min(99,Math.floor(Number(l.q))),p:Number(l.p),m:Math.min(99,Number(l.m)||99),n:String(l.n||"").slice(0,200)})).slice(0,20);
    const save=()=>{st.at=Date.now();try{if(st.lines.length)localStorage.setItem(key,JSON.stringify(st));else localStorage.removeItem(key);}catch(_){}};
    const C={lines:st.lines,more:null,filter:{q:"",cat:""}};
    C.others=slug=>st.lines.filter(l=>l.s!==slug);
    C.sync=(dd,q)=>{const keep=st.lines.filter(l=>l.s!==dd.slug);const now=(dd.items||[]).filter(it=>(q[it.id]||0)>0).map(it=>({s:dd.slug,id:it.id,n:it.name,t:dd.title,p:it.price,q:q[it.id],m:dd.show_stock&&it.stock!=null?it.stock:99}));
      st.lines=keep.concat(now).slice(0,20);C.lines=st.lines;save();};
    C.clear=()=>{st.lines=[];C.lines=[];save();};
    C.add=(l)=>{const ex=st.lines.find(x=>x.s===l.s&&x.id===l.id);if(ex)ex.q=Math.min(ex.m||99,ex.q+1);else{if(st.lines.length>=20)return false;st.lines.push({...l,q:1});}C.lines=st.lines;save();return true;};
    C.setQ=(s_,id,qq)=>{const ex=st.lines.find(x=>x.s===s_&&x.id===id);if(!ex)return;if(qq<=0)st.lines=st.lines.filter(x=>x!==ex);else ex.q=Math.min(ex.m||99,qq);C.lines=st.lines;save();};
    C.paint=(root,dd,upd)=>{
      const box=root.querySelector("#zsp-cart");if(!box)return;
      const ot=C.others(dd.slug);
      if(!ot.length){box.hidden=true;box.innerHTML="";}
      else{box.hidden=false;box.innerHTML=`<div class="zsp-cart-h">${IC("bag")}<b>${esc(t("zs_cart_also"))}</b></div>${ot.map(l=>`<div class="zsp-cl" data-s="${esc(l.s)}" data-id="${esc(l.id)}"><span class="zsp-cl-n">${esc(l.n)}<small>${esc(money(l.p,dd.currency))}</small></span><span class="zsp-q"><button type="button" data-cm="-1" aria-label="${esc(t("zs_p_less"))}">−</button><b>${l.q}</b><button type="button" data-cm="1" aria-label="${esc(t("zs_p_more"))}">+</button></span></div>`).join("")}<p class="zsp-cart-s">${esc(t("zs_cart_one"))}</p>`;
        box.querySelectorAll(".zsp-cl").forEach(row=>row.querySelectorAll("[data-cm]").forEach(b=>b.addEventListener("click",()=>{const l=st.lines.find(x=>x.s===row.dataset.s&&x.id===row.dataset.id);if(!l)return;C.setQ(l.s,l.id,l.q+Number(b.dataset.cm));upd();})));}
      C.paintMore(root,dd,upd);
    };
    C.paintMore=(root,dd,upd)=>{
      const sec=root.querySelector("#zsp-more");if(!sec||!C.more)return;
      const m=C.more;if(!(m.items||[]).length){sec.hidden=true;return;}
      sec.hidden=false;
      const fq=C.filter.q.trim().toLowerCase(),fc=C.filter.cat;
      const vis=m.items.filter(it=>(!fc||it.category===fc)&&(!fq||(it.title+" "+(it.products||[]).map(p=>p.name).join(" ")).toLowerCase().includes(fq)));
      const inCart=(it)=>st.lines.filter(l=>l.s===it.slug).reduce((a,l)=>a+l.q,0);
      if(!sec.dataset.built){
        sec.dataset.built="1";
        sec.innerHTML=`<h2 class="zsp-more-h">${esc(tr("zs_more_t",{c:(dd.company||{}).name||""}))}</h2>
          <div class="zsp-more-s"><input type="search" id="zsp-more-q" maxlength="60" placeholder="${esc(t("zs_more_search"))}" aria-label="${esc(t("zs_more_search"))}"></div>
          ${(m.categories||[]).length?`<div class="zsp-more-c" role="group"><button type="button" class="on" data-cat="">${esc(t("zs_more_all"))}</button>${m.categories.map(c=>`<button type="button" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}</div>`:""}
          <div class="zsp-grid" id="zsp-grid"></div><p class="zsp-more-none" id="zsp-more-none" hidden>${esc(t("zs_more_none"))}</p>`;
        const qi=sec.querySelector("#zsp-more-q");qi.addEventListener("input",()=>{C.filter.q=qi.value;C.paintMore(root,dd,upd);});
        sec.querySelectorAll("[data-cat]").forEach(b=>b.addEventListener("click",()=>{C.filter.cat=b.dataset.cat;sec.querySelectorAll("[data-cat]").forEach(x=>x.classList.toggle("on",x===b));C.paintMore(root,dd,upd);}));
      }
      const grid=sec.querySelector("#zsp-grid");
      grid.innerHTML=vis.map(it=>{const one=(it.products||[]).filter(p=>!p.soldout);const n=inCart(it);
        const btn=it.soldout?`<span class="zsp-g-out">${esc(t("zs_p_soldout"))}</span>`:(one.length===1&&(it.products||[]).length===1?`<button type="button" class="zsp-g-add${n?" in":""}" data-add="${esc(it.slug)}">${esc(n?tr("zs_more_in",{n}):t("zs_more_add"))}</button>`:`<button type="button" class="zsp-g-add${n?" in":""}" data-open="${esc(it.slug)}">${esc(n?tr("zs_more_in",{n}):t("zs_more_choose"))}</button>`);
        return `<div class="zsp-g${it.soldout?" out":""}"><button type="button" class="zsp-g-im" data-open="${esc(it.slug)}" aria-label="${esc(it.title)}">${it.cover?`<img src="${esc(apiRoot()+it.cover)}" alt="" loading="lazy">`:""}</button>
          <div class="zsp-g-b"><b>${esc(it.title)}</b><div><span class="zsp-pr">${esc(money(it.price,m.currency))}</span>${it.old_price?` <s>${esc(money(it.old_price,m.currency))}</s>`:""}</div>${btn}</div></div>`;}).join("");
      sec.querySelector("#zsp-more-none").hidden=vis.length>0;
      grid.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>{const it=m.items.find(x=>x.slug===b.dataset.add);if(!it)return;const p=(it.products||[]).find(x=>!x.soldout);if(!p)return;
        if(!C.add({s:it.slug,id:p.id,n:p.name,t:it.title,p:p.price,m:p.stock!=null?p.stock:99})){try{showToast(t("zs_cart_full"),"error");}catch(_){}return;}
        upd();try{showToast(tr("zs_cart_added",{n:p.name}),"success");}catch(_){}}));
      grid.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>{const u="/?sl="+encodeURIComponent(b.dataset.open);try{history.pushState(null,"",u);}catch(_){location.href=u;return;}window.scrollTo(0,0);pubBoot();}));
    };
    C.loadMore=async(root,dd,upd)=>{
      try{const r=await fetch(`${API_BASE}/public/p/${encodeURIComponent(dd.slug)}/more`);if(!r.ok)return;C.more=await r.json();}catch(_){return;}
      if(!document.body.contains(root))return;
      const valid=new Map();(C.more.items||[]).forEach(it=>(it.products||[]).forEach(p=>valid.set(it.slug+"|"+p.id,p)));
      st.lines=st.lines.filter(l=>l.s===dd.slug||(valid.has(l.s+"|"+l.id)&&!valid.get(l.s+"|"+l.id).soldout));
      st.lines.forEach(l=>{const p=valid.get(l.s+"|"+l.id);if(p&&l.s!==dd.slug){l.p=p.price;l.n=p.name;l.m=p.stock!=null?p.stock:99;l.q=Math.min(l.q,l.m||99);}});
      C.lines=st.lines;save();upd();
    };
    return C;
  }
  if(!window.__zsPop){window.__zsPop=1;window.addEventListener("popstate",()=>{const q=new URLSearchParams(location.search);if(q.get("sl"))pubBoot();else if(q.get("suivi")&&window.zfPublicBoot)window.zfPublicBoot();});}
  async function pubBoot(){
    const q=new URLSearchParams(location.search);const slug=q.get("sl");
    if(!slug)return false;
    ["auth-screen","landing","app-screen"].forEach(id=>{try{document.getElementById(id).style.display="none";}catch(_){}});
    document.documentElement.classList.add("zf-public");
    let root=document.getElementById("zf-pub");if(!root){root=document.createElement("div");root.id="zf-pub";document.body.appendChild(root);}
    root.innerHTML=`<div class="zfp zfp-sz-m"><main class="zfp-b zfp-center"><p class="zfp-d">${esc(t("loading"))}</p></main></div>`;
    try{
      const r=await fetch(`${API_BASE}/public/p/${encodeURIComponent(slug)}`);const d=await r.json();
      if(!r.ok)throw new Error((d&&typeof d.detail==="string"&&d.detail)||t("zf_pub_gone"));
      try{document.title=`${d.title} · ${d.company?.name||""}`;}catch(_){}
      ZS.pub=d;renderPub(root,d);
    }catch(e){root.innerHTML=`<div class="zfp zfp-sz-m"><main class="zfp-b zfp-center"><h1>${esc(t("zs_p_gone"))}</h1><p class="zfp-d">${esc(e.message)}</p></main></div>`;}
    return true;
  }
  if(typeof checkSectorPublicViews==="function"){
    const _c=checkSectorPublicViews;
    checkSectorPublicViews=async function(){if(await pubBoot())return true;return _c.apply(this,arguments);};
  }else{window.checkSectorPublicViews=async function(){return pubBoot();};}
  window.zsPubBoot=pubBoot;
  try{if(State.token&&State.tenant&&isPme()&&isMgr())loadLinks().catch(()=>{});}catch(_){}
})();
