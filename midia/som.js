(() => {
  'use strict';
  const page=document.currentScript.dataset.audioPage;
  const config=window.KriamAudioConfig||{};
  let enabled=true, ctx, master, wind, windGain, soundtrack, soundtrackCheck, lastEffect=0;
  try { enabled=localStorage.getItem('kriam-som')!=='off'; } catch {}
  function context() {
    if(!ctx) {
      const AudioContext=window.AudioContext||window.webkitAudioContext;
      if(!AudioContext)return null;
      ctx=new AudioContext();
      master=ctx.createGain(); master.gain.value=enabled?.55:0; master.connect(ctx.destination);
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    return ctx;
  }
  function tone(kind) {
    if(!enabled)return;
    const c=context(); if(!c)return;
    const t=c.currentTime, g=c.createGain(), f=c.createBiquadFilter();
    f.type='lowpass'; f.frequency.value=kind==='classic'?800:1250;
    f.connect(g);g.connect(master);
    const o=c.createOscillator();o.type='sine';
    const hz=kind==='classic'?330:kind==='choose'?155:kind==='hover'?460:220;
    o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*.65,t+.19);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(kind==='hover'?.025:.075,t+.018);
    g.gain.exponentialRampToValueAtTime(.0001,t+.23);
    o.connect(f);o.start(t);o.stop(t+.25);o.onended=()=>{o.disconnect();f.disconnect();g.disconnect();};
  }
  function noise(duration) {
    const n=Math.floor(ctx.sampleRate*duration), b=ctx.createBuffer(1,n,ctx.sampleRate), a=b.getChannelData(0);
    let prev=0;
    for(let i=0;i<n;i++){prev=(prev+.02*(Math.random()*2-1))/1.02;a[i]=prev*3.5;}
    return b;
  }
  function startWind() {
    if(wind||!enabled)return;
    const c=context();if(!c)return;
    wind=c.createBufferSource();wind.buffer=noise(5);wind.loop=true;
    const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=460;
    windGain=c.createGain();windGain.gain.value=0;
    wind.connect(filter);filter.connect(windGain);windGain.connect(master);wind.start();
    windGain.gain.linearRampToValueAtTime(.16,c.currentTime+1.6);
  }
  function swish() {
    if(!enabled||!ctx||ctx.state!=='running')return;
    const now=performance.now();if(now-lastEffect<850)return;lastEffect=now;
    const t=ctx.currentTime, src=ctx.createBufferSource(), f=ctx.createBiquadFilter(), g=ctx.createGain();
    src.buffer=noise(.48);f.type='bandpass';f.frequency.setValueAtTime(420,t);
    f.frequency.exponentialRampToValueAtTime(1350,t+.17);f.frequency.exponentialRampToValueAtTime(280,t+.45);
    f.Q.value=.7;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.065,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+.46);
    src.connect(f);f.connect(g);g.connect(master);src.start();src.onended=()=>{src.disconnect();f.disconnect();g.disconnect();};
  }
  function setEnabled(value) {
    enabled=value;try{localStorage.setItem('kriam-som',value?'on':'off');}catch{}
    if(master&&ctx)master.gain.setTargetAtTime(value?.55:0,ctx.currentTime,.08);
    if(soundtrack){if(value)soundtrack.play().catch(()=>{});else soundtrack.pause();}
    if(value&&page==='immersive')begin();
    updateButton();
  }
  let button;
  function updateButton() {
    if(!button)return;
    const en=document.documentElement.lang.startsWith('en');
    const label=page==='simple'?(enabled?(en?'Mute sound':'Silenciar som'):(en?'Sound muted':'Som desativado')):enabled&&playbackBlocked?(en?'Enable sound':'Ativar som'):enabled?(en?'Mute sound':'Silenciar som'):(en?'Enable sound':'Ativar som');
    if(button.textContent!==label)button.textContent=label;
    const pressed=String(enabled);
    if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
    if(page==='simple')button.disabled=!enabled;
  }
  let playbackBlocked=false;
  function startSoundtrack() {
    if(!enabled||!config.soundtrack||document.hidden)return;
    if(!soundtrack) {
      soundtrack=new Audio(config.soundtrack);
      soundtrack.loop=true;
      soundtrack.preload='auto';
      soundtrack.volume=Math.max(0,Math.min(1,config.soundtrackVolume??.35));
      soundtrack.addEventListener('playing',()=>{playbackBlocked=false;updateButton();});
      soundtrack.addEventListener('error',()=>{playbackBlocked=true;updateButton();});
    }
    if(!soundtrack.paused)return;
    soundtrack.play().then(()=>{playbackBlocked=false;updateButton();}).catch(()=>{
      playbackBlocked=true;updateButton();
    });
  }
  function begin() {
    if(!enabled)return;
    if(page==='immersive') {
      startSoundtrack();
      context();
      startWind();
    }
  }
  if(page==='entry') {
    document.querySelectorAll('[data-mode]').forEach(a=>{
      a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&ctx?.state==='running')tone('hover');});
      a.addEventListener('click',e=>{
        if(!enabled||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
        tone(a.dataset.mode==='base'?'classic':'choose');
        if(!ctx)return;
        e.preventDefault();const url=a.href;
        try{sessionStorage.setItem('kriam-experiencia',a.dataset.mode);}catch{}
        setTimeout(()=>location.assign(url),150);
      });
    });
  }
  if(page==='immersive') {
    button=document.createElement('button');button.type='button';button.className='kriam-sound-toggle';
    button.addEventListener('click',()=>{if(enabled&&playbackBlocked){begin();return;}setEnabled(!enabled);if(enabled){begin();tone('choose');}});
    document.body.append(button);updateButton();
    document.addEventListener('click',e=>{if(e.target!==button){begin();if(e.target.closest('a,button'))tone('choose');}},{capture:true});
    document.addEventListener('keydown',begin,{passive:true});
    let lastY=scrollY;
    addEventListener('scroll',()=>{if(Math.abs(scrollY-lastY)>110){lastY=scrollY;swish();}},{passive:true});
    document.addEventListener('visibilitychange',()=>{
      if(!ctx)return;
      if(document.hidden){ctx.suspend().catch(()=>{});soundtrack?.pause();}
      else if(enabled){ctx.resume().catch(()=>{});startSoundtrack();}
    });
    new MutationObserver(updateButton).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    begin();
  }
  if(page==='simple') {
    button=document.createElement('button');button.type='button';button.className='kriam-sound-toggle';
    button.addEventListener('click',()=>setEnabled(false));
    document.body.append(button);updateButton();startSoundtrack();
    const startAfterGesture=()=>startSoundtrack();
    document.addEventListener('pointerdown',startAfterGesture,{once:true,passive:true});
    document.addEventListener('keydown',startAfterGesture,{once:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)soundtrack?.pause();else if(enabled)startSoundtrack();});
    new MutationObserver(updateButton).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  }
})();
