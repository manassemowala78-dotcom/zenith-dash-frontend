(function(){
  const Q={prot:null,st:null,req:null,find:{},tab:null,busy:false};
  const h=s=>esc(s==null?"":String(s));
  const fmtB=n=>n==null?"—":n>=1048576?(n/1048576).toFixed(1).replace(".",",")+" Mo":Math.max(1,Math.round(n/1024))+" Ko";
  const fmtD=s=>{try{const d=new Date(s);return d.toLocaleDateString("fr-FR")+" "+d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"});}catch(_){return s||"";}};
  const isAdmin=()=>!!(State.tenant&&State.tenant.is_creator);

  async function protOn(){
    if(Q.prot!==null)return Q.prot;
    try{const r=await api("GET","/messaging/protection");Q.prot=!!(r&&r.protected);}catch(_){Q.prot=false;}
    return Q.prot;
  }
  function protBar(){
    const cm=document.getElementById("chat-messages");if(!cm)return null;
    let b=document.getElementById("zc-prot");
    if(!b){
      b=document.createElement("div");b.id="zc-prot";b.className="zc-prot-wrap";b.hidden=true;
      
      b.innerHTML=`<button type="button" class="zc-prot" data-info style="flex:1;min-width:0"><i class="ti ti-lock" aria-hidden="true"></i><span></span></button><button type="button" class="zc-prot" data-hide aria-label="" style="flex:0 0 auto;width:40px;justify-content:center;padding-left:0;padding-right:0"><i class="ti ti-x" aria-hidden="true"></i></button>`;
      b.querySelector("[data-info]").addEventListener("click",protInfo);
      b.querySelector("[data-hide]").addEventListener("click",()=>{protHide(true);b.hidden=true;try{showToast(t("zc_prot_hidden"),"info");}catch(_){}});
      cm.before(b);
    }
    b.querySelector("[data-info] span").textContent=t("zc_prot");
    b.querySelector("[data-hide]").setAttribute("aria-label",t("zc_prot_hide"));
    return b;
  }
  function protInfo(){
    zdModal("modal-zc-prot",`<div class="zc-pi"><div class="zc-pi-ic"><i class="ti ti-lock" aria-hidden="true"></i></div><div class="modal-title" style="margin:0 0 8px">${h(t("zc_prot_t"))}</div><p>${h(t("zc_prot_x"))}</p>
      <div class="modal-footer"><button type="button" class="btn btn-o btn-sm" onclick="zdCloseModal('modal-zc-prot');document.querySelector('#zc-prot [data-hide]')?.click()">${h(t("zc_prot_hide"))}</button><button type="button" class="btn btn-g btn-sm" onclick="zdCloseModal('modal-zc-prot')">${h(t("zc_ok"))}</button></div></div>`,420);
  }
  function protKey(){try{return "zd_prot_hide_"+(((typeof State!=="undefined"&&State)&&State.tenant&&State.tenant.id)||"x");}catch(_){return "zd_prot_hide_x";}}
  function protHidden(){try{return localStorage.getItem(protKey())==="1";}catch(_){return false;}}
  function protHide(v){try{if(v)localStorage.setItem(protKey(),"1");else localStorage.removeItem(protKey());}catch(_){}}
  window.zcProtShow=function(){protHide(false);showProt();};
  async function showProt(){const b=protBar();if(!b)return;b.hidden=protHidden()||!(await protOn());}
  if(typeof openConversation==="function"){
    const _oc=openConversation;
    openConversation=function(){const r=_oc.apply(this,arguments);setTimeout(showProt,60);return r;};
  }

  async function dl(path,name){
    const go=async()=>fetch(API_BASE+path,{headers:{Authorization:"Bearer "+State.token}});
    let r=await go();
    if(r.status===403){let d=null;try{d=await r.clone().json();}catch(_){}
      const k=d&&d.detail&&(d.detail.error||d.detail);
      if(k==="step_up_required"&&typeof secStepUp==="function"&&await secStepUp())r=await go();}
    if(!r.ok){let m="Échec du téléchargement";try{const d=await r.json();m=(typeof d.detail==="string"?d.detail:(d.detail&&d.detail.message))||m;}catch(_){}throw new Error(m);}
    const blob=await r.blob();const sha=r.headers.get("X-File-SHA256")||"";
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);
    return sha;
  }

  async function adminCards(){
    if(!isAdmin())return;
    const page=document.getElementById("page-admin");if(!page)return;
    let box=document.getElementById("zc-admin");
    if(!box){box=document.createElement("div");box.id="zc-admin";const sh=page.querySelector(":scope > .sh");if(sh)sh.after(box);else page.prepend(box);}
    let st=null;try{st=await api("GET","/admin/crypto/status");}catch(_){box.innerHTML="";return;}
    Q.st=st;
    let cls="zc-ok",ic="ti-lock",ti,tx;
    if(!st.key){cls="zc-warn";ic="ti-alert-triangle";ti="Clé de chiffrement absente : les nouveaux messages ne sont pas protégés";
      tx=`La variable <b class="zc-mono">MSG_ENC_KEY</b> n'est pas dans Railway. L'appli marche normalement, mais les messages, légendes et noms de fichiers sont gardés <b>en clair</b> jusqu'à ce que tu l'ajoutes.<br>1. Railway → service <b>zenith-dash</b> → Variables → <b>MSG_ENC_KEY</b> = la clé fabriquée sur ton PC.<br>2. Redéploie. Les anciens messages sont chiffrés tout seuls, par petits paquets, en arrière-plan.`;}
    else if(st.failed||st.unreadable>0){cls="zc-bad";ic="ti-alert-octagon";ti="Problème de chiffrement";
      tx=st.failed?`Le chiffrement des anciens messages s'est arrêté sans rien abîmer : ${h(st.failed)}`:`${st.unreadable} message(s) illisible(s) : la clé MSG_ENC_KEY a peut-être changé. Remets l'ancienne clé dans Railway.`;}
    else{ti=`🔒 Messages protégés · ${st.pct} % · clé ${h(st.kid)}`;tx=st.migrating?`Chiffrement des anciens messages en cours : ${st.encrypted} sur ${st.total}.`:`${st.encrypted} message(s) chiffré(s) sur ${st.total}.`;}
    box.innerHTML=`<div class="card zc-banner ${cls}"><i class="ti ${ic} zc-bic" aria-hidden="true"></i><div><b>${h(ti)}</b><p>${tx}</p></div></div>
      <div class="zc-keep"><b>🔑 Garde une copie de MSG_ENC_KEY et de BACKUP_KEY à l'abri</b> (carnet ou gestionnaire de mots de passe). Sans elles, les messages chiffrés et les sauvegardes seraient illisibles pour toujours. Ne les change jamais et ne les supprime jamais dans Railway sans la procédure de rechiffrement.</div>
      <div class="zc-tools">
        <button type="button" class="btn btn-o btn-sm" data-zc="req"><i class="ti ti-gavel" aria-hidden="true"></i> Accès sur réquisition</button>
        <button type="button" class="btn btn-o btn-sm" data-zc="journal"><i class="ti ti-list-check" aria-hidden="true"></i> Journal des accès</button>
        <button type="button" class="btn btn-o btn-sm" data-zc="backups"><i class="ti ti-database-export" aria-hidden="true"></i> Sauvegardes de la base${st.backup_key?"":" ⚠️"}</button>
      </div>`;
    box.querySelector('[data-zc="req"]').onclick=reqHome;
    box.querySelector('[data-zc="journal"]').onclick=journal;
    box.querySelector('[data-zc="backups"]').onclick=backups;
  }
  if(typeof navigate==="function"){
    const _n=navigate;
    navigate=function(p){const r=_n.apply(this,arguments);if(p==="admin")setTimeout(adminCards,200);return r;};
  }

  const SC=[["messages","Messages et appels","texte, vocaux, photos, vidéos, fichiers"],["posts","Publications et commentaires",""],["clients","Clients et clients potentiels",""],["sales","Ventes, commandes, factures, devis",""],["products","Produits et stock",""],["payments","Paiements et abonnements",""],["logins","Connexions","dates, appareils, adresses IP"]];

  async function reqHome(){
    let list=[];try{list=await api("GET","/admin/requisitions");}catch(e){showToast(e.message,"error");return;}
    const rows=list.map(r=>`<tr><td>${h(fmtD(r.created_at))}</td><td>${h(r.ref)}</td><td>${h(r.target_label)}</td><td>${h(r.period_from)} → ${h(r.period_to)}</td><td>${r.frozen?"🧊 gelé":""}</td><td><button type="button" class="btn btn-o btn-sm" data-open="${h(r.id)}">Ouvrir</button></td></tr>`).join("");
    zdModal("modal-zc-req",`<div class="zc-mh"><div class="modal-title" style="margin:0">Accès sur réquisition</div><span class="zc-muted">Admin · réservé au créateur</span></div>
      <p class="zc-muted">À utiliser seulement avec une demande officielle écrite. Tout ce que tu ouvres est noté dans le journal ineffaçable.</p>
      <div style="margin:10px 0"><button type="button" class="btn btn-g btn-sm" id="zc-new"><i class="ti ti-plus" aria-hidden="true"></i> Nouvelle réquisition</button></div>
      ${list.length?`<div class="table-wrap"><table class="zc-t"><thead><tr><th>Ouverte le</th><th>Référence</th><th>Compte</th><th>Période</th><th></th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`:`<p class="zc-muted">Aucune réquisition pour le moment.</p>`}
      <p class="zc-law">Je ne suis pas juriste : fais vérifier par un avocat ce qu'une demande de la justice doit contenir avant de remettre des données.</p>`,1000);
    document.getElementById("zc-new").onclick=reqForm;
    document.querySelectorAll("#modal-zc-req [data-open]").forEach(b=>b.onclick=()=>dossier(b.dataset.open));
  }

  function reqForm(){
    const today=new Date().toISOString().slice(0,10);
    zdModal("modal-zc-req",`<div class="zc-mh"><div class="modal-title" style="margin:0">Nouvelle réquisition</div><span class="zc-muted">Lecture seule · noté au journal</span></div>
      <div class="zc-grid">
        <div class="fgrp"><label class="fl" for="zc-ref">Référence du document *</label><input class="inp" id="zc-ref" maxlength="200" placeholder="Réquisition n° 0000/2026"></div>
        <div class="fgrp"><label class="fl" for="zc-auth">Autorité qui demande *</label><input class="inp" id="zc-auth" maxlength="300" placeholder="Parquet / police judiciaire de …"></div>
        <div class="fgrp"><label class="fl" for="zc-dd">Date du document *</label><input class="inp" id="zc-dd" type="date" max="${today}"></div>
        <div class="fgrp zc-who" data-k="target"><label class="fl" for="zc-tq">Compte visé *</label><input class="inp" id="zc-tq" placeholder="Rechercher par email, téléphone ou nom" autocomplete="off"><div class="zc-res"></div><div class="zc-sel"></div></div>
        <div class="fgrp"><label class="fl">Période demandée *</label><div style="display:flex;gap:8px;align-items:center"><input class="inp" id="zc-pf" type="date" max="${today}"><span>→</span><input class="inp" id="zc-pt" type="date" value="${today}" max="${today}"></div></div>
        <div class="fgrp zc-who" data-k="corr"><label class="fl" for="zc-cq">Correspondant (facultatif)</label><input class="inp" id="zc-cq" placeholder="Tous, ou une personne précise" autocomplete="off"><div class="zc-res"></div><div class="zc-sel"></div></div>
      </div>
      <div class="zc-cap">Ce que la demande vise</div>
      <div class="zc-scopes">${SC.map(([k,l,s])=>`<label class="zc-sc"><input type="checkbox" value="${k}"><span><b>${h(l)}</b>${s?`<small>${h(s)}</small>`:""}</span></label>`).join("")}</div>
      <label class="zc-sc zc-frz"><input type="checkbox" id="zc-frz"><span><b>Geler le compte pendant l'enquête</b><small>rien ne pourra être effacé : une copie est gardée de tout ce que le compte supprime</small></span></label>
      <p class="zc-muted">Le code de double authentification te sera demandé à l'ouverture.</p>
      <div class="modal-footer"><button type="button" class="btn btn-o btn-sm" id="zc-cancel">Annuler</button><button type="button" class="btn btn-g btn-sm" id="zc-go"><i class="ti ti-eye" aria-hidden="true"></i> Ouvrir en lecture seule</button></div>`,1000);
    Q.find={};
    document.querySelectorAll("#modal-zc-req .zc-who").forEach(w=>{
      const inp=w.querySelector("input"),res=w.querySelector(".zc-res"),sel=w.querySelector(".zc-sel");let tm=0;
      inp.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(async()=>{
        const q=inp.value.trim();if(q.length<2){res.innerHTML="";return;}
        try{const l=await api("POST","/admin/requisitions/find",{q});
          res.innerHTML=l.length?l.map(u=>`<button type="button" class="zc-ri" data-id="${h(u.id)}"><b>${h(u.name||"—")}</b> <span>${h(u.email||"")}${u.phone?" · "+h(u.phone):""}${u.company?" · "+h(u.company):""}${u.member_of?" · membre d'équipe":""}</span></button>`).join(""):`<div class="zc-muted">Aucun compte trouvé</div>`;
          res.querySelectorAll(".zc-ri").forEach(b=>b.onclick=()=>{Q.find[w.dataset.k]=b.dataset.id;sel.innerHTML=`✓ ${b.innerHTML} <button type="button" class="btn-link">changer</button>`;res.innerHTML="";inp.value="";inp.hidden=true;
            sel.querySelector("button").onclick=()=>{delete Q.find[w.dataset.k];sel.innerHTML="";inp.hidden=false;inp.focus();};});
        }catch(e){res.innerHTML=`<div class="zc-muted">${h(e.message)}</div>`;}
      },350);});
    });
    document.getElementById("zc-cancel").onclick=reqHome;
    document.getElementById("zc-go").onclick=async ev=>{
      const b=ev.currentTarget;const v=id=>(document.getElementById(id).value||"").trim();
      const scopes=[...document.querySelectorAll("#modal-zc-req .zc-scopes input:checked")].map(i=>i.value);
      if(!v("zc-ref")||!v("zc-auth")||!v("zc-dd")||!Q.find.target||!v("zc-pf")||!v("zc-pt")){showToast("Remplis tous les champs marqués *","error");return;}
      if(!scopes.length){showToast("Coche au moins un type de données","error");return;}
      const dd=v("zc-dd").split("-").reverse().join("/");
      b.disabled=true;
      try{const r=await api("POST","/admin/requisitions",{ref:v("zc-ref"),authority:v("zc-auth"),doc_date:dd,target_id:Q.find.target,correspondent_id:Q.find.corr||null,period_from:v("zc-pf"),period_to:v("zc-pt"),scopes,freeze:document.getElementById("zc-frz").checked});
        dossier(r.id);}
      catch(e){b.disabled=false;showToast(e.message,"error");}
    };
  }

  async function dossier(rid,scope){
    let d;try{d=await api("GET",`/admin/requisitions/${encodeURIComponent(rid)}/dossier`+(scope?`?scope=${encodeURIComponent(scope)}`:""));}catch(e){showToast(e.message,"error");return;}
    const r=d.requisition;const sc=scope||(r.scopes||[])[0];
    if(!scope&&sc)return dossier(rid,sc);
    const tabs=(r.scopes||[]).map(s=>`<button type="button" class="zc-tab${s===sc?" on":""}" data-s="${h(s)}">${h(d.labels[s]||s)} <b>${d.counts[s]||0}</b></button>`).join("");
    let body="";
    const rows=d.rows||[];
    if(sc==="messages")body=`<table class="zc-t"><thead><tr><th>Date</th><th>De → À</th><th>Type</th><th>Contenu</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${h(x.date)}</td><td>${h(x.from)} → ${h(x.to)}</td><td>${h(x.type)}</td><td class="zc-c">${h(x.content)}</td></tr>`).join("")}</tbody></table>`;
    else body=`<table class="zc-t"><thead><tr><th>Date</th><th>Type</th><th>Détail</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${h(x.date)}</td><td>${h(x.kind)}</td><td class="zc-c">${Object.entries(x.data||{}).map(([k,v])=>`<span class="zc-kv"><i>${h(k)}</i> ${h(typeof v==="object"?JSON.stringify(v):v)}</span>`).join(" ")}</td></tr>`).join("")}</tbody></table>`;
    zdModal("modal-zc-req",`<div class="zc-ro"><b>Lecture seule</b> · ${h(r.ref)} · compte « ${h(r.target_label)} » · du ${h(r.period_from)} au ${h(r.period_to)} · ouvert le ${h(fmtD(r.created_at))}${r.frozen?" · 🧊 gelé":""}</div>
      <div class="zc-mh"><div class="modal-title" style="margin:0">Dossier du compte « ${h(r.target_label)} »</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-o btn-sm" id="zc-frz2">${r.frozen?"Lever le gel":"Geler le compte"}</button><button type="button" class="btn btn-g btn-sm" id="zc-pdf"><i class="ti ti-file-type-pdf" aria-hidden="true"></i> Exporter en PDF</button></div></div>
      <div class="zc-tabs">${tabs}</div>
      <div class="table-wrap zc-scroll">${rows.length?body:`<p class="zc-muted">Aucune donnée sur la période.</p>`}</div>
      <p class="zc-muted">Le PDF porte la référence, la période, la date d'export et une empreinte qui prouve qu'il n'a pas été modifié. Rien ne peut être changé ou supprimé depuis cet écran.</p>
      <div class="modal-footer"><button type="button" class="btn btn-o btn-sm" id="zc-back">← Réquisitions</button></div>`,1100);
    document.querySelectorAll("#modal-zc-req .zc-tab").forEach(b=>b.onclick=()=>dossier(rid,b.dataset.s));
    document.getElementById("zc-back").onclick=reqHome;
    document.getElementById("zc-frz2").onclick=async()=>{
      if(!r.frozen||confirm("Lever le gel ? Le compte pourra de nouveau effacer ses données.")){
        try{await api("POST",`/admin/requisitions/${encodeURIComponent(rid)}/${r.frozen?"unfreeze":"freeze"}`);dossier(rid,sc);}catch(e){showToast(e.message,"error");}
      }
    };
    document.getElementById("zc-pdf").onclick=async ev=>{
      const b=ev.currentTarget;b.disabled=true;
      try{const sha=await dl(`/admin/requisitions/${encodeURIComponent(rid)}/export.pdf`,`dossier_${(r.ref||"requisition").replace(/[^A-Za-z0-9_-]+/g,"_").slice(0,60)}.pdf`);showToast("PDF exporté · empreinte "+sha.slice(0,16)+"…","success");}
      catch(e){showToast(e.message,"error");}finally{b.disabled=false;}
    };
  }

  async function journal(){
    let j;try{j=await api("GET","/admin/requisitions-journal");}catch(e){showToast(e.message,"error");return;}
    zdModal("modal-zc-req",`<div class="zc-mh"><div class="modal-title" style="margin:0">Journal des accès sur réquisition</div><span class="${j.intact?"zc-good":"zc-badt"}">${j.intact?"✓ Journal intact ("+j.count+" entrée(s))":"✗ Journal altéré à l'entrée "+j.broken_at}</span></div>
      <p class="zc-muted">Chaque ouverture, consultation, export, gel ou téléchargement de sauvegarde est noté ici. Le journal ne peut être ni modifié ni effacé, même par toi : c'est ta preuve que tu n'as agi que sur demande officielle.</p>
      <div class="table-wrap zc-scroll"><table class="zc-t"><thead><tr><th>Quand</th><th>Action</th><th>Référence</th><th>Compte</th><th>Contenu</th><th>Sceau</th></tr></thead><tbody>${(j.rows||[]).map(x=>{let det="";try{const o=JSON.parse(x.detail||"{}");det=o.contenu?(Array.isArray(o.contenu)?o.contenu.join(", "):o.contenu)+(o.lignes!=null?" ("+o.lignes+")":""):(o.lignes!=null?o.lignes+" ligne(s)":(o.sauvegarde?"sauvegarde du "+fmtD(o.date):""));}catch(_){}
        return `<tr><td>${h(fmtD(x.at))}</td><td>${h(x.label)}</td><td>${h(x.ref||"—")}</td><td>${h(x.account||"—")}</td><td>${h(det)}</td><td class="zc-mono">${h(x.hash)}</td></tr>`;}).join("")||`<tr><td colspan="6" class="zc-muted">Aucune entrée.</td></tr>`}</tbody></table></div>
      <div class="modal-footer"><button type="button" class="btn btn-g btn-sm" onclick="zdCloseModal('modal-zc-req')">Fermer</button></div>`,1100);
  }

  async function backups(){
    let L;try{L=await api("GET","/admin/sys-backups");}catch(e){showToast(e.message,"error");return;}
    const kind={nightly:"Nuit",monthly:"Mensuelle",manual:"Manuelle"};
    const state=b=>b.status==="ok"?(b.verified?"✅ vérifiée":"✅"):b.status==="running"?"⏳ en cours":`<span class="zc-badt">❌ échec : ${h(b.error||"")}</span>`;
    const lo=L.last_ok;
    zdModal("modal-zc-req",`<div class="zc-mh"><div class="modal-title" style="margin:0">Sauvegardes de la base</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-o btn-sm" id="zb-run"${L.backup_key&&L.storage&&!L.running?"":" disabled"}>Sauvegarder maintenant</button><button type="button" class="btn btn-g btn-sm" id="zb-last"${lo?"":" disabled"}>Télécharger la dernière</button></div></div>
      <p class="zc-muted">Chaque nuit vers ${L.hour} h (heure du Maroc), toute la base est copiée, chiffrée avec <b class="zc-mono">BACKUP_KEY</b>, puis rangée dans ton stockage R2. On garde les ${L.keep_nightly} dernières nuits et une par mois pendant ${L.keep_months} mois.</p>
      ${!L.backup_key?`<div class="card zc-banner zc-warn"><i class="ti ti-alert-triangle zc-bic" aria-hidden="true"></i><div><b>Sauvegardes de nuit en pause : ajoute BACKUP_KEY dans Railway</b><p>Railway → service zenith-dash → Variables → BACKUP_KEY = la clé fabriquée sur ton PC, puis redéploie.</p></div></div>`:""}
      ${!L.storage?`<div class="card zc-banner zc-warn"><i class="ti ti-alert-triangle zc-bic" aria-hidden="true"></i><div><b>Stockage R2 non configuré</b></div></div>`:""}
      ${lo?`<div class="zc-row"><div class="card zc-banner zc-ok" style="flex:1"><div><b>✅ Dernière sauvegarde réussie</b> · ${h(fmtD(lo.created_at))} · ${fmtB(lo.size)} · ${lo.verified?"vérifiée (relue et déchiffrée)":""}</div></div><div class="card" style="flex:none">Clé : <b>${L.backup_key?"BACKUP_KEY présente":"absente"}</b></div></div>`:""}
      <div class="table-wrap zc-scroll"><table class="zc-t"><thead><tr><th>Date</th><th>Type</th><th>Taille</th><th>État</th><th></th></tr></thead><tbody>${L.items.map(b=>`<tr><td>${h(fmtD(b.created_at))}</td><td>${h(kind[b.kind]||b.kind)}</td><td>${fmtB(b.size)}</td><td>${state(b)}</td><td style="text-align:end">${b.status==="ok"?`<button type="button" class="btn-link" data-dl="${h(b.id)}">Télécharger</button>`:""}</td></tr>`).join("")||`<tr><td colspan="5" class="zc-muted">Aucune sauvegarde pour le moment.</td></tr>`}</tbody></table></div>
      <p class="zc-muted">Le fichier téléchargé est chiffré : il ne s'ouvre qu'avec BACKUP_KEY (outil <span class="zc-mono">outils/dechiffrer_sauvegarde.py</span>). Garde une copie de BACKUP_KEY à l'abri, séparée de MSG_ENC_KEY. Télécharger demande ton code de double vérification et est noté dans le journal.</p>
      <div class="modal-footer"><button type="button" class="btn btn-o btn-sm" id="zb-ref"><i class="ti ti-refresh" aria-hidden="true"></i></button><button type="button" class="btn btn-g btn-sm" onclick="zdCloseModal('modal-zc-req')">Fermer</button></div>`,1000);
    const get=async id=>{try{await dl(`/admin/sys-backups/${encodeURIComponent(id)}/download`,`zenithdash-sauvegarde-${id.slice(0,8)}.zdbk`);showToast("Sauvegarde téléchargée","success");}catch(e){showToast(e.message,"error");}};
    document.querySelectorAll("#modal-zc-req [data-dl]").forEach(b=>b.onclick=()=>get(b.dataset.dl));
    if(lo)document.getElementById("zb-last").onclick=()=>get(lo.id);
    document.getElementById("zb-ref").onclick=backups;
    document.getElementById("zb-run").onclick=async ev=>{ev.currentTarget.disabled=true;try{await api("POST","/admin/sys-backups/run");showToast("Sauvegarde lancée : elle prend une minute ou deux","success");setTimeout(backups,4000);}catch(e){ev.currentTarget.disabled=false;showToast(e.message,"error");}};
  }

  window.ZCP={adminCards,reqHome,journal,backups,dossier,showProt};
  if(document.querySelector("#page-admin.active"))setTimeout(adminCards,500);
})();
