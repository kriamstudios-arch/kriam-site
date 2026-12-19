/* Original two-dimensional KRIAM illustrations. */
window.KriamArt = (() => {
  const ink = '#252b2a';
  const palettes = [
    ['#e7e6dc','#a7b9ac','#607d70','#d7a875'],
    ['#e9dfd4','#c59b80','#795c52','#e1b979'],
    ['#dfe5e4','#92a9ad','#4d6971','#d9ad75'],
    ['#e8e2eb','#aca0bb','#685b78','#d6a77e'],
    ['#e9e4d7','#b8ae8b','#726d52','#c28e6d']
  ];
  const path = (d,fill='none',stroke=ink,w=2,extra='') => '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
  const circle = (x,y,r,fill,stroke=ink,w=2) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const rect = (x,y,w,h,f,s=ink,sw=2) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
  const lines = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const drawings = {
    vinyl: (a,b,c) => circle(396,240,151,c)+circle(396,240,136,ink)+lines(11,i=>circle(396,240,48+i*7,'none','#69736d',1))+circle(396,240,37,a)+circle(396,240,6,ink)+path('M545 108L565 128 484 214 472 208 535 128Z',b)+path('M190 334q35-25 64 0t64 0','none',c,4),
    car: (a,b,c) => path('M100 306H700M128 320H650','none',c,3)+path('M130 267L198 247 279 182Q306 159 365 159L480 163Q523 169 574 224L649 240Q678 250 685 282L663 302H144Z',b)+path('M244 240L301 189Q330 178 365 178H462Q494 180 537 225L480 240Z',a)+path('M374 181L374 238M483 187L488 235M173 267L618 265','none',ink,3)+circle(243,295,36,ink)+circle(243,295,17,a)+circle(572,295,36,ink)+circle(572,295,17,a)+path('M142 268l41-8m458-10 29 9','none',c,5),
    portrait: (a,b,c) => path('M190 408Q204 312 316 294L340 265 443 264 465 297Q573 316 611 408Z',c)+path('M319 172Q324 99 400 91Q484 96 483 184L462 240 429 276 374 281 332 239Z',b)+path('M315 186Q286 115 351 84Q413 49 470 97Q499 127 486 178L466 144Q425 151 374 119Q352 153 319 157Z',ink)+path('M343 183q19-12 37 0m43 0q18-10 35 0M399 185l-7 32 14 4m-29 17q22 13 43-1','none',ink,3)+path('M344 305l53 48 59-49M398 353v55','none',a,4),
    weave: (a,b,c) => path('M192 116Q325 167 417 103T626 128L611 360Q518 306 422 372T190 343Z',b)+lines(19,i=>path('M'+(198+i*23)+' 125q-18 104 -6 218','none',i%3===0?c:ink,1.5))+lines(12,i=>path('M194 '+(139+i*17)+'Q323 '+(188+i*17)+' 420 '+(127+i*17)+'T617 '+(151+i*17),'none',a,2))+path('M208 339q92 40 211 9t186 5','none',ink,3),
    landscape: (a,b,c) => circle(545,140,51,c)+path('M92 310L228 163 298 228 391 126 536 274 634 184 739 308Z',b)+path('M192 224l36-61 70 65m47-46 46-56 67 72','none',a,5)+path('M70 340Q194 254 310 303T530 282Q637 251 750 317V402H70Z',c)+path('M266 402Q301 359 390 344T473 302','none',a,12)+lines(7,i=>path('M100 '+(330+i*10)+'Q220 '+(280+i*12)+' 335 '+(319+i*10),'none',ink,1)),
    coffee: (a,b,c) => path('M186 344Q397 307 608 344Q565 383 395 386Q224 380 186 344Z',b)+path('M268 197L287 305Q300 339 396 344Q488 340 508 301L525 197Z',c)+path('M519 219Q588 200 584 257Q578 297 510 290','none',ink,15)+path('M519 219Q577 205 574 255Q569 281 512 280','none',a,7)+ '<ellipse cx="397" cy="197" rx="129" ry="33" fill="'+a+'" stroke="'+ink+'" stroke-width="3"/><ellipse cx="397" cy="197" rx="110" ry="23" fill="'+b+'"/>'+path('M348 140q-30-24 0-51m55 50q-28-25 4-57m48 58q-20-20 1-41','none',ink,3),
    architecture: (a,b,c) => path('M100 365L388 295 706 354 439 412Z',c)+path('M202 325V176L369 110 369 267Z',b)+path('M369 110L567 164V317L369 267Z',a)+path('M202 176L369 110 567 164 396 224Z',c)+path('M424 205l93-31v111l-93 30Z',b)+path('M442 202v102m26-110v101m27-110v102','none',ink,2)+path('M237 205l88-35v99l-88 36Z',a)+path('M258 200v91m27-101v91m24-103v96','none',ink,2),
    cinema: (a,b,c) => path('M140 348L255 109 555 109 664 348Z',b)+path('M255 109L293 333 503 333 555 109Z',c)+path('M304 129H501L482 319H321Z',a)+path('M335 149H473L461 297H344Z',ink)+path('M347 297L222 399H588L459 297Z',b)+lines(6,i=>path('M'+(158+i*16)+' 337L'+(262+i*6)+' 124','none',ink,1.3))+path('M218 400H589','none',ink,3),
    type: (a,b,c) => '<text x="400" y="306" text-anchor="middle" fill="'+c+'" font-family="Georgia,serif" font-size="176" font-weight="bold" letter-spacing="-13">5370</text>'+path('M121 325H681M173 342H626','none',ink,3)+circle(587,142,24,b),
    fashion: (a,b,c) => path('M348 105L452 105 475 158 453 214 511 366Q400 399 287 366L348 214 325 158Z',b)+path('M348 105q52 53 104 0M348 214q52 20 105 0','none',ink,3)+lines(9,i=>path('M'+(349+i*13)+' 221Q'+(350+i*12)+' 290 '+(308+i*22)+' 365','none',c,2))+path('M309 170l-28 55m242-55 27 55','none',ink,3)
  };
  function render(kind,seed=0) {
    const p=palettes[seed%palettes.length], [bg,a,b,c]=p, id='p'+(++render.count);
    const art=(drawings[kind]||drawings.landscape)(a,b,c);
    const contour=lines(9,i=>path('M-65 '+(52+i*22)+'Q125 '+(-20+i*24)+' 250 '+(55+i*20)+'T515 '+(52+i*21)+'T850 '+(40+i*22),'none',b,1,'opacity=".24"'));
    return '<svg class="cover-illustration" viewBox="0 0 800 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="'+id+'" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="'+ink+'" opacity=".22"/></pattern></defs><rect width="800" height="480" fill="'+bg+'"/><g class="art-contours">'+contour+'</g><g class="art-sun">'+circle(609,109,66,c,'none',0)+'</g><path d="M0 371Q180 337 365 375T800 355V480H0Z" fill="'+a+'"/><g class="art-subject">'+art+'</g><rect width="800" height="480" fill="url(#'+id+')" pointer-events="none"/><path d="M24 24h34m-34 0v34m752-34h-34m34 0v34M24 456h34m-34 0v-34m752 34h-34m34 0v-34" fill="none" stroke="'+ink+'" stroke-width="1.5" opacity=".55"/></svg>';
  }
  render.count=0;
  function kindFor(title) {
    const t=title.toLowerCase();
    if(/ferrari|carro|auto/.test(t))return 'car';
    if(/gucci|moda|fashion|lip[e]|zehra/.test(t))return 'fashion';
    if(/malhas|tecido/.test(t))return 'weave';
    if(/hiban|música|musica|esproarte|visualizer/.test(t))return 'vinyl';
    if(/café|cafe/.test(t))return 'coffee';
    if(/5370/.test(t))return 'type';
    if(/maria|curta|filme/.test(t))return 'cinema';
    if(/retrato|sophia|emma|anna/.test(t))return 'portrait';
    if(/lugar|mundo|paisagem/.test(t))return 'landscape';
    if(/espaço|arquitetura/.test(t))return 'architecture';
    return ['architecture','landscape','cinema','portrait','weave'][seedHash(t)%5];
  }
  function seedHash(s){let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;return h}
  return {render,kindFor,seedHash};
})();
