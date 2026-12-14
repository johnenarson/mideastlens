(function(){
  var btn=document.querySelector('.menu-btn'),dr=document.getElementById('site-menu'),bg=document.querySelector('.drawer-bg');
  if(!btn||!dr)return;
  var close=dr.querySelector('.close');
  function set(open){
    document.body.classList.toggle('menu-open',open);
    btn.setAttribute('aria-expanded',open?'true':'false');
    dr.setAttribute('aria-hidden',open?'false':'true');
    if(open){(dr.querySelector('a')||close).focus();}else{btn.focus();}
  }
  btn.addEventListener('click',function(){set(true)});
  close.addEventListener('click',function(){set(false)});
  if(bg)bg.addEventListener('click',function(){set(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.body.classList.contains('menu-open'))set(false)});
})();
