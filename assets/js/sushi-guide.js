// Salmon Sushi: original procedural Three.js mascot and real-time cursor navigator.
// Inspired by the idea of interactive academic website guides, not by copied code.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

function start() {
  if (document.querySelector('.sushi-guide')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(hover: none)');
  const compact = () => innerWidth < 900 || touch.matches;
  const guide = document.createElement('button');
  guide.type = 'button';
  guide.className = 'sushi-guide';
  guide.setAttribute('aria-label', 'Say hello to Salmon Sushi');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'sushi-toggle';
  const trail = document.createElement('div');
  trail.className = 'sushi-trail';
  trail.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  guide.append(canvas);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  } catch (_) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.setSize(108, 104, false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.append(trail, guide, toggle);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2.2, 2.2, 2.12, -2.12, .1, 40);
  camera.position.set(0, 4.8, 7);
  camera.lookAt(0, .78, 0);
  scene.add(new THREE.HemisphereLight(0xfff8ef, 0x9b94a7, 2.0));
  const key = new THREE.DirectionalLight(0xffe4d4, 2.4);
  key.position.set(-3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc6e9ff, 1.1);
  rim.position.set(4, 3, -5); scene.add(rim);
  const root = new THREE.Group();
  scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const material = (color, roughness=.72) => new THREE.MeshStandardMaterial({color, roughness});
  const rice = material(0xfff4df), grain = material(0xfff9ed);
  const fish = material(0xffffff,.34);
  const ink = material(0x34252d,.35), pink = material(0xff9d9b);
  const sole = material(0xf5ead7), shine = material(0xffffff,.3);
  function ell(parent, mat, p, s) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1,24,16), mat);
    m.position.set(...p); m.scale.set(...s); parent.add(m); return m;
  }
  // A compact oblong shari with individual short-grain rice kernels.
  ell(body,rice,[0,.62,0],[1.10,.46,.65]);
  let seed=137;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const riceGeo=new THREE.SphereGeometry(1,12,8);
  for(let i=0;i<124;i++){
    const a=i*2.399963, h=-.89+1.78*((i+.5)/124), r=Math.sqrt(1-h*h);
    const x=1.06*r*Math.cos(a), y=.62+.43*h, z=.63*r*Math.sin(a);
    if(z>.40&&Math.abs(x)<.56&&y>.45&&y<.87)continue; // keep its tiny face legible
    const kernel=new THREE.Mesh(riceGeo,grain);
    kernel.position.set(x,y,z);
    kernel.scale.set(.09+rand()*.06,.045+rand()*.02,.065+rand()*.025);
    kernel.rotation.set(rand()*.65,a,rand()*1.5-.75);
    body.add(kernel);
  }

  // Hand-cut salmon nigiri: a long, flat slice that drapes over the shari.
  // Texture follows the surface UVs, including the folds at the ends.
  const texCanvas=document.createElement('canvas');
  texCanvas.width=512;texCanvas.height=256;
  const tc=texCanvas.getContext('2d');
  const salmon=tc.createLinearGradient(0,0,0,256);
  salmon.addColorStop(0,'#ee8868');salmon.addColorStop(.22,'#fa906e');
  salmon.addColorStop(.58,'#ef7555');salmon.addColorStop(1,'#df694d');
  tc.fillStyle=salmon;tc.fillRect(0,0,512,256);
  for(let i=0;i<3800;i++){
    tc.fillStyle=rand()>.5?'rgba(255,202,150,.10)':'rgba(153,50,30,.07)';
    tc.fillRect(rand()*512,rand()*256,.5+rand()*4,.5+rand()*1.2);
  }
  for(let k=-2;k<8;k++){
    const base=k*94+18;
    function band(offset,width,color){
      tc.beginPath();
      for(let y=-12;y<=268;y+=3){
        const x=base+offset+.30*y+10*Math.sin(y/43+k*.3)+3*Math.sin(y/15+k);
        if(y===-12)tc.moveTo(x,y);else tc.lineTo(x,y);
      }
      tc.lineCap='round';tc.lineWidth=width;tc.strokeStyle=color;tc.stroke();
    }
    band(-2,18,'rgba(255,161,120,.70)');
    band(0,9,'rgba(255,221,190,.97)');
    band(13,2,'rgba(255,193,151,.65)');
  }
  const salmonTex=new THREE.CanvasTexture(texCanvas);
  salmonTex.colorSpace=THREE.SRGBColorSpace;
  salmonTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  fish.map=salmonTex;fish.side=THREE.DoubleSide;

  const N=40,M=18,verts=[],uv=[],idx=[];
  function fillet(u,v,lower){
    const end=Math.abs(u);
    const taper=Math.sqrt(Math.max(.08,1-.91*Math.pow(end,10)));
    const x=1.49*u+.026*Math.sin(v*3+u*6);
    const z=.76*taper*v+.025*Math.sin(u*4);
    const y=1.23+.095*(1-u*u)-.43*Math.pow(end,5)-.16*Math.pow(Math.abs(v),3)+.018*Math.sin(u*7+v*3);
    return [x,y-(lower?.17:0),z];
  }
  function vertex(u,v,lower){
    const id=verts.length/3;verts.push(...fillet(u,v,lower));uv.push((u+1)/2,(v+1)/2);return id;
  }
  const stride=M+1,layer=(N+1)*stride;
  for(const lower of [false,true]){
    const off=lower?layer:0;
    for(let i=0;i<=N;i++)for(let j=0;j<=M;j++)vertex(-1+2*i/N,-1+2*j/M,lower);
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){
      const a=off+i*stride+j,b=a+stride,c=a+1,d=b+1;
      if(lower)idx.push(a,b,c,b,d,c);else idx.push(a,c,b,b,c,d);
    }
  }
  const edge=[];
  for(let i=0;i<=N;i++)edge.push(i*stride);
  for(let j=1;j<=M;j++)edge.push(N*stride+j);
  for(let i=N-1;i>=0;i--)edge.push(i*stride+M);
  for(let j=M-1;j>0;j--)edge.push(j);
  for(let i=0;i<edge.length;i++){
    const a=edge[i],b=edge[(i+1)%edge.length];
    idx.push(a,b,a+layer,b,b+layer,a+layer);
  }
  const salmonGeo=new THREE.BufferGeometry();
  salmonGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  salmonGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  salmonGeo.setIndex(idx);salmonGeo.computeVertexNormals();
  body.add(new THREE.Mesh(salmonGeo,fish));

  const eyes=[];
  for(const s of [-1,1]){
    const eye=ell(body,ink,[s*.32,.67,.606],[.072,.087,.040]);
    eyes.push(eye);
    ell(eye,shine,[-.18,.28,.85],[.29,.26,.20]);
    ell(body,pink,[s*.50,.56,.585],[.083,.039,.025]);
  }
  const mouthCurve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.075,.55,.65),new THREE.Vector3(0,.49,.66),new THREE.Vector3(.075,.55,.65));
  body.add(new THREE.Mesh(new THREE.TubeGeometry(mouthCurve,16,.018,8,false),ink));
  const legs=[], arms=[];
  for(const s of [-1,1]){
    const leg=new THREE.Group(); leg.position.set(s*.44,.23,.04); root.add(leg);
    ell(leg,rice,[0,-.08,0],[.11,.14,.105]);
    ell(leg,sole,[0,-.14,.10],[.16,.095,.20]); legs.push(leg);
    const arm=new THREE.Group(); arm.position.set(s*.96,.56,.02); body.add(arm);
    ell(arm,rice,[s*.09,-.07,0],[.11,.18,.11]); arm.rotation.z=s*.45; arms.push(arm);
  }
  // Soft contact shadow, generated locally without image assets.
  const shadowCanvas=document.createElement('canvas'); shadowCanvas.width=shadowCanvas.height=64;
  const ctx=shadowCanvas.getContext('2d');
  const grad=ctx.createRadialGradient(32,32,3,32,32,31);
  grad.addColorStop(0,'rgba(35,22,30,.35)'); grad.addColorStop(1,'rgba(35,22,30,0)');
  ctx.fillStyle=grad; ctx.fillRect(0,0,64,64);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(2.9,1.65),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2; shadow.position.y=-.14; scene.add(shadow);

  let enabled=true;
  try { enabled=localStorage.getItem('sushi-guide-enabled')!=='false'; } catch(_){}
  let rightDrag=null, pos=null, cursor=null, target=null, waveAt=-10000, phase=0, yaw=0, distance=0;
  let lastInput=performance.now(), last=performance.now(), lastPrint=0, clickAt=-10000;
  const halfX=55,halfY=53;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
  function clearTrail(){trail.replaceChildren();}
  function bounded(p){
    const w=document.documentElement.clientWidth,h=innerHeight;
    return {x:clamp(p.x,Math.min(halfX,w/2),Math.max(w-halfX,w/2)),
            y:clamp(p.y,Math.min(halfY,h/2),Math.max(h-halfY,h/2))};
  }
  // Latest destination always replaces the previous one. No queued waypoints.
  function aim(p){
    cursor={x:p.x,y:p.y};
    target=bounded(p);
    lastInput=performance.now();
    clickAt=lastInput;
  }
  function advance(p,t,dt,boost){
    const d=dist(p,t);
    if(d<.5)return {x:t.x,y:t.y,dx:0,dy:0,step:0};
    const dx=(t.x-p.x)/d,dy=(t.y-p.y)/d;
    // Distance-based speed, without slow acceleration or waiting for a previous goal.
    const speed=boost?clamp(d*8,650,1500):clamp(d*7,440,1250);
    const step=Math.min(d,speed*dt);
    return {x:p.x+dx*step,y:p.y+dy*step,dx,dy,step};
  }
  function setEnabled(v){
    enabled=v;rightDrag=null;target=null;cursor=null;clearTrail();pos=null;
    try{localStorage.setItem('sushi-guide-enabled',String(v));}catch(_){}
    toggle.textContent=v?'Hide sushi':'Show sushi 🍣';
    toggle.setAttribute('aria-pressed',String(v));
    guide.hidden=!v;
    if(v)lastInput=performance.now();
  }
  toggle.addEventListener('click',()=>setEnabled(!enabled));
  guide.addEventListener('click',()=>{lastInput=performance.now();waveAt=lastInput;});
  setEnabled(enabled);
  function canNavigate(){return enabled&&!compact()&&!reduce.matches;}
  const nativeControl='a,button,input,textarea,select,label,summary,[contenteditable],[role="button"]';
  // Right-button state is tracked across pointer events, including chorded buttons.
  function updateRightDrag(e){
    if(rightDrag!==e.pointerId)return;
    if(!canNavigate()||!(e.buttons&2)){rightDrag=null;return;}
    aim({x:e.clientX,y:e.clientY});
  }
  document.addEventListener('pointerdown',e=>{
    if(!canNavigate()||e.pointerType==='touch'||(e.button!==0&&e.button!==2))return;
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||toggle.contains(e.target))return;
    const el=e.target instanceof Element?e.target:null;
    if(!el||el.closest(nativeControl))return;
    const p={x:e.clientX,y:e.clientY};
    if(e.button===2)rightDrag=e.pointerId;
    if(e.button===0&&pos&&dist(pos,p)<27)waveAt=performance.now();
    aim(p);
  },{passive:true});
  document.addEventListener('pointermove',updateRightDrag,{passive:true});
  document.addEventListener('pointerup',e=>{
    if(rightDrag===e.pointerId&&!(e.buttons&2)){
      // Keep the last commanded destination after release.
      rightDrag=null;
    }
  },{passive:true});
  document.addEventListener('pointercancel',e=>{
    if(rightDrag===e.pointerId)rightDrag=null;
  },{passive:true});
  addEventListener('blur',()=>{rightDrag=null;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)rightDrag=null;});
  document.addEventListener('contextmenu',e=>{
    if(!canNavigate()||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey)return;
    const el=e.target instanceof Element?e.target:null;
    if(rightDrag!==null){
      // Suppress the browser menu without overwriting the latest drag target.
      e.preventDefault();return;
    }
    if(!el||el.closest(nativeControl))return;
    e.preventDefault();
    // Pointerdown already handled the move; contextmenu may fire on release.
  });
  addEventListener('scroll',()=>{clearTrail();},{passive:true});
  addEventListener('resize',()=>{
    if(pos)pos=bounded(pos);
    if(target)target=bounded(target);
    clearTrail();
  },{passive:true});
  // Instead of footprints, leave little soy-sauce drops and wasabi dollops.
  let garnishCount=0;
  function leaveCondiment(dx,dy){
    const n=++garnishCount, wasabi=n%4===0;
    const x=pos.x-dx*26, y=pos.y-dy*26+14;
    const el=document.createElement('i');
    el.className='sushi-condiment '+(wasabi?'sushi-wasabi':'sushi-soy');
    el.style.left=x+'px';el.style.top=y+'px';
    el.style.transform='translate(-50%,-50%) rotate('+Math.atan2(dy,dx)+'rad)';
    trail.append(el);
    el.addEventListener('animationend',()=>el.remove(),{once:true});
    if(!wasabi&&n%3===0){
      const drop=document.createElement('i');drop.className='sushi-condiment sushi-soy sushi-soy-small';
      drop.style.left=(x-dy*8-dx*5)+'px';drop.style.top=(y+dx*8-dy*5)+'px';
      trail.append(drop);drop.addEventListener('animationend',()=>drop.remove(),{once:true});
    }
    while(trail.childElementCount>32)trail.firstElementChild.remove();
  }
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
    if(!enabled||document.hidden)return;
    const small=compact(),quiet=reduce.matches;
    if(small){
      pos={x:document.documentElement.clientWidth-48,y:innerHeight-100};
    }else if(!pos){
      pos=bounded({x:document.documentElement.clientWidth-68,y:innerHeight*.55});
    }
    guide.hidden=false;
    let moving=false;
    if(!small&&!quiet&&target){
      const next=advance(pos,target,dt,now-clickAt<500);
      pos={x:next.x,y:next.y};
      if(dist(pos,target)<.5){pos={x:target.x,y:target.y};target=null;}
      if(next.step>0){
        const heading=Math.atan2(next.dx,next.dy),delta=Math.atan2(Math.sin(heading-yaw),Math.cos(heading-yaw));
        yaw+=delta*Math.min(1,dt*24);
        distance+=next.step;moving=true;
        if(distance-lastPrint>=34){lastPrint=distance;leaveCondiment(next.dx,next.dy);}
      }
    }
    const asleep=now-lastInput>45000;
    if(!moving){const target=small?-.40:cursor?clamp((cursor.x-pos.x)/240-.25,-.70,.55):-.42;yaw+=(target-yaw)*Math.min(1,dt*5);}
    phase+=dt*(moving?17:2);
    const hop=quiet?0:moving?Math.abs(Math.sin(phase))*.24:Math.sin(phase)*.018;
    const swing=quiet||!moving?0:Math.sin(phase)*.60;
    root.rotation.y=yaw;
    root.position.y=hop;
    body.rotation.z=quiet?0: moving?Math.sin(phase)*.055:asleep?.07:0;
    body.scale.y=quiet?1:asleep?.92:1+(moving?Math.cos(phase*2)*.035:Math.sin(phase)*.015);
    legs[0].rotation.x=swing;legs[1].rotation.x=-swing;
    arms[0].rotation.x=-swing*.6;arms[1].rotation.x=swing*.6;
    const waving=now-waveAt<1300&&!quiet;
    arms[1].rotation.z=waving?.9+Math.sin((now-waveAt)/80)*.55:.45;
    arms[0].rotation.z=-.45;
    const blink=asleep?.12:quiet?1:now%4300<125?.13:1;
    eyes.forEach(e=>e.scale.y=.087*blink);
    shadow.scale.setScalar(1-hop*.8);
    guide.style.transform='translate('+Math.round(pos.x)+'px,'+Math.round(pos.y)+'px) translate(-50%,-50%)';
    renderer.render(scene,camera);
  }
  requestAnimationFrame(frame);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
else start();
