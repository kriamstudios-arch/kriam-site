import * as THREE from './three.module.js';
import {createTerrain,valleyX,valleyY} from './terreno.js';

const world=document.querySelector('.realm-atmosphere');
if(world) start(world);

function start(world) {
  const mobile=matchMedia('(max-width: 650px), (pointer: coarse)').matches;
  const renderer=(()=>{try{return new THREE.WebGLRenderer({alpha:true,antialias:!mobile,powerPreference:'high-performance'});}catch{return null;}})();
  if(!renderer)return;
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  renderer.domElement.className='realm-raven-3d';
  renderer.domElement.setAttribute('aria-hidden','true');
  document.body.append(renderer.domElement);
  const scene=new THREE.Scene();
  const terrain=createTerrain(scene);
  const shade=document.createElement('div');shade.className='realm-world-shade';shade.setAttribute('aria-hidden','true');document.body.append(shade);
  const camera=new THREE.PerspectiveCamera(48,1,.1,1000);
  const ambient=new THREE.HemisphereLight(0xe5e8eb,0x50545a,1.65); scene.add(ambient);
  const key=new THREE.DirectionalLight(0xf1eee8,2.6);key.position.set(3,5,7);scene.add(key);
  const rim=new THREE.DirectionalLight(0xd3e0ee,4.6);rim.position.set(-4,3,-4);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xc0cbd8,1.15);fill.position.set(-4,-2,3);scene.add(fill);
  function texture(kind) {
    const c=document.createElement('canvas');c.width=1024;c.height=512;
    const g=c.getContext('2d');
    let seed=kind==='body'?518:937;
    const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    g.fillStyle=kind==='body'?'#252b2e':'#262c30';g.fillRect(0,0,1024,512);
    if(kind==='body') {
      for(let row=0;row<25;row++)for(let col=-1;col<37;col++) {
        const x=col*29+(row%2)*14,y=row*22;
        g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+10,y-5,x+25,y+2);
        g.quadraticCurveTo(x+25,y+12,x+11,y+20);g.quadraticCurveTo(x+2,y+14,x,y);
        g.fillStyle='rgba(100,119,115,'+(.06+rand()*.1)+')';g.fill();
        g.strokeStyle='rgba(132,148,142,'+(.12+rand()*.13)+')';g.lineWidth=.8;g.stroke();
        for(let j=0;j<4;j++) {
          g.beginPath();g.moveTo(x+5+j*3,y+4+j*.7);g.lineTo(x+10+j*3,y+13-j*.5);
          g.strokeStyle='rgba(165,178,169,.13)';g.lineWidth=.6;g.stroke();
        }
      }
    } else {
      const gradient=g.createLinearGradient(0,0,0,512);
      gradient.addColorStop(0,'#22282d');gradient.addColorStop(.47,'#343c43');gradient.addColorStop(.5,'#485259');gradient.addColorStop(.54,'#313a42');gradient.addColorStop(1,'#22282d');
      g.fillStyle=gradient;g.fillRect(0,0,1024,512);
      for(let x=-100;x<1120;x+=5) {
        for(const side of [-1,1]) {
          g.beginPath();g.moveTo(x,256);g.quadraticCurveTo(x+40,256+side*80,x+95,256+side*256);
          g.strokeStyle='rgba(147,164,159,'+(.08+rand()*.19)+')';g.lineWidth=.6+rand()*.6;g.stroke();
        }
      }
      g.beginPath();g.moveTo(0,256);g.quadraticCurveTo(520,251,1024,256);g.strokeStyle='#65706b';g.lineWidth=2;g.stroke();
    }
    for(let i=0;i<23000;i++) {
      const v=rand()>.5?180:0;g.fillStyle='rgba('+v+','+v+','+v+',.045)';g.fillRect(rand()*1024,rand()*512,1,1);
    }
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
  }
  const bodyMap=texture('body'), featherMap=texture('feather');
  const bodyMat=new THREE.MeshStandardMaterial({map:bodyMap,bumpMap:bodyMap,bumpScale:.035,roughness:.7,metalness:.18,side:THREE.DoubleSide});
  const featherMats=[0xffffff,0xc4d0d0,0xe3e9e5].map(color=>new THREE.MeshStandardMaterial({color,map:featherMap,bumpMap:featherMap,bumpScale:.024,roughness:.57,metalness:.22,side:THREE.DoubleSide}));
  const beakMat=new THREE.MeshStandardMaterial({color:0x282e2e,roughness:.42,metalness:.2});
  const eyeMat=new THREE.MeshPhysicalMaterial({color:0x090d0d,roughness:.12,clearcoat:1});
  const glintMat=new THREE.MeshBasicMaterial({color:0xb3c3b9});
  const raven=new THREE.Group(), placement=new THREE.Group();placement.add(raven);scene.add(placement);
  function add(geo,mat,parent) {const obj=new THREE.Mesh(geo,mat);parent.add(obj);return obj;}
  function oval(parent,mat,x,y,z,a,b,c) {
    const obj=add(new THREE.SphereGeometry(1,24,16),mat,parent);obj.position.set(x,y,z);obj.scale.set(a,b,c);return obj;
  }
  function bodyShape(rings,mat,parent) {
    const curve=(axis)=>new THREE.CatmullRomCurve3(rings.map(r=>new THREE.Vector3(r[0],r[axis],0)),false,'catmullrom',.45);
    const center=curve(1),rad=curve(2),width=curve(3),v=[],uv=[],idx=[],rows=48,cols=32;
    for(let i=0;i<=rows;i++) {
      const t=i/rows,c=center.getPoint(t),r=rad.getPoint(t).y,w=width.getPoint(t).y;
      for(let j=0;j<=cols;j++) {
        const a=j/cols*Math.PI*2;v.push(c.x,c.y+Math.cos(a)*r,Math.sin(a)*w);uv.push(t,j/cols);
        if(i&&j){const k=i*(cols+1)+j;idx.push(k,k-1,k-cols-1,k-1,k-cols-2,k-cols-1);}
      }
    }
    const geo=new THREE.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return add(geo,mat,parent);
  }
  bodyShape([[-.83,-.025,.025,.025],[-.65,-.01,.16,.17],[-.38,0,.26,.26],[-.04,.015,.33,.31],[.22,.075,.29,.26],[.4,.17,.245,.23],[.55,.18,.22,.21],[.66,.15,.13,.14]],bodyMat,raven);
  bodyShape([[.57,.14,.12,.15],[.71,.15,.105,.12],[.87,.12,.068,.075],[1.04,.055,.006,.008]],beakMat,raven);
  for(const s of [-1,1]) {
    oval(raven,eyeMat,.55,.235,s*.205,.064,.06,.035);
    oval(raven,glintMat,.57,.255,s*.233,.012,.012,.009);
  }
  function plume(parent,start,end,width,mat,arch=.035) {
    const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),dir=b.clone().sub(a).normalize();
    const across=new THREE.Vector3(-dir.z,0,dir.x).normalize();
    const v=[],uv=[],idx=[],length=14,cols=4;
    for(let i=0;i<=length;i++) {
      const t=i/length,mid=a.clone().lerp(b,t);
      const w=width*Math.pow(Math.max(0,Math.sin(Math.PI*(.025+t*.975))),.7)*(1-.18*t);
      mid.y+=Math.sin(t*Math.PI)*arch;
      for(let j=0;j<=cols;j++) {
        const u=j/cols*2-1,p=mid.clone().addScaledVector(across,u*w);
        p.y+=(1-u*u)*w*.16;v.push(p.x,p.y,p.z);uv.push(t,j/cols);
        if(i&&j){const k=i*(cols+1)+j;idx.push(k,k-1,k-cols-1,k-1,k-cols-2,k-cols-1);}
      }
    }
    const geo=new THREE.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return add(geo,mat,parent);
  }
  for(let i=-4;i<=4;i++) {
    plume(raven,[-.54,-.055,i*.025],[-1.42+Math.abs(i)*.055,-.035,i*.095],.075,featherMats[(i+6)%3],.025);
  }
  const wings=[];
  for(const s of [-1,1]) {
    const wing=new THREE.Group();wing.position.set(.03,.095,s*.17);raven.add(wing);
    const wrist=new THREE.Group();wrist.position.set(-.12,.025,s*.79);wing.add(wrist);
    wings.push({s,wing,wrist});
    plume(wing,[.12,.055,s*.025],[-.19,.035,s*.88],.31,bodyMat,.075);
    for(let i=0;i<9;i++) {
      const z=.06+i*.088;
      plume(wing,[-.05,.015-i*.001,s*z],[-.61-i*.023,-.035,s*(z+.11)],.093,featherMats[i%3]);
    }
    for(let i=0;i<10;i++) {
      const f=i/9;
      plume(wrist,[-.04-f*.31,.005,s*(f*.19)],[-.51-f*.55,-.035,s*(.42+Math.sin(f*Math.PI*.72)*.68)],.085,featherMats[(i+1)%3],.045);
    }
    for(let i=0;i<12;i++) {
      const z=.03+i*.069;
      plume(wing,[.09,.075,s*z],[-.34,.045,s*(z+.1)],.067,featherMats[(i+2)%3],.045);
    }
    for(let i=0;i<7;i++) {
      const f=i/6;
      plume(wrist,[.015,.045,s*f*.16],[-.4-f*.22,.025,s*(.2+f*.42)],.067,featherMats[i%3],.04);
    }
  }
  function tube(parent,points,r,mat) {
    return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),12,r,6,false),mat,parent);
  }
  for(const s of [-1,1]) {
    tube(raven,[[-.18,-.21,s*.13],[-.26,-.32,s*.13],[-.17,-.37,s*.13]],.022,beakMat);
    for(let i=-1;i<=1;i++)tube(raven,[[-.17,-.37,s*.13],[-.10,-.39,s*.13+i*.028],[-.08,-.42,s*.13+i*.032]],.009,beakMat);
  }
  let w=0,h=0;
  function resize(){w=innerWidth;h=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1:1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  addEventListener('resize',resize);resize();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let smooth=scrollY,px=0,py=0;
  addEventListener('pointermove',e=>{if(e.pointerType!=='touch'){px=e.clientX/w-.5;py=e.clientY/h-.5;}},{passive:true});
  let lastFrame=0;
  function render(time){
    requestAnimationFrame(render);
    if(mobile&&time-lastFrame<33)return;
    lastFrame=time;
    if(document.hidden||!document.body.classList.contains('realm-active'))return;
    const still=reduced.matches||document.body.classList.contains('world-still');
    smooth+=(scrollY-smooth)*.11; const momentum=still?0:Math.max(-1,Math.min(1,(scrollY-smooth)/180));
    const travel=smooth/(h*2.8),phase=travel*Math.PI*2,t=still?0:time*.001;
    const total=Math.max(1,document.documentElement.scrollHeight-h);
    const progress=Math.max(0,Math.min(1,smooth/total));
    // The camera follows the valley through real terrain. The raven travels
    // in world coordinates, so mountains and trees pass at different speeds.
    const z=55-progress*690+(still?0:Math.sin(t*.32)*1.25);
    const sway=still?0:Math.sin(t*1.35)*.19;
    camera.position.set(valleyX(z)-1.9+(still?0:px*.65+Math.sin(t*.41)*.22),valleyY(z)+5.6+(still?0:py*.35),z);
    camera.lookAt(valleyX(z-22)-.8,valleyY(z-22)+4.0,z-22); camera.rotateZ(-momentum*.045);
    placement.position.set(valleyX(z-11)+3.0+sway,valleyY(z-11)+5.1+(still?0:Math.sin(t*2)*.12),z-11);
    placement.scale.setScalar(Math.min(.83,w/h*.85));
    raven.rotation.set(-.035+(still?0:Math.sin(t*1.8)*.025),Math.PI/2-.47+Math.cos(phase*.5)*.12,-.045+Math.sin(phase)*.045);
    terrain.update(camera,t);
    const flap=still?0:Math.sin(t*6.2)*(.23+.09*Math.sin(t*1.1));
    wings.forEach(({s,wing,wrist})=>{wing.rotation.x=-s*flap;wrist.rotation.x=-s*flap*.35;wrist.rotation.y=s*flap*.12;});
    renderer.render(scene,camera);
    document.body.classList.add('terrain-3d-ready');
  }
  renderer.domElement.addEventListener('webglcontextlost',()=>document.body.classList.remove('raven-3d-ready','terrain-3d-ready'));
  document.body.classList.add('raven-3d-ready');requestAnimationFrame(render);
}




