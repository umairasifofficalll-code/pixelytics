(function(){
  'use strict';
  var $=function(i){return document.getElementById(i)};
  var WA='923472811951',state={slots:{},date:'',time:'',mins:30};
  var DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function pkt(d,t){return new Date(d+'T'+t+':00+05:00')}
  function local(d,t){var x=pkt(d,t);return x.toLocaleString(undefined,{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}
  function pktLabel(t){var h=+t.slice(0,2),m=t.slice(3);return ((h%12)||12)+':'+m+(h<12?' AM':' PM')}
  function showErr(m){var e=$('err');e.textContent=m;e.hidden=!m}
  function refresh(){
    var go=$('go');go.disabled=!(state.date&&state.time);
    $('sumWhen').textContent=state.date?local(state.date,state.time||'00:00').replace(/, ?\d{1,2}:\d{2}.*$/,'')+(state.time?' · '+pktLabel(state.time)+' PKT':''):'Not chosen';
  }
  function renderTimes(){
    var box=$('times');box.innerHTML='';
    (state.slots[state.date]||[]).forEach(function(t){
      var b=document.createElement('button');b.type='button';b.setAttribute('role','option');
      b.setAttribute('aria-selected',String(t===state.time));
      b.textContent=pktLabel(t)+' PKT';
      var l=pkt(state.date,t).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
      b.title='Your local time: '+l;
      b.onclick=function(){state.time=t;renderTimes();refresh()};
      box.appendChild(b);
    });
  }
  function renderDays(){
    var box=$('days');box.innerHTML='';
    Object.keys(state.slots).forEach(function(d){
      var dt=new Date(d+'T00:00:00Z'),b=document.createElement('button');b.type='button';b.setAttribute('role','option');
      b.setAttribute('aria-selected',String(d===state.date));
      b.innerHTML=DOW[dt.getUTCDay()]+'<small>'+dt.getUTCDate()+' '+MON[dt.getUTCMonth()]+'</small>';
      b.onclick=function(){state.date=d;state.time='';renderDays();renderTimes();refresh()};
      box.appendChild(b);
    });
  }
  fetch('/api/slots').then(function(r){return r.json()}).then(function(j){
    state.slots=j.slots||{};state.mins=j.slotMinutes;
    var n=Object.keys(state.slots).length;
    var tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'your time zone';
    $('tzNote').textContent=n?'Times are in Pakistan time (PKT, UTC+5). Hover a time to see it in your local time ('+tz+'). Calls last about '+state.mins+' minutes.':'No times are open right now. Please message us on WhatsApp instead.';
    renderDays();
  }).catch(function(){$('tzNote').textContent='Could not load times. Please refresh or message us on WhatsApp.'});

  $('bk').addEventListener('submit',function(e){
    e.preventDefault();showErr('');
    var p={name:$('name').value,whatsapp:$('whatsapp').value,email:$('email').value,business:$('business').value,topic:$('topic').value,notes:$('notes').value,website:$('website').value,date:state.date,time:state.time,tz:Intl.DateTimeFormat().resolvedOptions().timeZone||''};
    if(!p.name.trim()||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.email)||!/^[+\d][\d\s()-]{6,}$/.test(p.whatsapp)){showErr('Please enter your name, a valid email and your WhatsApp number.');return}
    var go=$('go');go.disabled=true;go.textContent='Booking…';
    fetch('/api/book',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(p)})
      .then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})})
      .then(function(x){
        go.textContent='Confirm booking';
        if(!x.ok){showErr(x.j.error||'Something went wrong.');
          if(x.j.error&&/taken/.test(x.j.error)){fetch('/api/slots').then(function(r){return r.json()}).then(function(j){state.slots=j.slots||{};state.time='';renderDays();renderTimes();refresh()})}
          go.disabled=!(state.date&&state.time);return}
        $('bk').hidden=true;$('sum').hidden=true;$('done').hidden=false;
        $('doneRef').textContent=x.j.ref;
        $('doneMsg').textContent='Thank you, '+p.name.trim().split(' ')[0]+'. We have your request for '+local(p.date,p.time)+' (your local time). We will confirm it on WhatsApp.';
        $('doneWa').href='https://wa.me/'+WA+'?text='+encodeURIComponent('Hi Pixelytics, I booked a call. Ref '+x.j.ref+' for '+p.date+' '+pktLabel(p.time)+' PKT.');
      }).catch(function(){go.textContent='Confirm booking';go.disabled=false;showErr('Network error. Please try again.')});
  });
})();
