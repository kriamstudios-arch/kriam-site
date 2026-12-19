(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const hover=matchMedia('(hover: hover) and (pointer: fine)');
  const selector='.realm-area-list a,.project,.collection-cover,.service-list details,.web-window';
  function scan(){
    document.querySelectorAll(selector).forEach(el=>el.classList.add('interactive-surface'));
  }
  scan();
  new MutationObserver(scan).observe(document.querySelector('main'),{childList:true,subtree:true});
  document.addEventListener('pointermove',e=>{
    if(!hover.matches||reduced.matches||document.body.classList.contains('world-still'))return;
    const el=e.target.closest('.interactive-surface');
    if(!el)return;
    const r=el.getBoundingClientRect();
    const x=Math.max(-.5,Math.min(.5,(e.clientX-r.left)/r.width-.5));
    const y=Math.max(-.5,Math.min(.5,(e.clientY-r.top)/r.height-.5));
    el.style.setProperty('--spot-x',((x+.5)*100)+'%');el.style.setProperty('--spot-y',((y+.5)*100)+'%');el.style.setProperty('--rx',(-y*7)+'deg');
    el.style.setProperty('--ry',(x*7)+'deg');
  },{passive:true});
  document.addEventListener('pointerout',e=>{
    const el=e.target.closest('.interactive-surface');
    if(el&&!el.contains(e.relatedTarget)){
      el.style.removeProperty('--rx');el.style.removeProperty('--ry');
    }
  });
  document.addEventListener('pointermove',e=>{
    if(!hover.matches||reduced.matches||document.body.classList.contains('world-still'))return;
    const title=e.target.closest('main h2,main h3,.realm-area-list strong');
    if(!title)return;
    const r=title.getBoundingClientRect();
    title.style.setProperty('--type-turn',((e.clientX-r.left)/Math.max(r.width,1)-.5)*5+'deg');
  },{passive:true});
  document.addEventListener('pointerout',e=>{
    const title=e.target.closest('main h2,main h3,.realm-area-list strong');
    if(title&&!title.contains(e.relatedTarget))title.style.removeProperty('--type-turn');
  });  document.addEventListener('click',e=>{
    if(reduced.matches||document.body.classList.contains('world-still'))return;
    const el=e.target.closest('a,button,summary');
    if(!el)return;
    const r=el.getBoundingClientRect(),wave=document.createElement('span');
    wave.className='click-wave';wave.setAttribute('aria-hidden','true');
    wave.style.left=(e.detail?e.clientX-r.left:r.width/2)+'px';
    wave.style.top=(e.detail?e.clientY-r.top:r.height/2)+'px';
    const old=getComputedStyle(el).position;
    if(old==='static')el.style.position='relative';
    el.append(wave);wave.addEventListener('animationend',()=>wave.remove(),{once:true});
  });
})();


