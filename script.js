
/* ── SIDEBAR ── */
function closeSB(){document.getElementById('sidebar').classList.remove('open');document.getElementById('ovl').classList.remove('show');}
document.getElementById('sb-toggle').addEventListener('click',function(){document.getElementById('sidebar').classList.toggle('open');document.getElementById('ovl').classList.toggle('show');});
function toggleSub(s,b){document.getElementById(s).classList.toggle('on');document.getElementById(b).classList.toggle('exp');}

/* ── PANELS ── */
function openPanel(id){closeAllPanels();var p=document.getElementById(id);if(p){p.classList.add('show');document.getElementById('ovl').classList.add('show');}}
function closePanel(id){var p=document.getElementById(id);if(p)p.classList.remove('show');if(!document.querySelector('.panel.show'))document.getElementById('ovl').classList.remove('show');}
function closeAllPanels(){document.querySelectorAll('.panel').forEach(function(p){p.classList.remove('show');});}

/* ── SCROLL ── */
function gotoS(id){closeAllPanels();closeSB();document.getElementById('ovl').classList.remove('show');var el=document.getElementById(id);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});}
document.querySelectorAll('nav .nav-link[onclick*="gotoS"]').forEach(function(a){});

/* ── MODAL ── */
var _ms='';
function doModal(t,b,bl,st){document.getElementById('modal-title').textContent=t||'';document.getElementById('modal-body').textContent=b||'';var b1=document.getElementById('mb1'),b2=document.getElementById('mb2');b1.textContent=bl||'Got it';_ms=st||'';if(_ms){b1.onclick=function(){closeModal();setTimeout(function(){gotoS(_ms);},200);};b2.style.display='block';b2.onclick=closeModal;}else{b1.onclick=closeModal;b2.style.display='none';}document.getElementById('modal-bg').classList.add('show');}
function closeModal(){document.getElementById('modal-bg').classList.remove('show');}
document.getElementById('modal-bg').addEventListener('click',function(e){if(e.target===this)closeModal();});
document.getElementById('modal-x').addEventListener('click',closeModal);

/* ── TOAST ── */
var _tt;
function showToast(m){var t=document.getElementById('toast');t.textContent=m;t.classList.add('on');clearTimeout(_tt);_tt=setTimeout(function(){t.classList.remove('on');},2900);}

/* ── SEARCH ── */
function doSearch(){var q=document.getElementById('srch').value.trim();if(!q){showToast('⚠️ Enter a search term first.');return;}showToast('🔍 Searching for "'+q+'"…');setTimeout(function(){showToast('✅ Results for "'+q+'" — scroll sections below.');},1200);}

/* ── CHAT ── */
function toggleChat(){document.getElementById('chatbot').classList.toggle('open');}
var _bots=['Our marketplace has 50+ verified products daily. 🌾','Apply for loans from the Loan Features section above.','All land listings are govt-approved and title-verified. 📋','Click "Sell Scrap" on any industry card — it\'s free!','Support 24/7 at support@grassplatform.com 📧','Loan eligibility check takes under 2 minutes. Try it!','Free to join — small success fee on completed deals only.','We serve 6 states: TG, AP, KA, TN, MH & GJ. 🗺️'];
var _ri=0;
function sendChat(){var i=document.getElementById('ch-text'),m=i.value.trim();if(!m)return;var b=document.getElementById('cmsg'),u=document.createElement('div');u.className='msg usr';u.textContent=m;b.appendChild(u);i.value='';b.scrollTop=b.scrollHeight;setTimeout(function(){var r=document.createElement('div');r.className='msg bot';r.textContent=_bots[_ri%_bots.length];b.appendChild(r);_ri++;b.scrollTop=b.scrollHeight;},750);}

/* ── HELPERS ── */
function gv(id){var el=document.getElementById(id);return el?el.value.trim():'';}
function sv(id,val){var el=document.getElementById(id);if(el)el.textContent=val||'—';}
function resetPF(fi,ci){var f=document.getElementById(fi),c=document.getElementById(ci);if(f)f.style.display='block';if(c){c.classList.remove('show');c.style.display='';}}
function showCard(fi,ci){var f=document.getElementById(fi),c=document.getElementById(ci);if(f)f.style.display='none';if(c){c.classList.add('show');}}

/* ── PANEL VALIDATION ── */
function vPf(fields){var ok=true;fields.forEach(function(f){var el=document.getElementById(f.id),e=document.getElementById(f.err),v=el?el.value.trim():'';var p=f.fn?f.fn(v):v.length>0;e.classList.toggle('on',!p);if(!p)ok=false;});return ok;}

/* LOGIN */
function submitLogin(){
  var ok=vPf([{id:'l-em',err:'le-em',fn:function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);}},{id:'l-pw',err:'le-pw',fn:function(v){return v.length>0;}}]);
  if(ok){sv('lf-show-em',gv('l-em'));showCard('lf-inner','lf-card');showToast('✅ Login successful! Welcome back.');}
}

/* REGISTER INDUSTRY */
function submitIndReg(){
  var ok=vPf([{id:'in-name',err:'ine-name'},{id:'in-type',err:'ine-type'},{id:'in-owner',err:'ine-owner'},{id:'in-phone',err:'ine-phone',fn:function(v){return v.replace(/\D/g,'').length>=10;}},{id:'in-email',err:'ine-email',fn:function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);}},{id:'in-loc',err:'ine-loc'}]);
  if(ok){sv('ind-c-name',gv('in-name'));sv('ind-c-type',gv('in-type'));sv('ind-c-owner',gv('in-owner'));sv('ind-c-phone',gv('in-phone'));sv('ind-c-email',gv('in-email'));sv('ind-c-loc',gv('in-loc'));sv('ind-c-req',gv('in-req')||'To be specified');showCard('ind-f','ind-card');showToast('🏭 Industry registered! Under review.');}
}

/* LIST MARKETPLACE */
function submitMpReg(){
  var ok=vPf([{id:'mp-name',err:'mpe-name'},{id:'mp-phone',err:'mpe-phone',fn:function(v){return v.replace(/\D/g,'').length>=10;}},{id:'mp-type',err:'mpe-type'},{id:'mp-qty',err:'mpe-qty',fn:function(v){return v>0;}},{id:'mp-loc',err:'mpe-loc'}]);
  if(ok){sv('mp-c-name',gv('mp-name'));sv('mp-c-phone',gv('mp-phone'));sv('mp-c-type',gv('mp-type'));sv('mp-c-qty',gv('mp-qty'));sv('mp-c-qual',document.getElementById('mp-qual').value);sv('mp-c-price',gv('mp-price')?'₹'+gv('mp-price')+'/ton':'Negotiable');sv('mp-c-loc',gv('mp-loc'));showCard('mp-f','mp-card');showToast('🛒 Listing posted successfully!');}
}

/* REGISTER LAND */
function submitLandReg(){
  var ok=vPf([{id:'ld-name',err:'lde-name'},{id:'ld-phone',err:'lde-phone',fn:function(v){return v.replace(/\D/g,'').length>=10;}},{id:'ld-survey',err:'lde-survey'},{id:'ld-size',err:'lde-size',fn:function(v){return v>0;}},{id:'ld-type',err:'lde-type'},{id:'ld-loc',err:'lde-loc'}]);
  if(ok){sv('ld-c-name',gv('ld-name'));sv('ld-c-survey',gv('ld-survey'));sv('ld-c-type',document.getElementById('ld-type').value);sv('ld-c-size',gv('ld-size'));sv('ld-c-price',gv('ld-price')?'₹'+parseInt(gv('ld-price')).toLocaleString('en-IN'):'Not specified');sv('ld-c-loc',gv('ld-loc'));showCard('land-f','land-card');showToast('🏞️ Land registered for verification!');}
}

/* APPLY LOAN */
function submitLoanApply(){
  var ok=vPf([{id:'ln-name',err:'lne-name'},{id:'ln-phone',err:'lne-phone',fn:function(v){return v.replace(/\D/g,'').length>=10;}},{id:'ln-email',err:'lne-email',fn:function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);}},{id:'ln-type',err:'lne-type'},{id:'ln-amount',err:'lne-amount',fn:function(v){return v>0;}},{id:'ln-addr',err:'lne-addr'}]);
  if(ok){var ref='GRS-LN-'+new Date().getFullYear()+'-'+Math.floor(Math.random()*90000+10000);sv('ln-c-name',gv('ln-name'));sv('ln-c-phone',gv('ln-phone'));sv('ln-c-type',document.getElementById('ln-type').value);sv('ln-c-amount','₹'+parseInt(gv('ln-amount')).toLocaleString('en-IN'));sv('ln-c-addr',gv('ln-addr'));sv('ln-c-ref',ref);showCard('ln-f','ln-card');showToast('💰 Loan application submitted! Ref: '+ref);}
}

/* SELL SCRAP */
function submitSell(){
  var ok=vPf([{id:'sl-name',err:'sle-name'},{id:'sl-phone',err:'sle-phone',fn:function(v){return v.replace(/\D/g,'').length>=10;}},{id:'sl-type',err:'sle-type'},{id:'sl-qty',err:'sle-qty',fn:function(v){return v>0;}},{id:'sl-loc',err:'sle-loc'}]);
  if(ok){sv('sl-c-name',gv('sl-name'));sv('sl-c-phone',gv('sl-phone'));sv('sl-c-type',document.getElementById('sl-type').value);sv('sl-c-qty',gv('sl-qty'));sv('sl-c-qual',document.getElementById('sl-qual').value);sv('sl-c-price',gv('sl-price')?'₹'+gv('sl-price')+'/ton':'Negotiable');sv('sl-c-loc',gv('sl-loc'));showCard('sell-f','sell-card');showToast('✅ Scrap listing posted!');}
}

/* BUY REQUEST */
function submitBuyReq(){
  var ok=vPf([{id:'by-name',err:'bye-name'},{id:'by-phone',err:'bye-phone',fn:function(v){return v.replace(/\D/g,'').length>=10;}},{id:'by-prod',err:'bye-prod'},{id:'by-qty',err:'bye-qty',fn:function(v){return v>0;}}]);
  if(ok){sv('by-c-name',gv('by-name'));sv('by-c-phone',gv('by-phone'));sv('by-c-prod',document.getElementById('by-prod').value);sv('by-c-qty',gv('by-qty'));sv('by-c-budget',gv('by-budget')?'₹'+gv('by-budget')+'/ton':'Flexible');sv('by-c-dest',gv('by-dest')||'Not specified');showCard('buy-f','buy-card');showToast('📨 Buy request submitted!');}
}

/* ELIGIBILITY */
function checkElig(){
  var ok=vPf([{id:'eg-amount',err:'ege-amount',fn:function(v){return v>0;}}]);
  if(ok){var occ=document.getElementById('eg-occ').value,exp=document.getElementById('eg-exp').value,amt=parseInt(gv('eg-amount')),inc=parseInt(gv('eg-income'))||0,land=document.getElementById('eg-land').value;var loans='';if(amt<=250000)loans='✅ Agricultural Loan\n✅ Crop Insurance Loan\n✅ Tractor Loan';else if(amt<=1000000)loans='✅ Agricultural Loan\n✅ Equipment Financing\n✅ Tractor Loan\n✅ Home Loan';else loans='✅ Business Expansion Loan\n✅ Equipment Financing\n✅ Green Energy Loan\n✅ Irrigation Loan';if(occ==='Agricultural Business')loans+='  \n✅ Working Capital Loan';sv('eg-c-occ',occ);sv('eg-c-exp',exp);sv('eg-c-income',inc?'₹'+inc.toLocaleString('en-IN'):'-');sv('eg-c-amount','₹'+amt.toLocaleString('en-IN'));document.getElementById('eg-c-loans').textContent=loans;showCard('elig-f','elig-card');showToast('🎯 Eligibility check complete!');}
}

/* LOAN STATUS */
function checkStatus(){
  var ok=vPf([{id:'st-ref',err:'ste-ref',fn:function(v){return v.length>=5;}}]);
  if(ok){sv('st-c-ref',gv('st-ref'));showCard('stat-f','stat-card');}
}

/* LAND VERIFY */
function submitVerify(){
  var ok=vPf([{id:'vf-sur',err:'vfe-sur'},{id:'vf-dist',err:'vfe-dist'}]);
  if(ok){sv('vf-c-sur',gv('vf-sur'));sv('vf-c-dist',gv('vf-dist'));sv('vf-c-state',document.getElementById('vf-state').value);showCard('vfy-f','vfy-card');showToast('🔍 Verification initiated!');}
}

/* CONTACT INDUSTRY */
function submitContactInd(){
  var ok=vPf([{id:'ci-name',err:'cie-name'},{id:'ci-phone',err:'cie-phone',fn:function(v){return v.replace(/\D/g,'').length>=10;}},{id:'ci-ind',err:'cie-ind'}]);
  if(ok){sv('ci-c-name',gv('ci-name'));sv('ci-c-phone',gv('ci-phone'));sv('ci-c-ind',document.getElementById('ci-ind').value);sv('ci-c-scrap',document.getElementById('ci-scrap').value);sv('ci-c-qty',gv('ci-qty')||'Not specified');showCard('ci-f','ci-card');showToast('📨 Message sent to industry manager!');}
}

/* SUPPORT */
function submitSupport(){
  var ok=vPf([{id:'sp-nm',err:'spe-nm'},{id:'sp-ct',err:'spe-ct'},{id:'sp-msg',err:'spe-msg',fn:function(v){return v.length>5;}}]);
  if(ok){var tid='GRS-'+Math.floor(Math.random()*90000+10000);sv('sp-c-nm',gv('sp-nm'));sv('sp-c-ct',gv('sp-ct'));sv('sp-c-cat',document.getElementById('sp-cat').value);sv('sp-c-id',tid);showCard('sp-f','sp-card');showToast('🎫 Support ticket #'+tid+' created!');}
}

/* MAIN FORM */
function getV(id){return document.getElementById(id).value.trim();}
function setE(id,show,msg){var e=document.getElementById(id);if(show){if(msg)e.textContent=msg;e.classList.add('on');}else e.classList.remove('on');}
function submitMainForm(){
  var ok=true;
  var em=getV('r-email'),ph=getV('r-phone').replace(/\D/g,''),nm=getV('r-name'),pw=getV('r-pass'),cp=getV('r-cpass'),tc=document.getElementById('r-terms').checked;
  setE('e-email',!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em),'Enter a valid email address.');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))ok=false;
  setE('e-phone',ph.length<10,'Enter a valid 10-digit phone number.');if(ph.length<10)ok=false;
  setE('e-name',nm.length<2,'Enter your full name.');if(nm.length<2)ok=false;
  setE('e-pass',pw.length<8,'Minimum 8 characters required.');if(pw.length<8)ok=false;
  setE('e-cpass',cp!==pw||pw.length===0,'Passwords do not match.');if(cp!==pw||pw.length===0)ok=false;
  setE('e-terms',!tc,'You must accept the Terms & Conditions.');if(!tc)ok=false;
  if(ok){
    document.getElementById('mf-inner').style.display='none';
    document.getElementById('mf-success').style.display='block';
    document.getElementById('mf-show-name').textContent=nm;
    document.getElementById('mf-show-email').textContent=getV('r-email');
    document.getElementById('mf-show-role').textContent=document.getElementById('r-role').value||'Member';
    document.getElementById('mf-show-city').textContent=getV('r-city')+', '+document.getElementById('r-country').value;
    showToast('🎉 Welcome, '+nm.split(' ')[0]+'! Account created successfully.');
    gotoS('signup-form');
  } else {
    var fe=document.querySelector('.em.on');if(fe)fe.scrollIntoView({behavior:'smooth',block:'center'});
  }
}
function resetMainForm(){document.getElementById('mf-inner').style.display='block';document.getElementById('mf-success').style.display='none';document.getElementById('mf').reset();document.querySelectorAll('.em').forEach(function(e){e.classList.remove('on');});}
['r-email','r-phone','r-name','r-pass','r-cpass'].forEach(function(id){var el=document.getElementById(id);if(el)el.addEventListener('input',function(){var eid='e-'+id.replace('r-','');var e=document.getElementById(eid);if(e&&e.classList.contains('on'))e.classList.remove('on');});});
document.getElementById('r-terms').addEventListener('change',function(){if(this.checked)document.getElementById('e-terms').classList.remove('on');});

/* NEWSLETTER */
function subNL(){var em=document.getElementById('nl-email').value.trim();if(!em||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){showToast('⚠️ Enter a valid email.');return;}document.getElementById('nl-email').value='';showToast('✅ Subscribed! Updates coming your way.');}
