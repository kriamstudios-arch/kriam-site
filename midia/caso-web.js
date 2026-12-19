(() => {
  const section=document.querySelector('#portfolio-web .web-description');
  if(!section)return;
  const details=document.createElement('details');
  details.className='web-process';
  details.dataset.noTranslate='';
  details.innerHTML='<summary></summary><div class="web-process-body"><div class="web-process-tabs" role="group"></div><figure><img alt=""><figcaption></figcaption></figure><p></p></div></div>';
  details.innerHTML=details.innerHTML.replace('</p></div></div>','</p></div>');
  section.append(details);
  const items=[
    {pt:'Direção',en:'Direction',image:'assets/corvo-poster.jpg',p:'O corvo e o preto e branco definem a identidade visual da entrada.',e:'The raven and monochrome palette establish the visual identity of the entrance.'},
    {pt:'Experiência',en:'Experience',image:'midia/floresta-paisagem.jpg',p:'A floresta acompanha a navegação imersiva. O visitante pode escolher o percurso clássico.',e:'The forest accompanies immersive browsing. Visitors can choose the classic route.'},
    {pt:'Portefólio',en:'Portfolio',image:'assets/film-2.jpg',p:'Os filmes ganham visualizers em loop e abrem em reprodução a partir das capas.',e:'Films use looping visualizers and open for playback from their covers.'}
  ];
  const summary=details.querySelector('summary'),tabs=details.querySelector('.web-process-tabs');
  const img=details.querySelector('img'),caption=details.querySelector('figcaption'),copy=details.querySelector('p');
  let selected=0;
  const buttons=items.map((item,i)=>{
    const b=document.createElement('button');b.type='button';
    b.addEventListener('click',()=>{selected=i;render();});tabs.append(b);return b;
  });
  function render(){
    const en=document.documentElement.lang.startsWith('en');
    summary.textContent=en?'View the creative process':'Ver o processo criativo';
    tabs.setAttribute('aria-label',en?'Process stages':'Etapas do processo');
    buttons.forEach((b,i)=>{b.textContent=en?items[i].en:items[i].pt;b.setAttribute('aria-pressed',String(i===selected));});
    const item=items[selected];
    img.src=item.image;caption.textContent=en?item.en:item.pt;copy.textContent=en?item.e:item.p;
  }
  render();
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();