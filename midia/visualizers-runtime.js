(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const videos=new Set(), visible=new Set();
  function sync() {
    const paused=reduced.matches||document.body.classList.contains('world-still')||document.hidden||document.body.classList.contains('modal-open');
    videos.forEach(v=>{if(paused||!visible.has(v))v.pause();else if(v.src)v.play().catch(()=>{});});
  }
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      const v=e.target;
      if(e.isIntersecting) {
        visible.add(v);
        if(!v.src){v.src=v.dataset.loop;v.load();}
      } else visible.delete(v);
    });
    sync();
  },{rootMargin:'80px',threshold:.12});
  function addVideo(frame,src) {
    if(!src||frame.querySelector('.film-visualizer'))return;
    const video=document.createElement('video');
    video.className='film-visualizer'; video.muted=true; video.loop=true; video.playsInline=true;
    video.preload='none'; video.poster=frame.querySelector('img')?.src||''; video.dataset.loop=src; video.setAttribute('aria-hidden','true'); video.tabIndex=-1;
    frame.prepend(video); videos.add(video); observer.observe(video);
    video.addEventListener('playing',()=>{frame.classList.add('visualizer-ready');});
    video.addEventListener('error',()=>{frame.classList.remove('visualizer-ready');});
    const mark=document.createElement('span'); mark.className='visualizer-mark';
    mark.textContent='KRIAM / FILMS'; mark.setAttribute('aria-hidden','true'); frame.append(mark);
  }
  function scan() {
    const list=[...projects,...archive.videos];
    document.querySelectorAll('.project-image').forEach(frame=>{
      if(frame.querySelector('.film-visualizer'))return;
      const title=frame.closest('button')?.querySelector('h3')?.textContent;
      const film=list.find(p=>p.title===title); if(!film)return;
      const src=film.file||('assets/'+film.id+'.mp4');
      addVideo(frame,window.KriamVisualizers[src]);
    });
    const web=document.querySelector('.window-image');
    if(web&&!web.querySelector('video')) {
      const video=document.createElement('video'); video.className='film-visualizer web-visualizer';
      video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';
      video.dataset.loop='assets/corvo-loop.mp4';video.setAttribute('aria-hidden','true');video.tabIndex=-1;
      web.prepend(video);videos.add(video);observer.observe(video);
    }
    videos.forEach(v=>{if(!v.isConnected){observer.unobserve(v);visible.delete(v);videos.delete(v);v.pause();}});
  }
  scan();
  new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
  reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
})();

