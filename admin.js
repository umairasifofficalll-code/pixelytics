(function(){
  'use strict';
  var $=function(i){return document.getElementById(i)};
  var DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],data=[],PN={starter:'Starter Website',seo:'Website + SEO/AEO/GEO',dashboard:'Owner Sales Dashboard',automation:'WhatsApp / COD Automation',report:'Data & Power BI Report','seo-monthly':'Monthly SEO/AEO/GEO (per month)','bot-care':'Bot Hosting Care (per month)'};
  function msg(t,ok){var e=$('msg');e.textContent=t||'';e.hidden=!t;e.style.background=ok?'#D1FAE5':'';e.style.color=ok?'#065F46':''}
  function api(path,method,body){
    return fetch('/api/admin/'+path,{method:method||'GET',headers:{'content-type':'application/json'},body:body?JSON.stringify(body):undefined})
      .then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok)throw new Error(j.error||('Error '+r.status));return j})});
  }
  function esc(s){var d=document.createElement('div');d.textContent=s==null?'':String(s);return d.innerHTML}
  function t12(t){var h=+t.slice(0,2);return ((h%12)||12)+':'+t.slice(3)+(h<12?' AM':' PM')}

  document.querySelectorAll('.ad-tabs button').forEach(function(b){b.onclick=function(){
    document.querySelectorAll('.ad-tabs button').forEach(function(x){x.setAttribute('aria-selected',String(x===b))});
    ['bookings','avail','prices'].forEach(function(k){$('t-'+k).hidden=k!==b.dataset.t});
    msg('');if(b.dataset.t==='avail')loadAv();if(b.dataset.t==='prices')loadPr();
  }});

  function loadBk(){api('bookings').then(function(j){data=j.bookings;drawBk()}).catch(function(e){msg(e.message)})}
  function drawBk(){
    var f=$('flt').value,box=$('list');box.innerHTML='';
    var rows=data.filter(function(b){return !f||b.status===f});
    if(!rows.length){box.innerHTML='<div class="bk">No bookings.</div>';return}
    rows.forEach(function(b){
      var d=document.createElement('div');d.className='bk';
      var wa=String(b.whatsapp).replace(/[^\d]/g,'');
      var txt=encodeURIComponent('Hi '+b.name.split(' ')[0]+', this is Pixelytics. Your call on '+b.slot_date+' at '+t12(b.slot_time)+' (Pakistan time) is '+(b.status==='confirmed'?'confirmed.':'noted, confirming shortly.')+' Ref '+b.ref);
      d.innerHTML='<h3>'+esc(b.name)+'<span class="badge '+esc(b.status)+'">'+esc(b.status)+'</span></h3>'
        +'<div><b>'+esc(b.slot_date)+' '+t12(b.slot_time)+' PKT</b> · '+esc(b.ref)+'</div>'
        +'<div class="meta">'+esc(b.whatsapp)+' · '+esc(b.email)+(b.business?' · '+esc(b.business):'')+'</div>'
        +'<div class="meta">Topic: '+esc(b.topic)+(b.notes?' · '+esc(b.notes):'')+(b.tz?' · client zone '+esc(b.tz):'')+'</div>'
        +'<textarea rows="2" placeholder="Private notes">'+esc(b.admin_notes)+'</textarea>'
        +'<div class="acts"><button data-s="confirmed">Confirm</button><button data-s="completed">Mark done</button><button data-s="cancelled">Cancel</button><button data-r="1">Reschedule</button><button data-n="1">Save note</button><a href="https://wa.me/'+wa+'?text='+txt+'" target="_blank" rel="noopener">WhatsApp</a></div>';
      d.querySelectorAll('button').forEach(function(btn){btn.onclick=function(){
        var body={};
        if(btn.dataset.s)body.status=btn.dataset.s;
        if(btn.dataset.r){var nd=prompt('New date (YYYY-MM-DD, Pakistan time):',b.slot_date);if(!nd)return;var nt=prompt('New time (HH:MM, 24-hour):',b.slot_time);if(!nt)return;body.slot_date=nd;body.slot_time=nt}
        body.admin_notes=d.querySelector('textarea').value;
        api('bookings/'+b.id,'PATCH',body).then(function(){msg('Saved.',1);loadBk()}).catch(function(e){msg(e.message)});
      }});
      box.appendChild(d);
    });
  }
  $('flt').onchange=drawBk;

  var avState;
  function loadAv(){api('availability').then(function(j){
    var a=avState=j.availability;
    $('dows').innerHTML='';DN.forEach(function(n,i){var l=document.createElement('label');l.innerHTML='<input type="checkbox" value="'+i+'"'+(a.days.indexOf(i)>-1?' checked':'')+'> '+n;$('dows').appendChild(l)});
    $('aStart').value=a.start;$('aEnd').value=a.end;$('aLen').value=String(a.slotMinutes);$('aAdv').value=a.advanceDays;$('aNote').value=a.minNoticeHours;
    var ul=$('offs');ul.innerHTML='';j.daysOff.forEach(function(o){var li=document.createElement('li');li.textContent=o.date+(o.reason?' – '+o.reason:'')+' ';var x=document.createElement('button');x.textContent='Remove';x.onclick=function(){api('days-off/'+o.date,'DELETE').then(loadAv)};li.appendChild(x);ul.appendChild(li)});
  }).catch(function(e){msg(e.message)})}
  $('saveAv').onclick=function(){
    var days=[].map.call(document.querySelectorAll('#dows input:checked'),function(i){return +i.value});
    api('availability','PUT',{availability:{days:days,start:$('aStart').value,end:$('aEnd').value,slotMinutes:+$('aLen').value,advanceDays:+$('aAdv').value,minNoticeHours:+$('aNote').value}}).then(function(){msg('Availability saved.',1)}).catch(function(e){msg(e.message)});
  };
  $('addOff').onclick=function(){api('days-off','POST',{date:$('offDate').value,reason:$('offWhy').value}).then(function(){$('offDate').value='';$('offWhy').value='';loadAv()}).catch(function(e){msg(e.message)})};

  function loadPr(){api('prices').then(function(j){
    var cur={};j.prices.forEach(function(p){cur[p.plan]=p});
    var tb=$('ptab').tBodies[0];tb.innerHTML='';
    j.plans.forEach(function(k){var c=cur[k]||{};var tr=document.createElement('tr');
      tr.innerHTML='<td>'+esc(PN[k]||k)+'</td><td><input type="number" min="0" data-k="'+k+'" data-c="usd" value="'+(c.usd!=null?c.usd:'')+'" placeholder="default"></td><td><input type="number" min="0" data-k="'+k+'" data-c="pkr" value="'+(c.pkr!=null?c.pkr:'')+'" placeholder="default"></td>';tb.appendChild(tr)});
  }).catch(function(e){msg(e.message)})}
  $('savePr').onclick=function(){
    var m={};document.querySelectorAll('#ptab input').forEach(function(i){var o=m[i.dataset.k]=m[i.dataset.k]||{plan:i.dataset.k};o[i.dataset.c]=i.value})
    var arr=Object.keys(m).map(function(k){return m[k]}).filter(function(p){return p.usd!==''&&p.pkr!==''&&p.usd!==undefined&&p.pkr!==undefined});
    api('prices','PUT',{prices:arr}).then(function(){msg('Prices saved (rows need both USD and PKR).',1)}).catch(function(e){msg(e.message)});
  };

  api('me').then(function(j){$('who').textContent=j.email||'';loadBk()}).catch(function(e){msg(e.message)});
})();
