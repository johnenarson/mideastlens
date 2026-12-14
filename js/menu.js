(function(){
  var btn=document.querySelector('.menu-btn'),dr=document.getElementById('site-menu'),bg=document.querySelector('.drawer-bg');
  if(!btn)return;
  var nav=btn.closest('.mnav');
  var desk=window.matchMedia('(hover: hover) and (min-width: 901px)');
  function setDrawer(open){
    if(!dr)return;
    document.body.classList.toggle('menu-open',open);
    btn.setAttribute('aria-expanded',open?'true':'false');
    dr.setAttribute('aria-hidden',open?'false':'true');
    if(open){(dr.querySelector('a')||dr.querySelector('.close')).focus();}else{btn.focus();}
  }
  function setPin(on){
    if(!nav)return;
    nav.classList.toggle('pinned',on);
    btn.setAttribute('aria-expanded',on?'true':'false');
  }
  btn.addEventListener('click',function(){
    if(desk.matches&&nav&&nav.querySelector('.tree')){setPin(!nav.classList.contains('pinned'));}
    else{setDrawer(true);}
  });
  if(dr){dr.querySelector('.close').addEventListener('click',function(){setDrawer(false)});}
  if(bg)bg.addEventListener('click',function(){setDrawer(false)});
  document.addEventListener('click',function(e){if(nav&&nav.classList.contains('pinned')&&!nav.contains(e.target))setPin(false)});
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    if(document.body.classList.contains('menu-open'))setDrawer(false);
    if(nav&&nav.classList.contains('pinned')){setPin(false);btn.focus();}
  });
  // group labels (e.g. "Start Here") open their branch on tap/enter
  Array.prototype.forEach.call(document.querySelectorAll('.tree .grp'),function(g){
    g.addEventListener('keydown',function(e){if(e.key==='Enter'){var a=g.parentNode.querySelector('.sub a');if(a)a.focus();}});
  });
})();
