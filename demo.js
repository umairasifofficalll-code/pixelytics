(function(){
  var DEMOS={
    hotel:{
      eyebrow:'Pixelytics Smart QR Menu · Table #04',
      title:'Royal Oak Hotel & Grill',
      sub:'Tap any dish to add to your table order · Instant kitchen sync',
      search:'Search karahi, BBQ, burgers, drinks...',
      unit:'Table #04',
      cta:'Send Order to Kitchen & WhatsApp',
      noteLabel:'Room / Table note (optional)',
      notePlaceholder:'e.g. Less spicy, Room 204',
      status:'Orders sync directly with the kitchen & Owner Live Sales Dashboard.',
      cats:[['all','All'],['starters','Starters'],['mains','Karahi & BBQ'],['burgers','Burgers'],['drinks','Drinks']],
      items:[
        {id:1,cat:'starters',name:'Chicken Malai Boti',desc:'Creamy charcoal-grilled boneless cubes with mint chutney',price:1150,old:1300,tag:'Popular',icon:'🍢'},
        {id:2,cat:'starters',name:'Loaded Masala Fries',desc:'Crispy fries with cheese sauce, jalapenos & herbs',price:650,tag:'Chef Pick',icon:'🍟'},
        {id:3,cat:'mains',name:'Mutton Peshawari Karahi',desc:'Half kg fresh mutton cooked in tomatoes & black pepper',price:2450,tag:'Bestseller',icon:'🍲'},
        {id:4,cat:'mains',name:'Chicken Makhni Handi',desc:'Boneless chicken simmered in butter & rich cream gravy',price:1650,icon:'🍛'},
        {id:5,cat:'burgers',name:'Double Smash Beef Burger',desc:'Aged cheddar, caramelized onions & house burger sauce',price:950,old:1100,tag:'15% Off',icon:'🍔'},
        {id:6,cat:'burgers',name:'Crispy Zinger Fillet',desc:'Crunchy spiced chicken fillet with garlic mayo',price:780,icon:'🥪'},
        {id:7,cat:'drinks',name:'Mint Margarita',desc:'Fresh mint, lemon & crushed ice',price:380,tag:'Chilled',icon:'🍹'},
        {id:8,cat:'drinks',name:'Peshawari Kahwa',desc:'Traditional green tea with cardamom & lemon',price:220,icon:'🍵'}
      ]
    },
    salon:{
      eyebrow:'Pixelytics Smart Salon Booking · Chair #02',
      title:'Studio 7 Salon & Grooming',
      sub:'Pick services or packages & book your slot via WhatsApp',
      search:'Search haircut, beard, facial, grooming...',
      unit:'Booking',
      cta:'Confirm Slot on WhatsApp',
      noteLabel:'Preferred time & stylist (optional)',
      notePlaceholder:'e.g. Today 6:30 PM with Bilal',
      status:'Bookings send automatic WhatsApp reminders & sync with salon daily sales.',
      cats:[['all','All'],['hair','Hair & Beard'],['skin','Facials & Skin'],['packages','Packages'],['groom','Grooming']],
      items:[
        {id:1,cat:'hair',name:'Signature Haircut & Styling',desc:'Consultation, precision cut, wash & blow-dry finish',price:1200,old:1500,tag:'Popular',icon:'✂️'},
        {id:2,cat:'hair',name:'Beard Sculpt & Hot Towel',desc:'Razor line-up, beard oil & soothing hot towel wrap',price:700,icon:'🪒'},
        {id:3,cat:'skin',name:'Hydra-Glow Cleanup Facial',desc:'Deep pore steam, exfoliation & Vitamin-C mask (40 min)',price:2200,tag:'Bestseller',icon:'✨'},
        {id:4,cat:'skin',name:'Charcoal Detox Peel',desc:'Blackhead removal & oil-control cooling gel',price:1500,icon:'🧴'},
        {id:5,cat:'packages',name:'Executive Combo (Cut + Beard + Wash)',desc:'Complete 45-min refresh with head massage',price:1750,old:2200,tag:'Save 20%',icon:'💈'},
        {id:6,cat:'packages',name:'Groom / Event Glow Package',desc:'Hair styling, beard, facial & manicure',price:4500,tag:'VIP',icon:'👑'},
        {id:7,cat:'groom',name:'Keratin Hair Smoothness',desc:'Frizz-free keratin treatment lasting 8–10 weeks',price:3800,icon:'💆'},
        {id:8,cat:'groom',name:'Express Manicure & Pedicure',desc:'Nail shaping, cuticle care & scrub',price:1600,icon:'💅'}
      ]
    },
    cafe:{
      eyebrow:'Pixelytics Smart Cafe Menu · Table #07',
      title:'Brew & Bean Roastery',
      sub:'Customize your coffee, shakes & desserts right from your table',
      search:'Search latte, iced coffee, chai, brownies...',
      unit:'Table #07',
      cta:'Send Order to Barista & WhatsApp',
      noteLabel:'Sugar / milk preference (optional)',
      notePlaceholder:'e.g. Less sugar, oat milk, extra shot',
      status:'Barista receives your customization instantly — no waiting in line.',
      cats:[['all','All'],['hot','Hot Coffee'],['iced','Iced & Shakes'],['chai','Chai & Bites'],['desserts','Desserts']],
      items:[
        {id:1,cat:'hot',name:'Spanish Latte',desc:'Double espresso with textured milk & condensed milk',price:680,tag:'Bestseller',icon:'☕'},
        {id:2,cat:'hot',name:'Caramel Macchiato',desc:'Velvety espresso layered with vanilla & caramel drizzle',price:720,icon:'🥛'},
        {id:3,cat:'iced',name:'Iced Biscoff Shake',desc:'Blended cold brew, Lotus Biscoff & whipped cream',price:850,old:950,tag:'Trending',icon:'🥤'},
        {id:4,cat:'iced',name:'Peach Iced Tea',desc:'Freshly brewed black tea over ice with peach syrup',price:490,icon:'🍑'},
        {id:5,cat:'chai',name:'Cardamom Karak Chai',desc:'Slow-brewed doodh patti with crushed elaichi',price:280,tag:'Local Fav',icon:'🫖'},
        {id:6,cat:'chai',name:'Grilled Chicken Panini',desc:'Ciabatta pressed with pesto, mozzarella & grilled chicken',price:920,icon:'🥪'},
        {id:7,cat:'desserts',name:'Warm Fudge Brownie',desc:'Belgian dark chocolate brownie with vanilla scoop',price:650,tag:'Sweet Pick',icon:'🍫'},
        {id:8,cat:'desserts',name:'New York Cheesecake',desc:'Baked cream cheese slice with berry compote',price:790,icon:'🍰'}
      ]
    },
    gaming:{
      eyebrow:'Pixelytics Gaming Zone · Station #09',
      title:'Arena X Gaming Lounge',
      sub:'Book PS5 / PC hours, VR or order snacks straight to your rig',
      search:'Search PS5, PC, FIFA, VR, energy drinks...',
      unit:'Station #09',
      cta:'Confirm Booking / Order on WhatsApp',
      noteLabel:'Station / squad size (optional)',
      notePlaceholder:'e.g. PS5 Booth 3, 2 controllers, 9 PM',
      status:'Tracks station hours, snack bills & daily revenue on your Owner Dashboard.',
      cats:[['all','All'],['hours','PS5 & PC Hours'],['vr','VR & Simulators'],['tourney','Tournaments'],['snacks','Snacks & Energy']],
      items:[
        {id:1,cat:'hours',name:'PS5 Lounge (1 Hour · 2 Controllers)',desc:'4K 120Hz OLED screen — FC 26, Tekken 8, GTA V, COD',price:600,tag:'Popular',icon:'🎮'},
        {id:2,cat:'hours',name:'RTX 4070 Pro PC (1 Hour)',desc:'240Hz monitor, Valorant, CS2, Dota 2 & mechanical gear',price:350,old:450,tag:'Pro Rig',icon:'🖥️'},
        {id:3,cat:'hours',name:'3-Hour Squad Pass (PS5)',desc:'3 hours non-stop booth access + 2 free cold drinks',price:1550,old:1800,tag:'Save 15%',icon:'🕹️'},
        {id:4,cat:'vr',name:'F1 Racing Simulator (30 Min)',desc:'Force-feedback steering wheel & cockpit seat',price:800,tag:'New',icon:'🏎️'},
        {id:5,cat:'vr',name:'VR Headset Arena (30 Min)',desc:'Beat Saber, Half-Life Alyx & multiplayer VR',price:900,icon:'🥽'},
        {id:6,cat:'tourney',name:'Friday FIFA / FC 26 Knockout Entry',desc:'1v1 bracket entry · PKR 15,000 winner prize pool',price:1000,tag:'Limited',icon:'🏆'},
        {id:7,cat:'snacks',name:'Red Bull + Loaded Nachos Combo',desc:'Delivered straight to your gaming station',price:750,icon:'⚡'},
        {id:8,cat:'snacks',name:'Club Sandwich & Cold Coffee',desc:'Fuel up between matches without leaving your rig',price:820,icon:'🥪'}
      ]
    }
  };

  var type=document.body.getAttribute('data-demo')||'hotel';
  var cfg=DEMOS[type]||DEMOS.hotel;
  var cart={},activeCat='all',query='';

  document.getElementById('eyebrow').textContent=cfg.eyebrow;
  document.getElementById('demoTitle').textContent=cfg.title;
  document.getElementById('demoSub').textContent=cfg.sub;
  var searchEl=document.getElementById('search');
  searchEl.placeholder=cfg.search;
  document.getElementById('modalTitle').textContent='Your '+cfg.unit+' Summary';
  document.getElementById('sendOrder').textContent=cfg.cta;
  document.getElementById('orderStatus').textContent=cfg.status;
  document.getElementById('noteLabel').textContent=cfg.noteLabel;
  var noteEl=document.getElementById('orderNote');
  noteEl.placeholder=cfg.notePlaceholder;

  var catsEl=document.getElementById('cats');
  catsEl.innerHTML=cfg.cats.map(function(c,i){
    return '<button class="cat'+(i===0?' active':'')+'" data-cat="'+c[0]+'" type="button">'+c[1]+'</button>';
  }).join('');

  var listEl=document.getElementById('menuList'),cartBar=document.getElementById('cartBar');

  function render(){
    var filtered=cfg.items.filter(function(it){
      var okCat=activeCat==='all'||it.cat===activeCat;
      var okQ=!query||(it.name.toLowerCase().indexOf(query)!==-1||it.desc.toLowerCase().indexOf(query)!==-1);
      return okCat&&okQ;
    });
    listEl.innerHTML=filtered.map(function(it){
      return '<article class="item" data-id="'+it.id+'">'
        +'<div class="thumb">'+it.icon+'</div>'
        +'<div class="meta"><h3>'+it.name+(it.tag?' <span class="badge-tag">'+it.tag+'</span>':'')+'</h3>'
        +'<p>'+it.desc+'</p>'
        +'<div class="price-row">PKR '+it.price.toLocaleString()+(it.old?' <s>PKR '+it.old.toLocaleString()+'</s>':'')+'</div></div>'
        +'<button class="add-btn" type="button" data-add="'+it.id+'">+ Add</button>'
      +'</article>';
    }).join('');
  }

  function updateCartUI(){
    var count=0,total=0;
    Object.keys(cart).forEach(function(id){
      var q=cart[id],it=cfg.items.find(function(x){return x.id==id});
      if(it&&q>0){count+=q;total+=it.price*q;}
    });
    document.getElementById('cartCount').textContent=count+' item'+(count===1?'':'s')+' · '+cfg.unit;
    document.getElementById('cartTotal').textContent='PKR '+total.toLocaleString()+' · View →';
    document.getElementById('modalTotal').textContent='PKR '+total.toLocaleString();
    cartBar.classList.toggle('show',count>0);

    var ci=document.getElementById('cartItems');
    ci.innerHTML=Object.keys(cart).filter(function(id){return cart[id]>0}).map(function(id){
      var it=cfg.items.find(function(x){return x.id==id}),q=cart[id];
      return '<div class="cart-line"><span>'+it.name+' (PKR '+it.price.toLocaleString()+')</span>'
        +'<div class="qty-ctrl"><button type="button" data-dec="'+id+'">-</button><b>'+q+'</b><button type="button" data-inc="'+id+'">+</button></div></div>';
    }).join('')||'<p class="note">No items yet.</p>';
  }

  listEl.addEventListener('click',function(e){
    var b=e.target.closest('[data-add]');
    var card=e.target.closest('.item');
    var id=b?b.getAttribute('data-add'):(card?card.getAttribute('data-id'):null);
    if(id){cart[id]=(cart[id]||0)+1;updateCartUI();}
  });

  document.getElementById('cartItems').addEventListener('click',function(e){
    var inc=e.target.getAttribute('data-inc'),dec=e.target.getAttribute('data-dec');
    if(inc){cart[inc]=(cart[inc]||0)+1;updateCartUI();}
    if(dec){cart[dec]=Math.max(0,(cart[dec]||0)-1);updateCartUI();}
  });

  catsEl.addEventListener('click',function(e){
    var btn=e.target.closest('.cat');
    if(!btn)return;
    catsEl.querySelectorAll('.cat').forEach(function(x){x.classList.remove('active')});
    btn.classList.add('active');
    activeCat=btn.getAttribute('data-cat');
    render();
  });

  searchEl.addEventListener('input',function(e){
    query=e.target.value.trim().toLowerCase();
    render();
  });

  var qrModal=document.getElementById('qrModal'),cartModal=document.getElementById('cartModal');
  function setModal(el,open){el.classList.toggle('open',open);el.setAttribute('aria-hidden',open?'false':'true')}
  document.getElementById('qrBtn').addEventListener('click',function(){
    var url=window.location.href;
    document.getElementById('qrImg').src='https://api.qrserver.com/v1/create-qr-code/?size=180x180&data='+encodeURIComponent(url);
    document.getElementById('qrUrlText').textContent=url;
    setModal(qrModal,true);
  });
  document.getElementById('closeQr').addEventListener('click',function(){setModal(qrModal,false)});
  cartBar.addEventListener('click',function(){setModal(cartModal,true)});
  document.getElementById('closeCart').addEventListener('click',function(){setModal(cartModal,false)});

  document.getElementById('sendOrder').addEventListener('click',function(){
    var lines=[],total=0;
    Object.keys(cart).forEach(function(id){
      var q=cart[id],it=cfg.items.find(function(x){return x.id==id});
      if(it&&q>0){lines.push(q+'x '+it.name+' (PKR '+(it.price*q).toLocaleString()+')');total+=it.price*q;}
    });
    if(!lines.length)return;
    var extra=noteEl.value.trim();
    var msg='Pixelytics '+cfg.title+' ('+cfg.unit+'):\n'+lines.join('\n')+'\nTotal: PKR '+total.toLocaleString()+(extra?'\nNote: '+extra:'');
    document.getElementById('orderStatus').textContent='Sent! Opening WhatsApp...';
    window.open('https://wa.me/923472811951?text='+encodeURIComponent(msg),'_blank','noopener');
  });

  render();
})();
