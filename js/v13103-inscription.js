(function(){
  const CODES=["AD", "AE", "AF", "AG", "AI", "AL", "AM", "AO", "AR", "AS", "AT", "AU", "AW", "AX", "AZ", "BA", "BB", "BD", "BE", "BF", "BG", "BH", "BI", "BJ", "BL", "BM", "BN", "BO", "BQ", "BR", "BS", "BT", "BW", "BY", "BZ", "CA", "CC", "CD", "CF", "CG", "CH", "CI", "CK", "CL", "CM", "CN", "CO", "CR", "CU", "CV", "CW", "CX", "CY", "CZ", "DE", "DJ", "DK", "DM", "DO", "DZ", "EC", "EE", "EG", "EH", "ER", "ES", "ET", "FI", "FJ", "FK", "FM", "FO", "FR", "GA", "GB", "GD", "GE", "GF", "GG", "GH", "GI", "GL", "GM", "GN", "GP", "GQ", "GR", "GT", "GU", "GW", "GY", "HK", "HN", "HR", "HT", "HU", "ID", "IE", "IL", "IM", "IN", "IQ", "IR", "IS", "IT", "JE", "JM", "JO", "JP", "KE", "KG", "KH", "KI", "KM", "KN", "KP", "KR", "KW", "KY", "KZ", "LA", "LB", "LC", "LI", "LK", "LR", "LS", "LT", "LU", "LV", "LY", "MA", "MC", "MD", "ME", "MF", "MG", "MH", "MK", "ML", "MM", "MN", "MO", "MP", "MQ", "MR", "MS", "MT", "MU", "MV", "MW", "MX", "MY", "MZ", "NA", "NC", "NE", "NF", "NG", "NI", "NL", "NO", "NP", "NR", "NU", "NZ", "OM", "PA", "PE", "PF", "PG", "PH", "PK", "PL", "PM", "PN", "PR", "PS", "PT", "PW", "PY", "QA", "RE", "RO", "RS", "RU", "RW", "SA", "SB", "SC", "SD", "SE", "SG", "SH", "SI", "SJ", "SK", "SL", "SM", "SN", "SO", "SR", "SS", "ST", "SV", "SX", "SY", "SZ", "TC", "TD", "TF", "TG", "TH", "TJ", "TK", "TL", "TM", "TN", "TO", "TR", "TT", "TV", "TW", "TZ", "UA", "UG", "US", "UY", "UZ", "VA", "VC", "VE", "VG", "VI", "VN", "VU", "WF", "WS", "XK", "YE", "YT", "ZA", "ZM", "ZW"];
  const FR={"AF": "Afghanistan", "ZA": "Afrique du Sud", "AL": "Albanie", "DZ": "Algérie", "DE": "Allemagne", "AD": "Andorre", "AO": "Angola", "AI": "Anguilla", "AG": "Antigua-et-Barbuda", "SA": "Arabie saoudite", "AR": "Argentine", "AM": "Arménie", "AW": "Aruba", "AU": "Australie", "AT": "Autriche", "AZ": "Azerbaïdjan", "BS": "Bahamas", "BH": "Bahreïn", "BD": "Bangladesh", "BB": "Barbade", "BE": "Belgique", "BZ": "Belize", "BJ": "Bénin", "BM": "Bermudes", "BT": "Bhoutan", "BY": "Biélorussie", "BO": "Bolivie", "BA": "Bosnie-Herzégovine", "BW": "Botswana", "BR": "Brésil", "BN": "Brunei", "BG": "Bulgarie", "BF": "Burkina Faso", "BI": "Burundi", "KH": "Cambodge", "CM": "Cameroun", "CA": "Canada", "CV": "Cap-Vert", "CL": "Chili", "CN": "Chine", "CY": "Chypre", "CO": "Colombie", "KM": "Comores", "KP": "Corée du Nord", "KR": "Corée du Sud", "CR": "Costa Rica", "CI": "Côte d’Ivoire", "HR": "Croatie", "CU": "Cuba", "CW": "Curaçao", "DK": "Danemark", "DJ": "Djibouti", "DM": "Dominique", "EG": "Égypte", "AE": "Émirats arabes unis", "EC": "Équateur", "ER": "Érythrée", "ES": "Espagne", "EE": "Estonie", "SZ": "Eswatini", "VA": "État de la Cité du Vatican", "US": "États-Unis", "ET": "Éthiopie", "FJ": "Fidji", "FI": "Finlande", "FR": "France", "GA": "Gabon", "GM": "Gambie", "GE": "Géorgie", "GH": "Ghana", "GI": "Gibraltar", "GR": "Grèce", "GD": "Grenade", "GL": "Groenland", "GP": "Guadeloupe", "GU": "Guam", "GT": "Guatemala", "GG": "Guernesey", "GN": "Guinée", "GQ": "Guinée équatoriale", "GW": "Guinée-Bissau", "GY": "Guyana", "GF": "Guyane française", "HT": "Haïti", "HN": "Honduras", "HU": "Hongrie", "CX": "Île Christmas", "IM": "Île de Man", "NF": "Île Norfolk", "AX": "Îles Åland", "KY": "Îles Caïmans", "CC": "Îles Cocos", "CK": "Îles Cook", "FO": "Îles Féroé", "FK": "Îles Malouines", "MP": "Îles Mariannes du Nord", "MH": "Îles Marshall", "PN": "Îles Pitcairn", "SB": "Îles Salomon", "TC": "Îles Turques-et-Caïques", "VG": "Îles Vierges britanniques", "VI": "Îles Vierges des États-Unis", "IN": "Inde", "ID": "Indonésie", "IQ": "Irak", "IR": "Iran", "IE": "Irlande", "IS": "Islande", "IL": "Israël", "IT": "Italie", "JM": "Jamaïque", "JP": "Japon", "JE": "Jersey", "JO": "Jordanie", "KZ": "Kazakhstan", "KE": "Kenya", "KG": "Kirghizstan", "KI": "Kiribati", "XK": "Kosovo", "KW": "Koweït", "RE": "La Réunion", "LA": "Laos", "LS": "Lesotho", "LV": "Lettonie", "LB": "Liban", "LR": "Liberia", "LY": "Libye", "LI": "Liechtenstein", "LT": "Lituanie", "LU": "Luxembourg", "MK": "Macédoine du Nord", "MG": "Madagascar", "MY": "Malaisie", "MW": "Malawi", "MV": "Maldives", "ML": "Mali", "MT": "Malte", "MA": "Maroc", "MQ": "Martinique", "MU": "Maurice", "MR": "Mauritanie", "YT": "Mayotte", "MX": "Mexique", "FM": "Micronésie", "MD": "Moldavie", "MC": "Monaco", "MN": "Mongolie", "ME": "Monténégro", "MS": "Montserrat", "MZ": "Mozambique", "MM": "Myanmar (Birmanie)", "NA": "Namibie", "NR": "Nauru", "NP": "Népal", "NI": "Nicaragua", "NE": "Niger", "NG": "Nigeria", "NU": "Niue", "NO": "Norvège", "NC": "Nouvelle-Calédonie", "NZ": "Nouvelle-Zélande", "OM": "Oman", "UG": "Ouganda", "UZ": "Ouzbékistan", "PK": "Pakistan", "PW": "Palaos", "PA": "Panama", "PG": "Papouasie-Nouvelle-Guinée", "PY": "Paraguay", "NL": "Pays-Bas", "BQ": "Pays-Bas caribéens", "PE": "Pérou", "PH": "Philippines", "PL": "Pologne", "PF": "Polynésie française", "PR": "Porto Rico", "PT": "Portugal", "QA": "Qatar", "HK": "R.A.S. chinoise de Hong Kong", "MO": "R.A.S. chinoise de Macao", "CF": "République centrafricaine", "CD": "République démocratique du Congo", "DO": "République dominicaine", "CG": "République du Congo", "RO": "Roumanie", "GB": "Royaume-Uni", "RU": "Russie", "RW": "Rwanda", "EH": "Sahara occidental", "BL": "Saint-Barthélemy", "KN": "Saint-Christophe-et-Niévès", "SM": "Saint-Marin", "MF": "Saint-Martin", "SX": "Saint-Martin (partie néerlandaise)", "PM": "Saint-Pierre-et-Miquelon", "VC": "Saint-Vincent-et-les Grenadines", "SH": "Sainte-Hélène", "LC": "Sainte-Lucie", "SV": "Salvador", "WS": "Samoa", "AS": "Samoa américaines", "ST": "Sao Tomé-et-Principe", "SN": "Sénégal", "RS": "Serbie", "SC": "Seychelles", "SL": "Sierra Leone", "SG": "Singapour", "SK": "Slovaquie", "SI": "Slovénie", "SO": "Somalie", "SD": "Soudan", "SS": "Soudan du Sud", "LK": "Sri Lanka", "SE": "Suède", "CH": "Suisse", "SR": "Suriname", "SJ": "Svalbard et Jan Mayen", "SY": "Syrie", "TJ": "Tadjikistan", "TW": "Taïwan", "TZ": "Tanzanie", "TD": "Tchad", "CZ": "Tchéquie", "TF": "Terres australes françaises", "PS": "Territoires palestiniens", "TH": "Thaïlande", "TL": "Timor oriental", "TG": "Togo", "TK": "Tokelau", "TO": "Tonga", "TT": "Trinité-et-Tobago", "TN": "Tunisie", "TM": "Turkménistan", "TR": "Turquie", "TV": "Tuvalu", "UA": "Ukraine", "UY": "Uruguay", "VU": "Vanuatu", "VE": "Venezuela", "VN": "Viêt Nam", "WF": "Wallis-et-Futuna", "YE": "Yémen", "ZM": "Zambie", "ZW": "Zimbabwe"};
  const OV={fr:{CD:"République démocratique du Congo",CG:"République du Congo"},en:{CD:"DR Congo",CG:"Republic of the Congo"},es:{CD:"República Democrática del Congo",CG:"República del Congo"},ar:{CD:"جمهورية الكونغو الديمقراطية",CG:"جمهورية الكونغو"},sw:{CD:"Jamhuri ya Kidemokrasia ya Kongo",CG:"Jamhuri ya Kongo"},ln:{CD:"Republíki ya Kongó Demokratíki",CG:"Republíki ya Kongó"}};
  const EUR="AD AT CY EE FI GR HR IE LT LU LV MC ME MT SI SK SM VA XK GF GP MQ RE YT PM BL MF".split(" ");
  try{if(typeof COUNTRY_CUR==="object"){EUR.forEach(c=>{if(!COUNTRY_CUR[c])COUNTRY_CUR[c]="EUR";});}}catch(_){}
  function lang(){try{return ((typeof State!=="undefined"&&State)&&State.lang)||document.documentElement.lang||"fr";}catch(_){return "fr";}}
  function names(l){
    let dn=null;try{dn=new Intl.DisplayNames([l==="ln"?"ln":l],{type:"region"});}catch(_){dn=null;}
    const ov=OV[l]||{};
    return CODES.map(c=>{let n=ov[c];if(!n&&l!=="fr"&&dn){try{const x=dn.of(c);if(x&&x!==c)n=x;}catch(_){}}return [c,n||FR[c]||c];});
  }
  function fill(sel,l){
    if(!sel)return;
    const keep=sel.value;
    let coll;try{coll=new Intl.Collator(l);}catch(_){coll=new Intl.Collator("fr");}
    const rows=names(l).sort((a,b)=>coll.compare(a[1],b[1]));
    const frag=document.createDocumentFragment();
    rows.forEach(([c,n])=>{const o=document.createElement("option");o.value=c;o.textContent=n;frag.appendChild(o);});
    sel.textContent="";sel.appendChild(frag);
    if(keep&&CODES.includes(keep))sel.value=keep;
    sel.dataset.zdLang=l;
  }
  function zdFillCountries(){const l=lang();fill(document.getElementById("prof-country"),l);fill(document.getElementById("reg-country"),l);}
  window.zdFillCountries=zdFillCountries;window.ZD_COUNTRY_CODES=CODES;
  if(typeof initRegCurrency==="function"){
    const prev=initRegCurrency;
    initRegCurrency=function(){
      const cs=document.getElementById("reg-country");
      if(cs&&!cs.dataset.zdInit){fill(cs,lang());cs.value="CD";cs.dataset.zdInit="1";}
      else if(cs&&cs.dataset.zdLang!==lang())fill(cs,lang());
      return prev.apply(this,arguments);
    };
  }
  if(typeof applyLanguage==="function"){
    const prevL=applyLanguage;
    applyLanguage=function(){const r=prevL.apply(this,arguments);Promise.resolve(r).then(()=>{try{zdFillCountries();}catch(_){}}).catch(()=>{});return r;};
  }
  window._regRoleLocked=false;
  if(typeof ldPickRole==="function"){
    const prevP=ldPickRole;
    ldPickRole=function(role){window._regRoleLocked=true;try{_regAccountType=role==="client"?"client":"manager";}catch(_){}const r=prevP.apply(this,arguments);try{abRenderRegRoles();}catch(_){}return r;};
  }
  if(typeof renderLanding==="function"){
    const prevR=renderLanding;
    renderLanding=function(){window._regRoleLocked=false;return prevR.apply(this,arguments);};
  }
  if(typeof abRenderRegRoles==="function"){
    const prevA=abRenderRegRoles;
    abRenderRegRoles=function(){
      const box=document.getElementById("reg-roles");if(!box)return;
      if(!window._regRoleLocked){box.classList.remove("reg-roles-one");return prevA.apply(this,arguments);}
      const r=_regAccountType==="client"?"client":"manager";
      const esc2=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
      box.classList.add("reg-roles-one");
      box.removeAttribute("role");
      box.innerHTML=`<div class="reg-chosen" data-role="${r}"><span class="rc-ic"><i class="ti ${r==="client"?"ti-shopping-bag":"ti-building-store"}" aria-hidden="true"></i></span><span class="rc-tx"><b>${esc2(t("zl_kind_"+r))}</b><span class="rr-b ${r==="client"?"free":"trial"}">${esc2(t("reg_type_"+r+"_badge"))}</span></span><button type="button" class="rc-chg" data-rc-change>${esc2(t("reg_change"))}</button></div>`;
      box.querySelector("[data-rc-change]").addEventListener("click",()=>{window._regRoleLocked=false;box.setAttribute("role","radiogroup");abRenderRegRoles();});
      abRegRole(r);
    };
  }
  function boot(){
    try{const ps=document.getElementById("prof-country");if(ps&&ps.options.length<CODES.length)fill(ps,lang());}catch(_){}
    try{if(typeof abRenderRegRoles==="function"&&document.getElementById("reg-roles"))abRenderRegRoles();}catch(_){}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
