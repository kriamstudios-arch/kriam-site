(() => {
  'use strict';
  const hero=document.querySelector('.hero');
  const map=document.createElement('section');
  map.id='mapa-reino'; map.className='realm-map'; map.setAttribute('aria-labelledby','realm-map-title');
  const trees=Array.from({length:78},(_,i)=>{
    const x=18+((i*137)%1160), y=285+((i*47)%110);
    const h=12+(i%6)*3;
    return '<g transform="translate('+x+' '+y+')"><path d="M0 0l-'+(h*.32)+' '+h+'h'+(h*.64)+'Z" fill="'+(i%3===0?'#889d85':'#a6b69b')+'" stroke="#576b55" stroke-width="1"/><path d="M0 '+(h-1)+'v5" stroke="#576b55" stroke-width="1.5"/></g>';
  }).join('');
  const contours=Array.from({length:12},(_,i)=>{
    const y=95+i*15;
    return '<path d="M-25 '+y+'Q100 '+(y-47)+' 215 '+(y-15)+'T415 '+(y+12)+'T630 '+(y-22)+'T835 '+(y+8)+'T1045 '+(y-18)+'T1230 '+y+'"/>';
  }).join('');
  map.innerHTML=`<div class="realm-map-heading"><span class="world-chapter">01 / Cartografia</span><h2 id="realm-map-title">Mapa do Reino</h2><p>Escolhe um território e segue o corvo.</p></div>
  <div class="map-stage">
  <svg class="realm-landscape" viewBox="0 0 1200 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><pattern id="map-grain" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".7" fill="#43533e" opacity=".23"/></pattern></defs>
    <rect width="1200" height="480" fill="#e9eee1"/>
    <circle cx="975" cy="75" r="44" fill="#e0c58c" stroke="#a28d63" stroke-width="1.5"/>
    <g class="map-contours" fill="none" stroke="#a0ae97" stroke-width="1" opacity=".55">${contours}</g>
    <path d="M0 245Q85 181 163 212L260 125 335 184 413 136 497 213 605 150 699 205 800 131 889 193 970 145 1088 216 1200 167V480H0Z" fill="#c6d2bd" stroke="#809279" stroke-width="2"/>
    <path d="M165 212l95-87 75 59m78-48 84 77m108-63 94 55m101-74 89 62m81-48 118 71" fill="none" stroke="#edf0e3" stroke-width="4"/>
    <path d="M0 277Q117 223 222 260T414 238Q507 205 610 255T825 236Q928 196 1032 252T1200 225V480H0Z" fill="#acbea3" stroke="#72876e" stroke-width="2"/>
    <path d="M0 332Q120 267 234 306T449 281Q540 250 641 300T833 277Q953 237 1054 302T1200 273V480H0Z" fill="#91aa8d" stroke="#62795e" stroke-width="2"/>
    <path d="M0 399Q109 349 236 380T474 349Q583 315 706 367T942 342Q1073 320 1200 361V480H0Z" fill="#758e73" stroke="#576b52" stroke-width="2"/>
    <path d="M633 273Q574 301 637 327T675 371Q602 400 491 420T356 480H466Q515 452 605 436T745 383Q777 345 702 320T675 273Z" fill="#c4d9d4" stroke="#638c82" stroke-width="2"/>
    <path class="river-glint" d="M651 283Q609 303 672 326T704 374Q669 403 548 425T413 480" fill="none" stroke="#eef4ea" stroke-width="3" stroke-dasharray="14 12"/>
    <g>${trees}</g>
    <g class="map-tower" stroke="#465b46" stroke-width="2" stroke-linejoin="round">
      <path d="M775 252l5-65 29-8 22 13 3 62Z" fill="#d9d3b9"/>
      <path d="M809 179l22 13 3 62-25-8Z" fill="#a5a58e"/>
      <path d="M772 189l34-31 31 34-28-13Z" fill="#596e58"/>
      <path d="M791 218v-14q6-10 12 0v12Z" fill="#53634f"/>
      <path d="M787 244v-13q7-10 14 0v13Z" fill="#53634f"/>
      <path d="M764 255q37-15 80 0l-10 8-65 2Z" fill="#819777"/>
    </g>
    <g stroke="#4f6650" stroke-width="2" fill="#d7ccb1" stroke-linejoin="round">
      <path d="M222 295v-47l38-23 39 22v49Z"/><path d="M215 249l45-34 46 32-46-17Z" fill="#687c65"/>
      <path d="M245 295v-25q14-15 28 0v24Z" fill="#6c7d68"/>
      <path d="M464 323v-40l31-19 35 19v41Z"/><path d="M457 285l38-29 43 29-43-15Z" fill="#687c65"/>
      <path d="M485 324v-23q10-12 20 0v23Z" fill="#6c7d68"/>
      <path d="M947 317v-33l30-18 33 17v33Z"/><path d="M940 286l37-28 40 27-40-14Z" fill="#687c65"/>
    </g>
    <path d="M260 302Q330 342 490 333T795 266Q872 275 978 323T1130 296" fill="none" stroke="#e6d9b8" stroke-width="7" stroke-linecap="round"/>
    <g class="map-birds" fill="none" stroke="#495e48" stroke-width="3" stroke-linecap="round">
      <path d="M526 111q13-12 26 0 13-12 26-8M594 89q9-8 18 0 10-8 20-6M644 120q8-7 16 0 9-7 17-5"/>
    </g>
    <rect width="1200" height="480" fill="url(#map-grain)" pointer-events="none"/>
  </svg>
  <div class="map-stops" aria-label="Territórios do reino">
    <a class="map-stop" style="--mx:21.7%;--my:63%" href="#trabalho"><b>01</b><span>Filmes</span></a>
    <a class="map-stop" style="--mx:41.2%;--my:70%" href="#fotografia"><b>02</b><span>Fotografia</span></a>
    <a class="map-stop" style="--mx:67.4%;--my:55%" href="#visao"><b>03</b><span>Raízes</span></a>
    <a class="map-stop" style="--mx:81.3%;--my:68%" href="#servicos"><b>04</b><span>Serviços</span></a>
    <a class="map-stop" style="--mx:94%;--my:62%" href="#contacto"><b>05</b><span>Contacto</span></a>
  </div></div>`;
  hero.after(map);
  const stills=document.querySelector('.stills'); if(stills&&!stills.id)stills.id='fotografia';
  const link=hero.querySelector('.round-link');
  if(link) { link.href='#mapa-reino'; link.querySelector('span').textContent='Explorar o reino'; }
})();
