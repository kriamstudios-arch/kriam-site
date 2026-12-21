(() => {
  const valid=s=>/^[a-zA-Z0-9_-]+$/.test(s||'')?s:'';
  const section=valid(new URLSearchParams(location.search).get('secao'))||valid(location.hash.slice(1));
  const links=[...document.querySelectorAll('[data-mode]')];
  links.forEach(link=>{
    const mode=link.dataset.mode;
    const target=mode==='animada'?'experiencia.html':'base.html';
    const baseSection=mode==='base'&&['areas','portfolio-web'].includes(section)?'servicos':section;
    link.href=target+(baseSection?'#'+baseSection:'');
    link.addEventListener('click',()=>{
      try{sessionStorage.setItem('kriam-experiencia',mode);}catch{}
    });
  });
  const buttons=[...document.querySelectorAll('[data-language]')];
  function language(lang){
    if(lang!=='en')lang='pt';
    document.documentElement.lang=lang==='en'?'en':'pt-PT';
    document.title=lang==='en'?'KRIAM — Vision comes before creation':'KRIAM — A visão vem antes da criação';
    document.querySelectorAll('[data-pt][data-en]').forEach(el=>{el.textContent=el.dataset[lang];});
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===lang)));
    links.forEach(link=>{const url=new URL(link.href,location.href);url.searchParams.set('lang',lang);link.href=url.href;});

  }
  buttons.forEach(b=>b.addEventListener('click',()=>language(b.dataset.language)));
  language('en');
  addEventListener('pageshow',event=>{if(event.persisted)language('en');});
})();
