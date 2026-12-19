(() => {
  const mode=document.currentScript.dataset.mode;
  try {
    if(sessionStorage.getItem('kriam-experiencia')===mode)return;
  } catch { return; }
  const section=location.hash.slice(1);
  location.replace('index.html'+(/^[a-zA-Z0-9_-]+$/.test(section)?'?secao='+encodeURIComponent(section):''));
})();
