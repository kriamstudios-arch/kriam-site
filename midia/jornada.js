import * as THREE from './three.module.js';

const hero = document.querySelector('.hero');
const chapter = document.createElement('section');
chapter.id = 'jornada';
chapter.className = 'realm-journey';
chapter.innerHTML = '<div class="journey-sticky"><div class="journey-canvas" aria-hidden="true"></div><div class="journey-grain" aria-hidden="true"></div><div class="journey-caption"><span class="journey-kicker">KRIAM / O REINO</span><h2>Segue o corvo.</h2><p>Desliza para atravessar a paisagem.</p></div><div class="journey-controls"><span class="journey-count" aria-live="off">01 / 03</span><button type="button" class="journey-fly">Dar impulso ao corvo <span aria-hidden="true">↗</span></button></div><div class="journey-meter" aria-hidden="true"><i></i></div></div>';
hero.after(chapter);
const heroLink = hero.querySelector('.round-link');
if (heroLink) heroLink.href = '#jornada';
const stage = chapter.querySelector('.journey-sticky');
const host = chapter.querySelector('.journey-canvas');
const caption = chapter.querySelector('.journey-caption');
const count = chapter.querySelector('.journey-count');
const meter = chapter.querySelector('.journey-meter i');
const fly = chapter.querySelector('.journey-fly');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const opening = document.querySelector('.hero-video');
const bridge = document.createElement('video');
bridge.className='journey-bridge'; bridge.muted=true; bridge.loop=true; bridge.playsInline=true;
bridge.preload='none'; bridge.setAttribute('aria-hidden','true');
bridge.src=opening.querySelector('source').src;
stage.insertBefore(bridge,chapter.querySelector('.journey-grain'));
let bridgeActive=false;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({antialias:true, alpha:false, powerPreference:'high-performance'});
} catch (error) {
  chapter.classList.add('journey-fallback');
  fly.hidden = true;
}
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdce0dc);
  scene.fog = new THREE.FogExp2(0xdce0dc, .022);
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 200);
  scene.add(new THREE.HemisphereLight(0xf8f8ef, 0x555d59, 2.2));
  const sun = new THREE.DirectionalLight(0xfff9e9, 3.2);
  sun.position.set(-18, 30, -12);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xc5d2d3, 1.1);
  fill.position.set(12, 8, 22);
  scene.add(fill);
  function material(color, extra={}) {
    return new THREE.MeshStandardMaterial({color, roughness:.88, flatShading:true, ...extra});
  }
  function mesh(geometry, mat, parent=scene) {
    const item = new THREE.Mesh(geometry, mat);
    parent.add(item);
    return item;
  }
  let seed = 719;
  function random() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function riverX(z) { return 4 * Math.sin(z * .11) + 2 * Math.sin(z * .22); }
  function height(x,z) {
    const edge = Math.max(0, Math.abs(x) - 7);
    const ridges = .55 + .22 * Math.sin(z*.19+x*.12) + .18*Math.cos(z*.32-x*.23);
    const hills = Math.pow(edge, .9) * ridges * .95;
    const ripple = .28*Math.sin(x*.65+z*.33) + .2*Math.cos(z*.6-x*.3);
    const river = Math.max(0, 1-Math.abs(x-riverX(z))/2.7);
    return -2 + hills + ripple - river*1.1;
  }
  const land = new THREE.PlaneGeometry(110, 125, 90, 100);
  land.rotateX(-Math.PI/2);
  land.translate(0, 0, -20);
  const pos = land.attributes.position;
  const colors = [];
  const low = new THREE.Color(0x656e68), high = new THREE.Color(0xa6ada3);
  for (let i=0; i<pos.count; i++) {
    const x=pos.getX(i), z=pos.getZ(i), y=height(x,z);
    pos.setY(i,y);
    const color=low.clone().lerp(high, Math.min(1, Math.max(0,(y+2)/20))*.8 + random()*.1);
    colors.push(color.r,color.g,color.b);
  }
  land.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  land.computeVertexNormals();
  mesh(land,material(0xffffff,{vertexColors:true,side:THREE.DoubleSide}));
  const waterPoints = [];
  const waterIndices = [];
  for (let i=0;i<=150;i++) {
    const z=42-i*.83, x=riverX(z), w=1.6+.25*Math.sin(z*.26);
    waterPoints.push(x-w,-2.36,z, x+w,-2.36,z);
    if(i<150) { const j=i*2; waterIndices.push(j,j+2,j+1,j+1,j+2,j+3); }
  }
  const waterGeo = new THREE.BufferGeometry();
  waterGeo.setAttribute('position',new THREE.Float32BufferAttribute(waterPoints,3));
  waterGeo.setIndex(waterIndices); waterGeo.computeVertexNormals();
  mesh(waterGeo,material(0x9caead,{roughness:.28,metalness:.18,side:THREE.DoubleSide}));
  const treeGeo = new THREE.ConeGeometry(1,1,6);
  const treeMat = material(0x394741);
  const trees = new THREE.InstancedMesh(treeGeo,treeMat,440);
  const dummy = new THREE.Object3D();
  let n=0;
  for(let i=0;i<800 && n<440;i++) {
    const x=(random()-.5)*65, z=38-random()*108;
    if(Math.abs(x-riverX(z))<4 || (Math.abs(x)<5 && z>0) || (Math.abs(x-10)<4 && Math.abs(z+17)<5)) continue;
    const h=.8+random()*2.2;
    dummy.position.set(x,height(x,z)+h*.43,z);
    dummy.rotation.y=random()*Math.PI;
    dummy.scale.set(h*.28,h,h*.28); dummy.updateMatrix();
    trees.setMatrixAt(n++,dummy.matrix);
  }
  trees.count=n; scene.add(trees);
  const crowns = new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,6),treeMat,n*2);
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(.055,.085,1,5),material(0x42443e),n);
  const treeMatrix = new THREE.Matrix4();
  const treePosition = new THREE.Vector3();
  const treeScale = new THREE.Vector3();
  const treeRotation = new THREE.Quaternion();
  for(let i=0;i<n;i++) {
    trees.getMatrixAt(i,treeMatrix);
    treeMatrix.decompose(treePosition,treeRotation,treeScale);
    const h=treeScale.y, base=treePosition.y-h*.43;
    for(let j=0;j<2;j++) {
      dummy.position.set(treePosition.x,base+h*(.66+j*.22),treePosition.z);
      dummy.quaternion.copy(treeRotation);
      dummy.scale.set(h*(.23-j*.07),h*(.53-j*.1),h*(.23-j*.07));
      dummy.updateMatrix(); crowns.setMatrixAt(i*2+j,dummy.matrix);
    }
    dummy.position.set(treePosition.x,base+.14,treePosition.z);
    dummy.scale.set(h*.55,h*.4,h*.55); dummy.updateMatrix(); trunks.setMatrixAt(i,dummy.matrix);
  }
  scene.add(crowns,trunks);
  const stone=material(0x757b72);
  const ruin = new THREE.Group(); scene.add(ruin);
  ruin.position.set(10,height(10,-17),-17);
  for(const x of [-2.4,2.4]) {
    for(let row=0;row<8;row++) {
      const pillar=mesh(new THREE.BoxGeometry(1.3,.59,1.5),row%3===0?material(0x687067):stone,ruin);
      pillar.position.set(x+(random()-.5)*.045,.52+row*.61,0);
    }
    const base=mesh(new THREE.BoxGeometry(1.9,.45,2),stone,ruin);
    base.position.set(x,.22,0);
  }
  for(let i=0;i<13;i++) {
    const a=i/13*Math.PI+.009, b=(i+1)/13*Math.PI-.009;
    const shape=new THREE.Shape();
    shape.absarc(0,0,3.05,a,b,false);
    shape.absarc(0,0,1.75,b,a,true); shape.closePath();
    const block=mesh(new THREE.ExtrudeGeometry(shape,{depth:1.5,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.035,bevelThickness:.035}),i%4===0?material(0x687067):stone,ruin);
    block.position.set(0,4.8,-.75);
  }
  const rocks=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),stone,180);
  for(let i=0;i<180;i++) {
    const z=34-random()*91, x=riverX(z)+(random()>.5?1:-1)*(2.3+random()*11);
    const s=.09+random()*.48;
    dummy.position.set(x,height(x,z),z); dummy.rotation.set(random(),random()*6,random());
    dummy.scale.set(s*1.6,s*.7,s); dummy.updateMatrix(); rocks.setMatrixAt(i,dummy.matrix);
  }
  scene.add(rocks);
  const raven = new THREE.Group(); scene.add(raven);
  const ink=material(0x171d1c,{roughness:.72,flatShading:false});
  const sheen=material(0x303b36,{roughness:.67,flatShading:false});
  function oval(parent,mat,x,y,z,sx,sy,sz) {
    const o=mesh(new THREE.SphereGeometry(1,18,12),mat,parent);
    o.position.set(x,y,z); o.scale.set(sx,sy,sz); return o;
  }
  function ringShape(rings,mat,parent) {
    const vertices=[], indices=[], segments=16;
    rings.forEach(([x,y,ry,rz],i)=>{
      for(let j=0;j<segments;j++) {
        const a=j/segments*Math.PI*2;
        vertices.push(x,y+Math.cos(a)*ry,Math.sin(a)*rz);
        if(i>0) { const k=i*segments+j, prev=(i-1)*segments+j, next=(j+1)%segments; indices.push(prev,(i-1)*segments+next,k,k,(i-1)*segments+next,i*segments+next); }
      }
    });
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setIndex(indices); geo.computeVertexNormals();
    return mesh(geo,mat,parent);
  }
  ringShape([[-.84,-.03,.025,.025],[-.65,-.01,.13,.16],[-.38,0,.24,.25],[-.05,.01,.32,.32],[.23,.07,.29,.28],[.39,.17,.24,.24],[.52,.19,.23,.22],[.63,.16,.13,.15]],ink,raven);
  for(let i=0;i<4;i++) {
    const throat=oval(raven,sheen,.26-i*.09,-.11-i*.018,0,.12,.17,.19-i*.018);
    throat.rotation.z=-.25;
  }
  ringShape([[.57,.14,.12,.15],[.72,.15,.11,.13],[.88,.12,.07,.09],[1.04,.055,.008,.01]],sheen,raven);
  for(const z of [-.235,.235]) {
    oval(raven,sheen,.59,.23,z,.052,.052,.052);
    oval(raven,material(0x8e958d),.608,.247,z*1.08,.014,.014,.014);
  }
  for(const z of [-.14,.14]) {
    const foot=mesh(new THREE.CylinderGeometry(.028,.035,.28,5),ink,raven);
    foot.position.set(-.13,-.32,z); foot.rotation.z=-.25;
    for(let i=-1;i<=1;i++) {
      const toe=mesh(new THREE.CylinderGeometry(.018,.012,.16,4),ink,raven);
      toe.rotation.z=Math.PI/2; toe.rotation.y=i*.4; toe.position.set(-.06,-.45,z+i*.035);
    }
  }
  const tail=mesh(new THREE.ConeGeometry(.27,.75,4),ink,raven);
  tail.rotation.z=Math.PI/2; tail.scale.z=.36; tail.position.x=-.69;
  const wings=[];
  function feather(parent,mat,x,y,z,sx,sy,sz,side,angle) {
    const geo=new THREE.SphereGeometry(1,14,10), p=geo.attributes.position;
    for(let i=0;i<p.count;i++) {
      const t=(side*p.getZ(i)+1)/2;
      p.setX(i,p.getX(i)*(1-t*.72)-t*t*.22);
      p.setY(i,p.getY(i)*(1-t*.35));
    }
    geo.computeVertexNormals();
    const f=mesh(geo,mat,parent); f.position.set(x,y,z); f.scale.set(sx,sy,sz); f.rotation.y=angle; return f;
  }
  for(const side of [-1,1]) {
    const wing=new THREE.Group(); raven.add(wing); wings.push(wing);
    wing.position.set(.02,.08,side*.18);
    feather(wing,ink,-.12,0,side*.61,.42,.12,.78,side,-side*.32);
    for(let i=0;i<8;i++) {
      feather(wing,i%3===0?sheen:ink,-.37-i*.083,-.012-i*.003,side*(.34+i*.155),.15,.048,.41+i*.016,side,-side*(.55+i*.105));
    }
  }
  const moteGeo=new THREE.SphereGeometry(.025,4,3);
  const moteMat=new THREE.MeshBasicMaterial({color:0xe9ebe4,transparent:true,opacity:.65});
  const motes=new THREE.InstancedMesh(moteGeo,moteMat,110);
  const motePositions=[];
  for(let i=0;i<110;i++) {
    const p=[(random()-.5)*36,random()*12-1,38-random()*75]; motePositions.push(p);
    dummy.position.set(...p); dummy.scale.setScalar(.5+random()); dummy.updateMatrix(); motes.setMatrixAt(i,dummy.matrix);
  }
  scene.add(motes);
  let visible=false, pointerX=0, pointerY=0, smoothX=0, smoothY=0, impulse=0, progress=0;
  const clock=new THREE.Clock();
  const titles=['Segue o corvo.','Atravessa o território.','Entra no reino.'];
  const subtitles=['Desliza para atravessar a paisagem.','O caminho abre-se à tua frente.','Continua a explorar o universo KRIAM.'];
  function resize() {
    const w=stage.clientWidth, h=stage.clientHeight;
    if(!w || !h) return;
    renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage); resize();
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{rootMargin:'100px'}).observe(chapter);
  new IntersectionObserver(entries=>{
    document.body.classList.toggle('in-journey',entries[0].intersectionRatio>.55);
  },{threshold:[0,.55,1]}).observe(stage);
  stage.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    const r=stage.getBoundingClientRect(); pointerX=((e.clientX-r.left)/r.width-.5)*2; pointerY=((e.clientY-r.top)/r.height-.5)*2;
  },{passive:true});
  stage.addEventListener('pointerleave',()=>{pointerX=0;pointerY=0;});
  fly.addEventListener('click',()=>{impulse=1;});
  let lastChapter=-1;
  function frame() {
    requestAnimationFrame(frame);
    const t=clock.getElapsedTime();
    if(!visible) return;
    const r=chapter.getBoundingClientRect();
    progress=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-stage.clientHeight)));
    const still=reduced.matches || document.body.classList.contains('world-still');
    const fade=Math.min(1,progress/.23);
    const bridgeOpacity=still?0:1-fade*fade*(3-2*fade);
    bridge.style.opacity=String(bridgeOpacity);
    if(bridgeOpacity>.01 && !bridgeActive) {
      bridgeActive=true;
      if(Number.isFinite(opening.currentTime)) bridge.currentTime=opening.currentTime;
      bridge.play().catch(()=>{});
    } else if(bridgeOpacity<=.01 && bridgeActive) { bridgeActive=false; bridge.pause(); }
    smoothX += ((still?0:pointerX)-smoothX)*.045;
    smoothY += ((still?0:pointerY)-smoothY)*.045;
    impulse *= .97;
    const flap=still?0:Math.sin(t*7)*( .22 + impulse*.55 );
    wings[0].rotation.x=flap; wings[1].rotation.x=-flap;
    const z=24-progress*55;
    raven.position.set(2.4*Math.sin(progress*5.2)+(still?0:Math.sin(t*1.4)*.25), 2.5+Math.sin(progress*6)*.8+impulse*1.6, z-6-impulse*2);
    raven.rotation.z=still?0:Math.cos(t*2)*.035+impulse*.12;
    raven.rotation.y=Math.PI/2 + Math.cos(progress*5)*.24;
    raven.rotation.x=smoothX*.11;
    const reveal=still?1:Math.min(1,progress/.32);
    const blend=reveal*reveal*(3-2*reveal);
    const close=new THREE.Vector3(raven.position.x+4.5, raven.position.y+1.1, raven.position.z-1.8);
    const wide=new THREE.Vector3(9+smoothX*2-progress*6,6+smoothY*1.5,z+5);
    camera.position.copy(close).lerp(wide,blend);
    const focus=new THREE.Vector3(raven.position.x+.05,raven.position.y-.28,raven.position.z-.15);
    focus.lerp(new THREE.Vector3(raven.position.x*.5,1.5,z-11),blend);
    camera.lookAt(focus);
    meter.style.transform='scaleX('+progress+')';
    const chapterIndex=Math.min(2,Math.floor(progress*3));
    if(chapterIndex!==lastChapter) {
      lastChapter=chapterIndex; count.textContent='0'+(chapterIndex+1)+' / 03';
      caption.querySelector('h2').textContent=titles[chapterIndex];
      caption.querySelector('p').textContent=subtitles[chapterIndex];
      caption.classList.remove('caption-change'); void caption.offsetWidth; caption.classList.add('caption-change');
    }
    renderer.render(scene,camera);
  }
  frame();
}
