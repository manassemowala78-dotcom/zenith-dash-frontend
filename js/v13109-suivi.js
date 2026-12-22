(function(){
  const tt=(k,fb,v)=>{let s=fb;try{const x=t(k);if(x&&x!==k)s=x;}catch(_){}if(v)Object.keys(v).forEach(n=>{s=s.split("{"+n+"}").join(v[n]);});return s;};
  const escH=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const TOKRX=/^[A-Za-z0-9_\-]{16,40}$/;
  const OK="zd_my_orders";
  const STEPS=["received","confirmed","shipping","delivered"];
  const lang=()=>{try{return (typeof State!=="undefined"&&State.lang)||document.documentElement.lang||"fr";}catch(_){return "fr";}};
  function orders(){try{const l=JSON.parse(localStorage.getItem(OK)||"[]");return Array.isArray(l)?l.filter(o=>o&&TOKRX.test(o.t||"")&&Date.now()-(o.at||0)<60*864e5):[];}catch(_){return [];}}
  function saveOrders(l){try{localStorage.setItem(OK,JSON.stringify(l.slice(0,20)));}catch(_){}}
  window.zdRememberOrder=function(j,company){
    if(!j||!TOKRX.test(j.track||""))return;
    const l=orders().filter(o=>o.t!==j.track);
    l.unshift({t:j.track,n:String(j.number||"").slice(0,30),c:String(company||j.company||"").slice(0,80),at:Date.now(),s:"received"});
    saveOrders(l);
  };
  function setOrderStep(tok,step,number,company){
    const l=orders();const o=l.find(x=>x.t===tok);
    if(o){o.s=step;if(number)o.n=number;if(company)o.c=company;if(step==="delivered"||step==="cancelled")o.end=o.end||Date.now();}
    else if(number)l.unshift({t:tok,n:number,c:company||"",at:Date.now(),s:step});
    saveOrders(l);
  }
  const qs=()=>new URLSearchParams(location.search);
  const trackTok=()=>{const v=qs().get("suivi");return v&&TOKRX.test(v)?v:null;};

  function inApp(){const u=navigator.userAgent||"";return /FBAN|FBAV|FB_IAB|FBIOS|FBLC|Instagram|Line\/|musical_ly|BytedanceWebview|TikTok|Snapchat|Twitter for/i.test(u);}
  function canPush(){return "serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window&&window.isSecureContext!==false;}
  function chromeIntent(url){const u=new URL(url);return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`;}
  function b64u(s){const p="=".repeat((4-s.length%4)%4);const b=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));const a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}
  async function swReg(){
    let reg=null;
    try{reg=await navigator.serviceWorker.getRegistration();}catch(_){}
    if(!reg){try{reg=await navigator.serviceWorker.register("/sw.js");}catch(_){return null;}}
    try{reg=await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(reg),6000))]);}catch(_){}
    return reg;
  }
  const PK=tok=>"zd_trk_push_"+tok;
  async function subscribe(tok){
    const perm=Notification.permission==="granted"?"granted":await Notification.requestPermission();
    if(perm!=="granted")return {ok:false,why:perm==="denied"?"denied":"dismiss"};
    const reg=await swReg();if(!reg||!reg.pushManager)return {ok:false,why:"nosw"};
    let key=null;try{const r=await fetch(`${API_BASE}/push/vapid-public-key`);const j=await r.json();if(j&&j.enabled&&j.public_key)key=j.public_key;}catch(_){}
    if(!key)return {ok:false,why:"off"};
    let sub=null;try{sub=await reg.pushManager.getSubscription();}catch(_){}
    if(!sub){try{sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(key)});}catch(_){return {ok:false,why:"sub"};}}
    const js=sub.toJSON?sub.toJSON():sub;
    try{
      const r=await fetch(`${API_BASE}/public/track/${encodeURIComponent(tok)}/push`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({endpoint:js.endpoint,keys:js.keys,lang:lang().slice(0,2)})});
      if(!r.ok)return {ok:false,why:"srv"};
    }catch(_){return {ok:false,why:"net"};}
    try{localStorage.setItem(PK(tok),js.endpoint);localStorage.removeItem(OFFK(tok));}catch(_){}
    return {ok:true};
  }
  const OFFK=tok=>"zd_trk_off_"+tok;
  async function unsubscribe(tok){
    try{localStorage.setItem(OFFK(tok),"1");}catch(_){}
    let ep=null;try{ep=localStorage.getItem(PK(tok));}catch(_){}
    if(ep){try{await fetch(`${API_BASE}/public/track/${encodeURIComponent(tok)}/push/off`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({endpoint:ep})});}catch(_){}}
    try{localStorage.removeItem(PK(tok));}catch(_){}
  }
  function isOn(tok){try{return !!localStorage.getItem(PK(tok))&&"Notification" in window&&Notification.permission==="granted";}catch(_){return false;}}

  function notifyBox(tok){
    const url=`${location.origin}/?suivi=${encodeURIComponent(tok)}`;
    const keep=`<p class="zt-keep">${escH(tt("zt_keep","Tu peux fermer cette page : ton suivi reste enregistré sur ce téléphone."))}</p>`;
    const wa=`https://wa.me/?text=${encodeURIComponent(tt("zt_wa_text","Mon suivi de commande : {u}",{u:url}))}`;
    const alt=`<div class="zt-alt"><span>${escH(tt("zt_inapp","Dans cette appli, les alertes peuvent être bloquées."))}</span>
      ${/Android/i.test(navigator.userAgent||"")?`<a href="${escH(chromeIntent(url))}" class="zt-a">${escH(tt("zt_open_chrome","Ouvrir le suivi dans Chrome"))}</a>`:""}
      <a href="${escH(wa)}" target="_blank" rel="noopener" class="zt-a">${escH(tt("zt_keep_wa","Garder le lien dans WhatsApp"))}</a></div>`;
    if(!canPush())return `<div class="zt-box" id="zt-box"><b>${escH(tt("zt_t","Être prévenu à chaque étape"))}</b>${alt}${keep}</div>`;
    if("Notification" in window&&Notification.permission==="denied")return `<div class="zt-box" id="zt-box"><b>${escH(tt("zt_t","Être prévenu à chaque étape"))}</b><p class="zt-s">${escH(tt("zt_denied","Les alertes sont bloquées pour ce site. Autorise-les dans les réglages du site de ton navigateur, puis recharge la page."))}</p>${inApp()?alt:""}${keep}</div>`;
    if(isOn(tok))return `<div class="zt-box on" id="zt-box"><b>${escH(tt("zt_on","✓ Tu seras prévenu à chaque étape"))}</b>${keep}<button type="button" class="zt-off" id="zt-off">${escH(tt("zt_stop","Ne plus me prévenir"))}</button></div>`;
    if(autoPending(tok))return `<div class="zt-box" id="zt-box"><b>${escH(tt("zt_wait","Un instant…"))}</b>${keep}</div>`;
    let wasOff=false;try{wasOff=!!localStorage.getItem(OFFK(tok));}catch(_){}
    return `<div class="zt-box" id="zt-box"><b>${escH(wasOff?tt("zt_off_t","Alertes arrêtées"):tt("zt_t","Être prévenu à chaque étape"))}</b><p class="zt-s">${escH(wasOff?tt("zt_off_s","Tu ne seras plus prévenu. Tu peux les remettre à tout moment."):tt("zt_s","Même si tu fermes cette page ou utilises d'autres applis, ton téléphone t'avertit. Touche l'alerte pour revenir ici."))}</p>
      <button type="button" class="zfp-send zt-go" id="zt-go">${escH(tt("zt_go","Me prévenir à chaque étape"))}</button><p class="zt-err" id="zt-err" role="alert" hidden></p>${inApp()?alt:""}${keep}</div>`;
  }
  function bindBox(tok){
    const go=document.getElementById("zt-go");
    if(go)go.addEventListener("click",async()=>{
      go.disabled=true;go.textContent=tt("zt_wait","Un instant…");
      let r;try{r=await subscribe(tok);}catch(_){r={ok:false,why:"sub"};}
      if(r.ok){paintBox(tok);return;}
      const e=document.getElementById("zt-err");
      if(r.why==="denied"){paintBox(tok);return;}
      if(e){e.hidden=false;e.textContent=r.why==="dismiss"?tt("zt_dismiss","Autorise les notifications quand ton téléphone te le demande."):tt("zt_fail","Les alertes n'ont pas pu être activées sur ce navigateur.");}
      go.disabled=false;go.textContent=tt("zt_go","Me prévenir à chaque étape");
    });
    const off=document.getElementById("zt-off");
    if(off)off.addEventListener("click",async()=>{if(!(await confirm2()))return;off.disabled=true;await unsubscribe(tok);paintBox(tok);});
  }
  function paintBox(tok){
    const root=document.getElementById("zf-pub");if(!root)return;
    const html=notifyBox(tok);
    let box=document.getElementById("zt-box");
    if(box){box.outerHTML=html;}
    else{
      const anchor=root.querySelector("#zfp-live")||root.querySelector(".zfp-track")||root.querySelector(".zfp-cancel")||root.querySelector(".zfp-recap");
      if(!anchor)return;
      anchor.insertAdjacentHTML("afterend",html);
    }
    bindBox(tok);
  }
  const AUTOK="zt_auto";
  function autoFlag(){try{const v=JSON.parse(localStorage.getItem(AUTOK)||"null");return v&&Date.now()-v.at<30*60*1000?v:null;}catch(_){return null;}}
  function autoPending(tok){const v=autoFlag();return !!(v&&v.on&&"Notification" in window&&Notification.permission==="granted"&&!isOn(tok)&&!v.tried);}
  let autoBusy=false;
  async function autoSubscribe(tok){
    const v=autoFlag();if(!v||!v.on||autoBusy)return;
    if(!("Notification" in window))return;
    if(Notification.permission==="default")return;
    if(Notification.permission!=="granted"){try{localStorage.removeItem(AUTOK);}catch(_){}paintBox(tok);return;}
    if(isOn(tok)){try{localStorage.removeItem(AUTOK);}catch(_){}return;}
    autoBusy=true;
    try{localStorage.setItem(AUTOK,JSON.stringify({...v,tried:1}));}catch(_){}
    let r={ok:false};try{r=await subscribe(tok);}catch(_){}
    try{localStorage.removeItem(AUTOK);}catch(_){}
    autoBusy=false;paintBox(tok);
  }
  function confirm2(){
    return new Promise(done=>{
      const steps=[[tt("zt_c1_l","Confirmation 1 sur 2"),tt("zt_c1_t","Arrêter les alertes ?"),tt("zt_c1_x","Sans les alertes, tu ne sauras pas quand le livreur arrive, sauf si tu reviens toi-même sur cette page."),tt("zt_c1_y","Oui, arrêter")],
        [tt("zt_c2_l","Confirmation 2 sur 2"),tt("zt_c2_t","Tu es vraiment sûr ?"),tt("zt_c2_x","Le livreur peut arriver pendant que tu fais autre chose. Si tu arrêtes, ton téléphone ne te préviendra plus du tout pour cette commande."),tt("zt_c2_y","Oui, je ne veux plus être prévenu")]];
      let i=0;const prevFocus=document.activeElement;
      const ov=document.createElement("div");ov.className="zt-conf";ov.setAttribute("role","alertdialog");ov.setAttribute("aria-modal","true");
      const end=v=>{ov.remove();document.removeEventListener("keydown",key);try{prevFocus&&prevFocus.focus&&prevFocus.focus();}catch(_){}done(v);};
      const key=e=>{if(e.key==="Escape")end(false);};
      const paint=()=>{const st=steps[i];
        ov.innerHTML=`<div class="zt-conf-bg"></div><div class="zt-conf-s" aria-labelledby="zt-conf-t"><div class="zt-conf-l">${escH(st[0])}</div><b id="zt-conf-t">${escH(st[1])}</b><p>${escH(st[2])}</p>
          <button type="button" class="zfp-send zt-conf-keep">${escH(tt("zt_keep_on","Garder les alertes"))}</button><button type="button" class="zt-conf-yes">${escH(st[3])}</button></div>`;
        ov.querySelector(".zt-conf-bg").onclick=()=>end(false);
        ov.querySelector(".zt-conf-keep").onclick=()=>end(false);
        ov.querySelector(".zt-conf-yes").onclick=()=>{if(i===0){i=1;paint();}else end(true);};
        ov.querySelector(".zt-conf-keep").focus();};
      document.body.appendChild(ov);document.addEventListener("keydown",key);paint();
    });
  }
  window.zdConfirm2=confirm2;
  function toggleHtml(on){
    return `<button type="button" class="zt-tg${on?" on":""}" id="zt-tg" role="switch" aria-checked="${on?"true":"false"}"><span class="zt-tg-x"><b>${escH(tt("zt_go","Me prévenir à chaque étape"))}</b><small>${escH(tt("zt_tg_s","Recommandé : ton téléphone t'avertit quand ta commande avance, même page fermée."))}</small></span><span class="zt-tg-k" aria-hidden="true"><i></i></span></button>`;
  }
  let wantAlerts=true;
  function formToggle(){
    const root=document.getElementById("zf-pub");if(!root||trackTok())return;
    const f=root.querySelector(".zfp-f");if(!f||root.querySelector(".zfp-thanks"))return;
    if(document.getElementById("zt-tg"))return;
    if(!canPush()||("Notification" in window&&Notification.permission==="denied"))return;
    const err=f.querySelector(".zfp-err");
    const html=toggleHtml(wantAlerts);
    if(err)err.insertAdjacentHTML("beforebegin",html);else f.insertAdjacentHTML("beforeend",html);
    const b=document.getElementById("zt-tg");
    b.addEventListener("click",async()=>{
      if(wantAlerts){if(!(await confirm2()))return;wantAlerts=false;}else wantAlerts=true;
      b.classList.toggle("on",wantAlerts);b.setAttribute("aria-checked",String(wantAlerts));
    });
  }
  document.addEventListener("click",e=>{
    const btn=e.target&&e.target.closest&&e.target.closest("#zf-pub .zfp-send");
    if(!btn||btn.tagName!=="BUTTON"||btn.classList.contains("zt-go")||btn.classList.contains("zt-conf-keep"))return;
    const root=document.getElementById("zf-pub");if(!root||!root.querySelector(".zfp-f")||root.querySelector(".zfp-thanks")||trackTok())return;
    if(!document.getElementById("zt-tg"))return;
    try{localStorage.setItem(AUTOK,JSON.stringify({on:!!wantAlerts,at:Date.now()}));}catch(_){}
    if(wantAlerts&&"Notification" in window&&Notification.permission==="default"){try{const p=Notification.requestPermission();if(p&&p.then)p.then(()=>{const tk=trackTok();if(tk)autoSubscribe(tk);}).catch(()=>{});}catch(_){}}
  },true);
  let last=null,timer=null,busy=false;
  async function poll(tok,first){
    if(busy)return;busy=true;
    try{
      const r=await fetch(`${API_BASE}/public/track/${encodeURIComponent(tok)}`,{cache:"no-store"});if(!r.ok)return;
      const j=await r.json();
      setOrderStep(tok,j.step,j.number,j.company);
      if(last&&j.step!==last){
        last=j.step;
        try{if(navigator.vibrate)navigator.vibrate([180,90,180]);}catch(_){}
        if(typeof window.zfPublicBoot==="function"){await window.zfPublicBoot();}
        try{showToast(tt("zt_changed_"+j.step,tt("zt_changed","Ta commande a avancé.")),"success");}catch(_){}
        return;
      }
      last=j.step;
    }catch(_){}
    finally{busy=false;}
  }
  function onTrackPage(){
    const tok=trackTok();const root=document.getElementById("zf-pub");
    if(!tok||!root)return false;
    if(!root.querySelector(".zfp-track,.zfp-cancel,.zfp-thanks"))return false;
    if(!document.getElementById("zt-box"))paintBox(tok);
    if(autoFlag())autoSubscribe(tok);
    if(!timer){poll(tok,true);timer=setInterval(()=>{if(document.visibilityState==="visible"&&trackTok())poll(trackTok());},30000);}
    return true;
  }
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&trackTok())poll(trackTok());});
  window.addEventListener("pageshow",()=>{if(trackTok())poll(trackTok());});

  function bannerHtml(list){
    return `<div class="zt-ban" id="zt-ban" role="region" aria-label="${escH(tt("zt_ban_aria","Tes commandes en cours"))}">${list.map(o=>`<a class="zt-ban-i" href="/?suivi=${encodeURIComponent(o.t)}"><i class="ti ti-truck" aria-hidden="true"></i><span><b>${escH(tt("zt_ban","Ta commande {n}",{n:o.n||""}))}</b><small>${escH(o.c||"")}${o.s?" · "+escH(tt("zf_trk_"+o.s,o.s)):""}</small></span><em>${escH(tt("zt_follow","Suivre"))}</em></a>`).join("")}</div>`;
  }
  let banDone=false;
  async function banner(){
    const root=document.getElementById("zf-pub");if(!root||trackTok())return;
    if(!root.querySelector(".zsp,.zfp-f"))return;
    if(document.getElementById("zt-ban"))return;
    let l=orders().filter(o=>!(o.end&&Date.now()-o.end>2*864e5));
    if(!l.length)return;
    l=l.slice(0,3);
    const main=root.querySelector(".zfp");if(!main)return;
    main.insertAdjacentHTML("afterbegin",bannerHtml(l));
    if(banDone)return;banDone=true;
    for(const o of l){
      try{const r=await fetch(`${API_BASE}/public/track/${encodeURIComponent(o.t)}`);if(r.status===404){saveOrders(orders().filter(x=>x.t!==o.t));continue;}const j=await r.json();setOrderStep(o.t,j.step,j.number,j.company);}catch(_){}
    }
    const b=document.getElementById("zt-ban");
    if(b){const fresh=orders().filter(o=>!(o.end&&Date.now()-o.end>2*864e5)).slice(0,3);if(fresh.length)b.outerHTML=bannerHtml(fresh);else b.remove();}
  }

  window.zxPhotoOpen=function(btn){
    try{
      const art=btn.closest("article");const imgs=art?[...art.querySelectorAll(".zx-pmb img")]:[];
      const me=btn.querySelector("img");const list=imgs.map(i=>i.currentSrc||i.src);const i=Math.max(0,imgs.indexOf(me));
      const name=(art&&art.querySelector("header .zx-who b")?.textContent)||"";
      if(typeof zdPhotoViewer==="function")zdPhotoViewer(list[i]||me.src,name,{sub:"post",list,index:i});
    }catch(_){}
  };

  const CARD=new Map();
  const host=(location.host||"zenithdash.org").replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const LRX=new RegExp(`(?:https?:\\/\\/)?(?:www\\.)?(?:zenithdash\\.org|${host})\\/(?:p\\/|\\?sl=)([a-z0-9][a-z0-9-]{1,58}[a-z0-9])`,"i");
  if(typeof zxPostHtml==="function"){
    const prev=zxPostHtml;
    zxPostHtml=function(p){
      let h=prev.apply(this,arguments);
      try{
        const m=p&&p.text?LRX.exec(p.text):null;
        if(m){const slug=m[1].toLowerCase();const card=`<div class="zx-lcard" data-zl="${escH(slug)}" aria-busy="true"></div>`;
          h=h.includes('class="zx-ptext"')?h.replace(/(<div class="zx-ptext">[\s\S]*?<\/div>)/,`$1${card}`):h.replace(/<\/article>\s*$/,card+"</article>");}
      }catch(_){}
      return h;
    };
  }
  async function cardData(slug){
    if(CARD.has(slug))return CARD.get(slug);
    const p=(async()=>{try{const r=await fetch(`${API_BASE}/public/p/${encodeURIComponent(slug)}/card`);if(!r.ok)return null;return await r.json();}catch(_){return null;}})();
    CARD.set(slug,p);return p;
  }
  const money=(a,c)=>{try{return fmtMoney(a,c);}catch(_){return `${a} ${c||""}`;}};
  async function fillCards(){
    const els=[...document.querySelectorAll(".zx-lcard:not([data-done])")];
    for(const el of els){
      el.setAttribute("data-done","1");
      const d=await cardData(el.getAttribute("data-zl"));
      if(!d){el.remove();continue;}
      const root=API_BASE.replace(/\/v1$/,"");
      el.removeAttribute("aria-busy");
      el.innerHTML=`<a href="/?sl=${encodeURIComponent(d.slug)}" target="_blank" rel="noopener" class="zx-lc-a">${d.cover?`<img src="${escH(root+d.cover)}" alt="" loading="lazy">`:""}
        <span class="zx-lc-b"><b>${escH(d.title)}</b><small>${escH(d.company||"")}</small><span class="zx-lc-f">${d.price!=null?`<em>${escH(money(d.price,d.currency))}</em>`:"<em></em>"}<span class="zx-lc-go">${escH(tt("zx_lc_order","Commander"))}</span></span></span></a>`;
    }
  }
  let ft=null;
  try{new MutationObserver(()=>{
    if(!ft&&document.querySelector(".zx-lcard:not([data-done])"))ft=setTimeout(()=>{ft=null;fillCards();},120);
    if(trackTok())onTrackPage();
    else if(document.getElementById("zf-pub")){if(!document.getElementById("zt-ban"))banner();formToggle();}
  }).observe(document.body,{childList:true,subtree:true});}catch(_){}

  if("serviceWorker" in navigator){
    navigator.serviceWorker.addEventListener("message",e=>{
      try{if(!e.data||e.data.type!=="open-url")return;const u=new URL(e.data.url);const tk=u.searchParams.get("suivi");
        if(tk&&TOKRX.test(tk)&&u.origin===location.origin){if(trackTok()===tk)poll(tk);else location.href=u.pathname+u.search;}}catch(_){}
    });
  }
  window.ZT13109={orders,subscribe,unsubscribe,poll,banner,onTrackPage,fillCards};
})();
