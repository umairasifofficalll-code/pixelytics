/* Suggests the right version of the site (USD vs PKR) without forcing a redirect. */
(function(){
  'use strict';
  var page=document.documentElement.getAttribute('data-region');
  if(page!=='intl'&&page!=='pk')return;
  var KEY='pixelytics_region_choice';
  function seen(){try{return !!localStorage.getItem(KEY)}catch(e){return false}}
  function remember(){try{localStorage.setItem(KEY,'1')}catch(e){}}
  if(seen())return;
  var sw=document.querySelector('.region-link');
  if(sw)sw.addEventListener('click',remember);

  function show(text,href,label){
    if(document.getElementById('regionBanner'))return;
    var b=document.createElement('div');b.id='regionBanner';b.className='region-banner';b.setAttribute('role','region');b.setAttribute('aria-label','Choose your region');
    var p=document.createElement('span');p.textContent=text;
    var go=document.createElement('a');go.href=href;go.className='rb-go';go.textContent=label;go.addEventListener('click',remember);
    var no=document.createElement('button');no.type='button';no.className='rb-no';no.textContent='No thanks';
    no.addEventListener('click',function(){remember();b.remove()});
    b.appendChild(p);b.appendChild(go);b.appendChild(no);
    document.body.appendChild(b);
  }
  function decide(isPK){
    if(page==='intl'&&isPK)show('🇵🇰 Visiting from Pakistan? See our prices in PKR.','/pk','View PKR prices');
    else if(page==='pk'&&!isPK)show('🌍 Outside Pakistan? See our prices in US dollars.','/','View USD prices');
  }
  function byTimezone(){
    var z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
    decide(z==='Asia/Karachi');
  }
  try{
    fetch('/cdn-cgi/trace',{cache:'no-store'}).then(function(r){return r.text()}).then(function(t){
      var m=/^loc=([A-Z]{2})$/m.exec(t);
      if(m)decide(m[1]==='PK');else byTimezone();
    }).catch(byTimezone);
  }catch(e){byTimezone()}
})();
