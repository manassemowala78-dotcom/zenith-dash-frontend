(function(){
  const ZF={list:null,allowed:true,required:"Pro",currency:"USD",company:"",ed:null,tab:"call",orders:null,counts:{},sel:new Set(),q:"",count:0,hasForms:null,pub:null};
  window.ZFO=ZF;
  const SVG=(p,s)=>`<svg viewBox="0 0 24 24" width="${s||18}" height="${s||18}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC={
    phone:SVG('<path d="M6.5 4h3l1.5 4-2 1.2a10 10 0 0 0 5.8 5.8l1.2-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 6a2 2 0 0 1 2-2z"/>'),
    chat:SVG('<path d="M5 18.5V6.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9z"/>'),
    copy:SVG('<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>'),
    link:SVG('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    plus:SVG('<path d="M12 5v14M5 12h14"/>'),
    check:SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    x:SVG('<path d="M6 6l12 12M18 6L6 18"/>',20),
    clock:SVG('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    grip:SVG('<circle cx="9" cy="7" r="1"/><circle cx="15" cy="7" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="17" r="1"/><circle cx="15" cy="17" r="1"/>'),
    back:SVG('<path d="M14.5 6l-6 6 6 6"/>',22),
    eye:SVG('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',16),
    bag:SVG('<path d="M5.5 8h13l-1 12h-11zM9 8V6.5a3 3 0 0 1 6 0V8"/>'),
    form:SVG('<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>'),
    user:SVG('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>'),
    print:SVG('<path d="M7 8V4h10v4M7 17H5a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2"/><rect x="7" y="14" width="10" height="6" rx="1"/>'),
    truck:SVG('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>'),
    dots:SVG('<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/>',20),
    up:SVG('<path d="M6 14l6-6 6 6"/>',16),down:SVG('<path d="M6 10l6 6 6-6"/>',16),
    trash:SVG('<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>',16),
    shield:SVG('<path d="M12 3.5l7 3v5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5v-5z"/><path d="M9 12l2 2 4-4"/>',14),
    camera:SVG('<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',22),
    lock:SVG('<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',16),
    qr:SVG('<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>'),
    megaphone:SVG('<path d="M4 10v4h3l7 4V6L7 10zM17.5 9a4 4 0 0 1 0 6"/>')
  };
  function tr(k,v){let s=t(k);Object.entries(v||{}).forEach(([a,b])=>{s=s.split("{"+a+"}").join(b);});return s;}
  function isPme(){try{return !!(State.tenant&&State.tenant.account_type!=="client"&&(typeof sectorOf==="function"?sectorOf():State.tenant.sector)==="pme");}catch(_){return false;}}
  function money(a,c){try{return fmtMoney(a,c);}catch(_){return `${a} ${c||""}`;}}
  function digits(s){return String(s||"").replace(/\D/g,"");}
  function waLink(phone,text){let d=digits(phone);if(d.startsWith("00"))d=d.slice(2);return `https://wa.me/${d}${text?"?text="+encodeURIComponent(text):""}`;}
  function telLink(phone){return "tel:"+String(phone||"").replace(/[^\d+]/g,"");}
  function ago(iso){
    try{const d=parseServerDate(iso);const s=Math.max(0,(Date.now()-d.getTime())/1000);
      if(s<60)return t("zf_now");if(s<3600)return tr("zf_min_ago",{n:Math.floor(s/60)});if(s<86400)return tr("zf_h_ago",{n:Math.floor(s/3600)});
      return fmtDate(iso);}catch(_){return "";}
  }
  function dt(iso){try{const d=parseServerDate(iso);return `${fmtDate(iso)} · ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;}catch(_){return fmtDate(iso);}}
  function page(id){const el=ensureSectorPage(id);document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x===el));
    document.querySelectorAll(".nav-i").forEach(n=>n.classList.toggle("active",n.dataset.p===id));document.querySelectorAll(".bnav-item").forEach(n=>n.classList.toggle("active",n.dataset.bp===id));return el;}
  function head(title,sub,right){return `<div class="zf-head"><div class="zf-ht"><h1>${esc(title)}</h1>${sub?`<p>${esc(sub)}</p>`:""}</div>${right||""}</div>`;}
  function sheet(html,cls){
    closeSheet();
    const ov=document.createElement("div");ov.id="zf-sheet";ov.className="zf-ov";
    ov.innerHTML=`<div class="zf-sh ${cls||""}" role="dialog" aria-modal="true"><div class="zf-grab"></div>${html}</div>`;
    document.body.appendChild(ov);
    ov.addEventListener("click",e=>{if(e.target===ov)closeSheet();});
    ov.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",closeSheet));
    return ov;
  }
  function closeSheet(){document.getElementById("zf-sheet")?.remove();}
  function sw(on,attr){return `<button type="button" class="zf-sw${on?" on":""}" role="switch" aria-checked="${on?"true":"false"}" ${attr||""}><span></span></button>`;}
  async function copyText(s){
    try{await navigator.clipboard.writeText(s);return true;}catch(_){}
    try{const ta=document.createElement("textarea");ta.value=s;ta.setAttribute("readonly","");ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();const ok=document.execCommand("copy");ta.remove();return ok;}catch(_){return false;}
  }
  /* ════════ 1. MES FORMULAIRES ════════ */
  async function loadForms(){
    const d=await api("GET","/forms");
    ZF.list=d.forms;ZF.allowed=d.allowed;ZF.required=d.required;ZF.currency=d.currency||"USD";ZF.company=d.company||"";ZF.phone=d.phone||"";
    ZF.hasForms=d.forms.length>0;try{localStorage.setItem("zf_has",ZF.hasForms?"1":"0");}catch(_){}
    zfBnav();
    return d;
  }
  function kindLine(f){
    const n=(f.fields||[]).length;
    return f.kind==="product"?tr("zf_kind_product_n",{n}):tr("zf_kind_form_n",{n});
  }
  function formCard(f){
    const st=f.status==="active"?`<span class="zf-tag zf-ok">${esc(t("zf_online"))}</span>`:`<span class="zf-tag zf-mute">${esc(t("zf_paused"))}</span>`;
    const n=(f.stats&&f.stats.total)||0;
    return `<div class="zf-card" data-id="${esc(f.id)}">
      <div class="zf-card-top"><span class="zf-ico">${f.kind==="product"?IC.bag:f.template==="booking"?IC.clock:IC.form}</span><div class="zf-card-b"><b>${esc(f.title)}</b><small>${esc(kindLine(f))}</small></div>${st}
      <button type="button" class="zf-more" data-act="menu" aria-label="${esc(t("zf_more"))}">${IC.dots}</button></div>
      <div class="zf-linkbox"><span>${esc(f.link.replace(/^https?:\/\//,""))}</span><small>${esc(tr(n>1?"zf_sends_n":"zf_sends_1",{n}))} · ${IC.eye} ${esc(String(f.views||0))}</small></div>
      <div class="zf-row2"><button type="button" class="btn btn-o" data-act="copy">${IC.copy}<span>${esc(t("zf_copy"))}</span></button><button type="button" class="btn btn-o" data-act="share">${IC.link}<span>${esc(t("zf_share"))}</span></button></div></div>`;
  }
  async function pageForms(){
    const el=page("forms");
    if(!isPme()){el.innerHTML=head(t("zf_forms_t"))+`<div class="zf-empty">${esc(t("zf_pme_only"))}</div>`;return;}
    if(!ZF.list)el.innerHTML=head(t("zf_forms_t"),t("zf_forms_s"))+`<div class="zf-empty">${esc(t("loading"))}</div>`;
    try{await loadForms();}catch(e){el.innerHTML=head(t("zf_forms_t"))+`<div class="zf-empty">${esc(e.message)}</div>`;return;}
    const lock=!ZF.allowed?`<div class="zf-lockbar">${IC.lock}<span>${esc(tr("zf_need_plan",{p:ZF.required}))}</span><button type="button" class="btn btn-o btn-sm" data-act="plan">${esc(t("zf_see_plans"))}</button></div>`:"";
    el.innerHTML=`<div class="zf-wrap">${head(t("zf_forms_t"),t("zf_forms_s"))}${lock}
      ${ZF.list.length?`<div class="zf-list">${ZF.list.map(formCard).join("")}</div>`:`<div class="zf-empty zf-empty-big">${IC.form}<b>${esc(t("zf_none_t"))}</b><span>${esc(t("zf_none_s"))}</span></div>`}
      <div class="zf-sticky"><button type="button" class="btn btn-g zf-main" data-act="new">${IC.plus}<span>${esc(t("zf_new"))}</span></button></div></div>`;
    el.querySelector('[data-act="new"]').addEventListener("click",()=>{if(!ZF.allowed){window.zpfOpenLock?zpfOpenLock("order_forms"):navigate("billing");return;}chooseTemplate();});
    el.querySelector('[data-act="plan"]')?.addEventListener("click",()=>window.zpfOpenLock?zpfOpenLock("order_forms"):navigate("billing"));
    el.querySelectorAll(".zf-card").forEach(c=>{
      const f=ZF.list.find(x=>x.id===c.dataset.id);
      c.querySelector('[data-act="copy"]').addEventListener("click",async()=>{const ok=await copyText(f.link);showToast(ok?t("zf_copied"):f.link,ok?"success":"info");});
      c.querySelector('[data-act="share"]').addEventListener("click",()=>shareSheet(f));
      c.querySelector('[data-act="menu"]').addEventListener("click",ev=>formMenu(f,ev.currentTarget));
    });
  }
  function formMenu(f,btn){
    const acts=[["edit",t("zf_edit")],["orders",t("zf_see_orders")],["toggle",f.status==="active"?t("zf_pause"):t("zf_resume")],["preview",t("zf_preview")],["delete",t("zf_delete")]];
    const ov=sheet(`<div class="zf-sh-t">${esc(f.title)}</div>${acts.map(([k,l])=>`<button type="button" class="zf-mi${k==="delete"?" zf-danger":""}" data-k="${k}">${esc(l)}</button>`).join("")}<button type="button" class="btn btn-o zf-full" data-close>${esc(t("zf_cancel"))}</button>`,"zf-small");
    ov.querySelectorAll(".zf-mi").forEach(b=>b.addEventListener("click",async()=>{
      const k=b.dataset.k;closeSheet();
      if(k==="edit")editForm(f);
      else if(k==="orders"){ZF.tab=f.kind==="product"?"call":"requests";navigate("orders");}
      else if(k==="preview")window.open(f.link.replace(/\/f\//,"/?f="),"_blank","noopener");
      else if(k==="toggle"){try{await api("PATCH",`/forms/${f.id}/status`,{status:f.status==="active"?"paused":"active"});showToast(t("toast_updated"));pageForms();}catch(e){showToast(e.message,"error");}}
      else if(k==="delete"){if(!confirmBox(t("zf_delete_q")))return;try{await api("DELETE",`/forms/${f.id}`);showToast(t("zf_deleted"));pageForms();}catch(e){showToast(e.message,"error");}}
    }));
  }
  function confirmBox(msg){try{return window.confirm(msg);}catch(_){return true;}}
  /* ── Nouveau formulaire : point de départ ── */
  const TPL=[["product","bag"],["quote","form"],["booking","clock"],["signup","user"],["contact","chat"],["free","plus"]];
  function tplFields(k){
    const L=s=>t(s);
    const f=(id,label,type,req,opts)=>({id,label:L(label),type,required:!!req,options:(opts||[]).map(L)});
    const base=[f("name","zf_q_name","name",1),f("phone","zf_q_phone","phone",1)];
    if(k==="product")return [...base,f("city","zf_q_city","text",1),f("address","zf_q_address","textarea",1),f("note","zf_q_note","textarea",0)];
    if(k==="quote")return [...base,f("need","zf_q_need","textarea",1),f("city","zf_q_city","text",0)];
    if(k==="booking")return [...base,f("day","zf_q_day","date",1),f("hour","zf_q_hour","select",1,["zf_o_morning","zf_o_afternoon","zf_o_evening"]),f("note","zf_q_note","textarea",0)];
    if(k==="signup")return [...base,f("which","zf_q_which","text",1),f("count","zf_q_count","number",0)];
    if(k==="contact")return [...base,f("msg","zf_q_message","textarea",1)];
    return base;
  }
  function chooseTemplate(){
    const ov=sheet(`<div class="zf-sh-t">${esc(t("zf_new_t"))}</div><p class="zf-sh-s">${esc(t("zf_new_s"))}</p>
      ${TPL.map(([k,ic],i)=>`<button type="button" class="zf-opt${i===0?" on":""}" data-k="${k}"><span class="zf-opt-i">${IC[ic]||IC.form}</span><span class="zf-opt-b"><b>${esc(t("zf_tpl_"+k))}</b><small>${esc(t("zf_tpl_"+k+"_s"))}</small></span></button>`).join("")}
      <p class="zf-note">${esc(t("zf_tpl_note"))}</p><button type="button" class="btn btn-g zf-full" data-go>${esc(t("zf_continue"))}</button>`,"zf-tall");
    let sel="product";
    ov.querySelectorAll(".zf-opt").forEach(b=>b.addEventListener("click",()=>{sel=b.dataset.k;ov.querySelectorAll(".zf-opt").forEach(x=>x.classList.toggle("on",x===b));}));
    ov.querySelector("[data-go]").addEventListener("click",()=>{closeSheet();startEdit(null,sel);});
  }
  function startEdit(f,tpl){
    const kind=f?f.kind:(tpl==="product"?"product":"form");
    ZF.ed={id:f?f.id:null,step:kind==="product"?1:1,kind,template:f?f.template:tpl,title:f?f.title:(tpl&&tpl!=="product"&&tpl!=="free"?t("zf_tpl_"+tpl):""),
      description:f?f.description:"",product_id:f?f.product_id:"",currency:f?f.currency:ZF.currency,
      offers:f&&f.offers.length?f.offers.map(o=>({...o})):[{label:t("zf_offer_1"),qty:1,price:""}],
      delivery:f?{text:"",fee:0,free:"",...f.delivery}:{text:"",fee:0,free:""},
      fields:f?f.fields.map(x=>({...x,options:[...(x.options||[])]})):tplFields(tpl),size:f?f.size:"m",button:f?f.button:"",
      settings:f?{dup:true,block:true,autocancel:false,whatsapp:"",thanks:"",...f.settings}:{dup:true,block:true,autocancel:false,whatsapp:ZF.phone||"",thanks:""},
      slug:f?f.slug:"",status:f?f.status:"active",photos:f?f.photos.map((u,i)=>({url:API_BASE.replace(/\/v1$/,"")+u,id:f.photo_ids[i]})):[],newPhotos:[],products:null};
    navigate("formedit");
  }
  function editForm(f){startEdit(f,f.template);}
  function steps(n,total){return `<div class="zf-steps" aria-hidden="true">${Array.from({length:total},(_,i)=>`<span class="${i<n?"on":""}"></span>`).join("")}</div>`;}
  async function pageEdit(){
    const el=page("formedit");const E=ZF.ed;
    if(!E){navigate("forms");return;}
    const tot=3;
    const back=`<button type="button" class="zf-back" data-act="back" aria-label="${esc(t("zf_back"))}">${IC.back}</button>`;
    const stepLbl=`<span class="zf-stepn">${E.step}/${tot}</span>`;
    let body="";
    if(E.step===1){
      if(E.kind==="product"&&!E.products){try{const d=await api("GET","/stock/products?limit=500");E.products=Array.isArray(d)?d:(d.items||[]);}catch(_){E.products=[];}}
      const photos=[...E.photos.map((p,i)=>`<div class="zf-ph"><img src="${esc(p.url)}" alt=""><button type="button" data-delph="${i}" aria-label="${esc(t("zf_delete"))}">${IC.x}</button></div>`),
        ...E.newPhotos.map((p,i)=>`<div class="zf-ph"><img src="${esc(p.url)}" alt=""><button type="button" data-delnp="${i}" aria-label="${esc(t("zf_delete"))}">${IC.x}</button></div>`)].join("");
      body=`${head(E.kind==="product"?t("zf_s1_product"):t("zf_s1_form"),E.kind==="product"?t("zf_s1_product_s"):t("zf_s1_form_s"))}${steps(1,tot)}
        <label class="zf-l">${esc(t("zf_title"))}<input type="text" id="zf-title" maxlength="200" value="${esc(E.title)}" placeholder="${esc(E.kind==="product"?t("zf_title_ph_p"):t("zf_title_ph_f"))}"></label>
        <label class="zf-l">${esc(t("zf_desc"))}<textarea id="zf-desc" maxlength="2000" rows="2" placeholder="${esc(t("zf_desc_ph"))}">${esc(E.description)}</textarea></label>
        <div class="zf-l">${esc(tr("zf_photos",{n:5}))}<div class="zf-phs">${photos}${E.photos.length+E.newPhotos.length<5?`<label class="zf-ph zf-ph-add">${IC.camera}<input type="file" accept="image/jpeg,image/png,image/webp" id="zf-file" hidden multiple></label>`:""}</div></div>
        ${E.kind==="product"?`<label class="zf-l">${esc(t("zf_from_stock"))}<select id="zf-prod"><option value="">${esc(t("zf_no_stock"))}</option>${(E.products||[]).map(p=>`<option value="${esc(p.id)}"${p.id===E.product_id?" selected":""}>${esc(p.name)} · ${esc(tr("zf_in_stock",{n:p.stock_qty??0}))}</option>`).join("")}</select><small>${esc(t("zf_stock_hint"))}</small></label>
        <div class="zf-l">${esc(t("zf_prices"))}<div class="zf-offers">${E.offers.map((o,i)=>`<div class="zf-offer"><input type="text" data-o="label" data-i="${i}" maxlength="120" value="${esc(o.label)}" placeholder="${esc(t("zf_offer_ph"))}" aria-label="${esc(t("zf_offer_ph"))}"><input type="number" inputmode="numeric" min="1" step="1" data-o="qty" data-i="${i}" value="${esc(String(o.qty||1))}" aria-label="${esc(t("zf_qty"))}" title="${esc(t("zf_qty"))}"><input type="number" inputmode="decimal" min="0" step="any" data-o="price" data-i="${i}" value="${esc(String(o.price))}" placeholder="${esc(t("zf_price"))}" aria-label="${esc(t("zf_price"))}">${i>0?`<button type="button" class="zf-ic-btn" data-delo="${i}" aria-label="${esc(t("zf_delete"))}">${IC.trash}</button>`:""}</div>`).join("")}</div>
          ${E.offers.length<6?`<button type="button" class="zf-link" data-act="addoffer">${IC.plus}${esc(t("zf_add_offer"))}</button>`:""}</div>
        <label class="zf-l">${esc(t("zf_currency"))}<input type="text" id="zf-cur" maxlength="3" value="${esc(E.currency)}" style="text-transform:uppercase;max-width:110px"></label>
        <div class="zf-l">${esc(t("zf_delivery"))}<input type="text" id="zf-dtext" maxlength="300" value="${esc(E.delivery.text||"")}" placeholder="${esc(t("zf_delivery_ph"))}">
          <div class="zf-2"><label>${esc(t("zf_fee"))}<input type="number" min="0" step="any" id="zf-fee" value="${esc(String(E.delivery.fee||0))}"></label><label>${esc(t("zf_free_cities"))}<input type="text" id="zf-free" maxlength="300" value="${esc(E.delivery.free||"")}" placeholder="Kinshasa"></label></div>
          <small>${esc(t("zf_delivery_hint"))}</small></div>`:""}`;
    }else if(E.step===2){
      body=`${head(t("zf_s2"),t("zf_s2_s"))}${steps(2,tot)}
        <div class="zf-fields" id="zf-fields">${E.fields.map((f,i)=>fieldRow(f,i)).join("")}</div>
        <button type="button" class="btn btn-o zf-full" data-act="addq">${IC.plus}<span>${esc(t("zf_add_q"))}</span></button>
        <div class="zf-l" style="margin-top:14px">${esc(t("zf_size"))}<div class="zf-seg">${["s","m","l"].map(s=>`<button type="button" class="zf-sz-${s}${E.size===s?" on":""}" data-size="${s}" aria-pressed="${E.size===s}">${esc(t("zf_size_"+s))}</button>`).join("")}</div><small>${esc(t("zf_size_hint"))}</small></div>
        <label class="zf-l">${esc(t("zf_button_txt"))}<input type="text" id="zf-btn" maxlength="60" value="${esc(E.button)}" placeholder="${esc(E.kind==="product"?t("zf_pub_send_order"):t("zf_pub_send"))}"></label>
        <p class="zf-note">${esc(t("zf_fields_note"))}</p>`;
    }else{
      const base=(location.origin.includes("localhost")?"https://zenithdash.org":location.origin)+"/f/";
      body=`${head(t("zf_s3"),t("zf_s3_s"))}${steps(3,tot)}
        <div class="zf-l">${esc(t("zf_slug"))}<div class="zf-slug"><span>${esc(base.replace(/^https?:\/\//,""))}</span><input type="text" id="zf-slug" maxlength="60" value="${esc(E.slug)}" placeholder="${esc(t("zf_slug_auto"))}" autocapitalize="off" spellcheck="false"></div><small>${esc(t("zf_slug_hint"))}</small></div>
        <label class="zf-l">${esc(t("zf_wa"))}<input type="tel" id="zf-wa" maxlength="30" value="${esc(E.settings.whatsapp||"")}" placeholder="+243 …"><small>${esc(t("zf_wa_hint"))}</small></label>
        <label class="zf-l">${esc(t("zf_thanks"))}<input type="text" id="zf-thanks" maxlength="300" value="${esc(E.settings.thanks||"")}" placeholder="${esc(t("zf_thanks_ph"))}"></label>
        <div class="zf-l">${esc(t("zf_protect"))}
          <div class="zf-tg"><div><b>${esc(t("zf_dup"))}</b><small>${esc(t("zf_dup_s"))}</small></div>${sw(E.settings.dup,'data-set="dup"')}</div>
          <div class="zf-tg"><div><b>${esc(t("zf_block"))}</b><small>${esc(t("zf_block_s"))}</small></div>${sw(E.settings.block,'data-set="block"')}</div>
          <div class="zf-tg"><div><b>${esc(t("zf_auto"))}</b><small>${esc(t("zf_auto_s"))}</small></div>${sw(E.settings.autocancel,'data-set="autocancel"')}</div></div>
        <p class="zf-note">${esc(t("zf_bots_note"))}</p>`;
    }
    const mainLbl=E.step<3?t("zf_next"):(E.id?t("zf_save"):t("zf_publish"));
    el.innerHTML=`<div class="zf-wrap zf-edit"><div class="zf-topbar">${back}${stepLbl}</div>${body}
      <div class="zf-sticky zf-2b">${E.step===2?`<button type="button" class="btn btn-o" data-act="preview">${IC.eye}<span>${esc(t("zf_preview"))}</span></button>`:""}<button type="button" class="btn btn-g zf-main" data-act="next">${E.step===3?IC.link:""}<span>${esc(mainLbl)}</span></button></div></div>`;
    wireEdit(el);
  }
  function fieldRow(f,i){
    const fixed=f.type==="name"||f.type==="phone";
    const tl=t("zf_t_"+f.type);
    return `<div class="zf-fr" data-i="${i}"><span class="zf-grip" data-grip="${i}" aria-hidden="true">${IC.grip}</span>
      <div class="zf-fr-b" data-editq="${i}"><b>${esc(f.label)}${fixed?` <span class="zf-lk" title="${esc(t("zf_always"))}">${IC.lock}</span>`:""}</b><small>${esc(tl)}${f.options&&f.options.length?" · "+esc(f.options.slice(0,4).join(", "))+(f.options.length>4?"…":""):""}</small></div>
      <div class="zf-fr-a"><button type="button" class="zf-ic-btn" data-mv="-1" data-i="${i}" aria-label="${esc(t("zf_up"))}" ${i===0?"disabled":""}>${IC.up}</button><button type="button" class="zf-ic-btn" data-mv="1" data-i="${i}" aria-label="${esc(t("zf_down"))}">${IC.down}</button>
      <span class="zf-req">${esc(f.required?t("zf_required"):t("zf_optional"))}</span>${sw(f.required,`data-req="${i}" ${fixed?"disabled":""} aria-label="${esc(t("zf_required"))}"`)}</div></div>`;
  }
  function readStep(){
    const E=ZF.ed;const v=id=>document.getElementById(id);
    if(E.step===1){
      E.title=(v("zf-title")?.value||"").trim();E.description=(v("zf-desc")?.value||"").trim();
      if(E.kind==="product"){
        E.product_id=v("zf-prod")?.value||"";E.currency=((v("zf-cur")?.value||E.currency||"USD").trim().toUpperCase()).slice(0,3);
        document.querySelectorAll("[data-o]").forEach(inp=>{const o=E.offers[+inp.dataset.i];if(!o)return;const k=inp.dataset.o;o[k]=k==="label"?inp.value:inp.value===""?"":Number(inp.value);});
        E.delivery={text:(v("zf-dtext")?.value||"").trim(),fee:Number(v("zf-fee")?.value||0)||0,free:(v("zf-free")?.value||"").trim()};
      }
    }else if(E.step===2){E.button=(v("zf-btn")?.value||"").trim();}
    else{E.slug=(v("zf-slug")?.value||"").trim().toLowerCase();E.settings.whatsapp=(v("zf-wa")?.value||"").trim();E.settings.thanks=(v("zf-thanks")?.value||"").trim();}
  }
  function validStep(){
    const E=ZF.ed;
    if(E.step===1){
      if(E.title.length<2){showToast(t("zf_err_title"),"error");document.getElementById("zf-title")?.focus();return false;}
      if(E.kind==="product"){
        if(!E.offers.some(o=>Number(o.price)>0)){showToast(t("zf_err_price"),"error");return false;}
        if(E.offers.some(o=>!String(o.label||"").trim())){showToast(t("zf_err_offer"),"error");return false;}
        if(!/^[A-Z]{3}$/.test(E.currency)){showToast(t("zf_err_cur"),"error");return false;}
      }
    }
    if(E.step===3&&E.slug&&!/^[a-z0-9](?:[a-z0-9-]{1,58}[a-z0-9])$/.test(E.slug)){showToast(t("zf_err_slug"),"error");document.getElementById("zf-slug")?.focus();return false;}
    return true;
  }
  function wireEdit(el){
    const E=ZF.ed;
    el.querySelector('[data-act="back"]').addEventListener("click",()=>{readStep();if(E.step>1){E.step--;pageEdit();}else{if(confirmBox(t("zf_leave_q"))){ZF.ed=null;navigate("forms");}}});
    el.querySelector('[data-act="next"]').addEventListener("click",async ev=>{
      readStep();if(!validStep())return;
      if(E.step<3){E.step++;pageEdit();window.scrollTo(0,0);return;}
      ev.currentTarget.disabled=true;
      try{await saveForm();}catch(e){showToast(e.message,"error");}finally{ev.currentTarget&&(ev.currentTarget.disabled=false);}
    });
    el.querySelector('[data-act="preview"]')?.addEventListener("click",()=>{readStep();previewForm();});
    el.querySelector('[data-act="addoffer"]')?.addEventListener("click",()=>{readStep();E.offers.push({label:tr("zf_offer_n",{n:E.offers.length+1}),qty:E.offers.length+1,price:""});pageEdit();});
    el.querySelectorAll("[data-delo]").forEach(b=>b.addEventListener("click",()=>{readStep();E.offers.splice(+b.dataset.delo,1);pageEdit();}));
    el.querySelector("#zf-prod")?.addEventListener("change",ev=>{
      const p=(E.products||[]).find(x=>x.id===ev.target.value);readStep();
      if(p){if(!E.title)E.title=p.name;if(E.offers.length===1&&!Number(E.offers[0].price))E.offers[0].price=p.unit_price||"";if(p.currency)E.currency=p.currency;}
      pageEdit();
    });
    el.querySelector("#zf-file")?.addEventListener("change",async ev=>{
      readStep();
      const files=[...ev.target.files].slice(0,5-E.photos.length-E.newPhotos.length);
      for(const f of files){try{const blob=await shrink(f);E.newPhotos.push({blob,url:URL.createObjectURL(blob)});}catch(_){showToast(t("zf_err_photo"),"error");}}
      if(E.id)await flushPhotos();
      pageEdit();
    });
    el.querySelectorAll("[data-delnp]").forEach(b=>b.addEventListener("click",()=>{readStep();E.newPhotos.splice(+b.dataset.delnp,1);pageEdit();}));
    el.querySelectorAll("[data-delph]").forEach(b=>b.addEventListener("click",async()=>{readStep();const p=E.photos[+b.dataset.delph];
      try{await api("DELETE",`/forms/${E.id}/photos/${p.id}`);E.photos.splice(+b.dataset.delph,1);pageEdit();}catch(e){showToast(e.message,"error");}}));
    el.querySelectorAll("[data-req]").forEach(b=>b.addEventListener("click",()=>{if(b.disabled)return;const f=E.fields[+b.dataset.req];f.required=!f.required;pageEdit();}));
    el.querySelectorAll("[data-mv]").forEach(b=>b.addEventListener("click",()=>{const i=+b.dataset.i,j=i+(+b.dataset.mv);if(j<0||j>=E.fields.length)return;[E.fields[i],E.fields[j]]=[E.fields[j],E.fields[i]];pageEdit();}));
    el.querySelectorAll("[data-editq]").forEach(b=>b.addEventListener("click",()=>questionSheet(+b.dataset.editq)));
    el.querySelector('[data-act="addq"]')?.addEventListener("click",()=>{readStep();questionSheet(-1);});
    el.querySelectorAll("[data-size]").forEach(b=>b.addEventListener("click",()=>{readStep();E.size=b.dataset.size;pageEdit();}));
    el.querySelectorAll("[data-set]").forEach(b=>b.addEventListener("click",()=>{readStep();const k=b.dataset.set;E.settings[k]=!E.settings[k];pageEdit();}));
    wireDrag(el);
  }
  function wireDrag(el){
    const box=el.querySelector("#zf-fields");if(!box)return;
    box.querySelectorAll("[data-grip]").forEach(g=>{
      g.addEventListener("pointerdown",ev=>{
        ev.preventDefault();const E=ZF.ed;let from=+g.dataset.grip;const row=g.closest(".zf-fr");row.classList.add("zf-dragging");
        try{g.setPointerCapture(ev.pointerId);}catch(_){}
        const move=e=>{const rows=[...box.querySelectorAll(".zf-fr")];const y=e.clientY;
          for(const r of rows){const b=r.getBoundingClientRect();const to=+r.dataset.i;if(y>b.top&&y<b.bottom&&to!==from){const it=E.fields.splice(from,1)[0];E.fields.splice(to,0,it);
            const cur=rows[from];if(to>from)r.after(cur);else r.before(cur);[...box.querySelectorAll(".zf-fr")].forEach((x,k)=>x.dataset.i=k);from=to;break;}}};
        const up=()=>{g.removeEventListener("pointermove",move);g.removeEventListener("pointerup",up);g.removeEventListener("pointercancel",up);row.classList.remove("zf-dragging");pageEdit();};
        g.addEventListener("pointermove",move);g.addEventListener("pointerup",up);g.addEventListener("pointercancel",up);
      });
    });
  }
  const QTYPES=["text","textarea","number","select","choice","date"];
  function questionSheet(i){
    const E=ZF.ed;const isNew=i<0;
    const f=isNew?{id:"",label:"",type:"text",required:false,options:[]}:{...E.fields[i],options:[...(E.fields[i].options||[])]};
    const fixed=f.type==="name"||f.type==="phone";
    const render=()=>{
      const ov=sheet(`<div class="zf-sh-t">${esc(isNew?t("zf_new_q"):t("zf_edit_q"))}</div>
        <label class="zf-l">${esc(t("zf_q_label"))}<input type="text" id="zq-l" maxlength="100" value="${esc(f.label)}"></label>
        ${fixed?`<p class="zf-note">${esc(t("zf_always"))}</p>`:`<div class="zf-l">${esc(t("zf_q_type"))}${QTYPES.map(k=>`<button type="button" class="zf-opt zf-opt-sm${f.type===k?" on":""}" data-ty="${k}"><span class="zf-opt-b"><b>${esc(t("zf_t_"+k))}</b><small>${esc(t("zf_t_"+k+"_s"))}</small></span>${f.type===k?IC.check:""}</button>`).join("")}</div>
        ${f.type==="select"||f.type==="choice"?`<div class="zf-l">${esc(t("zf_q_opts"))}<div class="zf-chips">${f.options.map((o,k)=>`<span class="zf-chip">${esc(o)}<button type="button" data-delopt="${k}" aria-label="${esc(t("zf_delete"))}">${IC.x}</button></span>`).join("")}</div>
          <div class="zf-addopt"><input type="text" id="zq-o" maxlength="60" placeholder="${esc(t("zf_q_opt_ph"))}"><button type="button" class="btn btn-o btn-sm" data-act="addopt">${esc(t("zf_add"))}</button></div></div>`:""}
        <div class="zf-tg"><div><b>${esc(t("zf_required"))}</b></div>${sw(f.required,'data-act="req"')}</div>`}
        <button type="button" class="btn btn-g zf-full" data-act="ok">${esc(isNew?t("zf_add_to_form"):t("zf_save"))}</button>
        ${!isNew&&!fixed?`<button type="button" class="btn btn-o zf-full zf-danger" data-act="del">${esc(t("zf_delete_q_btn"))}</button>`:""}`,"zf-tall");
      const lab=ov.querySelector("#zq-l");
      const keep=()=>{f.label=lab.value;};
      ov.querySelectorAll("[data-ty]").forEach(b=>b.addEventListener("click",()=>{keep();f.type=b.dataset.ty;render();}));
      ov.querySelectorAll("[data-delopt]").forEach(b=>b.addEventListener("click",()=>{keep();f.options.splice(+b.dataset.delopt,1);render();}));
      const addOpt=()=>{keep();const o=ov.querySelector("#zq-o");const v=(o?.value||"").trim();if(v&&!f.options.includes(v)&&f.options.length<30){f.options.push(v.slice(0,60));render();setTimeout(()=>document.getElementById("zq-o")?.focus(),30);}};
      ov.querySelector('[data-act="addopt"]')?.addEventListener("click",addOpt);
      ov.querySelector("#zq-o")?.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();addOpt();}});
      ov.querySelector('[data-act="req"]')?.addEventListener("click",()=>{keep();f.required=!f.required;render();});
      ov.querySelector('[data-act="del"]')?.addEventListener("click",()=>{E.fields.splice(i,1);closeSheet();pageEdit();});
      ov.querySelector('[data-act="ok"]').addEventListener("click",()=>{
        keep();f.label=f.label.trim();
        if(f.label.length<1){showToast(t("zf_err_qlabel"),"error");return;}
        if((f.type==="select"||f.type==="choice")&&!f.options.length){showToast(t("zf_err_opts"),"error");return;}
        if(isNew){
          if(E.fields.length>=20){showToast(t("zf_err_max"),"error");return;}
          let base=(f.label.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")||"q").slice(0,14);
          let id=base,n=2;while(E.fields.some(x=>x.id===id)){id=(base+"_"+n++).slice(0,20);}
          f.id=id;E.fields.push(f);
        }else E.fields[i]=f;
        if(f.type!=="select"&&f.type!=="choice")f.options=[];
        closeSheet();pageEdit();
      });
      setTimeout(()=>lab?.focus(),40);
    };
    render();
  }
  async function shrink(file){
    const img=await new Promise((res,rej)=>{const u=URL.createObjectURL(file);const i=new Image();i.onload=()=>{URL.revokeObjectURL(u);res(i);};i.onerror=rej;i.src=u;});
    const max=1200;let w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)throw new Error("img");
    const k=Math.min(1,max/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);
    const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(img,0,0,w,h);
    for(const q of [0.82,0.7,0.58,0.45]){const b=await new Promise(r=>c.toBlob(r,"image/jpeg",q));if(b&&b.size<=580*1024)return b;}
    throw new Error("big");
  }
  async function flushPhotos(){
    const E=ZF.ed;if(!E.id)return;
    while(E.newPhotos.length){
      const p=E.newPhotos[0];const fd=new FormData();fd.append("file",p.blob,"photo.jpg");
      try{const r=await apiUpload(`/forms/${E.id}/photos`,fd);E.photos.push({url:API_BASE.replace(/\/v1$/,"")+r.url,id:r.id});}catch(e){showToast(e.message,"error");break;}
      E.newPhotos.shift();
    }
  }
  function payload(){
    const E=ZF.ed;
    return {kind:E.kind,template:E.template||null,title:E.title,description:E.description||"",slug:E.slug||null,product_id:E.product_id||null,currency:E.kind==="product"?E.currency:null,
      offers:E.kind==="product"?E.offers.map(o=>({label:String(o.label||"").trim()||"1",qty:Number(o.qty)||1,price:Number(o.price)||0})):[],
      delivery:{text:E.delivery.text||"",fee:Number(E.delivery.fee)||0,free:E.delivery.free||""},
      fields:E.fields.map(f=>({id:f.id,label:f.label,type:f.type,required:!!f.required,options:f.options||[]})),
      size:E.size,button:E.button||null,settings:{dup:!!E.settings.dup,block:!!E.settings.block,autocancel:!!E.settings.autocancel,whatsapp:E.settings.whatsapp||null,thanks:E.settings.thanks||""},status:E.status||"active"};
  }
  async function saveForm(){
    const E=ZF.ed;
    const r=E.id?await api("PUT",`/forms/${E.id}`,payload()):await api("POST","/forms",payload());
    E.id=r.id;await flushPhotos();
    showToast(E.id?t("zf_saved"):t("zf_published"));
    ZF.ed=null;await loadForms();
    navigate("forms");
    const f=ZF.list.find(x=>x.id===r.id)||r;
    setTimeout(()=>shareSheet(f),250);
  }
  function previewForm(){
    const E=ZF.ed;
    const fake={slug:"apercu",kind:E.kind,title:E.title||t("zf_untitled"),description:E.description,currency:E.currency,offers:E.kind==="product"?E.offers.map(o=>({...o,price:Number(o.price)||0})):[],
      delivery:E.delivery,fields:E.fields,size:E.size,button:E.button,photos:[...E.photos.map(p=>p.url),...E.newPhotos.map(p=>p.url)],company:{name:ZF.company},preview:true};
    const ov=document.createElement("div");ov.id="zf-prev";ov.className="zf-prev-ov";
    ov.innerHTML=`<div class="zf-prev-bar"><b>${esc(t("zf_preview"))}</b><button type="button" class="zpf-x" aria-label="${esc(t("mm_close"))}">${IC.x}</button></div><div class="zf-prev-in"></div>`;
    document.body.appendChild(ov);
    ov.querySelector(".zpf-x").addEventListener("click",()=>ov.remove());
    renderPublic(ov.querySelector(".zf-prev-in"),fake,true);
  }
  /* ── Partager : lien, réseaux, code QR ── */
  function shareSheet(f){
    const L=s=>f.link+(s?`?s=${s}`:"");
    const nets=[["wa","WhatsApp",IC.chat],["fb","Facebook",IC.link],["ms","Messenger",IC.chat],["tt","TikTok",IC.megaphone],["more",t("zf_others"),IC.dots]];
    const ov=sheet(`<div class="zf-sh-t">${esc(tr("zf_share_t",{t:f.title}))}</div>
      <div class="zf-bigl"><span>${esc(f.link.replace(/^https?:\/\//,""))}</span><button type="button" class="btn btn-g btn-sm" data-act="copy">${IC.copy}<span>${esc(t("zf_copy_s"))}</span></button></div>
      <div class="zf-copied" hidden>${IC.check}<span>${esc(t("zf_copied_paste"))}</span></div>
      <div class="zf-nets">${nets.map(([k,l,ic])=>`<button type="button" data-net="${k}"><span>${ic}</span>${esc(l)}</button>`).join("")}</div>
      <div class="zf-tiktok" hidden>${esc(t("zf_tiktok_tip"))}</div>
      <div class="zf-qr"><div class="zf-qr-img" id="zf-qr-img"></div><div><b>${esc(t("zf_qr"))}</b><small>${esc(t("zf_qr_s"))}</small><button type="button" class="zf-link" data-act="dlqr">${esc(t("zf_download"))}</button></div></div>
      ${f.stats&&f.stats.by_source&&Object.keys(f.stats.by_source).length?`<div class="zf-src">${Object.entries(f.stats.by_source).map(([k,n])=>`<span>${esc(t("zf_src_"+k))} · <b>${n}</b></span>`).join("")}</div>`:""}
      ${f.saleLinkId?`<button type="button" class="zf-link" data-act="refresh">${esc(t("zf_refresh_preview"))}</button>`:""}
      <button type="button" class="btn btn-o zf-full" data-close>${esc(t("zf_done"))}</button>`,"zf-tall");
    ov.querySelector('[data-act="refresh"]')?.addEventListener("click",async b=>{
      try{const r=await api("POST",`/sale-links/${f.saleLinkId}/refresh-preview`);showToast(r&&r.enabled?t("zf_refresh_ok"):t("zf_refresh_off"),r&&r.enabled?"info":"error");}catch(e){showToast(e.message,"error");}
    });
    const done=async(s,msg)=>{const ok=await copyText(L(s));const c=ov.querySelector(".zf-copied");if(c){c.hidden=false;c.querySelector("span").textContent=msg||t("zf_copied_paste");}if(!ok)showToast(L(s),"info");};
    ov.querySelector('[data-act="copy"]').addEventListener("click",()=>done(""));
    ov.querySelectorAll("[data-net]").forEach(b=>b.addEventListener("click",async()=>{
      const k=b.dataset.net;const txt=`${f.title} — ${L(k)}`;
      if(k==="wa")window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`,"_blank","noopener");
      else if(k==="fb")window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(L("fb"))}`,"_blank","noopener");
      else if(k==="ms"){await done("ms",t("zf_copied_ms"));try{if(navigator.share)await navigator.share({title:f.title,url:L("ms")});}catch(_){}}
      else if(k==="tt"){await done("tt",t("zf_copied_tt"));ov.querySelector(".zf-tiktok").hidden=false;}
      else{try{if(navigator.share){await navigator.share({title:f.title,text:f.title,url:L("")});return;}}catch(_){return;}await done("");}
    }));
    try{const q=qrcode(0,"M");q.addData(L("qr"));q.make();ov.querySelector("#zf-qr-img").innerHTML=q.createSvgTag({cellSize:3,margin:2,scalable:true});}catch(_){}
    ov.querySelector('[data-act="dlqr"]').addEventListener("click",()=>{
      try{const q=qrcode(0,"M");q.addData(L("qr"));q.make();const n=q.getModuleCount(),cs=16,m=4,sz=(n+m*2)*cs;
        const c=document.createElement("canvas");c.width=sz;c.height=sz+60;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.fillStyle="#111";
        for(let r=0;r<n;r++)for(let cc=0;cc<n;cc++)if(q.isDark(r,cc))x.fillRect((cc+m)*cs,(r+m)*cs,cs,cs);
        x.font="bold 26px sans-serif";x.textAlign="center";x.fillText(f.link.replace(/^https?:\/\//,""),sz/2,sz+38);
        const a=document.createElement("a");a.download=`qr-${f.slug}.png`;a.href=c.toDataURL("image/png");document.body.appendChild(a);a.click();a.remove();}catch(e){showToast(e.message||"QR","error");}
    });
  }
  /* ════════ 2. COMMANDES REÇUES ════════ */
  const ZLUNDO='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/></svg>';
  async function zlAssignSheet(o){
    let list=[];try{list=(await api("GET","/couriers")).couriers||[];}catch(e){showToast(e.message,"error");return;}
    const avail=list.filter(c=>c.status!=="disabled");
    const body=avail.length?avail.map(c=>`<button type="button" class="zf-opt" data-c="${esc(c.id)}"><span class="zf-opt-b"><b>${esc(c.name)}</b><small>${esc(c.phone)}${c.en_route?` · ${esc(t("zl_en_route"))}`:c.status==="invited"?` · ${esc(t("zl_st_invited"))}`:""}</small></span></button>`).join(""):`<div class="zf-empty">${esc(t("zl_none_yet"))}</div>`;
    const ov=sheet(`<div class="zf-sh-t">${esc(t("zl_assign"))}</div><p class="zf-sh-s">${esc(t("zl_assign_s"))}</p>${body}
      ${o.courier?`<button type="button" class="zf-link zf-danger" data-zl-unassign>${esc(t("zl_unassign"))}</button>`:""}
      <button type="button" class="btn btn-o zf-full" data-zl-managecour>${esc(t("zl_manage"))}</button>
      <button type="button" class="btn btn-o zf-full" data-back>${esc(t("zf_cancel"))}</button>`);
    ov.querySelector("[data-back]").addEventListener("click",()=>openOrder(o.id));
    ov.querySelector("[data-zl-managecour]").addEventListener("click",()=>{closeSheet();navigate("couriers");});
    ov.querySelector("[data-zl-unassign]")?.addEventListener("click",async()=>{try{await api("POST",`/orders/${o.id}/unassign`);showToast(t("zl_unassigned"));closeSheet();refreshAfter();}catch(e){showToast(e.message,"error");}});
    ov.querySelectorAll("[data-c]").forEach(b=>b.addEventListener("click",async()=>{b.disabled=true;try{await api("POST",`/orders/${o.id}/assign`,{courier_id:b.dataset.c});showToast(t("zl_assigned_ok"));closeSheet();refreshAfter();}catch(e){b.disabled=false;showToast(e.message,"error");}}));
  }
  const TABS=[["all","zf_tab_all"],["call","zf_tab_call"],["requests","zf_tab_requests"],["callback","zf_tab_callback"],["confirmed","zf_tab_confirmed"],["shipping","zf_tab_shipping"],["done","zf_tab_done"],["closed","zf_tab_closed"]];
  function statusTag(o){
    if(o.status==="new")return o.duplicate_of?`<span class="zf-tag zf-bad">${esc(t("zf_st_dup"))}</span>`:`<span class="zf-tag zf-ok">${esc(t("zf_st_new"))}</span>`;
    if(o.status==="no_answer")return `<span class="zf-tag zf-warn">${esc(tr("zf_st_noans",{n:(o.attempts||[]).length}))}</span>`;
    if(o.status==="callback")return `<span class="zf-tag zf-info">${esc(tr("zf_st_cb",{d:o.callback_at?dt(o.callback_at):""}))}</span>`;
    return `<span class="zf-tag zf-${o.status==="cancelled"||o.status==="returned"?"bad":o.status==="delivered"?"ok":"info"}">${esc(t("zf_st_"+o.status))}</span>`;
  }
  function ansOf(o,ids){const a=(o.answers||[]).find(x=>ids.includes(x.id)||ids.includes(x.type));return a?a.value:"";}
  function orderLine(o){
    const city=ansOf(o,["city","ville"]);
    const parts=[];if(city)parts.push(city);parts.push(o.form_title+(o.offer?` · ${o.offer}`:""));
    return parts.join(" · ");
  }
  function waMsg(o){return tr(o.kind==="product"?"zf_wa_msg_order":"zf_wa_msg_req",{n:o.name,num:o.number,t:o.form_title,c:ZF.company||State.tenant?.company_name||""});}
  function orderCard(o,selMode){
    const price=o.kind==="product"?`<b class="zf-price">${esc(money(o.total,o.currency))}</b>${o.delivery_fee?`<small>${esc(tr("zf_incl_fee",{f:money(o.delivery_fee,o.currency)}))}</small>`:""}`:"";
    const need=o.kind!=="product"?(o.answers||[]).filter(a=>!["name","phone"].includes(a.type)).slice(0,1).map(a=>`<div class="zf-oc-need">${esc(a.label)} · ${esc(a.value)}</div>`).join(""):"";
    return `<div class="zf-oc${ZF.sel.has(o.id)?" sel":""}" data-id="${esc(o.id)}">
      <div class="zf-oc-top">${selMode?`<span class="zf-ck${ZF.sel.has(o.id)?" on":""}">${IC.check}</span>`:""}<b>${esc(o.name)}</b><small>${esc(ago(o.created_at))}</small></div>
      <div class="zf-oc-l">${esc(orderLine(o))}</div>${need}
      <div class="zf-oc-m">${price}<span class="zf-sp"></span>${statusTag(o)}</div>
      ${o.duplicate_of&&o.status==="new"?`<div class="zf-oc-dup">${esc(t("zf_dup_line"))}</div>`:""}
      <div class="zf-oc-src">${esc(tr("zf_from_form",{t:o.form_title}))} · ${esc(t("zf_src_"+(o.source||"direct")))}</div>
      ${selMode?"":`<div class="zf-row2"><a class="btn btn-g zf-call" href="${esc(telLink(o.phone))}" data-stop="1">${IC.phone}<span>${esc(t("zf_call"))}</span></a><a class="btn btn-o" href="${esc(waLink(o.phone,waMsg(o)))}" target="_blank" rel="noopener" data-stop="1">${IC.chat}<span>WhatsApp</span></a></div>`}</div>`;
  }
  async function loadOrders(){
    const d=await api("GET",`/orders?tab=${encodeURIComponent(ZF.tab)}${ZF.q?`&q=${encodeURIComponent(ZF.q)}`:""}`);
    ZF.orders=d.items;ZF.counts=d.counts||{};ZF.ocur=d.currency;
    return d;
  }
  async function pageOrders(){
    const el=page("orders");
    if(!isPme()){el.innerHTML=head(t("zf_orders_t"))+`<div class="zf-empty">${esc(t("zf_pme_only"))}</div>`;return;}
    if(!ZF.orders)el.innerHTML=head(t("zf_orders_t"),t("zf_orders_s"))+`<div class="zf-empty">${esc(t("loading"))}</div>`;
    try{await loadOrders();if(ZF.list==null)loadForms().catch(()=>{});}catch(e){el.innerHTML=head(t("zf_orders_t"))+`<div class="zf-empty">${esc(e.message)}</div>`;return;}
    const selMode=ZF.tab==="confirmed"&&ZF.selMode;
    const right=`<div class="zf-hbtns"><button type="button" class="zf-hb" data-act="print" aria-label="${esc(t("zf_print"))}" title="${esc(t("zf_print"))}">${IC.print}</button><button type="button" class="zf-hb" data-act="forms" aria-label="${esc(t("zf_forms_t"))}" title="${esc(t("zf_forms_t"))}">${IC.form}</button></div>`;
    const tabs=`<div class="zf-tabs" role="tablist">${TABS.map(([k,l])=>`<button type="button" role="tab" aria-selected="${ZF.tab===k}" class="${ZF.tab===k?"on":""}" data-tab="${k}">${esc(t(l))}${ZF.counts[k]?` <b>${ZF.counts[k]}</b>`:""}</button>`).join("")}</div>`;
    const empty=`<div class="zf-empty zf-empty-big">${IC.bag}<b>${esc(t("zf_no_orders"))}</b><span>${esc(t(ZF.list&&ZF.list.length?"zf_no_orders_s":"zf_no_orders_s0"))}</span>${ZF.list&&!ZF.list.length?`<button type="button" class="btn btn-g" data-act="forms">${esc(t("zf_new"))}</button>`:""}</div>`;
    el.innerHTML=`<div class="zf-wrap">${head(t("zf_orders_t"),t("zf_orders_s"),right)}${tabs}
      <div class="zf-search"><input type="search" id="zf-q" value="${esc(ZF.q)}" placeholder="${esc(t("zf_search"))}" aria-label="${esc(t("zf_search"))}"></div>
      ${ZF.tab==="confirmed"&&ZF.orders.length?`<div class="zf-selbar">${selMode?`<button type="button" class="zf-link" data-act="all">${esc(t("zf_select_all"))}</button><span>${esc(tr("zf_selected",{n:ZF.sel.size}))}</span><button type="button" class="btn btn-g btn-sm" data-act="doprint" ${ZF.sel.size?"":"disabled"}>${IC.print}<span>${esc(t("zf_print"))}</span></button><button type="button" class="zf-link" data-act="cancelsel">${esc(t("zf_cancel"))}</button>`:`<button type="button" class="btn btn-o btn-sm" data-act="selmode">${IC.print}<span>${esc(t("zf_choose_print"))}</span></button>`}</div>`:""}
      <div class="zf-olist">${ZF.orders.length?ZF.orders.map(o=>orderCard(o,selMode)).join(""):empty}</div></div>`;
    el.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{ZF.tab=b.dataset.tab;ZF.selMode=false;ZF.sel.clear();pageOrders();}));
    requestAnimationFrame(()=>{const _tb=el.querySelector(".zf-tabs"),_on=_tb&&_tb.querySelector("button.on");if(_tb&&_on){const cr=_tb.getBoundingClientRect(),br=_on.getBoundingClientRect();_tb.scrollLeft+=(br.left-cr.left)-(cr.width-br.width)/2;}});
    el.querySelectorAll('[data-act="forms"]').forEach(b=>b.addEventListener("click",()=>navigate("forms")));
    el.querySelector('[data-act="print"]').addEventListener("click",()=>{ZF.tab="confirmed";ZF.selMode=true;ZF.sel.clear();pageOrders();});
    el.querySelector('[data-act="selmode"]')?.addEventListener("click",()=>{ZF.selMode=true;ZF.sel.clear();pageOrders();});
    el.querySelector('[data-act="cancelsel"]')?.addEventListener("click",()=>{ZF.selMode=false;ZF.sel.clear();pageOrders();});
    el.querySelector('[data-act="all"]')?.addEventListener("click",()=>{if(ZF.sel.size===ZF.orders.length)ZF.sel.clear();else ZF.orders.forEach(o=>ZF.sel.add(o.id));pageOrders();});
    el.querySelector('[data-act="doprint"]')?.addEventListener("click",()=>printSheet([...ZF.sel]));
    let qt=null;el.querySelector("#zf-q").addEventListener("input",ev=>{clearTimeout(qt);qt=setTimeout(()=>{ZF.q=ev.target.value.trim();pageOrders().then(()=>{const q=document.getElementById("zf-q");if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length);}});},350);});
    el.querySelectorAll(".zf-oc").forEach(c=>c.addEventListener("click",ev=>{
      if(ev.target.closest("[data-stop]"))return;
      const id=c.dataset.id;
      if(selMode){if(ZF.sel.has(id))ZF.sel.delete(id);else ZF.sel.add(id);pageOrders();return;}
      openOrder(id);
    }));
  }
  async function openOrder(id){
    let o;try{o=await api("GET",`/orders/${encodeURIComponent(id)}`);}catch(e){showToast(e.message,"error");return;}
    const editable=["new","no_answer","callback","confirmed"].includes(o.status);
    const open=["new","no_answer","callback"].includes(o.status);
    const kv=o.answers.filter(a=>a.type!=="name"&&a.type!=="phone").map(a=>`<div class="zf-kv"><span>${esc(a.label)}</span><b>${esc(a.value)}</b>${editable?`<button type="button" class="zf-link" data-fix="${esc(a.id)}">${esc(t("zf_fix"))}</button>`:""}</div>`).join("");
    const missing=editable?o.fields.filter(fd=>!["name","phone"].includes(fd.type)&&!o.answers.some(a=>a.id===fd.id)).map(fd=>`<div class="zf-kv zf-kv-m"><span>${esc(fd.label)}</span><b>—</b><button type="button" class="zf-link" data-fix="${esc(fd.id)}">${esc(t("zf_fix"))}</button></div>`).join(""):"";
    const offer=o.kind==="product"?`<div class="zf-kv"><span>${esc(t("zf_product"))}</span><b>${esc(o.form_title)}${o.offer?` · ${esc(o.offer)}`:""}</b>${editable&&o.offers.length>1&&o.status!=="confirmed"?`<button type="button" class="zf-link" data-fix="__offer">${esc(t("zf_fix"))}</button>`:""}</div>
      <div class="zf-kv"><span>${esc(t("zf_to_collect"))}</span><b>${esc(money(o.total,o.currency))}</b>${o.delivery_fee?`<small>${esc(tr("zf_incl_fee",{f:money(o.delivery_fee,o.currency)}))}</small>`:""}</div>`:"";
    const res=(k,ic,cls,l,s)=>`<button type="button" class="zf-res zf-${cls}" data-res="${k}"><span class="zf-res-i">${ic}</span><span class="zf-res-b"><b>${esc(l)}</b><small>${esc(s)}</small></span></button>`;
    const n=(o.attempts||[]).length;
    const results=open?`<div class="zf-sec-t">${esc(t("zf_call_result"))}</div>
      ${res("confirmed",IC.check,"ok",t("zf_r_confirmed"),o.kind==="product"?t("zf_r_confirmed_s"):t("zf_r_confirmed_s2"))}
      ${res("no_answer",IC.phone,"warn",t("zf_r_noans"),tr("zf_r_noans_s",{n:n+1}))}
      ${res("callback",IC.clock,"info",t("zf_r_cb"),t("zf_r_cb_s"))}
      ${res("cancelled",IC.x,"bad",t("zf_r_cancel"),t("zf_r_cancel_s"))}`:"";
    const flow=o.status==="confirmed"?`<div class="zf-sec-t">${esc(t("zf_next_step"))}</div><div class="zf-row2"><button type="button" class="btn btn-o" data-st="shipping">${IC.truck}<span>${esc(t("zf_to_shipping"))}</span></button><button type="button" class="btn btn-o" data-print1>${IC.print}<span>${esc(t("zf_print"))}</span></button></div>
        <button type="button" class="btn btn-o zf-full zf-danger" data-res="cancelled">${esc(t("zf_r_cancel"))}</button>`
      :o.status==="shipping"?`<div class="zf-sec-t">${esc(t("zf_back_from_delivery"))}</div><div class="zf-row2"><button type="button" class="btn btn-g" data-st="delivered">${IC.check}<span>${esc(t("zf_st_delivered"))}</span></button><button type="button" class="btn btn-o" data-st="returned">${esc(t("zf_st_returned"))}</button></div><button type="button" class="btn btn-o zf-full" data-print1>${IC.print}<span>${esc(t("zf_print"))}</span></button>`:"";
    const hist=(o.history||[]).slice().reverse().slice(0,12).map(h=>`<li><b>${esc(t("zf_h_"+h.k)||h.k)}</b><small>${esc(dt(h.at))}${h.by?` · ${esc(h.by)}`:""}</small></li>`).join("");
    const ov=sheet(`<div class="zf-oh"><div><div class="zf-sh-t">${esc(o.number)} · ${esc(o.name)}</div><p class="zf-sh-s">${esc(tr("zf_received",{d:dt(o.created_at)}))} · ${esc(o.form_title)} · ${esc(t("zf_src_"+(o.source||"direct")))}</p></div><button type="button" class="zpf-x" data-close aria-label="${esc(t("mm_close"))}">${IC.x}</button></div>
      <div class="zf-row2"><a class="btn btn-g zf-call" href="${esc(telLink(o.phone))}">${IC.phone}<span>${esc(o.phone)}</span></a><a class="btn btn-o" href="${esc(waLink(o.phone,waMsg(o)))}" target="_blank" rel="noopener">${IC.chat}<span>WhatsApp</span></a></div>
      ${o.duplicate?`<div class="zf-warnbox">${esc(tr("zf_dup_of",{n:o.duplicate.number,d:dt(o.duplicate.created_at)}))}</div>`:""}
      ${o.blocked?`<div class="zf-warnbox">${esc(t("zf_is_blocked"))}</div>`:""}
      <div class="zf-kvs"><div class="zf-kv"><span>${esc(t("zf_name"))}</span><b>${esc(o.name)}</b>${editable?`<button type="button" class="zf-link" data-fix="__name">${esc(t("zf_fix"))}</button>`:""}</div>${offer}${kv}${missing}</div>
      ${o.status==="cancelled"&&o.cancel_reason?`<div class="zf-note">${esc(t("zf_reason"))} : ${esc(t("zf_reason_"+String(o.cancel_reason).split(":")[0]))}</div>`:""}
      ${results}${flow}
      ${(o.status==="confirmed"||o.status==="shipping")?`<div class="zf-sec-t">${esc(t("zl_delivery"))}</div><div class="zl-assign-box">${o.courier?`<div class="zl-assigned">${IC.truck}<div class="zl-as-t"><b>${esc(o.courier.name)}</b><small>${esc(t(o.courier.state==="en_route"?"zl_st_en_route":"zl_st_assigned"))}</small></div><button type="button" class="zf-link" data-zl-assign>${esc(t("zl_change"))}</button></div>`:`<button type="button" class="btn btn-o zf-full" data-zl-assign>${IC.truck}<span>${esc(t("zl_assign"))}</span></button>`}</div>`:""}
      ${o.dest&&(o.dest.geo||o.dest.text)&&!["cancelled","returned","delivered"].includes(o.status)?`<div class="zf-sec-t">${esc(t("zr_dest_t"))}</div>${o.dest.geo?`<p class="zf-sh-s" style="margin:0 0 4px">${esc(t("zr_client_pos"))}${o.dest.geo.acc?` (± ${Math.round(o.dest.geo.acc)} m)`:""}</p>`:""}<div data-zr-order></div>`:""}
      ${(o.status==="cancelled"||o.status==="returned")?`<button type="button" class="btn btn-g zf-full" data-zl-reopen><span class="zl-ic">${ZLUNDO}</span><span>${esc(t("zf_reopen"))}</span></button>`:""}
      ${o.status==="delivered"&&o.invoice_id?`<div class="zf-okbox">${IC.check}<span>${esc(t("zf_invoice_done"))}</span></div>`:""}
      <details class="zf-hist"><summary>${esc(t("zf_history"))}</summary><ul>${hist}</ul></details>
      <button type="button" class="zf-link ${o.blocked?"":"zf-danger"}" data-act="block">${esc(o.blocked?t("zf_unblock"):t("zf_block_num"))}</button>`,"zf-tall");
    const zrEl=ov.querySelector("[data-zr-order]");
    if(zrEl&&typeof window.zrMount==="function")window.zrMount(zrEl,{dest:o.dest,live:o.status==="confirmed"||o.status==="shipping",fetch:()=>api("GET",`/orders/${encodeURIComponent(o.id)}/route`)});
    ov.querySelectorAll("[data-res]").forEach(b=>b.addEventListener("click",()=>resultFlow(o,b.dataset.res)));
    ov.querySelectorAll("[data-st]").forEach(b=>b.addEventListener("click",async()=>{
      b.disabled=true;
      try{const r=await api("POST",`/orders/${o.id}/status`,{status:b.dataset.st});showToast(t("zf_st_"+b.dataset.st));if(r.warning)setTimeout(()=>showToast(tr("zf_invoice_fail",{w:r.warning}),"error"),400);closeSheet();refreshAfter();}
      catch(e){b.disabled=false;showToast(e.message,"error");}
    }));
    ov.querySelectorAll("[data-print1]").forEach(b=>b.addEventListener("click",()=>{closeSheet();printSheet([o.id]);}));
    ov.querySelector("[data-zl-assign]")?.addEventListener("click",()=>zlAssignSheet(o));
    ov.querySelector("[data-zl-reopen]")?.addEventListener("click",async b=>{
      if(!confirmBox(t("zf_reopen_q")))return;
      try{await api("POST",`/orders/${o.id}/reopen`);showToast(t("zf_reopened"));closeSheet();refreshAfter();}catch(e){showToast(e.message,"error");}
    });
    ov.querySelectorAll("[data-fix]").forEach(b=>b.addEventListener("click",()=>fixSheet(o,b.dataset.fix)));
    ov.querySelector('[data-act="block"]').addEventListener("click",async()=>{
      try{if(o.blocked)await api("POST","/orders-blocked/remove",{phone:o.phone});else{if(!confirmBox(t("zf_block_q")))return;await api("POST","/orders-blocked",{phone:o.phone,label:o.name});}
        showToast(o.blocked?t("zf_unblocked"):t("zf_blocked"));openOrder(o.id);}catch(e){showToast(e.message,"error");}
    });
  }
  function refreshAfter(){if(document.getElementById("page-orders")?.classList.contains("active"))pageOrders();zfCount();}
  function fixSheet(o,key){
    let html="";
    if(key==="__offer")html=`<div class="zf-l">${esc(t("zf_product"))}${o.offers.map((of,i)=>`<button type="button" class="zf-opt zf-opt-sm${of.label===o.offer?" on":""}" data-of="${i}"><span class="zf-opt-b"><b>${esc(of.label)}</b><small>${esc(money(of.price,o.currency))}</small></span></button>`).join("")}</div>`;
    else if(key==="__name")html=`<label class="zf-l">${esc(t("zf_name"))}<input type="text" id="zx" maxlength="120" value="${esc(o.name)}"></label><label class="zf-l">${esc(t("zf_phone"))}<input type="tel" id="zxp" maxlength="30" value="${esc(o.phone)}"></label>`;
    else{
      const fd=o.fields.find(x=>x.id===key);if(!fd)return;
      const cur=(o.answers.find(a=>a.id===key)||{}).value||"";
      html=`<label class="zf-l">${esc(fd.label)}${fieldInput(fd,cur,"zx")}</label>`;
    }
    const ov=sheet(`<div class="zf-sh-t">${esc(t("zf_fix_t"))}</div>${html}<button type="button" class="btn btn-g zf-full" data-act="ok">${esc(t("zf_save"))}</button><button type="button" class="btn btn-o zf-full" data-back>${esc(t("zf_cancel"))}</button>`);
    ov.querySelector("[data-back]").addEventListener("click",()=>openOrder(o.id));
    let offer=null;
    ov.querySelectorAll("[data-of]").forEach(b=>b.addEventListener("click",()=>{offer=+b.dataset.of;ov.querySelectorAll("[data-of]").forEach(x=>x.classList.toggle("on",x===b));}));
    ov.querySelectorAll(".zf-ch-b").forEach(b=>b.addEventListener("click",()=>{ov.querySelectorAll(".zf-ch-b").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",String(x===b));});const h=ov.querySelector("#zx");if(h)h.value=b.dataset.v;}));
    ov.querySelector('[data-act="ok"]').addEventListener("click",async()=>{
      let body={};
      if(key==="__offer"){if(offer==null){openOrder(o.id);return;}body={offer};}
      else if(key==="__name")body={name:ov.querySelector("#zx").value.trim(),phone:ov.querySelector("#zxp").value.trim()};
      else body={answers:{[key]:ov.querySelector("#zx").value}};
      try{await api("PATCH",`/orders/${o.id}`,body);showToast(t("toast_updated"));openOrder(o.id);refreshAfter();}catch(e){showToast(e.message,"error");}
    });
  }
  function resultFlow(o,k){
    if(k==="callback"){
      const d=new Date(Date.now()+3600e3);const pad=n=>String(n).padStart(2,"0");
      const v=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
      const ov=sheet(`<div class="zf-sh-t">${esc(t("zf_r_cb"))}</div><label class="zf-l">${esc(t("zf_cb_when"))}<input type="datetime-local" id="zcb" value="${v}"></label><button type="button" class="btn btn-g zf-full" data-act="ok">${esc(t("zf_save"))}</button><button type="button" class="btn btn-o zf-full" data-back>${esc(t("zf_cancel"))}</button>`);
      ov.querySelector("[data-back]").addEventListener("click",()=>openOrder(o.id));
      ov.querySelector('[data-act="ok"]').addEventListener("click",()=>{const x=ov.querySelector("#zcb").value;if(!x){showToast(t("zf_cb_when"),"error");return;}sendResult(o,{result:"callback",callback_at:new Date(x).toISOString()});});
      return;
    }
    if(k==="cancelled"){
      const rs=["changed_mind","wrong_number","too_expensive","duplicate","other"];
      const ov=sheet(`<div class="zf-sh-t">${esc(t("zf_r_cancel"))}</div><div class="zf-l">${esc(t("zf_reason"))}${rs.map((r,i)=>`<button type="button" class="zf-opt zf-opt-sm${i===0?" on":""}" data-r="${r}"><span class="zf-opt-b"><b>${esc(t("zf_reason_"+r))}</b></span></button>`).join("")}</div><input type="text" id="zrn" maxlength="180" placeholder="${esc(t("zf_reason_note"))}" hidden><button type="button" class="btn btn-g zf-full zf-danger-bg" data-act="ok">${esc(t("zf_r_cancel"))}</button><button type="button" class="btn btn-o zf-full" data-back>${esc(t("zf_cancel"))}</button>`);
      let r="changed_mind";
      ov.querySelectorAll("[data-r]").forEach(b=>b.addEventListener("click",()=>{r=b.dataset.r;ov.querySelectorAll("[data-r]").forEach(x=>x.classList.toggle("on",x===b));ov.querySelector("#zrn").hidden=r!=="other";}));
      ov.querySelector("[data-back]").addEventListener("click",()=>openOrder(o.id));
      ov.querySelector('[data-act="ok"]').addEventListener("click",()=>sendResult(o,{result:"cancelled",reason:r,note:ov.querySelector("#zrn").value.trim()||null}));
      return;
    }
    sendResult(o,{result:k});
  }
  async function sendResult(o,body){
    try{const r=await api("POST",`/orders/${o.id}/result`,body);showToast(t("zf_h_"+r.status)||t("toast_updated"));closeSheet();refreshAfter();
      if(r.status==="confirmed"&&o.kind==="product")setTimeout(()=>openOrder(o.id),300);}
    catch(e){showToast(e.message,"error");}
  }
  /* ── Impression : étiquettes, bons, feuille du livreur ── */
  function printSheet(ids){
    if(!ids.length){showToast(t("zf_select_first"),"error");return;}
    const kinds=[["labels",t("zf_p_labels"),t("zf_p_labels_s")],["notes",t("zf_p_notes"),t("zf_p_notes_s")],["sheet",t("zf_p_sheet"),t("zf_p_sheet_s")]];
    const ov=sheet(`<div class="zf-sh-t">${esc(t("zf_print"))}</div><p class="zf-sh-s">${esc(tr("zf_p_count",{n:ids.length}))}</p>
      ${kinds.map(([k,l,s],i)=>`<button type="button" class="zf-opt${i===0?" on":""}" data-k="${k}"><span class="zf-opt-b"><b>${esc(l)}</b><small>${esc(s)}</small></span></button>`).join("")}
      <div class="zf-row2"><button type="button" class="btn btn-o" data-act="csv">${esc(t("zf_p_excel"))}</button><button type="button" class="btn btn-o" data-act="pdf">${esc(t("zf_p_pdf"))}</button></div>
      <button type="button" class="btn btn-g zf-full" data-act="go">${IC.print}<span>${esc(t("zf_print"))}</span></button>
      <p class="zf-note">${esc(t("zf_p_note"))}</p>`,"zf-tall");
    let kind="labels";
    ov.querySelectorAll("[data-k]").forEach(b=>b.addEventListener("click",()=>{kind=b.dataset.k;ov.querySelectorAll("[data-k]").forEach(x=>x.classList.toggle("on",x===b));}));
    const run=async(asPdf)=>{let d;try{d=await api("POST","/orders/print-data",{ids});}catch(e){showToast(e.message,"error");return;}
      doPrint(kind,d);closeSheet();
      const conf=d.items.filter(x=>x.status==="confirmed").map(x=>x.id);
      if(conf.length){try{await api("POST","/orders/ship",{ids:conf});}catch(_){}}
      ZF.selMode=false;ZF.sel.clear();refreshAfter();};
    ov.querySelector('[data-act="go"]').addEventListener("click",()=>run(false));
    ov.querySelector('[data-act="pdf"]').addEventListener("click",()=>{showToast(t("zf_p_pdf_tip"),"info");run(true);});
    ov.querySelector('[data-act="csv"]').addEventListener("click",async()=>{let d;try{d=await api("POST","/orders/print-data",{ids});}catch(e){showToast(e.message,"error");return;}csv(d);});
  }
  function addrOf(o){return (o.answers||[]).filter(a=>!["name","phone"].includes(a.type)&&!["note","msg","message"].includes(a.id)).map(a=>a.value).join(" · ");}
  function doPrint(kind,d){
    const co=d.company||{};const items=d.items||[];
    let html="";
    if(kind==="labels")html=`<div class="zfp-labels">${items.map(o=>`<div class="zfp-label"><div class="zfp-lh"><b>${esc(co.name||"")}</b><b>${esc(o.number)}</b></div>
      <div class="zfp-lb"><div><b>${esc(o.name)}</b><br><b>${esc(o.phone)}</b><br>${esc(addrOf(o))}<br><span>${esc(o.form_title)}${o.offer?` × ${esc(o.offer)}`:""}</span></div><div class="zfp-qr">${qrSvg(o.number)}</div></div>
      ${o.kind==="product"?`<div class="zfp-cash"><b>${esc(t("zf_p_collect"))}</b><b>${esc(money(o.total,o.currency))}</b></div>`:""}</div>`).join("")}</div>`;
    else if(kind==="notes")html=items.map(o=>`<div class="zfp-note"><div class="zfp-nh"><div><h2>${esc(co.name||"")}</h2><div>${esc(d.phone||"")}</div></div><div><h2>${esc(t("zf_p_note_t"))}</h2><div>${esc(o.number)} · ${esc(dt(o.created_at))}</div></div></div>
      <table><tr><th>${esc(t("zf_name"))}</th><td>${esc(o.name)}</td></tr><tr><th>${esc(t("zf_phone"))}</th><td>${esc(o.phone)}</td></tr>${(o.answers||[]).filter(a=>!["name","phone"].includes(a.type)).map(a=>`<tr><th>${esc(a.label)}</th><td>${esc(a.value)}</td></tr>`).join("")}
      <tr><th>${esc(t("zf_product"))}</th><td>${esc(o.form_title)}${o.offer?` · ${esc(o.offer)}`:""}</td></tr>${o.kind==="product"?`<tr><th>${esc(t("zf_p_collect"))}</th><td><b>${esc(money(o.total,o.currency))}</b></td></tr>`:""}</table>
      <div class="zfp-sign"><div>${esc(t("zf_p_sign_c"))}</div><div>${esc(t("zf_p_sign_d"))}</div></div></div>`).join("");
    else{
      const tot={};items.forEach(o=>{if(o.kind==="product")tot[o.currency]=(tot[o.currency]||0)+(o.total||0);});
      html=`<div class="zfp-sheet"><h2>${esc(t("zf_p_sheet"))} · ${esc(co.name||"")}</h2><div>${esc(fmtDate(new Date().toISOString()))}</div>
      <table><thead><tr><th>#</th><th>${esc(t("zf_name"))}</th><th>${esc(t("zf_phone"))}</th><th>${esc(t("zf_p_addr"))}</th><th>${esc(t("zf_product"))}</th><th>${esc(t("zf_p_collect"))}</th><th>${esc(t("zf_p_ok"))}</th></tr></thead>
      <tbody>${items.map(o=>`<tr><td>${esc(o.number)}</td><td>${esc(o.name)}</td><td>${esc(o.phone)}</td><td>${esc(addrOf(o))}</td><td>${esc(o.form_title)}${o.offer?` · ${esc(o.offer)}`:""}</td><td>${o.kind==="product"?esc(money(o.total,o.currency)):""}</td><td></td></tr>`).join("")}</tbody></table>
      <div class="zfp-tot">${esc(t("zf_p_total"))} : ${Object.entries(tot).map(([c,v])=>esc(money(v,c))).join(" + ")||"—"}</div></div>`;
    }
    let box=document.getElementById("zf-print");if(!box){box=document.createElement("div");box.id="zf-print";document.body.appendChild(box);}
    box.innerHTML=html;document.body.classList.add("zf-printing");
    setTimeout(()=>{try{window.print();}finally{setTimeout(()=>{document.body.classList.remove("zf-printing");},500);}},80);
  }
  function qrSvg(s){try{const q=qrcode(0,"L");q.addData(String(s));q.make();return q.createSvgTag({cellSize:2,margin:0,scalable:true});}catch(_){return "";}}
  function csv(d){
    const rows=[["N°","Nom","Téléphone","Adresse","Produit","Offre","À encaisser","Devise","Statut","Date"]];
    (d.items||[]).forEach(o=>rows.push([o.number,o.name,o.phone,addrOf(o),o.form_title,o.offer||"",o.kind==="product"?o.total:"",o.currency,t("zf_st_"+o.status),dt(o.created_at)]));
    const s="﻿"+rows.map(r=>r.map(v=>{let x=String(v??"");if(/^[=+\-@\t\r]/.test(x))x="'"+x;return `"${x.replace(/"/g,'""')}"`;}).join(";")).join("\r\n");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([s],{type:"text/csv;charset=utf-8"}));a.download=`livraisons-${new Date().toISOString().slice(0,10)}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);
  }
  /* ════════ 3. PAGE PUBLIQUE : LE FORMULAIRE OUVERT PAR LE LIEN (SANS COMPTE) ════════ */
  function fieldInput(fd,val,id,big){
    const req=fd.required?" required":"";
    const v=esc(val||"");
    if(fd.type==="textarea")return `<textarea id="${id}" maxlength="1000" rows="${big?4:3}"${req}>${v}</textarea>`;
    if(fd.type==="number")return `<input id="${id}" type="text" inputmode="decimal" maxlength="20" value="${v}"${req}>`;
    if(fd.type==="date")return `<input id="${id}" type="date" value="${v}"${req}>`;
    if(fd.type==="phone")return `<input id="${id}" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" value="${v}" placeholder="+243 …"${req}>`;
    if(fd.type==="name")return `<input id="${id}" type="text" autocomplete="name" maxlength="120" value="${v}"${req}>`;
    if(fd.type==="select")return `<select id="${id}"${req}><option value="">${esc(t("zf_pub_choose"))}</option>${(fd.options||[]).map(o=>`<option${o===val?" selected":""}>${esc(o)}</option>`).join("")}</select>`;
    if(fd.type==="choice")return `<div class="zf-ch" role="group"><input type="hidden" id="${id}" value="${v}">${(fd.options||[]).map(o=>`<button type="button" class="zf-ch-b${o===val?" on":""}" data-v="${esc(o)}" aria-pressed="${o===val}">${esc(o)}</button>`).join("")}</div>`;
    return `<input id="${id}" type="text" maxlength="200" value="${v}"${req}>`;
  }
  function apiRoot(){return API_BASE.replace(/\/v1$/,"");}
  function renderPublic(root,d,preview){
    const sz=d.size||"m";
    const offers=d.offers||[];let off=0;
    const photos=(d.photos||[]).map(u=>/^https?:|^blob:/.test(u)?u:apiRoot()+u);
    const co=d.company||{};
    const color=/^#[0-9a-fA-F]{6}$/.test(co.brand_color||"")?co.brand_color:"#2F6B4F";
    const btnTxt=d.button||(d.kind==="product"?t("zf_pub_send_order"):t("zf_pub_send"));
    root.innerHTML=`<div class="zfp zfp-sz-${sz}" style="--zfc:${esc(color)}">
      <header class="zfp-h">${co.logo_url?`<img src="${esc(co.logo_url)}" alt="" class="zfp-logo">`:`<span class="zfp-ini">${esc((co.name||"?").trim().charAt(0).toUpperCase())}</span>`}<div><b>${esc(co.name||"")}</b>${co.address?`<small>${esc(co.address)}</small>`:""}</div></header>
      ${photos.length?`<div class="zfp-photos">${photos.map(u=>`<img src="${esc(u)}" alt="" loading="lazy">`).join("")}</div>${photos.length>1?`<div class="zfp-dots">${photos.map((_,i)=>`<span class="${i===0?"on":""}"></span>`).join("")}</div>`:""}`:""}
      <main class="zfp-b"><h1>${esc(d.title)}</h1>${d.description?`<p class="zfp-d">${esc(d.description)}</p>`:""}
        ${d.kind==="product"&&offers.length?`<div class="zfp-price" id="zfp-price"></div><div class="zfp-sub">${esc(t("zf_pub_cod"))}${d.delivery&&d.delivery.text?` · ${esc(d.delivery.text)}`:""}</div>
          ${offers.length>1?`<div class="zfp-offers">${offers.map((o,i)=>`<button type="button" class="zfp-off${i===0?" on":""}" data-off="${i}" aria-pressed="${i===0}">${esc(o.label)}<b>${esc(money(o.price,d.currency))}</b></button>`).join("")}</div>`:""}`:""}
        <form class="zfp-f" novalidate>${(d.fields||[]).map((fd,i)=>`<label class="zfp-l" for="zfq${i}"><span>${esc(fd.label)}${fd.required?' <i class="zfp-req">*</i>':` <em>${esc(t("zf_pub_optional"))}</em>`}</span>${fieldInput(fd,"","zfq"+i,sz==="l")}</label>`).join("")}
          <input type="text" name="website" id="zfp-hp" tabindex="-1" autocomplete="off" class="zfp-hp" aria-hidden="true">
          ${d.kind==="product"&&!preview?`<div data-zr-geo-slot></div>`:""}<div class="zfp-err" role="alert" hidden></div></form></main>
      <footer class="zfp-foot">${d.kind==="product"?`<div class="zfp-tot"><span>${esc(t("zf_pub_total"))}</span><b id="zfp-total"></b></div>`:""}
        <button type="button" class="zfp-send">${esc(btnTxt)}</button><small>${IC.shield}<span>${esc(d.kind==="product"?t("zf_pub_will_call"):tr("zf_pub_privacy",{c:co.name||""}))}</span></small></footer></div>`;
    const feeFor=()=>{const del=d.delivery||{};const fee=Number(del.fee||0);if(!fee)return 0;const free=String(del.free||"").split(/[,;\n]/).map(x=>x.trim().toLowerCase()).filter(Boolean);
      const ci=(d.fields||[]).findIndex(f=>["city","ville"].includes(f.id));const v=ci>=0?(root.querySelector("#zfq"+ci)?.value||"").trim().toLowerCase():"";return free.length&&v&&free.includes(v)?0:fee;};
    const upd=()=>{if(d.kind!=="product"||!offers.length)return;const o=offers[off];const fee=feeFor();
      const p=root.querySelector("#zfp-price");if(p)p.textContent=money(o.price,d.currency);
      const tt=root.querySelector("#zfp-total");if(tt)tt.textContent=money(Number(o.price)+fee,d.currency)+(fee?` (${tr("zf_incl_fee",{f:money(fee,d.currency)})})`:"");};
    upd();
    root.querySelectorAll("[data-off]").forEach(b=>b.addEventListener("click",()=>{off=+b.dataset.off;root.querySelectorAll("[data-off]").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",String(x===b));});upd();}));
    root.querySelectorAll(".zf-ch").forEach(g=>g.querySelectorAll(".zf-ch-b").forEach(b=>b.addEventListener("click",()=>{g.querySelectorAll(".zf-ch-b").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",String(x===b));});g.querySelector("input").value=b.dataset.v;})));
    root.querySelectorAll("select,input").forEach(x=>x.addEventListener("change",upd));
    const ph=root.querySelector(".zfp-photos");
    if(ph)ph.addEventListener("scroll",()=>{const i=Math.round(ph.scrollLeft/Math.max(1,ph.clientWidth));root.querySelectorAll(".zfp-dots span").forEach((s,k)=>s.classList.toggle("on",k===i));},{passive:true});
    let zrGeo=null;
    const zrSlot=root.querySelector("[data-zr-geo-slot]");if(zrSlot&&typeof window.zrGeoButton==="function")window.zrGeoButton(zrSlot,g=>{zrGeo=g;});
    root.querySelector(".zfp-send").addEventListener("click",async ev=>{
      const err=root.querySelector(".zfp-err");err.hidden=true;
      const answers={};let bad=null;
      (d.fields||[]).forEach((fd,i)=>{const el=root.querySelector("#zfq"+i);const v=(el?.value||"").trim();answers[fd.id]=v;
        el?.closest(".zfp-l")?.classList.remove("zfp-bad");
        if(fd.required&&!v&&!bad)bad=[fd,el];
        if(v&&fd.type==="phone"&&!/^\+?[0-9 ().\-]{6,30}$/.test(v)&&!bad)bad=[fd,el,t("zf_pub_bad_phone")];});
      if(bad){err.textContent=bad[2]||tr("zf_pub_missing",{f:bad[0].label});err.hidden=false;bad[1]?.closest(".zfp-l")?.classList.add("zfp-bad");bad[1]?.focus?.();return;}
      if(preview){showToast(t("zf_preview_ok"),"info");return;}
      const b=ev.currentTarget;b.disabled=true;b.textContent=t("zf_pub_sending");
      try{
        const src=(new URLSearchParams(location.search).get("s")||"").slice(0,10);
        const r=await fetch(`${API_BASE}/public/f/${encodeURIComponent(d.slug)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...(zrGeo?{geo:zrGeo}:{}),answers,offer:d.kind==="product"?off:null,src:src||(document.referrer?"web":"direct"),hp:root.querySelector("#zfp-hp").value||null})});
        const j=await r.json().catch(()=>({}));
        if(!r.ok){const det=j&&j.detail;throw new Error(typeof det==="string"?det:Array.isArray(det)?t("zf_pub_check"):t("zf_pub_err"));}
        try{if(j.track)history.replaceState(null,"","/?suivi="+encodeURIComponent(j.track));else history.replaceState(null,"",location.pathname+"?f="+encodeURIComponent(d.slug)+"&done=1");}catch(_){}
        try{window.zdRememberOrder&&window.zdRememberOrder(j,(d.company||{}).name||j.company||"");}catch(_){}
        renderThanks(root,j,d);
      }catch(e){err.textContent=e.message||t("zf_pub_err");err.hidden=false;b.disabled=false;b.textContent=btnTxt;}
    });
  }
  function renderThanks(root,j,d){
    const co=d.company||{};const color=/^#[0-9a-fA-F]{6}$/.test(co.brand_color||"")?co.brand_color:"#2F6B4F";
    const track=`${location.origin}/?suivi=${encodeURIComponent(j.track)}`;
    root.innerHTML=`<div class="zfp zfp-sz-m zfp-thanks" style="--zfc:${esc(color)}"><header class="zfp-h"><div><b>${esc(co.name||j.company||"")}</b></div></header>
      <main class="zfp-b zfp-center"><div class="zfp-ok">${SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>',38)}</div>
      <h1>${esc(tr(j.kind==="product"?"zf_pub_thanks_o":"zf_pub_thanks_r",{n:String(j.name||"").split(" ")[0]}))}</h1>
      <p class="zfp-d">${esc(j.thanks||tr(j.kind==="product"?"zf_pub_call_you":"zf_pub_call_you2",{p:j.phone}))}</p>
      <div class="zfp-recap"><div><span>${esc(t(j.kind==="product"?"zf_pub_order":"zf_pub_request"))}</span><b>${esc(j.number)}</b></div><div><span>${esc(t("zf_product"))}</span><b>${esc(j.title)}${j.offer?` · ${esc(j.offer)}`:""}</b></div>
        ${j.kind==="product"?`<div class="zfp-recap-t"><span>${esc(t("zf_pub_to_pay"))}</span><b>${esc(money(j.total,j.currency))}</b></div>`:""}</div>
      ${j.whatsapp_url?`<a class="zfp-send zfp-a" href="${esc(j.whatsapp_url)}" target="_blank" rel="noopener">${IC.chat}<span>${esc(t("zf_pub_wa"))}</span></a>`:""}
      <a class="zfp-link" href="${esc(track)}">${esc(t("zf_pub_track"))}</a></main></div>`;
    window.scrollTo(0,0);
  }
  async function renderTrack(root,token){
    try{const r=await fetch(`${API_BASE}/public/track/${encodeURIComponent(token)}`);const j=await r.json();if(!r.ok)throw new Error(j.detail||t("zf_pub_err"));
      const steps=["received","confirmed","shipping","delivered"];const cur=j.step==="cancelled"?-1:steps.indexOf(j.step);
      root.innerHTML=`<div class="zfp zfp-sz-m"><header class="zfp-h"><div><b>${esc(j.company)}</b></div></header><main class="zfp-b"><h1>${esc(tr("zf_trk_t",{n:j.number}))}</h1><p class="zfp-d">${esc(j.title)}${j.offer?` · ${esc(j.offer)}`:""}</p>
        ${cur<0?`<div class="zfp-cancel">${esc(t("zf_trk_cancelled"))}</div>`:`<ol class="zfp-track">${steps.map((s,i)=>`<li class="${i<=cur?"on":""}"><span></span><b>${esc(t("zf_trk_"+s))}</b></li>`).join("")}</ol>`}
        <div id="zfp-live"></div>
        ${j.kind==="product"?`<div class="zfp-recap"><div class="zfp-recap-t"><span>${esc(t("zf_pub_to_pay"))}</span><b>${esc(money(j.total,j.currency))}</b></div></div>`:""}</main></div>`;
      if(j.step==="shipping")zlTrackLive(token);
    }catch(e){root.innerHTML=`<div class="zfp zfp-sz-m"><main class="zfp-b zfp-center"><h1>${esc(t("zf_pub_gone"))}</h1><p class="zfp-d">${esc(e.message)}</p></main></div>`;}
  }
  let _zlMap=null,_zlMk=null,_zlLeaflet=null,_zlTimer=null;
  function zlLoadLeaflet(){
    if(_zlLeaflet!==null)return _zlLeaflet;
    _zlLeaflet=new Promise((res)=>{
      try{
        const css=document.createElement("link");css.rel="stylesheet";css.href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css";document.head.appendChild(css);
        const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js";
        s.onload=()=>res(window.L||null);s.onerror=()=>res(null);document.head.appendChild(s);
        setTimeout(()=>res(window.L||null),6000);
      }catch(_){res(null);}
    });
    return _zlLeaflet;
  }
  async function zlTrackLive(token){
    const slot=document.getElementById("zfp-live");if(!slot)return;
    const poll=async()=>{
      let j;try{const r=await fetch(`${API_BASE}/public/track/${encodeURIComponent(token)}/live`);j=await r.json();}catch(_){return;}
      if(!document.getElementById("zfp-live"))return;
      if(!j||!j.active){if(j&&j.step&&j.step!=="shipping"){if(_zlTimer)clearInterval(_zlTimer);renderTrack(document.getElementById("zf-pub"),token);}return;}
      const name=j.courier||"";const upd=tr("zl_updated",{s:zlAgo(j.at)});
      if(!slot.dataset.on&&j.dest&&(j.dest.geo||j.dest.text)&&typeof window.zrMount==="function"){
        slot.dataset.on="zr";
        slot.innerHTML=`<div class="zfp-live-h">${IC.truck}<b>${esc(tr("zl_trk_enroute",{n:name||t("zl_the_courier")}))}</b></div><div id="zfp-zr"></div><p class="zfp-live-s" id="zfp-live-s">${esc(upd)}</p>`;
        window.zrMount(document.getElementById("zfp-zr"),{dest:j.dest,every:12000,nav:false,fetch:async()=>{const r=await fetch(`${API_BASE}/public/track/${encodeURIComponent(token)}/route`);return r.ok?r.json():null;}});
        return;
      }
      if(slot.dataset.on==="zr"){const s=document.getElementById("zfp-live-s");if(s)s.textContent=upd;return;}
      if(!slot.dataset.on){
        slot.dataset.on="1";
        slot.innerHTML=`<div class="zfp-live-h">${IC.truck}<b>${esc(tr("zl_trk_enroute",{n:name||t("zl_the_courier")}))}</b></div><div id="zfp-map" class="zfp-map"></div><p class="zfp-live-s" id="zfp-live-s">${esc(upd)}</p>`;
        const L=await zlLoadLeaflet();
        if(L&&document.getElementById("zfp-map")){
          try{_zlMap=L.map("zfp-map",{zoomControl:true,attributionControl:true}).setView([j.lat,j.lng],14);
            L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(_zlMap);
            _zlMk=L.circleMarker([j.lat,j.lng],{radius:9,color:"#2E6B45",fillColor:"#2E6B45",fillOpacity:.9}).addTo(_zlMap);
          }catch(_){document.getElementById("zfp-map").style.display="none";}
        }else if(document.getElementById("zfp-map")){document.getElementById("zfp-map").style.display="none";}
      }else{
        const s=document.getElementById("zfp-live-s");if(s)s.textContent=upd;
        try{if(_zlMap&&_zlMk){_zlMk.setLatLng([j.lat,j.lng]);_zlMap.panTo([j.lat,j.lng]);}}catch(_){}
      }
    };
    await poll();
    if(_zlTimer)clearInterval(_zlTimer);
    _zlTimer=setInterval(poll,12000);
  }
  function zlAgo(iso){try{const s=Math.max(0,Math.round((Date.now()-new Date(iso).getTime())/1000));return s<60?tr("zl_s_ago",{n:s}):tr("zl_min_ago",{n:Math.round(s/60)});}catch(_){return"";}}
  async function publicBoot(){
    const q=new URLSearchParams(location.search);const slug=q.get("f"),track=q.get("suivi");
    if(!slug&&!track)return false;
    try{document.getElementById("auth-screen").style.display="none";}catch(_){}
    try{document.getElementById("landing").style.display="none";}catch(_){}
    try{document.getElementById("app-screen").style.display="none";}catch(_){}
    document.documentElement.classList.add("zf-public");
    let root=document.getElementById("zf-pub");if(!root){root=document.createElement("div");root.id="zf-pub";document.body.appendChild(root);}
    root.innerHTML=`<div class="zfp zfp-sz-m"><main class="zfp-b zfp-center"><p class="zfp-d">${esc(t("loading"))}</p></main></div>`;
    if(track){await renderTrack(root,track);return true;}
    try{
      const r=await fetch(`${API_BASE}/public/f/${encodeURIComponent(slug)}`);const d=await r.json();
      if(!r.ok)throw new Error((d&&typeof d.detail==="string"&&d.detail)||t("zf_pub_gone"));
      try{document.title=`${d.title} · ${d.company?.name||""}`;}catch(_){}
      renderPublic(root,d,false);
    }catch(e){root.innerHTML=`<div class="zfp zfp-sz-m"><main class="zfp-b zfp-center"><h1>${esc(t("zf_pub_gone"))}</h1><p class="zfp-d">${esc(e.message)}</p></main></div>`;}
    return true;
  }
  window.zfPublicBoot=publicBoot;
  Object.assign(ZF,{sheet,closeSheet,shareSheet,renderThanks,fieldInput,IC,money,tr,sw,isPme,apiRoot});
  if(typeof checkSectorPublicViews==="function"){
    const _c=checkSectorPublicViews;
    checkSectorPublicViews=async function(){if(await publicBoot())return true;return _c.apply(this,arguments);};
  }else{window.checkSectorPublicViews=async function(){return publicBoot();};}
  /* ════════ 4. BRANCHEMENTS : MENU, BARRE DU BAS, COMPTEUR, ALERTES ════════ */
  V93_PAGES.forms=pageForms;V93_PAGES.orders=pageOrders;V93_PAGES.formedit=pageEdit;
  if(typeof PAGE_MODULES==="object"){PAGE_MODULES.forms="sales";PAGE_MODULES.orders="sales";PAGE_MODULES.formedit="sales";}
  function tileHtml(p,ic,label){return `<div onclick="navigate('${p}');closeMoreMenu()" data-zf="${p}" style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border-radius:10px;background:var(--card);cursor:pointer" role="button" tabindex="0"><i class="ti ti-${ic}" style="font-size:22px;color:var(--green)"></i><span style="font-size:10px;font-family:var(--mono)">${esc(label)}</span></div>`;}
  function zfMenu(){
    const g=document.querySelector("#mm-s-sales .mm-grid");if(!g)return;
    const want=isPme()&&(typeof memberCanOpen!=="function"||memberCanOpen("orders"));
    [["orders","truck-delivery","zf_orders_t"],["forms","forms","zf_forms_t"]].forEach(([p,ic,k])=>{
      let el=g.querySelector(`[data-zf="${p}"]`);
      if(!want){el?.remove();return;}
      if(!el){const d=document.createElement("div");d.innerHTML=tileHtml(p,ic,t(k));el=d.firstElementChild;g.prepend(el);}
      else{const s=el.querySelector("span");if(s&&s.textContent!==t(k))s.textContent=t(k);}
    });
    try{window.zpfPaint&&zpfPaint();}catch(_){}
  }
  function zfSide(){
    const g=document.getElementById("nav-sector");
    const want=isPme()&&(typeof memberCanOpen!=="function"||memberCanOpen("orders"));
    [["forms","forms","zf_forms_t"],["orders","truck-delivery","zf_orders_t"]].forEach(([p,ic,k])=>{
      let el=document.querySelector(`.sidebar .nav-i[data-p="${p}"]`);
      if(!want||!g){el?.remove();return;}
      if(!el){el=document.createElement("div");el.className="nav-i";el.dataset.p=p;el.setAttribute("onclick",`navigate('${p}')`);el.innerHTML=`<i class="ti ti-${ic}"></i><span data-i18n="${k}"></span>${p==="orders"?'<span class="nav-badge" id="zf-side-badge" style="display:none">0</span>':""}`;
        const lbl=g.querySelector(".nav-lbl");lbl?lbl.after(el):g.prepend(el);}
      el.querySelector("span").textContent=t(k);
    });
  }
  function zfBnav(){
    const inner=document.querySelector(".bottom-nav-inner");if(!inner)return;
    let has=ZF.hasForms;if(has==null){try{has=localStorage.getItem("zf_has")==="1";}catch(_){has=false;}}
    const want=isPme()&&has&&(typeof memberCanOpen!=="function"||memberCanOpen("orders"));
    const cl=inner.querySelector('.bnav-item[data-bp="clients"]');
    let it=inner.querySelector('.bnav-item[data-bp="orders"]');
    if(!want){if(it)it.remove();delete inner.dataset.zfOrders;return;}
    if(!it){const d=document.createElement("div");d.innerHTML=`<div class="bnav-item" data-bp="orders" onclick="navigate('orders')"><span class="zl-bi"><i class="ti ti-truck-delivery"></i><span class="zl-bb" id="zf-bb" hidden>0</span></span><span></span></div>`;it=d.firstElementChild;
      if(cl)cl.before(it);else{const msg=inner.querySelector('.bnav-item[data-bp="messaging"]');msg?msg.before(it):inner.prepend(it);}}
    it.lastElementChild.textContent=t("zf_orders_short");
    inner.dataset.zfOrders="1";
    const act=document.querySelector(".page.active")?.id?.replace("page-","");it.classList.toggle("active",act==="orders");
    zfBadge();
  }
  function zfBadge(){
    const n=ZF.count||0;
    const b=document.getElementById("zf-bb");if(b){b.hidden=!n;b.textContent=n>99?"99+":String(n);}
    const s=document.getElementById("zf-side-badge");if(s){s.style.display=n?"":"none";s.textContent=String(n);}
  }
  let _zfCt=0;
  async function zfCount(){
    if(!isPme()||!State.token)return;
    if(Date.now()-_zfCt<4000)return;_zfCt=Date.now();
    try{const r=await api("GET","/orders/count");ZF.count=r.open||0;zfBadge();}catch(_){}
  }
  window.zfCount=zfCount;
  if(typeof toggleMoreMenu==="function"){const _tm=toggleMoreMenu;toggleMoreMenu=function(){const r=_tm.apply(this,arguments);try{zfMenu();setTimeout(zfMenu,120);}catch(_){}return r;};}
  if(typeof zlBnav==="function"){const _zb=zlBnav;zlBnav=function(){const r=_zb.apply(this,arguments);try{zfBnav();}catch(_){}return r;};}
  if(typeof applySectorUI==="function"){const _as=applySectorUI;applySectorUI=function(){const r=_as.apply(this,arguments);try{zfSide();zfBnav();}catch(_){}return r;};}
  if(typeof applyLanguage==="function"){const _al=applyLanguage;applyLanguage=function(){const r=_al.apply(this,arguments);try{zfSide();zfBnav();zfMenu();const a=document.querySelector(".page.active")?.id;if(a==="page-forms")pageForms();else if(a==="page-orders")pageOrders();}catch(_){}return r;};}
  if(typeof showAppLayout==="function"){const _sa=showAppLayout;showAppLayout=function(){const r=_sa.apply(this,arguments);setTimeout(()=>{try{zfSide();zfBnav();zfCount();if(isPme()&&ZF.hasForms==null)loadForms().catch(()=>{});}catch(_){}},600);return r;};}
  if(typeof updateFabVisibility==="function"){const _uf=updateFabVisibility;updateFabVisibility=function(pg){const r=_uf.apply(this,arguments);try{if(["forms","orders","formedit"].includes(pg)){const fab=document.getElementById("zd-fab");if(fab)fab.style.display="none";try{toggleQuickActions(false);}catch(_){}}}catch(_){}return r;};}
  setInterval(()=>{if(document.visibilityState==="visible")zfCount();},45000);
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")zfCount();});
  if(typeof handleWsMessage==="function"){
    const _hw=handleWsMessage;
    handleWsMessage=function(m){const r=_hw.apply(this,arguments);try{if(m&&m.type==="notification"&&/p=orders/.test(m.link||"")){_zfCt=0;zfCount();if(document.getElementById("page-orders")?.classList.contains("active"))pageOrders();}}catch(_){}return r;};
  }
  try{if(State.token&&State.tenant){setTimeout(()=>{zfSide();zfBnav();zfCount();},900);}}catch(_){}
})();
