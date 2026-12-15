/* Pixelytics WhatsApp AI bot demo — simulated, nothing leaves the browser */
(function(){
  var $=function(id){return document.getElementById(id)};
  var chat=$('chat'),quick=$('quick'),input=$('msgInput'),statusEl=$('waStatus');
  var RU=/\b(hai|hain|hy|kya|kia|kitne|kitna|kitni|chahiye|chahye|chaiye|mujhe|muje|bhai|bhi|ka|ki|ke|ko|karna|krna|karo|kro|kab|kahan|kaise|kesay|aap|ap|mera|meri|mere|nahi|nai|haan|han|jee|ji|acha|theek|salam|assalam|aoa|batao|bataen|dena|dein|mein|tak|wala|wali|lena|sakta|sakti)\b/i;
  var URDU=/[\u0600-\u06FF]/;
  var lang='en',mode='store',ctx={flow:null,step:0,data:{}},busy=false,queue=[],gen=0;

  function L(o){if(o==null)return '';return typeof o==='string'?o:(o[lang]||o.en)}
  function now(){return new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function fmt(s){return esc(s).replace(/\*(.+?)\*/g,'<b>$1</b>')}
  function pkr(n){return typeof n==='number'?'PKR '+n.toLocaleString('en-US'):n}
  function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1))}
  function scroll(){chat.scrollTop=chat.scrollHeight}
  function add(html,cls){var d=document.createElement('div');d.className=cls;d.innerHTML=html;chat.appendChild(d);scroll();return d}
  var T=function(){return '<span class="time">'+now()+'</span>'};
  function userText(t){add(fmt(t)+T(),'msg out')}
  function botText(t){add(fmt(t)+T(),'msg in')}
  function sys(t,c){add(fmt(t),'sys'+(c?' '+c:''))}
  function card(p){add('<div class="pcard"><div class="pimg">'+p.icon+'</div><div class="pbody"><b>'+esc(p.name)+'</b><span class="pdesc">'+esc(p.desc)+'</span><span class="price">'+pkr(p.price)+(p.old?'<s>'+pkr(p.old)+'</s>':'')+'</span></div></div>'+T(),'msg in card')}
  function doc(n,m){add('<div class="doc"><span class="pdf">PDF</span><div><b>'+esc(n)+'</b><small>'+esc(m)+'</small></div></div>'+T(),'msg in')}
  function voiceBubble(){add('<div class="voice"><span class="play">▶</span><span class="wave"></span><small>0:0'+rnd(3,7)+'</small></div>'+T(),'msg out')}

  function setChips(list){
    quick.innerHTML='';
    (list||[]).forEach(function(c){
      var b=document.createElement('button');b.type='button';b.textContent=L(c);
      b.addEventListener('click',function(){send(b.textContent)});
      quick.appendChild(b);
    });
  }

  /* reply queue with typing indicator */
  function reply(items,chips){queue.push({items:items,chips:chips});if(!busy)run()}
  function run(){
    var job=queue.shift(),g=gen;
    if(!job){busy=false;statusEl.textContent='online';statusEl.className='';return}
    busy=true;setChips([]);
    var i=0;
    (function next(){
      if(g!==gen)return;
      if(i>=job.items.length){if(job.chips)setChips(job.chips);run();return}
      var it=job.items[i++];
      if(it.sys){setTimeout(function(){if(g!==gen)return;sys(L(it.sys));next()},500);return}
      statusEl.textContent='typing…';statusEl.className='typing-now';
      var ty=add('<i></i><i></i><i></i>','typing');
      var txt=it.t?L(it.t):'';
      var delay=it.card||it.doc?700:Math.min(1500,450+txt.length*9);
      setTimeout(function(){
        if(g!==gen)return;
        ty.remove();statusEl.textContent='online';statusEl.className='';
        if(it.t)botText(txt);else if(it.card)card(it.card);else if(it.doc)doc(it.doc[0],it.doc[1]);
        setTimeout(next,220);
      },delay);
    })();
  }

  /* conversation flows */
  var CANCEL=/^\s*(cancel|stop|exit|back|menu|rehne do|rehnay do|chhoro|choro|band karo)\s*$/i;
  function chipsOf(s){return typeof s.chips==='function'?s.chips(ctx.data):s.chips}
  function startFlow(flow,pre,intro){ctx.flow=flow;ctx.data=pre||{};ctx.step=0;advance(intro)}
  function advance(intro){
    var f=ctx.flow;
    while(ctx.step<f.steps.length&&ctx.data[f.steps[ctx.step].key]!=null)ctx.step++;
    if(ctx.step>=f.steps.length){
      var res=f.done(ctx.data);ctx.flow=null;
      reply(res.items,res.chips||M().main);return;
    }
    var s=f.steps[ctx.step];
    reply((intro||[]).concat([{t:typeof s.ask==='function'?s.ask(ctx.data):s.ask}]),chipsOf(s));
  }
  function flowInput(text){
    var s=ctx.flow.steps[ctx.step];
    if(CANCEL.test(text)){ctx.flow=null;reply([{t:{en:'No problem — cancelled. What else can I help you with?',ru:'Koi baat nahi — cancel kar diya. Aur kya madad karoon?'}}],M().main);return}
    var v=s.parse?s.parse(text,ctx.data):(text.trim().length>1?text.trim():null);
    if(v==null){reply([{t:s.retry||{en:'Sorry, please choose one of the options below 👇',ru:'Maaf kijiye, neeche diye gaye options mein se choose karein 👇'}}],chipsOf(s));return}
    ctx.data[s.key]=v;ctx.step++;advance();
  }
  function pick(list,text){for(var i=0;i<list.length;i++)if(list[i].k.test(text))return list[i];return null}
  function oneOf(re){return function(t){var m=t.match(re);return m?m[0]:null}}
  var YES=/(confirm|yes|yeah|yep|haan|han|ji|jee|ok|okay|theek|done|✅|kar do|krdo)/i,NO=/(cancel|no|nahi|nai|nope|❌|mat)/i;
  function yesNo(t){if(NO.test(t))return false;if(YES.test(t))return true;return null}
  var confirmChips=[{en:'✅ Confirm',ru:'✅ Confirm karein'},{en:'❌ Cancel',ru:'❌ Cancel'}];
  function M(){return MODES[mode]}

  /* shared intents */
  function common(){return [
    {k:/(human|agent|insaan|banda|representative|real person|staff|call me|baat karni|manager)/i,run:function(){reply([{t:{en:'Sure — connecting you to our team now 👩‍💼 They usually reply within 5 minutes.',ru:'Zaroor — aapko hamari team se connect kar raha hoon 👩‍💼 Aam tor par 5 minute mein reply aa jata hai.'}},{sys:'👤 Chat handed to a human agent · AI paused for this customer'}],M().main)}},
    {k:/(thank|thanks|shukriya|shukria|jazak|great|perfect|awesome|nice|zabardast|ok bye|bye|allah hafiz)/i,run:function(){reply([{t:{en:'Anytime! 😊 I\'m here 24/7 if you need anything else.',ru:'Koi baat nahi! 😊 Main 24/7 yahin hoon, kuch aur chahiye ho to batayein.'}}],M().main)}}
  ]}
  var GREET=/\b(hi|hii|hiii|hello|helo|hey|salam|slam|assalam|asalam|aoa|start|helo)\b|السلام|سلام/i;

  /* ================= business modes ================= */
  var MODES={};

  /* ---- 1. Clothing store ---- */
  (function(){
    var P=[
      {k:/lawn|3 ?-?pc|3 ?piece|teen/i,short:'Lawn 3-Pc',name:'Summer Lawn 3-Pc (Unstitched)',desc:'Digital print shirt, dyed trouser & chiffon dupatta',price:4490,old:5500,icon:'👗'},
      {k:/kurta|kurti/i,short:'Kurta',name:'Embroidered Cotton Kurta',desc:'Stitched · neckline embroidery · S–XL',price:3290,icon:'👚'},
      {k:/chiffon|formal|wedding|shaadi|shadi|party/i,short:'Chiffon Formal',name:'Chiffon Formal (Stitched)',desc:'Hand-finished embroidery for events',price:7990,old:9200,icon:'✨'}
    ];
    var order={steps:[
      {key:'p',ask:{en:'Great choice! Which item would you like? 🛍️',ru:'Zabardast! Kaunsa item chahiye? 🛍️'},chips:P.map(function(p){return p.short}),parse:function(t){return pick(P,t)}},
      {key:'size',ask:function(d){return {en:'*'+d.p.short+'* — which size? (S / M / L / XL)',ru:'*'+d.p.short+'* — kaunsa size? (S / M / L / XL)'}},chips:['S','M','L','XL'],parse:function(t){var m=t.match(/\b(xs|s|m|l|xl|xxl|small|medium|large)\b/i);if(!m)return null;var v=m[1].toLowerCase();return ({small:'S',medium:'M',large:'L'})[v]||v.toUpperCase()}},
      {key:'who',ask:{en:'Your name and city? 🙂',ru:'Aapka naam aur shehar? 🙂'},chips:['Ayesha, Lahore','Ali, Karachi','Sana, Islamabad']},
      {key:'addr',ask:{en:'And the full delivery address? 🏠',ru:'Aur delivery ka poora address? 🏠'},chips:['House 12, Street 4, Gulberg III','Flat 7, Block 13-D, Gulshan']},
      {key:'ok',ask:function(d){var del=d.p.price>=5000?0:(/lahore/i.test(d.who)?150:250);d.del=del;
        var s='🧾 *Order summary*\n1 × '+d.p.name+' ('+d.size+')\n'+pkr(d.p.price)+'\nDelivery: '+(del?pkr(del):'FREE')+'\n*Total: '+pkr(d.p.price+del)+'* · Cash on Delivery\n\n';
        return {en:s+'Shall I confirm this order?',ru:s+'Order confirm kar doon?'}},chips:confirmChips,parse:yesNo}
    ],done:function(d){
      if(!d.ok)return {items:[{t:{en:'Order cancelled — no worries! Let me know if you\'d like to see other designs.',ru:'Order cancel kar diya — koi masla nahi! Doosre designs dekhne hon to batayein.'}}]};
      var id='NC-'+rnd(1040,1199);
      return {items:[{t:{en:'✅ *Order #'+id+' confirmed!*\nWe dispatch within 24 hours via TCS — your tracking number will arrive right here.',ru:'✅ *Order #'+id+' confirm ho gaya!*\n24 ghante mein TCS se dispatch hoga — tracking number yahin aa jayega.'}},{sys:'📊 Logged to Google Sheet · 🛍️ Shopify order created · 🔔 Owner alerted on WhatsApp'},{t:{en:'Anything else I can help with? 😊',ru:'Aur kuch madad chahiye? 😊'}}]};
    }};
    var track={steps:[{key:'no',ask:{en:'Please share your order number (e.g. NC-1031) 📦',ru:'Apna order number bhej dein (jaise NC-1031) 📦'},chips:['NC-1031','NC-1007'],parse:function(t){var m=t.match(/\d{3,6}/);return m?m[0]:null},retry:{en:'I need the order number — it looks like NC-1031.',ru:'Order number chahiye — kuch is tarah: NC-1031.'}}],done:function(d){
      return {items:[{sys:'🔗 Live status pulled from TCS courier API'},{t:{en:'📦 *Order #NC-'+d.no+'*\nStatus: Out for delivery 🛵\nCourier: TCS · CN 7731'+rnd(100000,999999)+'\nExpected: today before 7 PM\n\nI\'ll message you the moment it\'s delivered.',ru:'📦 *Order #NC-'+d.no+'*\nStatus: Rider raste mein hai 🛵\nCourier: TCS · CN 7731'+rnd(100000,999999)+'\nExpected: aaj 7 baje se pehle\n\nDeliver hote hi aapko message kar doon ga.'}}]};
    }};
    MODES.store={name:'Noor Couture',icon:'👗',label:'👗 Clothing store',
      voice:'Lawn ka 3 piece suit kitne ka hai?',
      greet:{en:'Assalam o Alaikum! 👋 Welcome to *Noor Couture*.\nI\'m the 24/7 AI assistant — ask me about prices, sizes, delivery, or place an order right here.',ru:'Walaikum Assalam! 👋 *Noor Couture* mein khush aamdeed.\nMain 24/7 AI assistant hoon — price, size, delivery ya order, sab yahin poochein.'},
      main:[{en:'🆕 New arrivals',ru:'🆕 Naya collection'},{en:'🛒 Place an order',ru:'🛒 Order karna hai'},{en:'📦 Track my order',ru:'📦 Order track karein'},{en:'🚚 Delivery charges',ru:'🚚 Delivery charges'},{en:'🏷️ Any discount?',ru:'🏷️ Koi discount?'}],
      intents:[
        {k:/(track|status|kahan hai|kidhar|where is|parcel|nc-?\d)/i,run:function(){startFlow(track)}},
        {k:/(order|buy|lena|leni|chahiye|chaiye|book|kharid|purchase)/i,run:function(t){var p=pick(P,t);startFlow(order,p?{p:p}:{})}},
        {k:/(deliver|delivery|shipping|charges|kitne din|days|courier|cod|cash on)/i,run:function(){reply([{t:{en:'🚚 *Delivery*\nLahore: 1–2 days · PKR 150\nOther cities: 2–4 days · PKR 250\n*FREE delivery over PKR 5,000*\nCash on Delivery available all over Pakistan.',ru:'🚚 *Delivery*\nLahore: 1–2 din · PKR 150\nBaqi shehar: 2–4 din · PKR 250\n*PKR 5,000 se upar FREE delivery*\nPoore Pakistan mein Cash on Delivery.'}}],M().main)}},
        {k:/(size|sizing|measure|naap|chart|fit)/i,run:function(){reply([{t:{en:'📏 *Size guide (chest)*\nS: 36" · M: 38" · L: 40" · XL: 42"\nBetween sizes? Go one up — exchange is free within 7 days.',ru:'📏 *Size guide (chest)*\nS: 36" · M: 38" · L: 40" · XL: 42"\nDo sizes ke beech hain? Ek bara lein — 7 din mein exchange free hai.'}}],[{en:'🛒 Place an order',ru:'🛒 Order karna hai'},{en:'🆕 New arrivals',ru:'🆕 Naya collection'}])}},
        {k:/(return|exchange|wapis|wapas|badal|refund)/i,run:function(){reply([{t:{en:'🔄 Easy 7-day exchange on unworn items with tags. Just send your order number here and we\'ll arrange a free pickup.',ru:'🔄 7 din ke andar asaan exchange (tags ke sath, bina pehne). Order number bhejein, free pickup arrange kar dein ge.'}}],M().main)}},
        {k:/(discount|sale|offer|promo|code|kam kar|less)/i,run:function(){reply([{t:{en:'🏷️ This week only: code *PIXEL10* = 10% off your first order, plus free delivery over PKR 5,000!',ru:'🏷️ Sirf is hafte: code *PIXEL10* = pehle order par 10% off, aur PKR 5,000 se upar free delivery!'}}],[{en:'🆕 New arrivals',ru:'🆕 Naya collection'},{en:'🛒 Place an order',ru:'🛒 Order karna hai'}])}},
        {k:/(new|arrival|collection|catalog|catalogue|show|dikhao|dikha|suit|lawn|kurta|dress|price|kitne|kitna|kitni|rate|qeemat|design|stock|available)/i,run:function(t){var p=pick(P,t);
          if(p)reply([{card:p},{t:{en:'*'+p.name+'* is '+pkr(p.price)+(p.old?' (was '+pkr(p.old)+')':'')+' — in stock in S, M, L & XL ✅\nWant me to place the order?',ru:'*'+p.name+'* sirf '+pkr(p.price)+' ka hai'+(p.old?' (pehle '+pkr(p.old)+')':'')+' — S, M, L aur XL stock mein hain ✅\nOrder laga doon?'}}],[{en:'🛒 Order '+p.short,ru:'🛒 '+p.short+' order karein'},{en:'📏 Size guide',ru:'📏 Size guide'},{en:'🚚 Delivery charges',ru:'🚚 Delivery charges'}]);
          else reply([{t:{en:'Here are this week\'s bestsellers 👇',ru:'Is hafte ke bestsellers yeh rahe 👇'}},{card:P[0]},{card:P[1]},{card:P[2]},{t:{en:'Tap a button below to order, or type the product name.',ru:'Order ke liye neeche button dabayein ya product ka naam likhein.'}}],P.map(function(p){return {en:'🛒 Order '+p.short,ru:'🛒 '+p.short+' order karein'}}))}}
      ]};
  })();

  /* ---- 2. Restaurant ---- */
  (function(){
    var P=[
      {k:/karahi|karhai/i,short:'Chicken Karahi',name:'Chicken Karahi (Full)',desc:'Desi ghee, fresh tomatoes & green chillies',price:2400,icon:'🍲'},
      {k:/seekh|kabab|kebab/i,short:'Seekh Kabab',name:'Beef Seekh Kabab (4 pcs)',desc:'Charcoal grilled · naan & raita included',price:850,icon:'🍢'},
      {k:/family|deal|platter|bbq/i,short:'Family BBQ Deal',name:'Family BBQ Deal (4–5 people)',desc:'Tikka, malai boti, seekh, 4 naan & 1.5L drink',price:3499,old:4200,icon:'🔥'}
    ];
    var order={steps:[
      {key:'p',ask:{en:'What would you like to order? 😋',ru:'Kya order karna hai? 😋'},chips:P.map(function(p){return p.short}),parse:function(t){return pick(P,t)}},
      {key:'q',ask:function(d){return {en:'How many *'+d.p.short+'*?',ru:'*'+d.p.short+'* kitne chahiye?'}},chips:['1','2','3'],parse:function(t){var m=t.match(/\d+/);if(m)return Math.min(20,Math.max(1,+m[0]));if(/\b(one|ek)\b/i.test(t))return 1;if(/\b(two|do)\b/i.test(t))return 2;return null}},
      {key:'addr',ask:{en:'Delivery address? 📍',ru:'Delivery address? 📍'},chips:['House 45, Block C, Johar Town','DHA Phase 5, Street 12']},
      {key:'ok',ask:function(d){var s='🧾 '+d.q+' × '+d.p.name+'\n*Total: '+pkr(d.p.price*d.q+150)+'* (incl. PKR 150 delivery)\nPay cash or Raast on delivery.\n\n';return {en:s+'Confirm order?',ru:s+'Order confirm karein?'}},chips:confirmChips,parse:yesNo}
    ],done:function(d){
      if(!d.ok)return {items:[{t:{en:'Cancelled. Hungry later? We\'re open till 1 AM 🌙',ru:'Cancel kar diya. Baad mein bhook lage to raat 1 baje tak khule hain 🌙'}}]};
      var id='LG-'+rnd(300,499);
      return {items:[{t:{en:'🔥 *Order #'+id+' sent to the kitchen!*\nETA: 35–40 minutes. The rider will call when he arrives.',ru:'🔥 *Order #'+id+' kitchen mein chala gaya!*\nTakreeban 35–40 minute. Rider pohanch kar call kare ga.'}},{sys:'🧑‍🍳 Kitchen screen updated · 🛵 Rider assigned · 📊 Added to POS & daily sales'}]};
    }};
    var reserve={steps:[
      {key:'n',ask:{en:'Table for how many people? 🍽️',ru:'Kitne logon ke liye table? 🍽️'},chips:['2','4','6','8+'],parse:function(t){var m=t.match(/\d+/);return m?m[0]:null}},
      {key:'time',ask:{en:'Which day & time?',ru:'Kis din aur kis waqt?'},chips:['Today 8:00 PM','Today 9:30 PM','Tomorrow 8:00 PM']},
      {key:'name',ask:{en:'Name for the booking?',ru:'Booking kis naam par?'},chips:['Hamza','Fatima']}
    ],done:function(d){
      return {items:[{t:{en:'✅ *Table for '+d.n+' reserved* — '+d.time+', under '+d.name+'.\nWe\'ll hold it for 15 minutes. See you soon!',ru:'✅ *'+d.n+' logon ki table book* — '+d.time+', '+d.name+' ke naam par.\n15 minute tak hold karein ge. Milte hain!'}},{sys:'📅 Added to reservations sheet · ⏰ Reminder scheduled 1 hour before'}]};
    }};
    MODES.food={name:'Lahori Grill',icon:'🍢',label:'🍢 Restaurant',
      voice:'Bhai family deal mein kya kya hai?',
      greet:{en:'Assalam o Alaikum! 🍢 Welcome to *Lahori Grill*.\nOrder delivery, book a table or check today\'s deals — I reply instantly.',ru:'Walaikum Assalam! 🍢 *Lahori Grill* mein khush aamdeed.\nDelivery order, table booking ya aaj ki deals — foran reply milega.'},
      main:[{en:'📋 Menu',ru:'📋 Menu dikhayein'},{en:'🔥 Deals',ru:'🔥 Deals'},{en:'🛵 Order delivery',ru:'🛵 Order karna hai'},{en:'🍽️ Reserve a table',ru:'🍽️ Table book karein'},{en:'⏰ Timings',ru:'⏰ Timings'}],
      intents:[
        {k:/(reserv|table|seat|dine|booking|book a)/i,run:function(){startFlow(reserve)}},
        {k:/(time|timing|open|close|khulta|band|hours|kab tak)/i,run:function(){reply([{t:{en:'⏰ Open daily 12 PM – 1 AM\nKitchen closes at 12:30 AM.',ru:'⏰ Rozana 12 baje dopahar se raat 1 baje tak\nKitchen 12:30 baje band hoti hai.'}}],M().main)}},
        {k:/(location|address|kahan|where|map|area|branch)/i,run:function(){reply([{t:{en:'📍 MM Alam Road, Gulberg III, Lahore\nWe deliver within 8 km — Gulberg, DHA, Model Town, Johar Town & Garden Town.',ru:'📍 MM Alam Road, Gulberg III, Lahore\n8 km tak delivery — Gulberg, DHA, Model Town, Johar Town aur Garden Town.'}}],M().main)}},
        {k:/(order|deliver|mangwa|bhej|chahiye|chaiye|lena)/i,run:function(t){var p=pick(P,t);startFlow(order,p?{p:p}:{})}},
        {k:/(deal|offer|discount|sasta|family)/i,run:function(){reply([{card:P[2]},{t:{en:'Our *Family BBQ Deal* feeds 4–5 people for '+pkr(3499)+' (save PKR 700) 🔥',ru:'*Family BBQ Deal* 4–5 logon ke liye sirf '+pkr(3499)+' (PKR 700 ki bachat) 🔥'}}],[{en:'🛵 Order Family BBQ Deal',ru:'🛵 Family BBQ Deal order karein'},{en:'📋 Menu',ru:'📋 Menu dikhayein'}])}},
        {k:/(menu|food|khana|dishes|items|price|rate|kitne|karahi|kabab|seekh)/i,run:function(){reply([{t:{en:'Today\'s most-ordered 👇',ru:'Aaj ke sab se zyada order hone wale 👇'}},{card:P[0]},{card:P[1]},{card:P[2]}],P.map(function(p){return {en:'🛵 Order '+p.short,ru:'🛵 '+p.short+' order karein'}}))}}
      ]};
  })();

  /* ---- 3. Clinic / lab ---- */
  (function(){
    var P=[
      {k:/cbc|blood count/i,short:'CBC',name:'CBC (Complete Blood Count)',desc:'Report same day · no fasting needed',price:900,icon:'🩸'},
      {k:/lipid|cholesterol/i,short:'Lipid Profile',name:'Lipid Profile',desc:'10–12 hour fasting · report in 6 hours',price:2200,icon:'🧪'},
      {k:/vitamin|vit d|vit-d/i,short:'Vitamin D',name:'Vitamin D (25-OH)',desc:'No fasting · report next morning',price:3500,icon:'☀️'},
      {k:/full|package|checkup|check-up|complete/i,short:'Full Body Checkup',name:'Full Body Checkup (62 tests)',desc:'CBC, LFT, RFT, sugar, lipid, thyroid & more',price:7999,old:12000,icon:'💙'}
    ];
    var book={steps:[
      {key:'p',ask:{en:'Which test would you like to book? 🧪',ru:'Kaunsa test book karna hai? 🧪'},chips:P.map(function(p){return p.short}),parse:function(t){return pick(P,t)}},
      {key:'where',ask:{en:'Home sample collection or lab visit?',ru:'Ghar se sample lein ya lab visit karein ge?'},chips:['🏠 Home sample','🏥 Lab visit'],parse:function(t){return /home|ghar/i.test(t)?'Home sample':(/lab|visit|aa/i.test(t)?'Lab visit':null)}},
      {key:'slot',ask:{en:'Choose a slot ⏰',ru:'Waqt choose karein ⏰'},chips:['Tomorrow 8:00 AM','Tomorrow 10:00 AM','Today 5:00 PM']},
      {key:'name',ask:{en:'Patient name & age?',ru:'Mareez ka naam aur umar?'},chips:['Imran, 45','Nadia, 32']}
    ],done:function(d){
      var id='CDL-'+rnd(5000,5999);
      var fast=/lipid|full/i.test(d.p.name)?{en:'\n⚠️ Please fast for 10–12 hours before the sample (water is fine).',ru:'\n⚠️ Sample se pehle 10–12 ghante kuch na khayein (paani pi sakte hain).'}:{en:'',ru:''};
      return {items:[{t:{en:'✅ *Booking #'+id+' confirmed*\n'+d.p.name+' · '+pkr(d.p.price)+'\n'+d.where+' · '+d.slot+'\nPatient: '+d.name+fast.en+'\n\nYour report PDF will arrive on this WhatsApp as soon as it\'s verified.',ru:'✅ *Booking #'+id+' confirm*\n'+d.p.name+' · '+pkr(d.p.price)+'\n'+d.where+' · '+d.slot+'\nMareez: '+d.name+fast.ru+'\n\nReport verify hote hi PDF isi WhatsApp par aa jayegi.'}},{sys:'🧪 Added to lab system · ⏰ Reminder + fasting instructions scheduled · 📊 Logged for daily report'}]};
    }};
    var report={steps:[{key:'mr',ask:{en:'Please send your MR number or booking ID (e.g. MR-20931) 📄',ru:'Apna MR number ya booking ID bhejein (jaise MR-20931) 📄'},chips:['MR-20931','CDL-5521'],parse:function(t){var m=t.match(/\d{3,6}/);return m?m[0]:null},retry:{en:'I need a number like MR-20931 to find your report.',ru:'Report dhoondne ke liye MR-20931 jaisa number chahiye.'}}],done:function(d){
      return {items:[{t:{en:'Found it ✅ Your report has been verified by the pathologist.',ru:'Mil gayi ✅ Aapki report pathologist ne verify kar di hai.'}},{doc:['Lab_Report_MR-'+d.mr+'.pdf','2 pages · 184 KB']},{sys:'📄 Sent automatically from the lab system — no staff needed'},{t:{en:'Would you like to book a follow-up with the doctor?',ru:'Doctor ke sath follow-up book karna hai?'}}],chips:[{en:'🧪 Book another test',ru:'🧪 Aur test book karein'},{en:'👩‍⚕️ Talk to staff',ru:'👩‍⚕️ Staff se baat'}]};
    }};
    MODES.lab={name:'City Diagnostic Lab',icon:'🧪',label:'🧪 Clinic / Lab',
      voice:'Vitamin D test kitne ka hai?',
      greet:{en:'Assalam o Alaikum! 🧪 *City Diagnostic Lab* here.\nCheck test prices, book a home sample, or get your report PDF instantly.',ru:'Walaikum Assalam! 🧪 *City Diagnostic Lab*.\nTest ke rates, ghar se sample booking ya report ki PDF — foran.'},
      main:[{en:'🧪 Test prices',ru:'🧪 Test ke rates'},{en:'🏠 Book home sample',ru:'🏠 Ghar se sample book karein'},{en:'📄 Get my report',ru:'📄 Meri report'},{en:'⏰ Timings',ru:'⏰ Timings'}],
      intents:[
        {k:/(report|result|nateeja|ready|pdf|mr-?\d)/i,run:function(){startFlow(report)}},
        {k:/(fast|fasting|khali pet|nahar|empty stomach|khana kha)/i,run:function(){reply([{t:{en:'🍽️ *Fasting guide*\nLipid profile & fasting sugar: 10–12 hours fasting (water allowed).\nCBC, Vitamin D, thyroid: no fasting needed.',ru:'🍽️ *Fasting guide*\nLipid profile aur fasting sugar: 10–12 ghante khali pet (paani pi sakte hain).\nCBC, Vitamin D, thyroid: fasting ki zaroorat nahi.'}}],M().main)}},
        {k:/(book|appointment|booking|karwana|home|ghar|sample)/i,run:function(t){var p=pick(P,t);startFlow(book,p?{p:p}:(/home|ghar/i.test(t)?{where:'Home sample'}:{}))}},
        {k:/(time|timing|open|close|khulta|band|hours|sunday)/i,run:function(){reply([{t:{en:'⏰ Lab open 24/7 · Home sampling 7 AM – 9 PM, all week including Sunday.',ru:'⏰ Lab 24/7 khuli hai · Ghar se sample 7 AM – 9 PM, Sunday samait.'}}],M().main)}},
        {k:/(test|price|rate|kitne|kitna|package|cbc|lipid|vitamin|checkup|sugar|thyroid)/i,run:function(t){var p=pick(P,t);
          if(p)reply([{card:p},{t:{en:'*'+p.name+'* is '+pkr(p.price)+'. '+p.desc+'. Free home sampling in Lahore 🏠',ru:'*'+p.name+'* '+pkr(p.price)+' ka hai. '+p.desc+'. Lahore mein ghar se sample free 🏠'}}],[{en:'🏠 Book '+p.short,ru:'🏠 '+p.short+' book karein'},{en:'🧪 All test prices',ru:'🧪 Saare rates'}]);
          else reply([{t:{en:'Most-booked tests 👇',ru:'Sab se zyada book hone wale tests 👇'}},{card:P[0]},{card:P[1]},{card:P[2]},{card:P[3]}],P.map(function(p){return {en:'🏠 Book '+p.short,ru:'🏠 '+p.short+' book karein'}}))}}
      ]};
  })();

  /* ---- 4. School ---- */
  (function(){
    var fee={steps:[{key:'roll',ask:{en:'Please share the student\'s roll number (e.g. 6B-117) 🎒',ru:'Bachay ka roll number bhejein (jaise 6B-117) 🎒'},chips:['6B-117','9A-042'],parse:function(t){var m=t.match(/[0-9]{1,2}[a-z]?-?\d{2,4}|\d{3,5}/i);return m?m[0].toUpperCase():null},retry:{en:'Roll number looks like 6B-117 — please try again.',ru:'Roll number kuch is tarah hota hai: 6B-117 — dobara bhejein.'}}],done:function(d){
      return {items:[{sys:'🔎 Student ledger checked'},{t:{en:'*Ahmed Raza* · Class 6-B · Roll '+d.roll+'\nDecember fee: *PKR 8,500*\nDue: 10 Dec · Status: 🔴 Unpaid',ru:'*Ahmed Raza* · Class 6-B · Roll '+d.roll+'\nDecember fee: *PKR 8,500*\nAakhri tareekh: 10 Dec · Status: 🔴 Baqi'}},{doc:['Fee_Challan_Dec_'+d.roll+'.pdf','1 page · 96 KB']},{t:{en:'Pay instantly via *Raast ID 0300-1234567* or any bank app, then send the screenshot here — it\'s matched to Ahmed\'s account automatically ✅',ru:'*Raast ID 0300-1234567* ya kisi bhi bank app se foran pay karein, phir screenshot yahin bhej dein — Ahmed ke account se khud match ho jayega ✅'}},{sys:'💳 Payment screenshots are auto-matched to the student ledger'}]};
    }};
    var adm={steps:[
      {key:'cls',ask:{en:'Which class is the admission for? 📝',ru:'Admission kis class mein chahiye? 📝'},chips:['Playgroup','Class 1','Class 6','Class 9']},
      {key:'name',ask:{en:'Child\'s name?',ru:'Bachay ka naam?'},chips:['Zainab','Abdullah']},
      {key:'slot',ask:{en:'Pick an admission test / campus visit slot:',ru:'Admission test / campus visit ka waqt choose karein:'},chips:['Sat 10:00 AM','Sat 12:00 PM','Mon 9:00 AM']}
    ],done:function(d){
      return {items:[{t:{en:'✅ *'+d.name+'* is booked for the '+d.cls+' admission test on '+d.slot+'.\nPlease bring the B-form copy & 2 photos. Fee structure attached 👇',ru:'✅ *'+d.name+'* ka '+d.cls+' admission test '+d.slot+' ko book ho gaya.\nB-form ki copy aur 2 tasveerein saath layein. Fee structure neeche hai 👇'}},{doc:['Fee_Structure_2026-27.pdf','2 pages · 210 KB']},{sys:'📋 Lead added to admissions sheet · ⏰ Reminder to parent scheduled'}]};
    }};
    MODES.school={name:'Bright Future School',icon:'🎒',label:'🎒 School',
      voice:'Mere bete ki fee kitni reh gayi hai?',
      greet:{en:'Assalam o Alaikum! 🎒 *Bright Future School* parent helpdesk.\nCheck fees & download challans, track attendance, or book an admission test.',ru:'Walaikum Assalam! 🎒 *Bright Future School* parent helpdesk.\nFee aur challan, attendance, ya admission test booking — sab yahin.'},
      main:[{en:'💳 Fee & challan',ru:'💳 Fee aur challan'},{en:'📝 Admissions',ru:'📝 Admission'},{en:'✅ Attendance',ru:'✅ Hazri'},{en:'📊 Result card',ru:'📊 Result card'},{en:'📅 Timings',ru:'📅 Timings'}],
      intents:[
        {k:/(fee|fees|challan|dues|paid|payment|raast|baqi|reh gayi)/i,run:function(){startFlow(fee)}},
        {k:/(admission|dakhla|enrol|enroll|new student|seat|apply)/i,run:function(){startFlow(adm)}},
        {k:/(attendance|absent|hazri|haziri|present|late)/i,run:function(){reply([{sys:'🖐️ Pulled from biometric attendance'},{t:{en:'Ahmed Raza (6-B) was *present today* ✅ — arrived 7:52 AM.\nThis month: 19 / 20 days · 1 late.',ru:'Ahmed Raza (6-B) aaj *haazir* tha ✅ — 7:52 AM par aaya.\nIs mahine: 19 / 20 din · 1 dafa late.'}}],M().main)}},
        {k:/(result|marks|report card|grade|exam)/i,run:function(){reply([{t:{en:'Here\'s Ahmed\'s mid-term result card 📊 Overall: 86% · Grade A',ru:'Ahmed ka mid-term result card 📊 Overall: 86% · Grade A'}},{doc:['Result_Card_MidTerm_6B-117.pdf','1 page · 120 KB']}],M().main)}},
        {k:/(time|timing|holiday|chutti|chhutti|vacation|winter|summer|off)/i,run:function(){reply([{t:{en:'📅 School timing: 7:45 AM – 1:30 PM (Fri till 12 PM)\n❄️ Winter break: 22 Dec – 2 Jan',ru:'📅 School timing: 7:45 AM – 1:30 PM (Jumma 12 baje tak)\n❄️ Sardiyon ki chhuttiyan: 22 Dec – 2 Jan'}}],M().main)}}
      ]};
  })();

  /* ---- 5. Real estate ---- */
  (function(){
    var AREAS=/(dha|bahria|gulberg|johar)/i;
    function budget(t){if(/(under|below|tak|upto|up to)?\s*(1|one|ek)\s*(cr|crore|karor)/i.test(t)&&!/3/.test(t))return 'Under 1 Cr';if(/(3|teen)\s*(cr|crore)\s*\+|above 3|3 cr\+|3cr\+/i.test(t))return '3 Cr+';if(/(1|2|3)\s*[-–]?\s*(3)?\s*(cr|crore)/i.test(t))return '1–3 Cr';if(/under|lakh|lac/i.test(t))return 'Under 1 Cr';return null}
    var L1={'Under 1 Cr':[{name:'5 Marla House · Johar Town',desc:'3 bed · 2 floors · corner',price:'PKR 95 Lac',icon:'🏠'},{name:'1 Bed Apartment · Gulberg',desc:'Furnished · rental yield 7%',price:'PKR 68 Lac',icon:'🏢'}],
      '1–3 Cr':[{name:'10 Marla House · DHA Phase 6',desc:'5 bed · basement · near park',price:'PKR 2.85 Cr',icon:'🏡'},{name:'1 Kanal Plot · Bahria Town',desc:'Possession ready · facing park',price:'PKR 1.9 Cr',icon:'📐'}],
      '3 Cr+':[{name:'1 Kanal Modern Villa · DHA Phase 7',desc:'6 bed · pool · smart home',price:'PKR 7.5 Cr',icon:'🏰'},{name:'Commercial Plaza Floor · Gulberg',desc:'Main boulevard · rented',price:'PKR 4.2 Cr',icon:'🏬'}]};
    var visit={steps:[{key:'slot',ask:{en:'When would you like to visit? 📍',ru:'Kab visit karna chahein ge? 📍'},chips:['Sat 11:00 AM','Sun 4:00 PM','Mon 6:00 PM']}],done:function(d){
      return {items:[{t:{en:'✅ Site visit booked for *'+d.slot+'*. Agent Usman will meet you at the site — his location pin is on the way.',ru:'✅ *'+d.slot+'* ka site visit book ho gaya. Agent Usman site par milein ge — location pin bhej rahe hain.'}},{sys:'📅 Calendar invite sent to agent · ⏰ Reminder 2 hours before'}]};
    }};
    var qual={steps:[
      {key:'goal',ask:{en:'Are you looking to buy to live, invest, or rent? 🏡',ru:'Rehne ke liye khareedna hai, invest karna hai ya kiraye par? 🏡'},chips:['Buy to live','Invest','Rent'],parse:oneOf(/live|rehne|invest|rent|kiraya|kiraye|buy|khareed/i)},
      {key:'area',ask:{en:'Preferred area?',ru:'Kaunsa area pasand hai?'},chips:['DHA','Bahria Town','Gulberg','Johar Town'],parse:oneOf(AREAS)},
      {key:'budget',ask:{en:'Your budget range?',ru:'Budget kitna hai?'},chips:['Under 1 Cr','1–3 Cr','3 Cr+'],parse:budget},
      {key:'when',ask:{en:'When are you planning to buy?',ru:'Kab tak lena chahte hain?'},chips:['This month','1–3 months','Just exploring']},
      {key:'name',ask:{en:'And your name?',ru:'Aur aapka naam?'},chips:['Kamran','Hira']}
    ],done:function(d){
      var hot=!/explor/i.test(d.when),list=L1[d.budget]||L1['1–3 Cr'];
      return {items:[{t:{en:'Thanks '+d.name+'! Best matches for your budget 👇',ru:'Shukriya '+d.name+'! Aapke budget ke hisaab se behtareen options 👇'}},{card:list[0]},{card:list[1]},{sys:hot?'🔥 Lead scored HOT (budget fit + timeline) · Assigned to agent Usman · CRM updated':'🌤️ Lead scored WARM · Added to weekly new-listings broadcast'},{t:{en:'Would you like to visit one of these?',ru:'Inmein se koi dekhna chahein ge?'}}],chips:[{en:'📍 Book site visit',ru:'📍 Site visit book karein'},{en:'📞 Call me',ru:'📞 Mujhe call karein'}]};
    }};
    MODES.prop={name:'Prime Estates',icon:'🏡',label:'🏡 Real estate',
      voice:'DHA mein 3 crore tak ghar chahiye',
      greet:{en:'Assalam o Alaikum! 🏡 *Prime Estates* — Lahore property advisors.\nTell me what you\'re looking for and I\'ll shortlist verified options in seconds.',ru:'Walaikum Assalam! 🏡 *Prime Estates* — Lahore property advisors.\nBatayein kya chahiye, main seconds mein verified options shortlist kar doon ga.'},
      main:[{en:'🏠 Buy a property',ru:'🏠 Property khareedni hai'},{en:'📈 Invest',ru:'📈 Invest karna hai'},{en:'🔑 Rent',ru:'🔑 Kiraye par'},{en:'📍 Book site visit',ru:'📍 Site visit'}],
      intents:[
        {k:/(visit|dekhna|site|viewing|appointment)/i,run:function(){startFlow(visit)}},
        {k:/(buy|purchase|lena|invest|rent|kiraya|kiraye|house|plot|ghar|property|flat|apartment|marla|kanal|crore|dha|bahria|gulberg|johar)/i,run:function(t){var pre={},a=t.match(AREAS),b=budget(t),g=t.match(/invest|rent|kiraya|kiraye/i);
          if(a)pre.area=a[0];if(b)pre.budget=b;if(g)pre.goal=g[0];else if(/buy|ghar|house|lena|chahiye/i.test(t))pre.goal='Buy to live';
          startFlow(qual,pre,Object.keys(pre).length>1?[{t:{en:'Got it — '+(pre.area?pre.area+', ':'')+(pre.budget||'')+'. Just a couple of quick questions 👇',ru:'Samajh gaya — '+(pre.area?pre.area+', ':'')+(pre.budget||'')+'. Bas do teen sawal 👇'}}]:null)}}
      ]};
  })();

  var ORDER=['store','food','lab','school','prop'];
  var modesEl=$('modes');
  modesEl.innerHTML=ORDER.map(function(k){return '<button type="button" role="tab" data-mode="'+k+'">'+MODES[k].label+'</button>'}).join('');
  modesEl.addEventListener('click',function(e){var b=e.target.closest('[data-mode]');if(b)load(b.getAttribute('data-mode'))});

  function load(k){
    mode=k;gen++;queue=[];busy=false;ctx={flow:null,step:0,data:{}};lang='en';
    var m=M();
    [].forEach.call(modesEl.children,function(b){var on=b.getAttribute('data-mode')===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')});
    $('waName').textContent=m.name;$('waAv').textContent=m.icon;
    chat.innerHTML='';setChips([]);
    sys('TODAY','day');
    sys('🔒 Live demo — try typing anything in English, Urdu or Roman Urdu, or tap 🎙️ to send a voice note. Nothing is actually sent.','note');
    reply([{t:m.greet}],m.main);
    try{history.replaceState(null,'','#'+k)}catch(x){}
  }

  function detect(text){if(URDU.test(text)||RU.test(text))lang='ru';else if(/[a-z]{3,}/i.test(text))lang='en'}
  function handle(text){
    detect(text);
    if(ctx.flow){flowInput(text);return}
    var m=M(),list=m.intents.concat(common());
    if(GREET.test(text)&&text.split(/\s+/).length<=3){reply([{t:m.greet}],m.main);return}
    for(var i=0;i<list.length;i++){if(list[i].k.test(text)){list[i].run(text);return}}
    if(GREET.test(text)){reply([{t:m.greet}],m.main);return}
    reply([{t:{en:'Sorry, I didn\'t quite get that 🙏 Here\'s what I can help with:',ru:'Maaf kijiye, samajh nahi aya 🙏 Main in cheezon mein madad kar sakta hoon:'}}],m.main);
  }
  function send(text){
    text=(text||'').trim();if(!text)return;
    if(busy){queue=[];gen++;busy=false;var t=chat.querySelector('.typing');if(t)t.remove()}
    userText(text);setChips([]);
    setTimeout(function(){handle(text)},250);
  }
  $('waForm').addEventListener('submit',function(e){e.preventDefault();var v=input.value;input.value='';send(v)});
  $('micBtn').addEventListener('click',function(){
    if(busy){queue=[];gen++;busy=false;var t=chat.querySelector('.typing');if(t)t.remove()}
    var v=M().voice;voiceBubble();setChips([]);
    setTimeout(function(){sys('🎙️ Voice note transcribed: “'+v+'”');setTimeout(function(){handle(v)},300)},700);
  });

  var start=(location.hash||'').replace('#','');
  load(MODES[start]?start:'store');
  window.addEventListener('hashchange',function(){
    var h=(location.hash||'').replace('#','');
    if(MODES[h]&&h!==mode)load(h);
  });
})();
