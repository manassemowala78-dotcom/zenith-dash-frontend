function zvFit(m){
  if(!m||!m.isConnected)return;
  const vw=document.documentElement.clientWidth||window.innerWidth,vh=window.innerHeight;
  m.style.maxWidth=Math.max(160,vw-16)+"px";
  let r=m.getBoundingClientRect();
  if(r.width===0)return;
  const cs=getComputedStyle(m);
  if(r.left<8||r.right>vw-8){
    const curL=parseFloat(cs.left);
    const base=isNaN(curL)?0:curL;
    let shift=0;
    if(r.left<8)shift=8-r.left;else if(r.right>vw-8)shift=(vw-8)-r.right;
    m.style.left=(base+shift)+"px";m.style.right="auto";
    r=m.getBoundingClientRect();
    if(r.left<8){m.style.left=(parseFloat(getComputedStyle(m).left)+(8-r.left))+"px";}
  }
  r=m.getBoundingClientRect();
  if(r.bottom>vh-8&&r.height<vh-16){m.style.maxHeight=Math.max(120,vh-16-Math.max(8,r.top))+"px";m.style.overflowY="auto";}
}
const ZV_SEL=".zd-more.open .zd-more-m,#quick-actions,.zf-tip";
function zvFitAll(){document.querySelectorAll(ZV_SEL).forEach(m=>{if(m.offsetParent!==null||getComputedStyle(m).position==="fixed")zvFit(m);});}
let zvT=null;
function zvSoon(){clearTimeout(zvT);zvT=setTimeout(()=>{try{zvFitAll();}catch(_){}},16);}
try{
  const mo=new MutationObserver(muts=>{for(const m of muts){const t=m.target;if(t.nodeType===1&&(t.classList.contains("zd-more")||t.closest&&t.closest(".zd-more.open")||t.id==="quick-actions")){zvSoon();return;}}});
  mo.observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:["class"],childList:true});
}catch(_){}
try{
  if(typeof ResizeObserver!=="undefined"){
    const ro=new ResizeObserver(()=>zvSoon());
    document.addEventListener("click",()=>setTimeout(()=>{document.querySelectorAll(".zd-more.open .zd-more-m").forEach(m=>{if(!m.dataset.zv){m.dataset.zv="1";ro.observe(m);}});zvFitAll();},0),true);
  }
}catch(_){}
window.addEventListener("resize",zvSoon);
window.addEventListener("orientationchange",()=>setTimeout(zvSoon,250));
