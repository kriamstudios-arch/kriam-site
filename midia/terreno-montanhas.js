import * as THREE from './three.module.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>a+(b-a)*t;
function hash(x,z){const v=Math.sin(x*127.1+z*311.7)*43758.5453;return (v-Math.floor(v))*2-1;}
function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j;
  const u=a*a*(3-2*a),v=b*b*(3-2*b);
  return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v);
}
function fbm(x,z){let v=0,a=.55;for(let i=0;i<5;i++){v+=a*noise(x,z);x=x*2.03+17.1;z=z*2.03-9.2;a*=.48;}return v;}
export const valleyX=z=>7*Math.sin(z*.023)+3*Math.sin(z*.049+.5);
export const valleyY=z=>-2+1.3*Math.sin(z*.024)+.4*Math.sin(z*.063);
const riverX=z=>valleyX(z)-3.9+1.15*Math.sin(z*.087);
function ground(x,z){
  const d=Math.abs(x-valleyX(z)),edge=Math.max(0,d-(7+2*noise(z*.036,4)));
  const rise=Math.pow(1-Math.exp(-edge/23),1.25);
  const mass=29+20*fbm(x*.028,z*.026)+12*(1-Math.abs(noise(x*.055+5,z*.039)));
  const detail=fbm(x*.14,z*.14)*(.4+rise*5.4) + rise*3.2*(1-Math.abs(noise(x*.21,z*.18)));
  const river=Math.pow(clamp(1-Math.abs(x-riverX(z))/2.15),.75)*1.25;
  return valleyY(z)+rise*mass+detail-river;
}

export function createTerrain(scene){
  const fogColor=new THREE.Color(0xb9c0bd);
  scene.background=fogColor;scene.fog=new THREE.FogExp2(fogColor,.014);
  const loader=new THREE.TextureLoader();
  function tile(url,space){
    const tex=loader.load(url);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.anisotropy=4; if(space)tex.colorSpace=THREE.SRGBColorSpace;return tex;
  }
  const colorMap=tile('midia/terreno-cor.jpg',true),normalMap=tile('midia/terreno-normal.jpg',false);
  const nx=innerWidth<700?112:190,nz=innerWidth<700?310:500;
  const land=new THREE.PlaneGeometry(270,850,nx,nz);
  land.rotateX(-Math.PI/2);land.translate(0,0,-330);
  const p=land.attributes.position,uv=land.attributes.uv,colors=[];
  const low=new THREE.Color(0x768178),high=new THREE.Color(0xb3b4ae),shade=new THREE.Color();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=ground(x,z);p.setY(i,y);
    uv.setXY(i,x/9,z/9);
    const altitude=clamp((y+1)/27),variation=fbm(x*.09,z*.09)*.15;
    shade.copy(low).lerp(high,clamp(altitude+variation));
    const occlusion=.82+.16*noise(x*.22,z*.22)+.1*noise(x*.071,z*.071);
    colors.push(shade.r*occlusion,shade.g*occlusion,shade.b*occlusion);
  }
  land.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));land.computeVertexNormals();
  const terrain=new THREE.Mesh(land,new THREE.MeshStandardMaterial({map:colorMap,normalMap,normalScale:new THREE.Vector2(.7,.7),vertexColors:true,roughness:.94}));
  scene.add(terrain);

  // A continuous river follows the carved valley floor.
  const rv=[],ru=[],ri=[];
  for(let i=0;i<=600;i++){
    const z=88-i*1.35,x=riverX(z),width=.92+.18*Math.sin(z*.19)+.10*Math.sin(z*.61);
    rv.push(x-width,valleyY(z)-.31,z,x+width,valleyY(z)-.31,z);
    ru.push(0,z*.19,1,z*.19);
    if(i<600){const k=i*2;ri.push(k,k+1,k+2,k+1,k+3,k+2);}
  }
  const riverGeo=new THREE.BufferGeometry();riverGeo.setIndex(ri);
  riverGeo.setAttribute('position',new THREE.Float32BufferAttribute(rv,3));
  riverGeo.setAttribute('uv',new THREE.Float32BufferAttribute(ru,2));riverGeo.computeVertexNormals();
  const waterNormal=tile('midia/terreno-normal.jpg',false);
  const waterCanvas=document.createElement("canvas");waterCanvas.width=256;waterCanvas.height=512;
  const wg=waterCanvas.getContext("2d");wg.fillStyle="#526763";wg.fillRect(0,0,256,512);let ws=318;
  const wr=()=>{ws=(ws*1664525+1013904223)>>>0;return ws/4294967296;};
  for(let i=0;i<3800;i++){const x=wr()*256,y=wr()*512,l=2+wr()*25;wg.strokeStyle=wr()<.53?"rgba(183,195,181,.18)":"rgba(24,46,43,.18)";wg.lineWidth=.5+wr();wg.beginPath();wg.moveTo(x,y);wg.quadraticCurveTo(x+l*.5,y-1,x+l,y);wg.stroke();}
  const waterColor=new THREE.CanvasTexture(waterCanvas);waterColor.colorSpace=THREE.SRGBColorSpace;waterColor.wrapS=waterColor.wrapT=THREE.RepeatWrapping;
  const water=new THREE.Mesh(riverGeo,new THREE.MeshStandardMaterial({map:waterColor,normalMap:waterNormal,normalScale:new THREE.Vector2(.55,.55),roughness:.23,metalness:.42,side:THREE.DoubleSide}));
  scene.add(water);

  function firTexture(){
    const c=document.createElement("canvas");c.width=256;c.height=512;const g=c.getContext("2d");let seed=29;
    const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    function line(x,y,xx,yy,col,w){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.stroke();}
    line(128,502,128,12,"#57554b",5);
    for(let tier=0;tier<24;tier++){const y=25+tier*18,span=y/460*108*(.84+rnd()*.16);
      for(const sign of [-1,1]){const ex=128+sign*span,ey=y+13+rnd()*14;line(128,y,ex,ey,"#555b4d",1.8);
        for(let j=0;j<20;j++){const f=j/20,x=128+sign*span*f,yy=y+(ey-y)*f,len=(3+span*.12)*(1-f*.53);
          for(let k=0;k<4;k++){const l=65+rnd()*49,dx=sign*len*(.3+rnd()*.8);
            line(x,yy,x+dx,yy-len*(.35+rnd()*.85)+k*2,"rgb("+Math.round(l*.91)+","+Math.round(l*1.04)+","+Math.round(l*.90)+")",1.8+rnd()*1.8);}}}}
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;}
  function firGeometry(){const v=[],uv=[],idx=[];for(let i=0;i<4;i++){const a=i*Math.PI/4,x=Math.cos(a)*.31,z=Math.sin(a)*.31,k=i*4;
    v.push(-x,0,-z,x,0,z,-x,1.08,-z,x,1.08,z);uv.push(0,0,1,0,0,1,1,1);idx.push(k,k+1,k+2,k+1,k+3,k+2);}
    const g=new THREE.BufferGeometry();g.setIndex(idx);g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;}
  const fir=firGeometry(),firMat=new THREE.MeshStandardMaterial({map:firTexture(),color:0xbfc6b8,alphaTest:.17,side:THREE.DoubleSide,roughness:1});
  const trunkGeo=new THREE.CylinderGeometry(.025,.045,.36,5),trunkMat=new THREE.MeshStandardMaterial({color:0x4d5148,roughness:1});
  const dummy=new THREE.Object3D(),color=new THREE.Color();let seed=173;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let chunk=0;chunk<18;chunk++){
    const trees=[],z0=85-chunk*45;
    for(let i=0;i<580;i++){
      const z=z0-random()*45,x=valleyX(z)+(random()-.5)*95,y=ground(x,z);
      if(Math.abs(x-riverX(z))<2.8||y>18||Math.abs(x-valleyX(z))<1.6)continue;
      const density=noise(x*.13,z*.13);if(density<-.42&&random()<.8)continue;
      const size=(1.1+random()*2.2)*(1-clamp(y/45)*.55);
      trees.push({x,y,z,size,angle:random()*Math.PI*2,tint:.68+random()*.3});
    }
    const crown=new THREE.InstancedMesh(fir,firMat,trees.length),trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,trees.length);
    trees.forEach((v,i)=>{
      dummy.position.set(v.x,v.y-.08,v.z);dummy.rotation.set(0,v.angle,0);dummy.scale.set(v.size,v.size,v.size);dummy.updateMatrix();
      crown.setMatrixAt(i,dummy.matrix);color.setRGB(v.tint,v.tint,v.tint);crown.setColorAt(i,color);
      dummy.position.y=v.y+v.size*.16;dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);
    });
    scene.add(crown,trunks);
  }

  const rockGeo=new THREE.IcosahedronGeometry(1,3),rp=rockGeo.attributes.position;
  for(let i=0;i<rp.count;i++){const x=rp.getX(i),y=rp.getY(i),z=rp.getZ(i),f=1+.22*noise(x*5+z*2,y*5+z*3);rp.setXYZ(i,x*f,y*f,z*f);}rockGeo.computeVertexNormals();
  const rockMat=new THREE.MeshStandardMaterial({map:colorMap,normalMap,color:0xa4a59e,roughness:.98,flatShading:false});
  for(let chunk=0;chunk<18;chunk++){const rocks=[];for(let i=0;i<105;i++){const z=85-chunk*45-random()*45,bank=random()<.42;
    const x=bank?riverX(z)+(random()-.5)*5:valleyX(z)+(random()<.5?-1:1)*(9+random()*52),y=ground(x,z),size=bank?.12+random()*.65:0.45+random()*1.25;rocks.push({x,y,z,size,bank});}
    const mesh=new THREE.InstancedMesh(rockGeo,rockMat,rocks.length);rocks.forEach((v,i)=>{dummy.position.set(v.x,v.y-(v.bank?.10:v.size*.83),v.z);
    dummy.rotation.set(random()*.4,random()*6.28,random()*.3);dummy.scale.set(v.size*(.8+random()),v.size*(v.bank?.62:1.4),v.size*(.7+random()));dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});scene.add(mesh);}
  const mistCanvas=document.createElement("canvas");mistCanvas.width=256;mistCanvas.height=128;
  const mg=mistCanvas.getContext("2d");
  for(let i=0;i<95;i++){const x=random()*256,y=35+random()*58,r=10+random()*34;
    const grad=mg.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,"rgba(207,215,207,.12)");grad.addColorStop(1,"rgba(207,215,207,0)");mg.fillStyle=grad;mg.fillRect(x-r,y-r,r*2,r*2);}
  const mistMap=new THREE.CanvasTexture(mistCanvas);mistMap.colorSpace=THREE.SRGBColorSpace;
  const mistMat=new THREE.SpriteMaterial({map:mistMap,transparent:true,opacity:.32,depthWrite:false});
  const wisps=[];
  for(let i=0;i<70;i++){const z=65-random()*760,side=random()<.5?-1:1,x=valleyX(z)+side*(9+random()*42);
    const sprite=new THREE.Sprite(mistMat);sprite.position.set(x,valleyY(z)+9+random()*21,z);sprite.scale.set(12+random()*25,2+random()*5,1);
    scene.add(sprite);wisps.push({sprite,x,phase:random()*6.28});}
  // A soft clouded sky with a bright horizon gives the valley distance.
  const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{},vertexShader:`
    varying vec3 vWorld;
    void main(){vec4 p=modelMatrix*vec4(position,1.0);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
  `,fragmentShader:`
    varying vec3 vWorld;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
    void main(){
      vec3 d=normalize(vWorld-cameraPosition);
      vec3 horizon=vec3(.49,.53,.51),zenith=vec3(.16,.22,.25);
      vec3 col=mix(horizon,zenith,smoothstep(.03,.85,d.y));
      vec2 p=d.xz/max(.22,d.y+.30)*2.1;
      float c=n(p)*.55+n(p*2.1+4.)*.27+n(p*4.3-7.)*.13+n(p*8.6)*.05;
      col=mix(col,vec3(.71,.73,.68),smoothstep(.48,.79,c)*smoothstep(.02,.35,d.y)*.65);
      float sun=pow(max(0.,dot(d,normalize(vec3(.32,.43,-1.)))),40.);
      col+=vec3(.26,.24,.19)*sun;
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `});
  const sky=new THREE.Mesh(new THREE.SphereGeometry(380,32,16),skyMat);sky.renderOrder=-10;scene.add(sky);
  return {update(camera,time){sky.position.copy(camera.position);waterNormal.offset.y=time*.012;wisps.forEach(({sprite,x,phase})=>{sprite.position.x=x+Math.sin(time*.12+phase)*1.2;});}};
}
