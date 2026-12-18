(function(){
  'use strict';
  var CFG=window.PIXELYTICS_PAY||{whatsapp:'923472811951',safepay:{},bank:{}};
  var PLANS={
    'starter':{name:'Starter Website',usd:30,pkr:9000,per:'one-time',note:'Up to 5 pages, mobile-first design and a WhatsApp button.'},
    'seo':{name:'Website + SEO / AEO / GEO',usd:70,pkr:20000,per:'one-time',note:'Up to 10+ pages with full SEO, AEO and GEO search setup.'},
    'dashboard':{name:'Owner Sales Dashboard',usd:90,pkr:25000,per:'setup',note:'Live sales dashboard and a daily WhatsApp profit report.',upkeep:{usd:'+$18/mo',pkr:'+PKR 5,000/mo'}},
    'automation':{name:'WhatsApp / COD Automation',usd:110,pkr:30000,per:'setup',note:'WhatsApp AI bot and order/payment automation.',upkeep:{usd:'+$22/mo',pkr:'+PKR 6,000/mo'}},
    'report':{name:'Data & Power BI Report',usd:45,pkr:12500,per:'per report',note:'One cleaned dataset and a Power BI report or dashboard.'},
    'seo-monthly':{name:'Monthly SEO / AEO / GEO Growth',usd:55,pkr:15000,per:'per month',note:'Ongoing monthly SEO, AEO and GEO work.'},
    'bot-care':{name:'Automation & Bot Hosting Care',usd:25,pkr:7500,per:'per month',note:'Hosting and care for your automations and bots.'}
  };
  var $=function(id){return document.getElementById(id)};
  var q=new URLSearchParams(location.search);
  var plan=PLANS[q.get('plan')]?q.get('plan'):'starter';
  var region=q.get('region')==='pk'?'pk':'intl';

  var selPlan=$('plan'),selRegion=$('region');
  Object.keys(PLANS).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=PLANS[k].name+(PLANS[k].per==='per month'?' (per month)':'');selPlan.appendChild(o)});
  selPlan.value=plan;selRegion.value=region;

  function money(plan,reg){
    var p=PLANS[plan];
    return reg==='pk'?'PKR '+p.pkr.toLocaleString('en-US'):'$'+p.usd.toLocaleString('en-US');
  }
  function amount(plan,reg){return reg==='pk'?PLANS[plan].pkr:PLANS[plan].usd}
  function fmt(n,reg){return reg==='pk'?'PKR '+n.toLocaleString('en-US'):'$'+n.toLocaleString('en-US')}
  function safeLink(u){return typeof u==='string'&&/^https:\/\//i.test(u)?u:''}

  function selected(){
    var list=[];
    if($('addSeo').checked&&selPlan.value!=='seo-monthly')list.push('seo-monthly');
    if($('addBot').checked&&selPlan.value!=='bot-care')list.push('bot-care');
    return list;
  }

  function renderPay(reg,main,addons){
    var sp=$('payPkSafepay'),bk=$('payPkBank');
    $('payIntl').hidden=reg!=='intl';
    $('payPk').hidden=reg!=='pk';
    if(reg!=='pk')return;
    var method=document.querySelector('input[name=pkpay]:checked').value;
    sp.hidden=method!=='safepay';bk.hidden=method!=='bank';
    // Safepay
    sp.textContent='';
    var items=[main].concat(addons),missing=false;
    items.forEach(function(k){
      var u=safeLink(CFG.safepay&&CFG.safepay[k]);
      if(u){
        var a=document.createElement('a');a.className='btn dark pay-btn';a.href=u;a.target='_blank';a.rel='noopener noreferrer';
        a.textContent='Pay '+PLANS[k].name+': '+money(k,'pk');
        sp.appendChild(a);sp.appendChild(document.createElement('br'));
      }else missing=true;
    });
    var t=document.createElement('p');
    t.textContent=missing
      ?'Place your order below and we will send your Safepay payment link on WhatsApp. You can pay by card, wallet or Raast.'
      :'Pay with the button above, then place your order below so we can match your payment.';
    sp.appendChild(t);
    // Bank
    bk.textContent='';
    var b=CFG.bank||{},rows=[['Account title',b.accountTitle],['Bank',b.bankName],['IBAN',b.iban],['Raast ID',b.raastId],['JazzCash',b.jazzcash],['Easypaisa',b.easypaisa]].filter(function(r){return r[1]});
    if(rows.length){
      var dl=document.createElement('dl');
      rows.forEach(function(r){var dt=document.createElement('dt');dt.textContent=r[0];var dd=document.createElement('dd');dd.textContent=r[1];dl.appendChild(dt);dl.appendChild(dd)});
      bk.appendChild(dl);
      var n=document.createElement('p');n.textContent='Send the payment, then place your order below and share the payment screenshot on WhatsApp.';bk.appendChild(n);
    }else{
      bk.textContent='Place your order below and we will send our account details on WhatsApp. Pay by bank, Raast, JazzCash or Easypaisa, then send the screenshot.';
    }
  }

  function render(){
    var reg=selRegion.value,main=selPlan.value,add=selected();
    // monthly add-on labels and the case where the main plan is the add-on
    $('addSeoLabel').textContent='Monthly SEO / AEO / GEO Growth, '+money('seo-monthly',reg)+'/mo';
    $('addBotLabel').textContent='Automation & Bot Hosting Care, '+money('bot-care',reg)+'/mo';
    $('addSeo').disabled=main==='seo-monthly';$('addBot').disabled=main==='bot-care';
    if(main==='seo-monthly')$('addSeo').checked=false;
    if(main==='bot-care')$('addBot').checked=false;
    add=selected();
    var total=amount(main,reg);
    $('sumPlan').textContent=PLANS[main].name;
    $('sumPlanPrice').textContent=money(main,reg)+(PLANS[main].per==='per month'?'/mo':'');
    $('sumNote').textContent=PLANS[main].note+(PLANS[main].upkeep?' Optional upkeep: '+PLANS[main].upkeep[reg==='pk'?'pkr':'usd']+'.':'');
    $('sumSeoRow').hidden=add.indexOf('seo-monthly')<0;$('sumBotRow').hidden=add.indexOf('bot-care')<0;
    $('sumSeoPrice').textContent=money('seo-monthly',reg)+'/mo';$('sumBotPrice').textContent=money('bot-care',reg)+'/mo';
    add.forEach(function(k){total+=amount(k,reg)});
    $('sumTotal').textContent=fmt(total,reg);
    var monthly=add.length>0||PLANS[main].per==='per month';
    $('sumMonthly').hidden=!monthly;
    $('sumMonthly').textContent='Includes the first month of monthly items. Monthly items are billed each month; we confirm the details with you before you pay.';
    $('backLink').href=(reg==='pk'?'/pk':'/')+'#packages';
    renderPay(reg,main,add);
  }

  ['plan','region'].forEach(function(id){$(id).addEventListener('change',render)});
  ['addSeo','addBot'].forEach(function(id){$(id).addEventListener('change',render)});
  [].slice.call(document.querySelectorAll('input[name=pkpay]')).forEach(function(r){r.addEventListener('change',render)});

  $('orderForm').addEventListener('submit',function(e){
    e.preventDefault();
    var err=$('formErr');err.hidden=true;
    var name=$('name').value.trim(),wa=$('whatsapp').value.trim(),email=$('email').value.trim();
    var msg='';
    if(!name)msg='Please enter your name.';
    else if(!/^\+?[0-9 ()\-]{7,25}$/.test(wa))msg='Please enter a valid WhatsApp number with country code.';
    else if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))msg='Please enter a valid email address.';
    if(msg){err.textContent=msg;err.hidden=false;err.scrollIntoView({behavior:'smooth',block:'center'});return}
    var reg=selRegion.value,main=selPlan.value,add=selected(),total=amount(main,reg);
    add.forEach(function(k){total+=amount(k,reg)});
    var lines=['Hi Pixelytics, I would like to place an order.','',
      'Package: '+PLANS[main].name+' ('+money(main,reg)+(PLANS[main].per==='per month'?'/mo':'')+')'];
    add.forEach(function(k){lines.push('Add-on: '+PLANS[k].name+' ('+money(k,reg)+'/mo)')});
    lines.push('Total due at order: '+fmt(total,reg));
    if(reg==='pk'){
      var m=document.querySelector('input[name=pkpay]:checked').value;
      lines.push('Payment: '+(m==='safepay'?'Safepay (card / wallet / Raast)':'Bank / Raast / JazzCash / Easypaisa transfer'));
    }else lines.push('Payment: send me a payment link or invoice');
    lines.push('','Name: '+name,'WhatsApp: '+wa,'Email: '+email);
    if($('business').value.trim())lines.push('Business: '+$('business').value.trim());
    if($('link').value.trim())lines.push('Website / Instagram: '+$('link').value.trim());
    if($('notes').value.trim())lines.push('','Notes: '+$('notes').value.trim());
    var url='https://wa.me/'+encodeURIComponent(CFG.whatsapp||'923472811951')+'?text='+encodeURIComponent(lines.join('\n'));
    var w=window.open(url,'_blank','noopener');
    if(!w)location.href=url;
  });

  render();
  fetch('/api/prices').then(function(r){return r.ok?r.json():null}).then(function(j){
    if(!j||!j.prices)return;
    j.prices.forEach(function(p){if(PLANS[p.plan]&&p.usd>=0&&p.pkr>=0){PLANS[p.plan].usd=p.usd;PLANS[p.plan].pkr=p.pkr}});
    render();
  }).catch(function(){});
})();
