/* Pixelytics automation demos (COD, payments, dashboard, HR & fees) — simulated data only */
(function(){
  var $=function(id){return document.getElementById(id)};
  function pkr(n){return 'PKR '+Math.round(n).toLocaleString('en-US')}
  function short(n){return n>=1e6?'PKR '+(n/1e6).toFixed(2)+'M':n>=1e3?'PKR '+(n/1e3).toFixed(n>=1e5?0:1)+'k':pkr(n)}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1))}
  function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
  function flash(el){if(!el)return;el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}
  var sheet=$('sheet');
  function openSheet(title,html){$('sheetTitle').textContent=title;$('sheetBody').innerHTML=html;sheet.classList.add('open');sheet.setAttribute('aria-hidden','false')}
  function closeSheet(){sheet.classList.remove('open');sheet.setAttribute('aria-hidden','true')}
  if(sheet){sheet.addEventListener('click',function(e){if(e.target===sheet||e.target.hasAttribute('data-close'))closeSheet()});document.addEventListener('keydown',function(e){if(e.key==='Escape')closeSheet()})}
  function bubble(cls,html){return '<div class="b '+cls+'">'+html+'</div>'}
  var type=document.body.getAttribute('data-demo');

  /* ========== COD confirmation & fake-order filter ========== */
  if(type==='cod'){
    var COURIER={Lahore:'PostEx',Karachi:'TCS',Islamabad:'Leopards',Peshawar:'Trax',Faisalabad:'TCS',Multan:'Leopards',Rawalpindi:'PostEx',Sialkot:'TCS'};
    var orders=[
      {id:1201,name:'Ayesha Khan',city:'Lahore',amt:4490,item:'Lawn 3-Pc',out:'confirm',risk:12},
      {id:1202,name:'Bilal Ahmed',city:'Karachi',amt:7990,item:'Chiffon Formal',out:'confirm',risk:18},
      {id:1203,name:'Test Test',city:'Multan',amt:12500,item:'3 × Formal suits',out:'fake',risk:91,why:['Name looks fake ("Test Test")','Address incomplete — no street / house','This number refused 3 parcels in the last 60 days (shared courier blacklist)']},
      {id:1204,name:'Hamza Rauf',city:'Faisalabad',amt:3290,item:'Kurta',out:'late',risk:44},
      {id:1205,name:'Sana Malik',city:'Islamabad',amt:5980,item:'2 × Kurta',out:'cancel',risk:30},
      {id:1206,name:'Usman Tariq',city:'Peshawar',amt:2450,item:'Kids Suit',out:'confirm',risk:22}
    ];
    var NAMES=['Fatima Noor','Ali Raza','Zoya Shah','Kashif Iqbal','Hira Asif','Danish Ali','Mahnoor Butt','Saad Javed'];
    var CITIES=['Lahore','Karachi','Rawalpindi','Sialkot','Multan','Islamabad'];
    var ITEMS=[['Lawn 3-Pc',4490],['Kurta',3290],['Chiffon Formal',7990],['Kids Suit',2450],['Embroidered Shawl',3990]];
    orders.forEach(function(o){o.st='new'});
    var running=false,codGen=0;
    function riskTag(o){if(o.st==='new')return '<span class="tag">Risk —</span>';var c=o.risk>=70?'bad':o.risk>=40?'warn':'ok';return '<span class="tag '+c+'">Risk '+o.risk+'</span>'}
    var ST={new:['','🆕 New · not checked'],scoring:['info','🧠 Scoring risk…'],sent:['info','💬 WhatsApp sent'],waiting:['warn','⏳ No reply · reminder in 2h'],calling:['info','📞 Auto-reminder sent'],confirmed:['ok','✅ Confirmed'],booked:['ok','🚚 Booked'],blocked:['bad','⛔ Blocked · high risk'],cancelled:['bad','❌ Cancelled by customer']};
    function render(){
      $('orders').innerHTML=orders.map(function(o){var s=ST[o.st];
        return '<div class="row click" data-id="'+o.id+'" id="o'+o.id+'"><span class="ic">'+(o.st==='booked'?'🚚':o.st==='blocked'?'⛔':o.st==='cancelled'?'❌':'📦')+'</span><div class="grow"><div class="t">#'+o.id+' · '+esc(o.name)+'</div><div class="s">'+esc(o.item)+' · '+o.city+(o.cn?' · '+COURIER[o.city]+' CN '+o.cn:'')+'</div><div style="margin-top:4px;display:flex;gap:4px;flex-wrap:wrap"><span class="tag '+s[0]+'">'+s[1]+'</span>'+riskTag(o)+'</div></div><div class="amt">'+pkr(o.amt)+'<small>COD</small></div></div>';
      }).join('');
      var c=0,b=0,w=0,saved=0;
      orders.forEach(function(o){if(o.st==='booked'||o.st==='confirmed')c++;if(o.st==='blocked'||o.st==='cancelled'){b++;saved+=o.amt*0.15+450}if(o.st==='waiting'||o.st==='sent'||o.st==='calling')w++});
      $('kConf').textContent=c;$('kBlock').textContent=b;$('kWait').textContent=w;$('kSaved').textContent=pkr(saved);
    }
    function set(o,st){o.st=st;render();flash($('o'+o.id))}
    async function processOrder(o,g){
      if(g!==codGen)return;
      set(o,'scoring');await wait(700);if(g!==codGen)return;
      if(o.out==='fake'){set(o,'blocked');return}
      set(o,'sent');await wait(1100);if(g!==codGen)return;
      if(o.out==='confirm'){set(o,'confirmed');await wait(700);if(g!==codGen)return;o.cn=String(rnd(10000000,99999999));set(o,'booked')}
      else if(o.out==='cancel'){set(o,'cancelled')}
      else if(o.out==='late'){set(o,'waiting');setTimeout(async function(){if(g!==codGen)return;set(o,'calling');await wait(1400);if(g!==codGen)return;set(o,'confirmed');await wait(700);if(g!==codGen)return;o.cn=String(rnd(10000000,99999999));set(o,'booked')},3500)}
    }
    async function runAll(){
      if(running)return;running=true;var g=codGen;$('runBtn').disabled=true;$('runBtn').textContent='⏳ Processing…';
      for(var i=0;i<orders.length;i++){if(g!==codGen)break;if(orders[i].st==='new'){await processOrder(orders[i],g);await wait(250)}}
      if(g!==codGen)return;
      running=false;$('runBtn').disabled=false;$('runBtn').textContent='↺ Reset demo';
    }
    $('runBtn').addEventListener('click',function(){
      if(this.textContent.indexOf('Reset')>-1){codGen++;running=false;orders.forEach(function(o){o.st='new';o.cn=null});render();this.textContent='▶ Run automation';return}
      runAll();
    });
    $('newBtn').addEventListener('click',function(){
      var it=ITEMS[rnd(0,ITEMS.length-1)],r=Math.random(),g=codGen;
      var o={id:orders.reduce(function(m,x){return Math.max(m,x.id)},1200)+1,name:NAMES[rnd(0,NAMES.length-1)],city:CITIES[rnd(0,CITIES.length-1)],amt:it[1],item:it[0],st:'new'};
      if(r<.6){o.out='confirm';o.risk=rnd(8,30)}else if(r<.8){o.out='cancel';o.risk=rnd(25,45)}else{o.out='fake';o.risk=rnd(75,96);o.why=['Phone number linked to 2 refused parcels','Order placed 3 times in 10 minutes with different names']}
      orders.unshift(o);render();flash($('o'+o.id));
      setTimeout(function(){processOrder(o,g)},500);
    });
    $('orders').addEventListener('click',function(e){
      var r=e.target.closest('[data-id]');if(!r)return;
      var o=orders.filter(function(x){return x.id==r.getAttribute('data-id')})[0];if(!o)return;
      var first=o.name.split(' ')[0],h='';
      if(o.st==='new'||o.st==='scoring'){h='<p class="note">This order hasn\'t been processed yet — press “Run automation”.</p>'}
      else if(o.st==='blocked'){h='<div class="panel" style="margin:0"><h2>⛔ Risk score '+o.risk+' / 100</h2>'+o.why.map(function(w){return '<div class="row"><span class="ic">⚠️</span><div class="grow" style="white-space:normal">'+esc(w)+'</div></div>'}).join('')+'</div><p class="note">Order held for manual review — no parcel booked, no courier charges, no return.</p>'}
      else{
        h='<div class="wa-box">'+bubble('in','Assalam o Alaikum '+esc(first)+'! 👋\nNoor Couture se aapka order <b>#'+o.id+'</b> mila hai:\n'+esc(o.item)+' · <b>'+pkr(o.amt)+'</b> (Cash on Delivery)\nDelivery: '+o.city+'\n\nPlease confirm karein 👇<div class="btns"><span>✅ Confirm</span><span>❌ Cancel</span></div>');
        if(o.st==='waiting'||o.st==='calling'||(o.out==='late'))h+=bubble('sys','No reply in 2 hours → automatic reminder sent');
        if(o.st==='calling'&&o.out==='late')h+=bubble('in','Reminder: aapka order #'+o.id+' confirm hona baqi hai. Reply karein warna order 24 ghante mein cancel ho jayega.');
        if(o.st==='confirmed'||o.st==='booked')h+=bubble('out','✅ Confirm');
        if(o.st==='cancelled')h+=bubble('out','❌ Cancel — galti se order ho gaya tha');
        if(o.st==='booked')h+=bubble('in','Shukriya! 🎉 Aapka parcel '+COURIER[o.city]+' se book ho gaya.\nTracking: CN '+o.cn+'\nExpected: 2–3 din')+bubble('sys','🚚 Courier booked via API · 📊 Shopify order tagged “Confirmed”');
        if(o.st==='cancelled')h+=bubble('in','Theek hai, order cancel kar diya gaya. Shukriya!')+bubble('sys','🛍️ Shopify order cancelled · stock returned · no courier charge');
        h+='</div>';
      }
      openSheet('Order #'+o.id+' · '+o.name,h);
    });
    render();
  }

  /* ========== Payment reconciliation ========== */
  if(type==='pay'){
    var inv=[
      {id:'INV-301',name:'Ali Traders',amt:12500,paid:0},
      {id:'INV-302',name:'Fatima Boutique',amt:8000,paid:0},
      {id:'INV-303',name:'Hamza (Al-Noor Academy fee)',amt:6500,paid:0},
      {id:'INV-304',name:'Kashif Electronics',amt:25000,paid:0},
      {id:'INV-305',name:'Zain Store',amt:10000,paid:0},
      {id:'INV-306',name:'Mehak Salon',amt:4200,paid:0}
    ];
    var seen={},recv=0,matched=0,flagged=0,simDone=false,simRunning=false;
    var SIM=[
      {m:'Raast',amt:12500,tid:'RST88213045',from:'ALI TRADERS',time:'10:42 AM'},
      {m:'JazzCash',amt:6500,tid:'JC5531902',from:'MUHAMMAD HAMZA',time:'11:05 AM'},
      {m:'Easypaisa',amt:9800,tid:'EP77190331',from:'ZAIN STORE',time:'11:20 AM'},
      {m:'Meezan Bank',amt:25000,tid:'MZ00918722',from:'KASHIF IQBAL',time:'12:02 PM'},
      {m:'Raast',amt:12500,tid:'RST88213045',from:'ALI TRADERS',time:'12:15 PM'},
      {m:'JazzCash',amt:8000,tid:'JC5590117',from:'FATIMA BOUTIQUE',time:'12:40 PM'}
    ];
    var ICON={Raast:'⚡',JazzCash:'🔴',Easypaisa:'🟢','Meezan Bank':'🏦',HBL:'🏦'};
    function renderLedger(){
      $('ledger').innerHTML=inv.map(function(i){
        var st=i.paid>=i.amt?'<span class="tag ok">✅ Paid</span>':i.paid>0?'<span class="tag warn">⚠️ Short '+pkr(i.amt-i.paid)+'</span>':'<span class="tag">Unpaid</span>';
        return '<div class="row" id="'+i.id+'"><span class="ic">🧾</span><div class="grow"><div class="t">'+i.id+' · '+esc(i.name)+'</div><div class="s">'+st+(i.ref?' · '+esc(i.ref):'')+'</div></div><div class="amt">'+pkr(i.amt)+'</div></div>';
      }).join('');
      var out=inv.reduce(function(s,i){return s+Math.max(0,i.amt-i.paid)},0);
      $('kRecv').textContent=short(recv);$('kMatch').textContent=matched;$('kFlag').textContent=flagged;$('kOut').textContent=short(out);
    }
    function findInvoice(p){
      var name=(p.from||'').toLowerCase(),open=inv.filter(function(i){return i.paid<i.amt});
      var exact=open.filter(function(i){return i.amt-i.paid===p.amt});
      if(exact.length>1&&name){var byName=exact.filter(function(i){return name.split(/\s+/).some(function(w){return w.length>2&&i.name.toLowerCase().indexOf(w)>-1})});if(byName.length)return {inv:byName[0],kind:'exact'}}
      if(exact.length)return {inv:exact[0],kind:'exact'};
      var byN=open.filter(function(i){return name&&name.split(/\s+/).some(function(w){return w.length>2&&i.name.toLowerCase().indexOf(w)>-1})});
      if(byN.length)return {inv:byN[0],kind:'partial'};
      var near=open.filter(function(i){var due=i.amt-i.paid;return Math.abs(due-p.amt)/due<=0.06});
      if(near.length)return {inv:near[0],kind:'partial'};
      return {inv:null,kind:'none'};
    }
    async function incoming(p){
      var box=$('inbox');if(box.querySelector('.note'))box.innerHTML='';
      var el=document.createElement('div');el.className='row pop';el.style.alignItems='flex-start';
      el.innerHTML='<span class="ic">'+(ICON[p.m]||'💳')+'</span><div class="grow"><div class="t">📸 Screenshot from '+esc(p.from)+'</div><div class="s">'+p.m+' · received on WhatsApp '+p.time+'</div><div class="st" style="margin-top:4px"><span class="tag info">🔍 Reading screenshot…</span></div></div>';
      box.insertBefore(el,box.firstChild);
      $('inboxNote').textContent='processing…';
      await wait(900);
      var st=el.querySelector('.st'),g=el.querySelector('.grow');
      var dl=document.createElement('dl');dl.className='extract';
      dl.innerHTML='<dt>Amount</dt><dd>'+pkr(p.amt)+'</dd><dt>TID</dt><dd>'+esc(p.tid)+'</dd><dt>Sender</dt><dd>'+esc(p.from)+'</dd><dt>Method</dt><dd>'+esc(p.m)+'</dd>';
      g.insertBefore(dl,st);st.innerHTML='<span class="tag info">🔗 Matching ledger…</span>';
      await wait(800);
      if(seen[p.tid]){flagged++;st.innerHTML='<span class="tag bad">⛔ Duplicate screenshot — TID already used on '+seen[p.tid]+'</span>';renderLedger();$('inboxNote').textContent='owner alerted';return}
      var r=findInvoice(p);
      if(!r.inv){flagged++;st.innerHTML='<span class="tag warn">❓ No matching invoice — bot asked customer for invoice no.</span>';renderLedger();$('inboxNote').textContent='needs info';return}
      seen[p.tid]=r.inv.id;recv+=p.amt;r.inv.paid+=p.amt;r.inv.ref=p.m+' '+p.tid;
      if(r.inv.paid>=r.inv.amt){matched++;st.innerHTML='<span class="tag ok">✅ Matched '+r.inv.id+' · receipt sent on WhatsApp</span>'}
      else{flagged++;st.innerHTML='<span class="tag warn">⚠️ Short payment on '+r.inv.id+' · '+pkr(r.inv.amt-r.inv.paid)+' still due — customer notified</span>'}
      renderLedger();flash($(r.inv.id));$('inboxNote').textContent='up to date';
    }
    $('simBtn').addEventListener('click',async function(){
      if(simRunning)return;
      if(simDone){inv.forEach(function(i){i.paid=0;i.ref=null});seen={};recv=matched=flagged=0;$('inbox').innerHTML='<p class="note" style="padding:8px 0">No screenshots yet — press the button above.</p>';renderLedger();simDone=false;this.textContent='▶ Simulate incoming screenshots';return}
      simRunning=true;this.disabled=true;this.textContent='⏳ Receiving…';
      for(var i=0;i<SIM.length;i++){await incoming(SIM[i]);await wait(500)}
      simRunning=false;simDone=true;this.disabled=false;this.textContent='↺ Reset demo';
    });
    $('fBtn').addEventListener('click',function(){
      var a=parseInt($('fAmt').value,10);if(!a||a<1){$('fAmt').focus();return}
      var now=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
      var m=$('fMethod').value,pre={Raast:'RST','JazzCash':'JC','Easypaisa':'EP','Meezan Bank':'MZ','HBL':'HB'}[m];
      incoming({m:m,amt:a,tid:pre+rnd(10000000,99999999),from:($('fName').value||'Walk-in customer').toUpperCase(),time:now});
      $('fAmt').value='';
    });
    renderLedger();
  }

  /* ========== Owner sales dashboard ========== */
  if(type==='dash'){
    var HOURS=['12','1','2','3','4','5','6','7','8','9','10','11'];
    var DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    var B={
      gulberg:{name:'Gulberg',hours:[18,24,21,14,12,16,22,34,46,52,38,20],week:[248,262,255,281,344,412,398],top:[['Chicken Karahi',42],['Malai Boti',38],['Mint Margarita',61]]},
      dha:{name:'DHA Ph 5',hours:[14,20,18,12,10,15,24,38,52,58,44,26],week:[262,270,268,290,368,446,430],top:[['Family BBQ Deal',29],['Smash Burger',54],['Peshawari Kahwa',47]]},
      johar:{name:'Johar Town',hours:[10,15,14,9,8,11,16,25,33,36,27,14],week:[170,176,181,192,236,284,276],top:[['Zinger Burger',66],['Loaded Fries',58],['Chicken Handi',24]]}
    };
    var scale=1000,branch='all',period='today',curHour=9,sales=[0,0,0,0];
    var pay={Cash:44,Raast:24,Card:18,Foodpanda:14},PC={Cash:'#2DD4BF',Raast:'#FBBF24',Card:'#60A5FA',Foodpanda:'#F472B6'};
    function series(){
      var keys=branch==='all'?Object.keys(B):[branch],len=period==='today'?12:7,out=[];
      for(var i=0;i<len;i++){var s=0;keys.forEach(function(k){s+=period==='today'?B[k].hours[i]:B[k].week[i]});out.push(s)}
      if(period==='today')for(var j=curHour+1;j<12;j++)out[j]=0;
      return out;
    }
    function totals(){
      var s=series(),sum=s.reduce(function(a,b){return a+b},0)*scale;
      var avg=period==='today'?1850:1920,orders=Math.round(sum/avg);
      return {sales:sum,orders:orders,avg:sum/Math.max(1,orders),profit:sum*0.245};
    }
    function renderChips(){
      $('branches').innerHTML=[['all','All branches']].concat(Object.keys(B).map(function(k){return [k,B[k].name]})).map(function(b){return '<button class="chip'+(b[0]===branch?' on':'')+'" type="button" data-b="'+b[0]+'">'+b[1]+'</button>'}).join('');
      $('periods').innerHTML=[['today','Today'],['week','7 days']].map(function(p){return '<button class="chip'+(p[0]===period?' on':'')+'" type="button" data-p="'+p[0]+'" style="padding:5px 9px;font-size:11px">'+p[1]+'</button>'}).join('');
    }
    function render(){
      var s=series(),max=Math.max.apply(null,s.concat([1])),t=totals();
      $('chartTitle').textContent=period==='today'?'Sales by hour (PKR k)':'Sales by day (PKR k)';
      $('bars').innerHTML=s.map(function(v,i){return '<i style="height:'+Math.max(2,v/max*100)+'%"'+(period==='today'&&i===curHour?' class="now"':'')+' title="'+v+'k"></i>'}).join('');
      $('barLabels').innerHTML=(period==='today'?HOURS:DAYS).map(function(h){return '<span>'+h+'</span>'}).join('');
      $('kSales').textContent=short(t.sales);$('kOrders').textContent=t.orders.toLocaleString();$('kAvg').textContent=pkr(t.avg);$('kProfit').textContent=short(t.profit);
      $('kSalesD').textContent=period==='today'?'▲ 12% vs last Mon':'▲ 8% vs last week';$('kOrdersD').textContent='▲ '+(period==='today'?9:6)+'%';$('kMargin').textContent='24.5% margin';
      var tot=0;Object.keys(pay).forEach(function(k){tot+=pay[k]});
      $('split').innerHTML=Object.keys(pay).map(function(k){return '<i style="width:'+(pay[k]/tot*100)+'%;background:'+PC[k]+'"></i>'}).join('');
      $('legend').innerHTML=Object.keys(pay).map(function(k){return '<span><span class="dot" style="background:'+PC[k]+'"></span>'+k+' <b>'+short(t.sales*pay[k]/tot)+'</b></span>'}).join('');
      var keys=branch==='all'?Object.keys(B):[branch],items=[];
      keys.forEach(function(k){B[k].top.forEach(function(x){items.push([x[0],x[1]*(period==='today'?1:6),B[k].name])})});
      items.sort(function(a,b){return b[1]-a[1]});
      $('topNote').textContent=period==='today'?'units today':'units this week';
      $('topItems').innerHTML=items.slice(0,4).map(function(x,i){return '<div class="row"><span class="ic">'+['🥇','🥈','🥉','🏅'][i]+'</span><div class="grow"><div class="t">'+x[0]+'</div><div class="s">'+x[2]+'</div></div><div class="amt">'+x[1]+'</div></div>'}).join('');
      $('alerts').innerHTML=[
        ['📉','Johar Town sales 18% below usual for 8 PM','warn','Check'],
        ['🥩','Chicken boneless: 6 kg left at Gulberg','bad','Low stock'],
        ['💸','2 voided bills over PKR 5k at DHA today','warn','Review']
      ].filter(function(a){return branch==='all'||a[1].indexOf(B[branch].name.split(' ')[0])>-1}).map(function(a){return '<div class="row"><span class="ic">'+a[0]+'</span><div class="grow" style="white-space:normal;font-size:13px">'+a[1]+'</div><span class="tag '+a[2]+'">'+a[3]+'</span></div>'}).join('')||'<p class="note">No alerts for this branch 🎉</p>';
    }
    $('branches').addEventListener('click',function(e){var b=e.target.closest('[data-b]');if(!b)return;branch=b.getAttribute('data-b');renderChips();render()});
    $('periods').addEventListener('click',function(e){var b=e.target.closest('[data-p]');if(!b)return;period=b.getAttribute('data-p');renderChips();render()});
    var ITEMS=['Chicken Karahi','Malai Boti','Smash Burger','Family BBQ Deal','Zinger Burger','Mint Margarita','Loaded Fries'],PAYS=['Cash','Raast','Card','Foodpanda'];
    setInterval(function(){
      var keys=Object.keys(B),k=keys[rnd(0,2)],v=rnd(6,48)*50,p=PAYS[rnd(0,3)];
      B[k].hours[curHour]+=v/scale;B[k].week[6]+=v/scale;pay[p]+=v/40000;
      $('tickText').innerHTML='<b>+'+pkr(v)+'</b> · '+B[k].name+' · '+ITEMS[rnd(0,ITEMS.length-1)]+' · '+p;
      flash($('ticker'));render();
    },2600);
    $('reportBtn').addEventListener('click',function(){
      var keys=Object.keys(B),tot=0,lines=keys.map(function(k){var s=B[k].hours.slice(0,curHour+1).reduce(function(a,b){return a+b},0)*scale;tot+=s;return '• '+B[k].name+': '+pkr(s)}).join('\n');
      var exp=tot*0.62,prof=tot-exp-tot*0.135,ptot=0;Object.keys(pay).forEach(function(k){ptot+=pay[k]});
      var split=Object.keys(pay).map(function(k){return k+' '+short(tot*pay[k]/ptot)}).join(' | ');
      openSheet('10:00 PM · Daily closing report','<div class="wa-box">'+bubble('in','<b>📊 Lahori Grill — Daily Closing</b>\n'+new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'})+'\n\n<b>Total sales: '+pkr(tot)+'</b>\n'+lines+'\n\nFood cost &amp; expenses: '+pkr(exp)+'\nStaff &amp; rent (daily): '+pkr(tot*0.135)+'\n<b>✅ Net profit today: '+pkr(prof)+'</b>\n\n💳 '+split+'\n🏆 Top item: '+B.dha.top[1][0]+'\n⚠️ Low stock: Chicken boneless (Gulberg)\n🧾 Voids: 2 bills at DHA')+bubble('sys','Sent automatically every night at 10 PM to owner &amp; partners')+'</div>');
    });
    renderChips();render();
    setTimeout(function(){$('tickText').textContent='Live · POS connected at 3 branches'},400);
  }

  /* ========== HR payroll & school fees ========== */
  if(type==='hr'){
    document.querySelector('.tabs').addEventListener('click',function(e){
      var b=e.target.closest('[data-tab]');if(!b)return;
      [].forEach.call(this.children,function(x){x.classList.toggle('on',x===b)});
      $('hrTab').hidden=b.getAttribute('data-tab')!=='hrTab';$('feeTab').hidden=b.getAttribute('data-tab')!=='feeTab';
    });
    var staff=[
      {n:'Imran Ali',r:'Store Manager',base:85000,in:'08:52',days:26,late:1,ot:6},
      {n:'Sadia Noor',r:'Accountant',base:65000,in:'09:04',days:25,late:2,ot:0},
      {n:'Waqas Ahmed',r:'Sales Associate',base:42000,in:'09:27',days:24,late:5,ot:10},
      {n:'Hina Sheikh',r:'Cashier',base:40000,in:'09:11',days:26,late:3,ot:4},
      {n:'Bilal Khan',r:'Rider',base:35000,in:'09:41',days:22,late:7,ot:14},
      {n:'Nadia Pervaiz',r:'HR Officer',base:60000,in:'08:58',days:26,late:0,ot:0}
    ];
    function late(t){var p=t.split(':');return +p[0]*60+ +p[1]>9*60+15}
    var lt=staff.filter(function(s){return late(s.in)}).length;$('hLate').textContent=lt;
    $('punches').innerHTML=staff.map(function(s){return '<div class="row"><span class="ic">🖐️</span><div class="grow"><div class="t">'+s.n+'</div><div class="s">'+s.r+'</div></div><div class="amt">'+s.in+'<small>'+(late(s.in)?'<span class="tag warn">Late</span>':'<span class="tag ok">On time</span>')+'</small></div></div>'}).join('');
    function calc(s){var perDay=s.base/26,lateDays=Math.floor(s.late/3),ot=Math.round(s.ot*(s.base/26/8)*1.5);var net=Math.round(perDay*s.days-perDay*lateDays+ot);return {lateDays:lateDays,ot:ot,net:net,absent:26-s.days}}
    $('payBtn').addEventListener('click',async function(){
      this.disabled=true;this.textContent='⏳ Calculating from attendance…';
      var host=$('payroll');host.innerHTML='';var total=0;
      for(var i=0;i<staff.length;i++){
        var s=staff[i],c=calc(s);total+=c.net;s.c=c;
        var el=document.createElement('div');el.className='row pop click';el.setAttribute('data-i',i);el.id='p'+i;
        el.innerHTML='<span class="ic">👤</span><div class="grow"><div class="t">'+s.n+'</div><div class="s">'+s.days+'/26 days · '+(c.lateDays?c.lateDays+' late-day cut':'no late cut')+(c.ot?' · OT +'+pkr(c.ot):'')+'</div><div class="st" style="margin-top:3px"></div></div><div class="amt">'+pkr(c.net)+'<small>net</small></div>';
        host.appendChild(el);$('hPay').textContent=short(total);
        await wait(380);
      }
      this.textContent='✅ Payroll ready · '+pkr(total);$('slipBtn').disabled=false;
    });
    $('payroll').addEventListener('click',function(e){
      var r=e.target.closest('[data-i]');if(!r)return;var s=staff[+r.getAttribute('data-i')],c=s.c;
      openSheet('Payslip · '+s.n,'<div class="wa-box">'+bubble('in','<b>🧾 Payslip — December 2026</b>\n'+s.n+' · '+s.r+'\n\nBasic salary: '+pkr(s.base)+'\nDays present: '+s.days+' / 26\nAbsent deduction: −'+pkr(s.base/26*c.absent)+'\nLate deduction ('+s.late+' lates): −'+pkr(s.base/26*c.lateDays)+'\nOvertime ('+s.ot+' h × 1.5): +'+pkr(c.ot)+'\n\n<b>Net pay: '+pkr(c.net)+'</b>\nTransferred to bank on 1 Jan ✅')+bubble('sys','Generated from biometric attendance · sent on WhatsApp')+'</div>');
    });
    $('slipBtn').addEventListener('click',async function(){
      this.disabled=true;this.textContent='⏳ Sending…';
      for(var i=0;i<staff.length;i++){var st=$('p'+i).querySelector('.st');st.innerHTML='<span class="tag info">Sending…</span>';await wait(320);st.innerHTML='<span class="tag ok">✓✓ Payslip delivered on WhatsApp</span>';flash($('p'+i))}
      this.textContent='✅ 6 payslips sent · tap a row to view';
    });

    var stu=[['Ahmed Raza','6B-117',8500],['Zainab Ali','6B-118',8500],['Hassan Javed','6B-119',8500],['Maryam Tariq','6B-120',7650],['Abdullah Khan','6B-121',8500],['Ayesha Imran','6B-122',8500],['Usman Ghani','6B-123',4250],['Fatima Saeed','6B-124',8500]].map(function(s,i){return {n:s[0],roll:s[1],fee:s[2],st:i===1||i===6?'paid':'due'}});
    function renderFees(){
      var col=0,pen=0;
      $('students').innerHTML=stu.map(function(s,i){
        if(s.st==='paid')col+=s.fee;else pen+=s.fee;
        var t={due:'<span class="tag bad">Unpaid</span>',sent:'<span class="tag info">✓✓ Reminder delivered</span>',seen:'<span class="tag warn">👁 Seen by parent</span>',paid:'<span class="tag ok">✅ Paid'+(s.via?' via '+s.via:'')+'</span>'}[s.st];
        return '<div class="row" id="s'+i+'"><span class="ic">🎒</span><div class="grow"><div class="t">'+s.n+'</div><div class="s">Roll '+s.roll+(s.fee<8500?' · sibling/scholarship discount':'')+'</div><div style="margin-top:3px">'+t+'</div></div><div class="amt">'+pkr(s.fee)+'</div></div>';
      }).join('');
      $('fStu').textContent=stu.length;$('fCol').textContent=short(col);$('fPen').textContent=short(pen);
      var pct=Math.round(col/(col+pen)*100);$('fPct').textContent=pct+'% collected';$('fBar').style.width=pct+'%';
    }
    $('remBtn').addEventListener('click',async function(){
      this.disabled=true;this.textContent='⏳ Sending…';
      var due=stu.map(function(s,i){return i}).filter(function(i){return stu[i].st==='due'});
      for(var k=0;k<due.length;k++){stu[due[k]].st='sent';renderFees();flash($('s'+due[k]));await wait(300)}
      this.textContent='✅ '+due.length+' reminders sent';
      var order=due.slice().sort(function(){return Math.random()-.5}),vias=['Raast','JazzCash','Easypaisa','Bank app'];
      for(var j=0;j<order.length;j++){
        await wait(1100);var i=order[j];
        if(j<order.length-2){stu[i].st='paid';stu[i].via=vias[rnd(0,3)]}else stu[i].st='seen';
        renderFees();flash($('s'+i));
      }
      this.textContent='↺ Second reminder scheduled for 2 parents';
    });
    $('prevBtn').addEventListener('click',function(){
      openSheet('Fee reminder preview','<div class="wa-box">'+bubble('in','Assalam o Alaikum! 🎒\n<b>Bright Future School</b> — fee reminder\n\nStudent: <b>Ahmed Raza</b> (6-B, Roll 6B-117)\nDecember fee: <b>PKR 8,500</b>\nDue date: 10 December\n\nPay in 10 seconds via <b>Raast ID 0300-1234567</b> or any bank / JazzCash / Easypaisa app.\nChallan PDF attached 👇 Reply with the screenshot after paying.')+bubble('in','📄 <b>Fee_Challan_Dec_6B-117.pdf</b>\n1 page · 96 KB')+bubble('out','Done ✅ [payment screenshot]')+bubble('in','JazakAllah! ✅ PKR 8,500 received for Ahmed Raza. Receipt #R-20931 attached.')+bubble('sys','Screenshot auto-matched to the fee ledger · Accounts updated')+'</div>');
    });
    renderFees();
  }
})();
