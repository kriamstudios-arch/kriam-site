if (archive.videos.length) {
  const target=document.querySelector('#archive-films');
  if(target){
    const details=document.createElement('details');details.className='archive-film-list';
    const summary=document.createElement('summary');summary.textContent='Mais filmes do arquivo ('+archive.videos.length+')';
    const grid=document.createElement('div');grid.className='archive-video-grid';
    archive.videos.forEach((film,index)=>grid.append(filmCard({...film,label:'ARQUIVO / FILME'},index)));
    details.append(summary,grid);target.append(details);
  }
}
