(() => {
  let theme='dark';
  try { if(localStorage.getItem('kriam-theme')==='light') theme='light'; } catch {}
  document.documentElement.dataset.theme=theme;
})();
