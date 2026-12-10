(function(){
  const LEAF_JS="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js";
  const LEAF_CSS="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css";
  const ZR={leaf:null};
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const tt=(k,fb,vars)=>{let v=fb;try{const x=t(k);if(x&&x!==k)v=x;}catch(_){}if(vars)Object.keys(vars).forEach(n=>{v=v.split("{"+n+"}").join(vars[n]);});return v;};
  function css(){
    if(document.getElementById("zr-css"))return;
    const s=document.createElement("style");s.id="zr-css";
    s.textContent=`.zr-box{display:flex;flex-direction:column;gap:8px;margin:6px 0 10px}
.zr-map{width:100%;height:240px;border-radius:14px;overflow:hidden;background:var(--card,#efe9de);border:1px solid var(--line,#e2dacb);z-index:0}
.zr-sum{font-size:13px;color:var(--muted,#6e675c);line-height:1.45;min-height:18px}
.zr-sum b{color:var(--text,#24231f)}
.zr-nav{display:flex;align-items:center;justify-content:center;gap:8px;text-decoration:none}
.zr-geo{display:flex;flex-direction:column;gap:6px;margin:4px 0 12px}
.zr-geo-b{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;border-radius:12px;border:1.5px dashed var(--zfp-acc,#1F7A55);background:transparent;color:var(--zfp-acc,#1F7A55);font:inherit;font-weight:700;font-size:15px;cursor:pointer}
.zr-geo-b.on{border-style:solid;background:rgba(31,122,85,.08)}
.zr-geo-b:disabled{opacity:.6;cursor:wait}
.zr-geo small{font-size:12.5px;color:#6e675c;line-height:1.4}
.zr-geo-x{background:none;border:0;color:#b8483a;font:inherit;font-size:12.5px;text-decoration:underline;cursor:pointer;padding:0;align-self:flex-start}`;
    document.head.appendChild(s);
  }
  function loadLeaflet(){
    if(ZR.leaf)return ZR.leaf;
    ZR.leaf=new Promise(res=>{
      if(window.L&&L.map){res(window.L);return;}
      try{
        if(!document.querySelector(`link[href="${LEAF_CSS}"]`)){const c=document.createElement("link");c.rel="stylesheet";c.href=LEAF_CSS;document.head.appendChild(c);}
        const s=document.createElement("script");s.src=LEAF_JS;s.onload=()=>res(window.L||null);s.onerror=()=>res(null);document.head.appendChild(s);
        setTimeout(()=>res(window.L||null),8000);
      }catch(_){res(null);}
    });
    return ZR.leaf;
  }
  const okGeo=p=>!!p&&isFinite(+p.lat)&&isFinite(+p.lng)&&Math.abs(+p.lat)<=90&&Math.abs(+p.lng)<=180;
  function navLink(dest,origin){
    const d=dest&&okGeo(dest.geo)?`${(+dest.geo.lat).toFixed(6)},${(+dest.geo.lng).toFixed(6)}`:(dest&&dest.text?String(dest.text):"");
    if(!d)return"";
    let u=`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(d)}&travelmode=driving`;
    if(okGeo(origin))u+=`&origin=${encodeURIComponent((+origin.lat).toFixed(6)+","+(+origin.lng).toFixed(6))}`;
    return u;
  }
  function meters(a,b){const R=6371000,r=Math.PI/180,dl=(b.lat-a.lat)*r,dn=(b.lng-a.lng)*r;const x=Math.sin(dl/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x));}
  function fmtDist(m){return m>=1000?(m/1000).toFixed(m>=10000?0:1).replace(".",",")+" km":Math.round(m)+" m";}
  function fmtDur(s){const mn=Math.max(1,Math.round((s||0)/60));return mn>=60?Math.floor(mn/60)+" h "+String(mn%60).padStart(2,"0"):mn+" min";}
  async function mount(el,opts){
    css();
    let dest=opts.dest||null;
    if(!el)return null;
    const id="zr"+Math.random().toString(36).slice(2,9);
    el.innerHTML=`<div class="zr-box"><div class="zr-map" id="${id}" role="img" aria-label="${esc(tt("zr_map_aria","Carte de l'itinéraire"))}"></div><div class="zr-sum" id="${id}-s">${esc(tt("loading","Chargement…"))}</div><a class="btn btn-o zf-full zr-nav" id="${id}-a" href="#" target="_blank" rel="noopener noreferrer" hidden>${esc(tt("zr_open_gmaps","Ouvrir dans Google Maps"))}</a></div>`;
    const mapEl=document.getElementById(id),sumEl=document.getElementById(id+"-s"),aEl=document.getElementById(id+"-a");
    const alive=()=>document.body.contains(mapEl);
    const st={map:null,d:null,o:null,line:null,fitted:"",timer:null};
    const setLink=(o)=>{const u=opts.nav===false?"":navLink(dest,o);if(aEl){if(u){aEl.href=u;aEl.hidden=false;}else aEl.hidden=true;}};
    setLink(null);
    const L=await loadLeaflet();
    if(!alive())return null;
    if(!L)mapEl.style.display="none";
    const draw=(p)=>{
      if(p&&p.dest)dest=p.dest;
      const o=p&&okGeo(p.origin)?{lat:+p.origin.lat,lng:+p.origin.lng}:null;
      setLink(o);
      const route=p&&p.route&&Array.isArray(p.route.path)&&p.route.path.length>1?p.route:null;
      const dTxt=dest&&dest.text?`<b>${esc(dest.text)}</b>`:"";
      const dGeo=dest&&okGeo(dest.geo)?esc(tt("zr_client_pos","Position GPS envoyée par le client"))+(dest.geo.acc?` (± ${Math.round(+dest.geo.acc)} m)`:""):"";
      let line1="";
      if(route)line1=`<b>${esc(fmtDur(route.duration_s))}</b> · ${esc(fmtDist(route.distance_m||0))}`;
      else if(o&&dest&&okGeo(dest.geo))line1=`${esc(tt("zr_straight","À vol d'oiseau"))} : <b>${esc(fmtDist(meters(o,{lat:+dest.geo.lat,lng:+dest.geo.lng})))}</b>`;
      else if(!o)line1=esc(tt("zr_wait_courier","L'itinéraire s'affiche dès que la position du livreur est connue."));
      else if(p&&p.google)line1=esc(tt("zr_no_route","Aucun itinéraire trouvé. Ouvre Google Maps pour le chemin."));
      if(sumEl)sumEl.innerHTML=[line1,dTxt,dGeo&&!dTxt?dGeo:""].filter(Boolean).join("<br>");
      if(!L||!alive())return;
      try{
        const dp=dest&&okGeo(dest.geo)?[+dest.geo.lat,+dest.geo.lng]:null;
        const op=o?[o.lat,o.lng]:null;
        const start=dp||op||(route?route.path[route.path.length-1]:null);
        if(!start){mapEl.style.display="none";return;}
        mapEl.style.display="";
        if(!st.map){
          st.map=L.map(mapEl,{zoomControl:true,attributionControl:true}).setView(start,14);
          L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(st.map);
          setTimeout(()=>{try{st.map.invalidateSize();}catch(_){}},250);
        }
        const dEnd=dp||(route?route.path[route.path.length-1]:null);
        if(dEnd){if(st.d)st.d.setLatLng(dEnd);else st.d=L.circleMarker(dEnd,{radius:9,color:"#b8483a",weight:3,fillColor:"#e0897b",fillOpacity:.95}).addTo(st.map).bindTooltip(tt("zr_dest","Client"));}
        if(op){if(st.o)st.o.setLatLng(op);else st.o=L.circleMarker(op,{radius:9,color:"#1F7A55",weight:3,fillColor:"#8CC2A3",fillOpacity:.95}).addTo(st.map).bindTooltip(tt("zr_courier","Livreur"));}
        const pts=route?route.path:(op&&dEnd?[op,dEnd]:null);
        if(pts){
          if(st.line)st.line.setLatLngs(pts);
          else st.line=L.polyline(pts,route?{color:"#1F7A55",weight:5,opacity:.9}:{color:"#1F7A55",weight:3,dashArray:"6 8"}).addTo(st.map);
          if(route)st.line.setStyle({weight:5,dashArray:null});
          const key=(route?"r":"s")+pts.length+":"+pts[0].join(",");
          if(st.fitted!==key){st.fitted=key;const b=L.latLngBounds(pts);if(op)b.extend(op);st.map.fitBounds(b,{padding:[28,28],maxZoom:16});}
        }else if(st.line){st.map.removeLayer(st.line);st.line=null;}
      }catch(_){}
    };
    if(dest)draw({dest});
    const tick=async()=>{
      if(!alive()){if(st.timer)clearInterval(st.timer);return;}
      let p=null;try{p=await opts.fetch();}catch(_){p=null;}
      if(!alive())return;
      if(p)draw(p);else if(!dest&&sumEl)sumEl.textContent="";
    };
    await tick();
    if(opts.live!==false)st.timer=setInterval(tick,opts.every||15000);
    return {refresh:tick,stop:()=>{if(st.timer)clearInterval(st.timer);}};
  }
  function geoButton(container,onChange){
    css();
    if(!container||!navigator.geolocation||!window.isSecureContext)return;
    const base=()=>`<div class="zr-geo"><button type="button" class="zr-geo-b" data-zr-geo></button><small data-zr-geo-s></small></div>`;
    container.innerHTML=base();
    const b=container.querySelector("[data-zr-geo]"),s=container.querySelector("[data-zr-geo-s]");
    const idle=()=>{b.classList.remove("on");b.disabled=false;b.textContent=tt("zr_send_pos","📍 Envoyer ma position");s.textContent=tt("zr_send_pos_s","Facultatif : aide le livreur à te trouver plus vite.");const x=container.querySelector(".zr-geo-x");if(x)x.remove();};
    const reset=()=>{onChange(null);idle();};
    idle();
    b.addEventListener("click",()=>{
      b.disabled=true;s.textContent=tt("zr_locating","Recherche de ta position…");
      navigator.geolocation.getCurrentPosition(p=>{
        b.disabled=false;
        const g={lat:+p.coords.latitude.toFixed(6),lng:+p.coords.longitude.toFixed(6),acc:Math.min(100000,Math.round(p.coords.accuracy||0))};
        onChange(g);b.classList.add("on");b.textContent=tt("zr_pos_ok","✓ Position ajoutée");
        s.textContent=tt("zr_pos_ok_s","Précision ± {m} m. Elle sera partagée seulement avec l'entreprise et son livreur.",{m:g.acc});
        if(!container.querySelector(".zr-geo-x")){const x=document.createElement("button");x.type="button";x.className="zr-geo-x";x.textContent=tt("zr_pos_rm","Retirer ma position");x.addEventListener("click",reset);container.querySelector(".zr-geo").appendChild(x);}
      },e=>{
        b.disabled=false;onChange(null);
        s.textContent=e&&e.code===1?tt("zr_pos_denied","Tu as refusé la localisation. Tu peux l'autoriser dans les réglages du navigateur, ou simplement écrire ton adresse."):tt("zr_pos_fail","Position introuvable pour le moment. Écris ton adresse, c'est suffisant.");
      },{enableHighAccuracy:true,timeout:20000,maximumAge:30000});
    });
  }
  window.zrMount=mount;window.zrNavLink=navLink;window.zrGeoButton=geoButton;window.zrLeaflet=loadLeaflet;
})();
