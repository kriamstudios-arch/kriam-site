(() => {
  'use strict';
  const root=document.documentElement;
  const header=document.querySelector('header');
  const theme=document.createElement('button');
  theme.className='theme-switch'; theme.type='button'; theme.dataset.noTranslate='';
  header.append(theme);
  let lastLanguage=root.lang;
  function themeLabel() {
    const dark=root.dataset.theme==='dark';
    const en=root.lang==='en';
    theme.innerHTML='<span aria-hidden="true">'+(dark?'☼':'☾')+'</span><span>'+(dark?(en?'Light':'Claro'):(en?'Dark':'Escuro'))+'</span>';
    theme.setAttribute('aria-label',dark?(en?'Switch to light mode':'Ativar modo claro'):(en?'Switch to dark mode':'Ativar modo escuro'));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#111514':'#f4f2ec');
  }
  theme.addEventListener('click',()=>{
    const change=()=>{
      root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
      try { localStorage.setItem('kriam-theme',root.dataset.theme); } catch {}
      themeLabel();
    };
    if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.body.classList.contains('world-still')) {
      document.startViewTransition(change);
    } else change();
  });
  new MutationObserver(()=>{
    if(root.lang!==lastLanguage){lastLanguage=root.lang;themeLabel();}
  }).observe(root,{attributes:true,attributeFilter:['lang']});
  themeLabel();
  const hero=document.querySelector('.hero');
  const link=hero.querySelector('.round-link');
  link.href='#areas'; link.querySelector('span').textContent='Explorar as áreas';
  const serviceDetails=[...document.querySelectorAll('.service-list details')];
  const fields=['films','spaces','music','moments'];
  serviceDetails.forEach((item,i)=>{item.id='oficio-'+fields[i];});
  const areas=document.createElement('section');
  areas.id='areas'; areas.className='section realm-areas';
  areas.dataset.noTranslate='';
  areas.innerHTML='<div class="section-head"><div><span class="eyebrow">KRIAM / ÁREAS DE ATUAÇÃO</span><h2>Uma visão.<br>Várias formas.</h2></div></div><div class="realm-area-list"></div>';
  const labels=[['Films','Filme e narrativa visual','oficio-films'],['Spaces','Arquitetura e espaços','oficio-spaces'],['Music','Imagem para a música','oficio-music'],['Moments','Eventos e histórias pessoais','oficio-moments'],['Web','Sites e experiências digitais','portfolio-web']];
  labels.forEach(([name,description,id],i)=>{
    const a=document.createElement('a'); a.href='#'+id;
    a.innerHTML='<span class="area-index">0'+(i+1)+'</span><strong>'+name+'</strong><span class="area-description">'+description+'</span><b aria-hidden="true">↗</b>';
    a.addEventListener('click',()=>{const target=document.getElementById(id); if(target?.tagName==='DETAILS')target.open=true;});
    areas.querySelector('.realm-area-list').append(a);
  });
  hero.after(areas);
  const web=document.createElement('section'); web.id='portfolio-web'; web.className='section web-portfolio';
  web.dataset.noTranslate='';
  web.innerHTML='<div class="section-head"><div><span class="eyebrow">KRIAM / WEB</span><h2>O nosso trabalho<br>em digital.</h2></div></div><div class="web-feature"><div class="web-window" aria-hidden="true"><div class="window-bar"><i></i><i></i><i></i><span>kriam.pt</span></div><div class="window-image"><strong>A visão vem<br>antes da criação.</strong></div></div><div class="web-description"><span class="eyebrow">01 / WEBSITE</span><h3>KRIAM — Website oficial</h3><p>O nosso próprio site reúne a identidade, o arquivo audiovisual e as áreas de atuação da KRIAM.</p><a href="#inicio" class="web-visit">Explorar o site KRIAM ↑</a></div></div>';
  document.querySelector('#contacto').before(web);
  link.querySelector('span').dataset.noTranslate='';
  const words={
    'Explorar as áreas':'Explore the disciplines','KRIAM / ÁREAS DE ATUAÇÃO':'KRIAM / DISCIPLINES',
    'Uma visão.':'One vision.','Várias formas.':'Many forms.','Filme e narrativa visual':'Film and visual storytelling',
    'Arquitetura e espaços':'Architecture and spaces','Imagem para a música':'Images for music',
    'Eventos e histórias pessoais':'Events and personal stories','Sites e experiências digitais':'Websites and digital experiences',
    'O nosso trabalho':'Our work','em digital.':'in digital.','KRIAM — Website oficial':'KRIAM — Official website',
    'O nosso próprio site reúne a identidade, o arquivo audiovisual e as áreas de atuação da KRIAM.':'Our own website brings together KRIAM’s identity, audiovisual archive and disciplines.',
    'Explorar o site KRIAM ↑':'Explore the KRIAM website ↑'
  };
  const translated=[];
  [link.querySelector('span'),areas,web].forEach(el=>{
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){const node=walker.currentNode,original=node.nodeValue;if(words[original])translated.push([node,original]);}
  });
  function translateNew(){
    translated.forEach(([node,original])=>{const value=root.lang==='en'?words[original]:original;if(node.nodeValue!==value)node.nodeValue=value;});
  }
  new MutationObserver(translateNew).observe(root,{attributes:true,attributeFilter:['lang']});
  translateNew();
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const reveal=new IntersectionObserver(entries=>{
      entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('area-shown');reveal.unobserve(e.target);}});
    },{threshold:.12});
    [...areas.querySelectorAll('.realm-area-list a'),web.querySelector('.web-feature')].forEach((el,i)=>{
      el.classList.add('area-await'); el.style.setProperty('--reveal-delay',Math.min(i*45,180)+'ms');reveal.observe(el);
    });
  }
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const entrance=new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(e.isIntersecting){e.target.classList.add('landscape-entered');entrance.unobserve(e.target);}
      });
    },{threshold:.12});
    document.querySelectorAll('main .section .section-head h2, main .section .project-image, main .section .collection-cover, main .section .web-window').forEach(el=>{
      el.classList.add('landscape-entrance');entrance.observe(el);
    });
  }  const sections=[...document.querySelectorAll('main .section')];
  const world=document.createElement('div'); world.className='realm-atmosphere'; world.setAttribute('aria-hidden','true');
  const scenes=[
    {file:'floresta-paisagem.jpg',x:34,y:48},
    {file:'montanhas-paisagem.jpg',x:58,y:42},
    {file:'cidade-paisagem.jpg',x:53,y:50},
    {file:'floresta-paisagem.jpg',x:72,y:45},
    {file:'montanhas-paisagem.jpg',x:40,y:48}
  ];
  const layers=scenes.map((s,i)=>{
    const el=document.createElement('div'); el.className='realm-landscape-layer';
    el.style.backgroundImage='url("midia/'+s.file+'")';
    el.style.backgroundPosition=s.x+'% '+s.y+'%';
    el.style.opacity=i===0?'1':'0'; world.append(el); return el;
  });
  const grade=document.createElement('div'); grade.className='realm-grade'; world.append(grade);
  const mist=document.createElement('div'); mist.className='realm-mist'; world.append(mist);
  const flight=document.createElement('canvas'); flight.className='realm-flight'; world.append(flight);
  document.body.prepend(world);
  const ctx=flight.getContext('2d');
  const photo=new Image(); photo.src='midia/corvo-voo.png';
  let parts=null;
  function canvas() { const c=document.createElement('canvas'); c.width=751; c.height=483; return c; }
  function mask(path) {
    const c=canvas(), g=c.getContext('2d');
    g.filter='blur(5px)'; g.fillStyle='#fff'; g.fill(new Path2D(path)); return c;
  }
  function prepare() {
    const upper=mask('M0 0 H500 L491 65 Q454 100 380 123 L294 209 H0 Z');
    const lower=mask('M509 183 Q640 122 751 143 V483 H398 L416 343 Q480 278 509 183 Z');
    const body=canvas(), b=body.getContext('2d'); b.drawImage(photo,0,0);
    b.globalCompositeOperation='destination-out'; b.drawImage(upper,0,0); b.drawImage(lower,0,0);
    function cut(m) {
      const c=canvas(), g=c.getContext('2d'); g.drawImage(photo,0,0);
      g.globalCompositeOperation='destination-in'; g.drawImage(m,0,0); return c;
    }
    parts=[body,cut(upper),cut(lower)];
  }
  photo.addEventListener('load',prepare);
  if(photo.complete&&photo.naturalWidth)prepare();
  let width=0,height=0,dpr=1,mouseX=0,mouseY=0,sx=0,sy=0,lastScroll=scrollY;
  function resize() {
    width=innerWidth; height=innerHeight; dpr=Math.min(devicePixelRatio||1,1.8);
    flight.width=Math.round(width*dpr); flight.height=Math.round(height*dpr);
    flight.style.width=width+'px'; flight.style.height=height+'px';
  }
  addEventListener('resize',resize); resize();
  addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    mouseX=e.clientX/width-.5; mouseY=e.clientY/height-.5;
  },{passive:true});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const anchors=[hero,...sections];
  let smoothed=0;
  function drawWing(layer,px,py,angle,stretch) {
    ctx.save(); ctx.translate(px,py); ctx.rotate(angle); ctx.scale(1,stretch);
    ctx.drawImage(layer,-px,-py); ctx.restore();
  }
  function render(time) {
    requestAnimationFrame(render);
    const y=scrollY, heroEnd=hero.getBoundingClientRect().bottom;
    const active=heroEnd<height*1.03; document.body.classList.toggle("realm-controls",heroEnd<height*.8);
    document.body.classList.toggle('realm-active',active);
    if(!active) { smoothed=y; return; }
    const still=reduced.matches||document.body.classList.contains('world-still');
    const positions=anchors.map(el=>el.getBoundingClientRect().top+scrollY);
    let index=0;
    for(let i=1;i<positions.length;i++) if(y+height*.35>=positions[i])index=i;
    const start=positions[index]||0, end=positions[index+1]||document.documentElement.scrollHeight-height*.3;
    const p=Math.max(0,Math.min(1,(y+height*.35-start)/Math.max(1,end-start)));
    const blend=Math.max(0,Math.min(1,(p-.68)/.32));
    const current=(Math.max(0,index-1))%scenes.length;
    const next=index%scenes.length;
    sx+=((still?0:mouseX)-sx)*.04; sy+=((still?0:mouseY)-sy)*.04;
    smoothed+=((y)-smoothed)*.11;
    layers.forEach((el,i)=>{
      const opacity=i===current?1:i===next?blend:0;
      el.style.opacity=String(opacity);
      if(opacity>0) {
        const q=i===current?p:blend*.15;
        el.style.transform='scale('+(1.07+q*.42)+') translate('+(-q*2-sx*1.6)+'%, '+(q*1.2-sy*1.2)+'%)';
      }
    });
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,width,height);
    if(parts&&!document.body.classList.contains('raven-3d-ready')) {
      const t=still?0:time*.001;
      const travel=(smoothed/(height*2.8))%1;
      const wave=Math.sin(t*5.2);
      const size=Math.min(width*.26,330)*(.91+Math.cos(travel*Math.PI*2)*.14);
      const cx=width*(.72+Math.sin(travel*Math.PI*2)*.13)+sx*20;
      const cy=height*(.26+Math.cos(travel*Math.PI*2)*.065)+Math.sin(t*1.5)*5+sy*12;
      ctx.save(); ctx.translate(cx,cy); ctx.rotate(Math.sin(travel*Math.PI*2)*.055);
      ctx.scale(size/751,size/751); ctx.translate(-375,-240);
      ctx.shadowColor='rgba(200,215,205,.18)';ctx.shadowBlur=3;
      ctx.drawImage(parts[0],0,0);ctx.shadowBlur=0;
      drawWing(parts[1],464,100,wave*.085,1+wave*.035);
      drawWing(parts[2],510,211,-wave*.09,1-wave*.04);
      ctx.restore();
    }
    lastScroll=y;
  }
  requestAnimationFrame(render);
})();



