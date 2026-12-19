(() => {
  'use strict';
  const art = window.KriamArt;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let still = reduce.matches;
  const guide = document.createElement('div');
  guide.id = 'raven-guide';
  guide.setAttribute('aria-hidden','true');
  guide.innerHTML = `<svg viewBox="0 0 170 130" xmlns="http://www.w3.org/2000/svg">
    <g class="raven-body">
      <g class="raven-leg leg-back" fill="none" stroke="#29342e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M75 85l-2 22-9 13m9-13 9 12 9 2m-27-1-8 2"/></g>
      <path d="M62 54Q40 61 11 89L1 100 30 92 14 104Q41 101 69 84Z" fill="#303c34" stroke="#202a24" stroke-width="2"/>
      <path d="M22 91l37-25m-41 33 46-28" stroke="#8e9b86" fill="none" stroke-width="1.5"/>
      <path d="M49 63Q60 39 94 40Q118 37 128 55Q139 72 122 90Q105 105 81 96Q57 93 47 76Z" fill="#27332c" stroke="#1b251e" stroke-width="2"/>
      <g class="raven-wing"><path d="M49 67Q66 44 103 50Q112 56 105 68Q87 83 36 90L51 78Z" fill="#414f42" stroke="#1d291f" stroke-width="2"/>
      <path d="M49 78q23-19 49-22M44 84q31-19 55-23M59 81q25-13 40-17" fill="none" stroke="#89957f" stroke-width="1.5"/></g>
      <path d="M102 49Q102 28 120 25Q140 24 144 47L136 63Q121 74 107 62Z" fill="#344238" stroke="#1b251e" stroke-width="2"/>
      <path d="M137 43q18 5 31 21l-32-9Z" fill="#586457" stroke="#1b251e" stroke-width="2"/>
      <path d="M108 43q11-16 25-11m-23 15q10-13 22-11" fill="none" stroke="#8c9a83" stroke-width="1.5"/>
      <circle cx="132" cy="42" r="4.3" fill="#131c15"/><circle cx="131" cy="41" r="1.4" fill="#f3edcf"/>
      <g class="raven-leg leg-front" fill="none" stroke="#28342b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M100 92l-2 16-7 12m7-12 7 11 12 2m-26-1-8 3"/></g>
    </g>
    <path d="M46 126q44-4 82 0" fill="none" stroke="#778873" stroke-width="1.5" opacity=".6"/>
  </svg>`;
  document.body.append(guide);
  const progress = document.createElement('div');
  progress.id='realm-progress'; progress.setAttribute('aria-hidden','true'); progress.innerHTML='<span></span>';
  document.body.append(progress);
  const motion = document.createElement('button');
  motion.id='realm-motion'; motion.type='button'; document.body.append(motion);
  const video = document.querySelector('.hero-video');
  function setMotion(value) {
    still=value; document.body.classList.toggle('world-still',still);
    motion.textContent=still?'Ativar movimento':'Pausar ambiente';
    motion.setAttribute('aria-pressed',String(still));
    if(still) { video.pause(); guide.classList.remove('walking','visible'); }
    else { video.play().catch(()=>{}); update(); }
  }
  motion.addEventListener('click',()=>setMotion(!still));
  reduce.addEventListener('change',()=>setMotion(reduce.matches));
  const names=['Galeria dos filmes','Arquivo de luz','Território','Ofícios','Contacto'];
  const sections=[...document.querySelectorAll('main .section')];
  sections.forEach((section,i)=>{
    const ornament=document.createElement('div');
    ornament.className='world-divider'; ornament.setAttribute('aria-hidden','true');
    const contours=Array.from({length:15},(_,j)=>{
      const y=12+j*12;
      return '<path d="M-25 '+y+' Q75 '+(y-42)+' 145 '+(y+6)+' T285 '+(y-8)+' T450 '+(y+3)+'"/>';
    }).join('');
    ornament.innerHTML='<svg viewBox="0 0 420 220" preserveAspectRatio="xMidYMin slice">'+contours+'</svg>';
    section.prepend(ornament);
    const heading=section.querySelector('.section-head>div,.vision-copy,.contact>div');
    if(heading) {
      const chapter=document.createElement('div');
      chapter.className='world-chapter';
      chapter.textContent=String(i+2).padStart(2,'0')+' / '+(names[i]||'KRIAM');
      heading.prepend(chapter);
    }
  });
  const targets=[...document.querySelectorAll('.section-head,.vision-copy,.service-list,.contact form,.project-grid,.collection-overview')];
  if('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(e.isIntersecting) { e.target.classList.add('in-view'); observer.unobserve(e.target); }
      });
    },{threshold:.04});
    targets.forEach(el=>{
      if(!still && el.getBoundingClientRect().top>innerHeight) {
        el.classList.add('world-enter'); observer.observe(el);
      }
    });
  }
  function illustrate() {
    document.querySelectorAll('.project-image,.album-card').forEach(el=>{
      if(el.querySelector('.cover-illustration')) return;
      const img=el.querySelector('img'); if(!img) return;
      const label=el.closest('button')?.getAttribute('aria-label')||img.alt||el.textContent||img.src;
      const text=label+' '+img.src;
      const kind=art.kindFor(text);
      const seed=art.seedHash(text)%5;
      const wrap=document.createElement('div'); wrap.innerHTML=art.render(kind,seed);
      img.after(wrap.firstElementChild);
    });
  }
  illustrate();
  new MutationObserver(illustrate).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('pointermove',e=>{
    if(still || e.pointerType==='touch')return;
    const target=e.target.closest('.project-image,.collection-cover');
    if(!target)return;
    const r=target.getBoundingClientRect();
    target.style.setProperty('--pointer-x',((e.clientX-r.left)/r.width-.5).toFixed(2));
    target.style.setProperty('--pointer-y',((e.clientY-r.top)/r.height-.5).toFixed(2));
  },{passive:true});
  let last=scrollY, frame=0, stop=0, x=0, direction=1;
  function update() {
    if(frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const y=scrollY, delta=y-last, total=Math.max(1,document.documentElement.scrollHeight-innerHeight);
      const p=Math.max(0,Math.min(1,y/total));
      progress.firstElementChild.style.transform='scaleX('+p+')';
      const heroBottom=document.querySelector('.hero').getBoundingClientRect().bottom;
      if(still||heroBottom>innerHeight*.8) { guide.classList.remove('visible'); last=y; return; }
      const width=guide.offsetWidth||80, span=Math.max(1,innerWidth-width-28);
      const phase=p*Math.PI*10;
      const tops=sections.map(s=>s.getBoundingClientRect().top);
      const nearby=tops.filter(t=>t>innerHeight*.12&&t<innerHeight*.8);
      const active=Math.max(0,tops.findLastIndex(t=>t<=innerHeight*.5));
      const anchor=nearby.length?Math.min(...nearby)+10:innerHeight*.66;
      const crossing=nearby.length?Math.max(0,Math.min(1,(innerHeight*.8-Math.min(...nearby))/(innerHeight*.68))):null;
      const side=active%2===0;
      const nextX=crossing===null?(side?12:innerWidth-width-12):12+span*(side?crossing:1-crossing);
      if(Math.abs(nextX-x)>1) direction=nextX>x?1:-1;
      x=nextX;
      guide.style.transform='translate3d('+x+'px,'+Math.max(30,anchor-width*.65)+'px,0) scaleX('+direction+')';
      guide.classList.add('visible');
      if(Math.abs(delta)>0) {
        guide.classList.add('walking'); clearTimeout(stop);
        stop=setTimeout(()=>guide.classList.remove('walking'),180);
      }
      last=y;
    });
  }
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  setMotion(still);
  update();
})();
