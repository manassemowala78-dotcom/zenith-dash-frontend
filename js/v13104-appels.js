(function(){
  if(typeof CL!=="object")return;
  const tt=(k,fb)=>{try{const v=t(k);return v&&v!==k?v:fb;}catch(_){return fb;}};
  const toast=(m,k)=>{try{showToast(m,k||"info");}catch(_){}};
  const PIPK="zd_cl_pip_pos";

  function css(){
    if(document.getElementById("zc13104-css"))return;
    const s=document.createElement("style");s.id="zc13104-css";
    s.textContent=`.cl-ov.one.has-feat:not(.min):not(.zx-mini) .cl-grid{touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
.cl-ov.one.has-feat:not(.min):not(.zx-mini) .cl-grid.zp-drag{cursor:grabbing;transition:none}
.cl-ov.one.has-feat:not(.min):not(.zx-mini) .cl-grid.zp-placed{right:auto;bottom:auto}
.cl-ov.one .cl-grid.zp-drag .cl-tile{box-shadow:0 14px 34px rgba(0,0,0,.55)}
.cl-ov.one .cl-grid .cl-tile{width:min(clamp(92px,24vw,200px),28vh)}
.cl-ov.one .cl-grid .cl-tile:not(.has-v){width:min(clamp(72px,16vw,120px),22vh)}
.cl-tile .zc-cam-chip{position:absolute;left:8px;top:8px;z-index:3;padding:2px 7px;border-radius:7px;background:rgba(0,0,0,.55);color:#fff;font-size:10.5px;font-weight:700;pointer-events:none}
.cl-top .zc-float-b{margin-left:auto;margin-right:6px;display:inline-flex;align-items:center;justify-content:center}
.cl-mi .zc-pip-ic{flex:0 0 auto}
.cl-top .zc-float-b+.cl-lock{margin-left:0}`;
    document.head.appendChild(s);
  }

  function stageRect(){const st=document.getElementById("cl-stage");return st?st.getBoundingClientRect():null;}
  function pipEligible(){const ov=document.getElementById("cl-ov");return !!(ov&&ov.classList.contains("one")&&ov.classList.contains("has-feat")&&!ov.classList.contains("min")&&!ov.classList.contains("zx-mini")&&!ov.classList.contains("ended"));}
  function loadPos(){try{const v=JSON.parse(localStorage.getItem(PIPK)||"null");if(v&&isFinite(v.x)&&isFinite(v.y))return {x:Math.min(1,Math.max(0,+v.x)),y:Math.min(1,Math.max(0,+v.y))};}catch(_){}return null;}
  function savePos(p){try{localStorage.setItem(PIPK,JSON.stringify({x:+p.x.toFixed(4),y:+p.y.toFixed(4)}));}catch(_){}}
  const M=8;
  function place(grid,px,py){
    const r=stageRect();if(!r)return null;
    const w=grid.offsetWidth,h=grid.offsetHeight;
    const maxX=Math.max(M,r.width-w-M),maxY=Math.max(M,r.height-h-M);
    const x=Math.min(maxX,Math.max(M,px)),y=Math.min(maxY,Math.max(M,py));
    grid.style.left=x+"px";grid.style.top=y+"px";grid.classList.add("zp-placed");
    return {x:maxX>M?(x-M)/(maxX-M):0,y:maxY>M?(y-M)/(maxY-M):0};
  }
  function applyPos(){
    const grid=document.getElementById("cl-grid");if(!grid)return;
    if(!pipEligible()){if(grid.classList.contains("zp-placed")){grid.classList.remove("zp-placed");grid.style.left="";grid.style.top="";}return;}
    bindDrag(grid);
    const p=loadPos();if(!p)return;
    const r=stageRect();if(!r)return;
    const w=grid.offsetWidth,h=grid.offsetHeight;
    const maxX=Math.max(M,r.width-w-M),maxY=Math.max(M,r.height-h-M);
    place(grid,M+p.x*(maxX-M),M+p.y*(maxY-M));
  }
  function bindDrag(grid){
    if(grid._zpBound)return;grid._zpBound=true;
    let st=null;
    grid.addEventListener("pointerdown",e=>{
      if(!pipEligible()||(e.pointerType==="mouse"&&e.button!==0))return;
      const r=stageRect(),g=grid.getBoundingClientRect();if(!r)return;
      st={id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:g.left-r.left,oy:g.top-r.top,moved:false};
      try{grid.setPointerCapture(e.pointerId);}catch(_){}
    });
    grid.addEventListener("pointermove",e=>{
      if(!st||e.pointerId!==st.id)return;
      const dx=e.clientX-st.sx,dy=e.clientY-st.sy;
      if(!st.moved&&Math.hypot(dx,dy)<6)return;
      st.moved=true;grid.classList.add("zp-drag");
      st.last=place(grid,st.ox+dx,st.oy+dy);
      e.preventDefault();
    });
    const end=e=>{
      if(!st||e.pointerId!==st.id)return;
      try{grid.releasePointerCapture(e.pointerId);}catch(_){}
      grid.classList.remove("zp-drag");
      if(st.moved&&st.last)savePos(st.last);
      const moved=st.moved;st=null;
      if(moved){const stop=ev=>{ev.stopPropagation();ev.preventDefault();};grid.addEventListener("click",stop,{capture:true,once:true});setTimeout(()=>grid.removeEventListener("click",stop,{capture:true}),400);}
    };
    grid.addEventListener("pointerup",end);grid.addEventListener("pointercancel",end);
  }
  window.addEventListener("resize",()=>{try{applyPos();}catch(_){}});

  function camChip(){
    const room=CL.room;if(!room)return;
    const id=room.localParticipant&&room.localParticipant.identity;
    CL.tiles.forEach(el=>{
      if(el.dataset.pid!==id||el.classList.contains("screen"))return;
      let c=el.querySelector(".zc-cam-chip");
      const show=CL.facing==="environment"&&el.classList.contains("has-v");
      if(show&&!c){c=document.createElement("span");c.className="zc-cam-chip";el.appendChild(c);}
      if(c){c.textContent=tt("cl_back_cam","Arrière");c.hidden=!show;}
    });
  }

  if(typeof clRefresh==="function"){
    const prevR=clRefresh;
    clRefresh=function(){const r=prevR.apply(this,arguments);try{applyPos();camChip();floatBtn();}catch(_){}return r;};
  }
  if(typeof clMax==="function"){
    const prevM=clMax;
    clMax=function(){const r=prevM.apply(this,arguments);try{requestAnimationFrame(applyPos);}catch(_){}return r;};
  }

  function camKind(label){
    const l=String(label||"").toLowerCase();
    if(/back|rear|environment|arri[eè]re|world|trasera|nyuma/.test(l))return "environment";
    if(/front|user|avant|selfie|face|frontal|mbele/.test(l))return "user";
    return null;
  }
  function camIdx(label){const m=String(label||"").match(/camera2?\s*(\d+)/i)||String(label||"").match(/(\d+)/);return m?+m[1]:99;}
  async function camList(want,curId){
    let devs=[];try{devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="videoinput"&&d.deviceId);}catch(_){}
    const labeled=devs.filter(d=>d.label);
    let c=labeled.filter(d=>camKind(d.label)===want);
    c.sort((a,b)=>camIdx(a.label)-camIdx(b.label));
    if(!c.length&&devs.length>1)c=devs.filter(d=>d.deviceId!==curId);
    const ids=c.map(d=>d.deviceId);
    const known=CL._camDev&&CL._camDev[want];
    if(known&&ids.includes(known))return [known,...ids.filter(x=>x!==known)];
    return ids;
  }
  async function hasImage(track,ms){
    const mst=track&&track.mediaStreamTrack;if(!mst||mst.readyState!=="live")return false;
    const v=document.createElement("video");v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");
    v.srcObject=new MediaStream([mst]);
    try{await v.play();}catch(_){}
    const cv=document.createElement("canvas");cv.width=32;cv.height=24;const g=cv.getContext("2d",{willReadFrequently:true});
    const t0=Date.now();let ok=false;
    while(Date.now()-t0<(ms||2400)){
      await new Promise(r=>setTimeout(r,200));
      if(!v.videoWidth)continue;
      try{
        g.drawImage(v,0,0,32,24);const d=g.getImageData(0,0,32,24).data;
        let sum=0,sq=0,mx=0,n=0;
        for(let i=0;i<d.length;i+=4){const y=d[i]*.299+d[i+1]*.587+d[i+2]*.114;sum+=y;sq+=y*y;if(y>mx)mx=y;n++;}
        const avg=sum/n,sd=Math.sqrt(Math.max(0,sq/n-avg*avg));
        if(mx>24||sd>3){ok=true;break;}
      }catch(_){ok=true;break;}
    }
    try{v.pause();v.srcObject=null;}catch(_){}
    return ok;
  }
  async function useCam(pub,want,ids){
    const LK=CL.LK;const res=LK&&LK.VideoPresets?LK.VideoPresets.h540.resolution:undefined;
    const tries=ids.length?ids.map(id=>({deviceId:{exact:id},resolution:res})):[{facingMode:{exact:want},resolution:res},{facingMode:want,resolution:res}];
    for(const o of tries){
      try{
        await pub.track.restartTrack(o);
        if(await hasImage(pub.track)){
          let id=null;try{id=pub.track.mediaStreamTrack.getSettings().deviceId||null;}catch(_){}
          CL._camDev=CL._camDev||{};if(id)CL._camDev[want]=id;
          return true;
        }
      }catch(_){}
    }
    return false;
  }
  async function flip(){
    const lp=CL.room&&CL.room.localParticipant;if(!lp||!CL.LK||CL._flipping)return;
    const pub=lp.getTrackPublication(CL.LK.Track.Source.Camera);if(!pub||!pub.track)return;
    CL._flipping=true;
    const prev=CL.facing==="environment"?"environment":"user",want=prev==="user"?"environment":"user";
    let cur=null;try{cur=pub.track.mediaStreamTrack.getSettings().deviceId||null;}catch(_){}
    CL._camDev=CL._camDev||{};if(cur&&!CL._camDev[prev])CL._camDev[prev]=cur;
    try{
      const ids=await camList(want,cur);
      CL.facing=want;
      const ok=await useCam(pub,want,ids);
      if(ok){toast(tt(want==="environment"?"cl_flip_back":"cl_flip_front",want==="environment"?"Caméra arrière activée":"Caméra avant activée"),"success");}
      else{
        CL.facing=prev;
        const back=await camList(prev,null);
        await useCam(pub,prev,back.length?back:(cur?[cur]:[]));
        toast(tt(want==="environment"?"cl_flip_black":"cl_flip_fail",want==="environment"?"La caméra arrière ne renvoie pas d'image sur ce téléphone. Retour à la caméra avant.":"Impossible de changer de caméra."),"error");
      }
    }finally{CL._flipping=false;try{clBar();}catch(_){}try{clRefreshSoon();}catch(_){}}
  }
  window.clFlip=flip;try{clFlip=flip;}catch(_){}

  if(typeof clCamOn==="function"){
    const prevC=clCamOn;
    const wrapped=async function(lp){
      const r=await prevC.apply(this,arguments);
      try{
        if(CL.facing==="environment"&&lp&&CL.LK){
          const pub=lp.getTrackPublication(CL.LK.Track.Source.Camera);
          if(pub&&pub.track&&!(await hasImage(pub.track,1500))){
            const ids=await camList("environment",null);
            if(!(await useCam(pub,"environment",ids))){CL.facing="user";await useCam(pub,"user",await camList("user",null));}
          }
        }
      }catch(_){}
      return r;
    };
    try{clCamOn=wrapped;}catch(_){}
  }

  const FL={cv:null,g:null,v:null,stream:null,on:false,wk:null,iv:null};
  const floatOK=()=>{try{return !!(document.pictureInPictureEnabled&&HTMLVideoElement.prototype.requestPictureInPicture&&HTMLCanvasElement.prototype.captureStream);}catch(_){return false;}};
  function flPrep(){
    if(FL.v||!floatOK())return;
    const cv=document.createElement("canvas");cv.width=360;cv.height=480;
    const g=cv.getContext("2d");
    const v=document.createElement("video");v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.autoplay=true;
    v.setAttribute("aria-hidden","true");v.id="zc-float-v";
    v.style.cssText="position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0;pointer-events:none;z-index:-1";
    FL.cv=cv;FL.g=g;FL.v=v;
    flDraw();
    FL.stream=cv.captureStream(15);v.srcObject=FL.stream;
    document.body.appendChild(v);
    v.play().catch(()=>{});
    v.addEventListener("leavepictureinpicture",()=>{FL.on=false;flLoop(false);});
    v.addEventListener("enterpictureinpicture",()=>{FL.on=true;flLoop(true);});
  }
  function cover(g,vid,x,y,w,h){
    const vw=vid.videoWidth,vh=vid.videoHeight;if(!vw||!vh)return false;
    const s=Math.max(w/vw,h/vh),sw=w/s,sh=h/s;
    try{g.drawImage(vid,(vw-sw)/2,(vh-sh)/2,sw,sh,x,y,w,h);return true;}catch(_){return false;}
  }
  function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
  function flDraw(){
    const g=FL.g;if(!g)return;const W=360,H=480;
    g.fillStyle="#141A21";g.fillRect(0,0,W,H);
    const feat=document.querySelector("#cl-feat .cl-tile.has-v video");
    const name=(CL.call&&typeof clTitle==="function")?clTitle(CL.call):"";
    if(!(feat&&cover(g,feat,0,0,W,H))){
      g.fillStyle="#2A333D";g.beginPath();g.arc(W/2,H/2-30,62,0,Math.PI*2);g.fill();
      g.fillStyle="#DDE3EA";g.font="700 54px system-ui,sans-serif";g.textAlign="center";g.textBaseline="middle";
      g.fillText(String(name||"?").trim().charAt(0).toUpperCase()||"?",W/2,H/2-28);
    }
    const lid=CL.room&&CL.room.localParticipant&&CL.room.localParticipant.identity;
    let mine=null;CL.tiles.forEach(el=>{if(el.dataset.pid===lid&&el.classList.contains("has-v")&&!el.classList.contains("screen"))mine=el.querySelector("video");});
    if(mine&&mine.videoWidth){
      const w=104,h=138,x=W-w-12,y=12;
      g.save();rr(g,x,y,w,h,12);g.clip();
      if(CL.facing==="user"){g.translate(x*2+w,0);g.scale(-1,1);}
      cover(g,mine,x,y,w,h);g.restore();
      g.strokeStyle="rgba(255,255,255,.75)";g.lineWidth=2;rr(g,x,y,w,h,12);g.stroke();
    }
    const grd=g.createLinearGradient(0,H-110,0,H);grd.addColorStop(0,"rgba(0,0,0,0)");grd.addColorStop(1,"rgba(0,0,0,.78)");
    g.fillStyle=grd;g.fillRect(0,H-110,W,110);
    const sub=(document.getElementById("cl-sub")||{}).textContent||"";
    g.textAlign="left";g.textBaseline="alphabetic";g.fillStyle="#FFFFFF";g.font="700 24px system-ui,sans-serif";
    g.fillText(String(name).slice(0,22),16,H-46);
    g.fillStyle="rgba(255,255,255,.85)";g.font="500 19px system-ui,sans-serif";g.fillText(String(sub).slice(0,30),16,H-18);
    if(CL.mic===false){g.fillStyle="#E5484D";g.beginPath();g.arc(W-28,H-30,14,0,Math.PI*2);g.fill();g.strokeStyle="#fff";g.lineWidth=2.5;g.beginPath();g.moveTo(W-36,H-38);g.lineTo(W-20,H-22);g.stroke();}
  }
  function flLoop(on){
    if(FL.iv){clearInterval(FL.iv);FL.iv=null;}
    if(FL.wk){try{FL.wk.terminate();}catch(_){}FL.wk=null;}
    if(!on)return;
    try{
      const src="let i=setInterval(()=>postMessage(0),66);onmessage=()=>{clearInterval(i);close();};";
      const url=URL.createObjectURL(new Blob([src],{type:"text/javascript"}));
      FL.wk=new Worker(url);URL.revokeObjectURL(url);
      FL.wk.onmessage=()=>{try{flDraw();}catch(_){}};
    }catch(_){FL.iv=setInterval(()=>{try{flDraw();}catch(_){}},66);}
  }
  async function flOpen(){
    if(!CL.call||!CL.room){return;}
    if(!floatOK()){toast(tt("cl_float_na","Ton navigateur ne permet pas la fenêtre flottante."),"error");return;}
    flPrep();
    try{
      flDraw();flLoop(true);
      if(document.pictureInPictureElement===FL.v){await document.exitPictureInPicture();return;}
      if(FL.v.readyState<1)await new Promise(r=>{FL.v.addEventListener("loadedmetadata",r,{once:true});setTimeout(r,800);});
      await FL.v.requestPictureInPicture();
      FL.on=true;
    }catch(e){flLoop(false);toast(tt("cl_float_na","Ton navigateur ne permet pas la fenêtre flottante."),"error");}
  }
  async function flClose(){
    flLoop(false);FL.on=false;
    try{if(document.pictureInPictureElement)await document.exitPictureInPicture();}catch(_){}
  }
  window.clFloat=flOpen;
  function floatBtn(){
    const top=document.querySelector("#cl-ov .cl-top");if(!top)return;
    let b=top.querySelector(".zc-float-b");
    const show=floatOK()&&!!CL.call&&!!CL.room;
    if(!show){if(b)b.remove();return;}
    if(!b){
      b=document.createElement("button");b.type="button";b.className="cl-ib zc-float-b";
      b.innerHTML='<svg class="zc-pip-ic" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 19h-6a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v4"></path><path d="M14 15a1 1 0 0 1 1 -1h5a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1z"></path></svg>';
      b.addEventListener("click",flOpen);
      const lock=top.querySelector(".cl-lock");top.insertBefore(b,lock||null);
    }
    const l=tt("cl_float","Fenêtre flottante");b.setAttribute("aria-label",l);b.title=l;
  }
  function msSync(){
    const ms=navigator.mediaSession;if(!ms)return;
    try{if(typeof ms.setMicrophoneActive==="function")ms.setMicrophoneActive(!!CL.mic);}catch(_){}
    try{if(typeof ms.setCameraActive==="function")ms.setCameraActive(!!CL.cam);}catch(_){}
  }
  function msBind(on){
    const ms=navigator.mediaSession;if(!ms)return;
    const set=(a,f)=>{try{ms.setActionHandler(a,on?f:null);}catch(_){}};
    set("enterpictureinpicture",()=>{flPrep();flDraw();flLoop(true);try{FL.v&&FL.v.requestPictureInPicture().catch(()=>flLoop(false));}catch(_){flLoop(false);}});
    set("hangup",()=>{try{clHangup();}catch(_){}});
    set("togglemicrophone",()=>{try{clToggleMic().then(msSync);}catch(_){}});
    set("togglecamera",()=>{try{clToggleCam().then(msSync);}catch(_){}});
    if(on)msSync();
  }
  if(typeof clRenderCall==="function"){
    const prevRC=clRenderCall;
    clRenderCall=function(){const r=prevRC.apply(this,arguments);try{css();flPrep();msBind(true);floatBtn();}catch(_){}return r;};
  }
  if(typeof clBar==="function"){
    const prevB=clBar;
    clBar=function(){const r=prevB.apply(this,arguments);try{msSync();floatBtn();}catch(_){}return r;};
  }
  if(typeof clMoreOpen==="function"){
    const prevMO=clMoreOpen;
    clMoreOpen=async function(){
      const r=await prevMO.apply(this,arguments);
      try{
        const s=document.querySelector("#cl-more .cl-more-s");
        if(s&&floatOK()&&CL.room&&!s.querySelector(".zc-float-mi")){
          const b=document.createElement("button");b.type="button";b.className="cl-mi zc-float-mi";
          b.innerHTML='<svg class="zc-pip-ic" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 19h-6a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v4"></path><path d="M14 15a1 1 0 0 1 1 -1h5a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1z"></path></svg><span><b></b><small></small></span>';
          b.querySelector("b").textContent=tt("cl_float","Fenêtre flottante");
          b.querySelector("small").textContent=tt("cl_float_x","Continue l'appel par-dessus tes autres applis");
          b.addEventListener("click",()=>{try{clMoreClose();}catch(_){}flOpen();});
          const grab=s.querySelector(".cl-grab");s.insertBefore(b,grab?grab.nextSibling:s.firstChild);
        }
      }catch(_){}
      return r;
    };
  }
  if(typeof clFinish==="function"){
    const prevF=clFinish;
    clFinish=function(){try{flClose();msBind(false);}catch(_){}return prevF.apply(this,arguments);};
  }
  css();
  window.ZC13104={applyPos,loadPos,camKind,camIdx,camList,hasImage,flDraw,flOpen,FL};
})();
