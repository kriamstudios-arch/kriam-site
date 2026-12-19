(() => {
  const section=document.querySelector('#areas');
  const list=section?.querySelector('.realm-area-list');
  if(!list)return;
  const items=[...list.querySelectorAll('a')];
  const media=[
    ['assets/film-0.jpg','assets/film-0.mp4'],
    ['midia/capa-lugares.jpg',null],
    ['assets/xflamex-gucci.jpg','assets/xflamex-gucci.mp4'],
    ['assets/film-2.jpg','assets/film-2.mp4'],
    ['assets/corvo-poster.jpg',null]
  ];
  const stage=document.createElement('div');
  stage.className='area-preview';stage.setAttribute('aria-hidden','true');
  const image=document.createElement('img');image.alt='';image.decoding='async';
  const video=document.createElement('video');video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';
  stage.append(image,video);list.after(stage);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let selected=-1,revision=0,inView=false;
  function select(index){
    if(index===selected||!media[index])return;
    selected=index;const token=++revision,[poster,clip]=media[index];
    video.pause();video.classList.remove('preview-playing');
    video.removeAttribute('src');video.load();
    image.src=poster;
    items.forEach((item,i)=>item.classList.toggle('preview-current',i===index));
    if(clip&&!reduced.matches&&!document.body.classList.contains('world-still')){
      video.src=clip;
      video.onloadeddata=()=>{
        if(token!==revision)return;
        video.classList.add('preview-playing');if(inView&&!document.body.classList.contains('world-still'))video.play().catch(()=>{});
      };
    }
  }
  items.forEach((item,i)=>{
    item.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')select(i);});
    item.addEventListener('focus',()=>select(i));
  });
  new MutationObserver(()=>{
    if(document.body.classList.contains('world-still'))video.pause();
    else if(inView&&video.src&&!reduced.matches&&!document.hidden)video.play().catch(()=>{});
  }).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)video.pause();
    else if(inView&&video.src&&!reduced.matches&&!document.body.classList.contains('world-still'))video.play().catch(()=>{});
  });
  new IntersectionObserver(entries=>{
    inView=entries[0].isIntersecting;
    if(!inView)video.pause();
    else if(video.src&&!reduced.matches&&!document.body.classList.contains('world-still'))video.play().catch(()=>{});
  },{threshold:.1}).observe(stage);  select(0);
})();

