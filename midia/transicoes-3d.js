(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const selector='main .section-head > div,main .vision-copy,main .project-image,main .collection-cover,main .service-list details,main .web-feature,main .contact > div:not(.world-divider),main .contact form';
  const visible=new Set(),known=new WeakSet();
  let frame=0,settling=0;
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting)visible.add(e.target);
      else {
        visible.delete(e.target);
        clear(e.target);
      }
    });
    schedule();
  },{rootMargin:'15% 0px'});
  function clear(el){
    el.style.removeProperty('--depth-y');
    el.style.removeProperty('--depth-angle');
    el.style.removeProperty('--depth-scale');
    el.classList.remove('depth-in-motion');
  }
  function scan(){
    document.querySelectorAll(selector).forEach(el=>{
      if(known.has(el))return;
      known.add(el);el.classList.add('depth-scroll');observer.observe(el);
    });
    visible.forEach(el=>{if(!el.isConnected){visible.delete(el);observer.unobserve(el);}});
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(update);
  }
  function update(){
    frame=0;
    if(reduced.matches||document.body.classList.contains('world-still')||document.hidden){
      visible.forEach(clear);return;
    }
    const height=innerHeight;
    visible.forEach(el=>{
      const r=el.getBoundingClientRect();
      const p=Math.max(-1,Math.min(1,(r.top+r.height*.5-height*.5)/(height*.65)));
      const strength=Number(el.dataset.depthStrength||1);
      el.style.setProperty('--depth-y',(p*24*strength).toFixed(2)+'px');
      el.style.setProperty('--depth-angle',(-p*5*strength).toFixed(2)+'deg');
      el.style.setProperty('--depth-scale',(1-Math.abs(p)*.025*strength).toFixed(4));
      el.classList.add('depth-in-motion');
    });
    if(settling>0){settling--;schedule();}
  }
  scan();
  new MutationObserver(scan).observe(document.querySelector('main'),{childList:true,subtree:true});
  addEventListener('scroll',()=>{settling=3;schedule();},{passive:true});
  addEventListener('resize',schedule);
  reduced.addEventListener('change',schedule);
  new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',schedule);
  schedule();
})();

(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const closing=new WeakSet();
  document.addEventListener('click',e=>{
    const summary=e.target.closest('.service-list summary');
    const details=summary?.parentElement;
    if(!details?.open||reduced.matches||document.body.classList.contains('world-still'))return;
    const body=details.querySelector('.service-body');if(!body)return;
    e.preventDefault();if(closing.has(details))return;
    closing.add(details);
    const animation=body.animate([
      {opacity:1,transform:'perspective(900px) translate3d(0,0,0) rotateX(0)'},
      {opacity:0,transform:'perspective(900px) translate3d(0,-10px,-35px) rotateX(-7deg)'}
    ],{duration:280,easing:'ease-in',fill:'forwards'});
    animation.finished.then(()=>{details.open=false;animation.cancel();closing.delete(details);},()=>{
      details.open=false;closing.delete(details);
    });
  });
})();
