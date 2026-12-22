(function(){
  const tt=(k,fb)=>{try{const x=t(k);if(x&&x!==k)return x;}catch(_){}return fb;};
  const touched=new Set();
  if(typeof abInitSel==="function"){
    abInitSel=function(){
      touched.clear();
      _ab.sel={};
    };
  }
  if(typeof abPick==="function"){
    const prevPick=abPick;
    abPick=function(k,tier){touched.add(k);return prevPick.apply(this,arguments);};
  }
  if(typeof abSectorCard==="function"){
    const prevCard=abSectorCard;
    abSectorCard=function(s){
      let h=prevCard.apply(this,arguments);
      if(s&&!touched.has(s.key)&&!(_ab.sel||{})[s.key]){
        h=h.replace('class="ab-tier none on" aria-pressed="true"','class="ab-tier none" aria-pressed="false"');
      }
      return h;
    };
  }
  if(typeof abUpdateMbar==="function"){
    const prevBar=abUpdateMbar;
    abUpdateMbar=function(){
      const bar=document.getElementById("ab-mbar");if(!bar)return prevBar.apply(this,arguments);
      let vis=false;try{vis=_abSumVisible;}catch(_){}
      if(!_ab.quote&&!vis){
        const l=document.getElementById("ab-mbar-l"),v=document.getElementById("ab-mbar-v");
        if(l)l.textContent=tt("ab_none_chosen","Aucune formule choisie");
        if(v)v.textContent="—";
        bar.classList.add("zf-empty");bar.hidden=false;return;
      }
      bar.classList.remove("zf-empty");
      return prevBar.apply(this,arguments);
    };
  }
  window.ZF13107={touched};
})();
