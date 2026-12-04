(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // entrances, staggered by --d, once
  var rv=[].slice.call(document.querySelectorAll('.rv'));
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.05});
    rv.forEach(function(el){io.observe(el)});
  }else rv.forEach(function(el){el.classList.add('in')});

  // mobile navigation toggle + active link highlight
  var mb=document.getElementById('menuBtn'),nav=document.getElementById('mainNav');
  if(mb&&nav){
    var navLinks=[].slice.call(nav.querySelectorAll('.nav-link'));
    mb.addEventListener('click',function(){
      var open=nav.classList.toggle('open');
      mb.setAttribute('aria-expanded',open?'true':'false');
    });
    navLinks.forEach(function(a){
      a.addEventListener('click',function(){
        navLinks.forEach(function(l){l.classList.remove('active')});
        a.classList.add('active');
        nav.classList.remove('open');
        mb.setAttribute('aria-expanded','false');
      });
    });
  }

  // data projects category filter
  var fbtns=[].slice.call(document.querySelectorAll('.f-btn')),dcards=[].slice.call(document.querySelectorAll('#dataGrid .data'));
  if(fbtns.length&&dcards.length){
    fbtns.forEach(function(btn){
      btn.addEventListener('click',function(){
        var cat=btn.getAttribute('data-filter');
        fbtns.forEach(function(b){
          var on=b===btn;
          b.classList.toggle('active',on);
          b.setAttribute('aria-selected',on?'true':'false');
        });
        dcards.forEach(function(card){
          var cats=(card.getAttribute('data-cat')||'').split(' ');
          var show=cat==='all'||cats.indexOf(cat)!==-1;
          card.classList.toggle('hidden',!show);
          if(show)card.classList.add('in');
        });
      });
    });
  }

  // live interactive demo switcher (#demos)
  var dcardsWrap=document.getElementById('demoCards'),dframe=document.getElementById('demoFrame');
  if(dcardsWrap&&dframe){
    var dbtns=[].slice.call(dcardsWrap.querySelectorAll('.demo-card'));
    dbtns.forEach(function(btn){
      btn.addEventListener('click',function(e){
        if(e.target.closest('.demo-open'))return;
        var src=btn.getAttribute('data-src');
        if(src&&dframe.getAttribute('src')!==src)dframe.setAttribute('src',src);
        dbtns.forEach(function(b){b.classList.toggle('active',b===btn)});
      });
    });
  }

  // client videos: muted loops that play only while on screen
  var vids=[].slice.call(document.querySelectorAll('video'));
  if(reduce){vids.forEach(function(v){v.removeAttribute('autoplay');v.controls=true})}
  else if('IntersectionObserver' in window){
    var vo=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){v.preload='auto';var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()})},{threshold:.25});
    vids.forEach(function(v){vo.observe(v)});
  }

  // enquiry form -> WhatsApp message
  var f=document.getElementById('enq');
  if(f)f.addEventListener('submit',function(e){
    e.preventDefault();
    var t='Hi Pixelytics, I am '+f.n.value+(f.b.value?(' from '+f.b.value):'')+'. I need: '+f.w.value+'.'+(f.m.value?(' '+f.m.value):'');
    window.open('https://wa.me/923472811951?text='+encodeURIComponent(t),'_blank','noopener');
  });

  // Lahore time
  var c=document.getElementById('clock');
  function tick(){try{c.textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit'})}catch(x){}}
  if(c){tick();setInterval(tick,30000)}

  // pricing: phone layout, one block per plan, built from the table
  var tb=document.querySelector('#pricing table'),host=document.getElementById('plans-m');
  if(tb&&host){
    var heads=[].slice.call(tb.querySelectorAll('thead th')).slice(1),rows=[].slice.call(tb.querySelectorAll('tbody tr'));
    heads.forEach(function(h,i){
      var d=document.createElement('div');d.className='plan-m'+(h.classList.contains('rec')?' rec':'');
      var price='',dl='',btn='';
      rows.forEach(function(r){
        var label=r.querySelector('th').textContent,cell=r.children[i+1];
        if(!label){btn=cell.innerHTML}
        else if(label==='Price'){price=cell.innerHTML}
        else dl+='<dt>'+label+'</dt><dd>'+cell.textContent+'</dd>';
      });
      d.innerHTML='<h3>'+h.textContent+'</h3><div class="pp">'+price+'</div><dl style="margin:0">'+dl+'</dl>'+btn;
      host.appendChild(d);
    });
  }
})();
