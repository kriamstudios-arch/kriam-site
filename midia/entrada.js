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
    document.querySelectorAll('[data-pt][data-en]').forEach(el=>{el.textContent=el.dataset[lang];});
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===lang)));
    try{localStorage.setItem('kriam-language',lang);}catch{}
  }
  buttons.forEach(b=>b.addEventListener('click',()=>language(b.dataset.language)));
  try{language(localStorage.getItem('kriam-language')||'pt');}catch{language('pt');}
})();
