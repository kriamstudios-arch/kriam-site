import * as THREE from './three.module.js';

const mix=(a,b,t)=>a+(b-a)*t;
function hash(x,z){const v=Math.sin(x*127.1+z*311.7)*43758.5453;return (v-Math.floor(v))*2-1;}
function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j;
  const u=a*a*(3-2*a),v=b*b*(3-2*b);
  return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v);
}
export const valleyX=z=>5*Math.sin(z*.023)+2.5*Math.sin(z*.049+.5);
export const valleyY=z=>.85*Math.sin(z*.025)+.35*Math.sin(z*.071);
function ground(x,z){
  const d=Math.abs(x-valleyX(z));
  return valleyY(z)+noise(x*.075,z*.075)*.65+
    noise(x*.22,z*.22)*.17+Math.min(d/28,1)*noise(x*.037,z*.04)*2.1;
}

export function createTerrain(scene){
  const fog=new THREE.Color(0xb5b5b5);
  scene.background=fog;scene.fog=new THREE.FogExp2(fog,.034);
  const loader=new THREE.TextureLoader();
  function tile(path,srgb){
    const t=loader.load(path);t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;
  }
  const soil=tile('midia/terreno-cor.jpg',true),normal=tile('midia/terreno-normal.jpg',false);
  const land=new THREE.PlaneGeometry(230,850,innerWidth<700?90:145,innerWidth<700?270:400);
  land.rotateX(-Math.PI/2);land.translate(0,0,-330);
  const pos=land.attributes.position,uv=land.attributes.uv,colors=[];
  const low=new THREE.Color(0x424242),high=new THREE.Color(0x898989),c=new THREE.Color();
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),y=ground(x,z);pos.setY(i,y);uv.setXY(i,x/5,z/5);
    c.copy(low).lerp(high,Math.max(0,Math.min(1,.45+noise(x*.16,z*.16)*.35+noise(x*.045,z*.045)*.2)));
    colors.push(c.r,c.g,c.b);
  }
  land.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));land.computeVertexNormals();
  scene.add(new THREE.Mesh(land,new THREE.MeshStandardMaterial({map:soil,normalMap:normal,normalScale:new THREE.Vector2(.65,.65),vertexColors:true,roughness:.96})));

  let seed=381;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  // Bark texture, with long irregular fibres and fine cracks.
  const barkCanvas=document.createElement('canvas');barkCanvas.width=256;barkCanvas.height=512;
  const ctx=barkCanvas.getContext('2d');ctx.fillStyle='#777777';ctx.fillRect(0,0,256,512);
  for(let i=0;i<3200;i++){
    const x=random()*256,y=random()*512,len=8+random()*95,l=Math.round(32+random()*105);
    ctx.strokeStyle='rgba('+l+','+l+','+l+',.7)';ctx.lineWidth=.5+random()*2;
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+(random()-.5)*8,y+len*.5,x+(random()-.5)*5,y+len);ctx.stroke();
  }
  const bark=new THREE.CanvasTexture(barkCanvas);bark.colorSpace=THREE.SRGBColorSpace;bark.wrapS=bark.wrapT=THREE.RepeatWrapping;
  const barkMat=new THREE.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.12,color:0x999999,roughness:1});

  // Each tree is a set of tapered, curved segments with branching forks.
  function treeGeometry(){
    const verts=[],uvs=[],idx=[];
    function segment(a,b,ra,rb){
      const axis=new THREE.Vector3().subVectors(b,a).normalize();
      const side=new THREE.Vector3(1,0,0).cross(axis).normalize();
      if(side.lengthSq()<.1)side.set(0,0,1);
      const other=new THREE.Vector3().crossVectors(axis,side).normalize();
      const start=verts.length/3,n=5;
      for(let j=0;j<2;j++)for(let k=0;k<=n;k++){
        const angle=k/n*Math.PI*2,r=j?rb:ra,center=j?b:a;
        const v=center.clone().addScaledVector(side,Math.cos(angle)*r).addScaledVector(other,Math.sin(angle)*r);
        verts.push(v.x,v.y,v.z);uvs.push(k/n,j*1.6);
      }
      for(let k=0;k<n;k++){const a0=start+k,b0=start+n+1+k;idx.push(a0,b0,a0+1,a0+1,b0,b0+1);}
    }
    const V=(x,y,z)=>new THREE.Vector3(x,y,z);
    const trunk=[V(0,0,0)];
    let x=0,z=0;
    for(let i=1;i<=7;i++){x+=(random()-.5)*.045;z+=(random()-.5)*.045;trunk.push(V(x,i/7,z));}
    for(let i=0;i<7;i++)segment(trunk[i],trunk[i+1],.022*(1-i/8),.022*(1-(i+1)/8));
    for(let k=0;k<5;k++){
      const a=k*1.256+random()*.4;segment(V(Math.cos(a)*.075,-.012,Math.sin(a)*.075),V(0,.055,0),.006,.015);
    }
    for(let i=2;i<=6;i++){
      const count=2+(random()>.55?1:0);
      for(let j=0;j<count;j++){
        const ang=random()*Math.PI*2,spread=(.19-i*.015)*(.75+random()*.6);
        const a=trunk[i].clone(),b=a.clone().add(V(Math.cos(ang)*spread*.58,.06+random()*.05,Math.sin(ang)*spread*.58));
        const end=b.clone().add(V(Math.cos(ang+.25)*spread*.5,.07+random()*.07,Math.sin(ang+.25)*spread*.5));
        segment(a,b,.009*(1-i/10),.004);segment(b,end,.004,.001);
        for(const sign of [-1,1]){
          const tip=b.clone().add(V(Math.cos(ang+sign*.8)*spread*.48,.055+random()*.06,Math.sin(ang+sign*.8)*spread*.48));
          segment(b,tip,.0027,.0005);
        }
      }
    }
    const g=new THREE.BufferGeometry();g.setIndex(idx);
    g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.computeVertexNormals();return g;
  }
  const trees=[treeGeometry(),treeGeometry(),treeGeometry(),treeGeometry()];
  const dummy=new THREE.Object3D(),tint=new THREE.Color(),chunks=[];
  for(let chunk=0;chunk<18;chunk++){
    const groups=[[],[],[],[]];
    for(let i=0;i<245;i++){
      const z=88-chunk*45-random()*45,x=valleyX(z)+(random()-.5)*110;
      if(x>valleyX(z)-2.5&&x<valleyX(z)+5.5)continue;
      if(noise(x*.09,z*.09)<-.55&&random()<.7)continue;
      groups[Math.floor(random()*4)].push({x,z,y:ground(x,z),h:8+random()*15,angle:random()*6.28,shade:.52+random()*.43});
    }
    groups.forEach((items,k)=>{
      const mesh=new THREE.InstancedMesh(trees[k],barkMat,items.length);
      items.forEach((v,i)=>{
        dummy.position.set(v.x,v.y-.12,v.z);dummy.rotation.set(0,v.angle,0);
        dummy.scale.set(v.h*(.75+random()*.35),v.h,v.h*(.75+random()*.35));dummy.updateMatrix();
        mesh.setMatrixAt(i,dummy.matrix);tint.setRGB(v.shade,v.shade,v.shade);mesh.setColorAt(i,tint);
      });
      scene.add(mesh);chunks.push({mesh,z:65-chunk*45});
    });
  }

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
  const fir=firGeometry(),firMat=new THREE.MeshStandardMaterial({map:firTexture(),color:0x777777,alphaTest:.17,side:THREE.DoubleSide,roughness:1});
  for(let chunk=0;chunk<18;chunk++){
    const firs=new THREE.InstancedMesh(fir,firMat,45);let count=0;
    for(let i=0;i<45;i++){const z=88-chunk*45-random()*45,x=valleyX(z)+(random()-.5)*95;
      if(x>valleyX(z)-3&&x<valleyX(z)+6)continue;
      const h=7+random()*11;dummy.position.set(x,ground(x,z)-.1,z);dummy.rotation.set(0,random()*6.28,0);
      dummy.scale.set(h*(.8+random()*.35),h,h*(.8+random()*.35));dummy.updateMatrix();firs.setMatrixAt(count++,dummy.matrix);}
    firs.count=count;scene.add(firs);chunks.push({mesh:firs,z:65-chunk*45});
  }
  // Low ferns and reeds pass close to the camera.
  const grassV=[],grassI=[];
  for(let i=0;i<22;i++){
    const a=random()*6.28,x=Math.cos(a)*random()*.35,z=Math.sin(a)*random()*.35,h=.25+random()*.85,k=grassV.length/3;
    grassV.push(x-.025,0,z,x+.025,0,z,x*1.8,h,z*1.8);grassI.push(k,k+1,k+2);
  }
  const grassGeo=new THREE.BufferGeometry();grassGeo.setIndex(grassI);
  grassGeo.setAttribute('position',new THREE.Float32BufferAttribute(grassV,3));grassGeo.computeVertexNormals();
  const grassMat=new THREE.MeshStandardMaterial({color:0x555555,side:THREE.DoubleSide,roughness:1});
  for(let chunk=0;chunk<18;chunk++){
    const grass=new THREE.InstancedMesh(grassGeo,grassMat,230);
    for(let i=0;i<230;i++){
      const z=88-chunk*45-random()*45,x=valleyX(z)+(random()-.5)*45;
      dummy.position.set(x,ground(x,z)-.06,z);dummy.rotation.set(0,random()*6.28,0);
      const s=.45+random()*1.25;dummy.scale.set(s,s,s);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);
    }
    scene.add(grass);chunks.push({mesh:grass,z:65-chunk*45});
  }

  const mistCanvas=document.createElement('canvas');mistCanvas.width=256;mistCanvas.height=128;
  const mg=mistCanvas.getContext('2d');
  for(let i=0;i<100;i++){
    const x=random()*256,y=40+random()*45,r=14+random()*36,grad=mg.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,'rgba(200,200,200,.32)');grad.addColorStop(1,'rgba(200,200,200,0)');
    mg.fillStyle=grad;mg.fillRect(x-r,y-r,r*2,r*2);
  }
  const mistMap=new THREE.CanvasTexture(mistCanvas);mistMap.colorSpace=THREE.SRGBColorSpace;
  const mistMat=new THREE.SpriteMaterial({map:mistMap,transparent:true,opacity:.76,depthWrite:false});
  const wisps=[];
  for(let i=0;i<190;i++){
    const z=85-random()*800,x=valleyX(z)+(random()-.5)*70;
    const sprite=new THREE.Sprite(mistMat);sprite.position.set(x,valleyY(z)+.7+random()*5,z);
    sprite.scale.set(9+random()*20,1+random()*3,1);scene.add(sprite);
    wisps.push({sprite,x,phase:random()*6.28});
  }
  return {update(camera,time){chunks.forEach(({mesh,z})=>{mesh.visible=z<camera.position.z+65&&z>camera.position.z-145;});wisps.forEach(({sprite,x,phase})=>{sprite.position.x=x+Math.sin(time*.12+phase)*1.3;});}};
}



