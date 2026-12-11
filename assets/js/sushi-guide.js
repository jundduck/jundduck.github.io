// Salmon Sushi: original procedural Three.js mascot and viewport-grid navigator.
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
  const bubble = document.createElement('div');
  bubble.className = 'sushi-bubble';
  bubble.setAttribute('aria-hidden', 'true');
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
  document.body.append(trail, guide, bubble, toggle);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2.2, 2.2, 2.12, -2.12, .1, 40);
  camera.position.set(0, 3.2, 7);
  camera.lookAt(0, .85, 0);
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
  const fish = material(0xf67b62,.42), stripe = material(0xffcab0,.56);
  const ink = material(0x34252d,.35), pink = material(0xff9d9b);
  const sole = material(0xe76b56), shine = material(0xffffff,.3);
  function ell(parent, mat, p, s) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1,24,16), mat);
    m.position.set(...p); m.scale.set(...s); parent.add(m); return m;
  }
  // Rice cushion, visible grains and a salmon fillet with cream marbling.
  ell(body,rice,[0,.69,0],[1.06,.55,.70]);
  for(let i=0;i<38;i++){
    const a=i*2.399963, y=-.65+1.3*((i*13%38)/37), r=Math.sqrt(1-y*y);
    const g=ell(body,grain,[1.01*r*Math.cos(a),.69+.50*y,.68*r*Math.sin(a)],[.13,.071,.085]);
    g.rotation.y=a;
  }
  ell(body,fish,[0,1.21,0],[1.22,.32,.79]);
  for(let k=-2;k<=2;k++){
    const points=[];
    for(let j=0;j<=24;j++){
      const z=-.64+j*1.28/24, x=k*.34+.15*Math.sin(z*2.9)+.08*z;
      const q=1-(x/1.22)**2-(z/.79)**2;
      if(q>0) points.push(new THREE.Vector3(x,1.21+.325*Math.sqrt(q)+.018,z));
    }
    if(points.length>1){
      const curve=new THREE.CatmullRomCurve3(points);
      body.add(new THREE.Mesh(new THREE.TubeGeometry(curve,24,.031,8,false),stripe));
    }
  }
  const eyes=[];
  for(const s of [-1,1]){
    const eye=ell(body,ink,[s*.35,.79,.655],[.085,.112,.047]);
    eyes.push(eye);
    ell(eye,shine,[-.18,.28,.85],[.29,.26,.20]);
    ell(body,pink,[s*.53,.64,.59],[.105,.049,.027]);
  }
  const mouthCurve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.105,.65,.685),new THREE.Vector3(0,.53,.715),new THREE.Vector3(.105,.65,.685));
  body.add(new THREE.Mesh(new THREE.TubeGeometry(mouthCurve,16,.024,8,false),ink));
  const legs=[], arms=[];
  for(const s of [-1,1]){
    const leg=new THREE.Group(); leg.position.set(s*.44,.32,.04); root.add(leg);
    ell(leg,rice,[0,-.13,0],[.14,.23,.13]);
    ell(leg,sole,[0,-.27,.12],[.23,.14,.30]); legs.push(leg);
    const arm=new THREE.Group(); arm.position.set(s*.92,.78,.02); body.add(arm);
    ell(arm,rice,[s*.12,-.11,0],[.15,.27,.15]); arm.rotation.z=s*.45; arms.push(arm);
  }
  // Soft contact shadow, generated locally without image assets.
  const shadowCanvas=document.createElement('canvas'); shadowCanvas.width=shadowCanvas.height=64;
  const ctx=shadowCanvas.getContext('2d');
  const grad=ctx.createRadialGradient(32,32,3,32,32,31);
  grad.addColorStop(0,'rgba(35,22,30,.35)'); grad.addColorStop(1,'rgba(35,22,30,0)');
  ctx.fillStyle=grad; ctx.fillRect(0,0,64,64);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(2.9,1.65),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2; shadow.position.y=-.14; scene.add(shadow);

  const sections={
    news:'Fresh news from Junseok!',
    education:'Here is Junseok’s academic journey.',
    experience:'Explore research and work experience.',
    publications:'Research papers! Let’s explore.',
    competition:'Robots, challenges and competitions!',
    project:'From ideas to real-world projects.',
    honors:'A little celebration for these achievements!',
    scholarships:'Scholarships and academic support.',
    services:'Academic and community service.',
    profile:'Meet Junseok! Welcome to his website.'
  };
  const sectionSelector='.news,.education,.experience,.publications,.competition,.project,.honors,.scholarships,.services,.profile,.post-header';
  let enabled=true;
  try { enabled=localStorage.getItem('sushi-guide-enabled')!=='false'; } catch(_){}
  let pos=null, route=[], grid=null, cursor=null, activeSection=null, bubbleUntil=0;
  let lastInput=performance.now(), lastWander=0, waveAt=-10000, phase=0, yaw=0, distance=0;
  let last=performance.now(), lastPrint=0, hoverTimer=0, layoutTimer=0, dirty=true;
  const cell=18, halfX=55, halfY=53;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
  const visible=(r)=>r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight;
  function say(message,ms=3400){
    bubble.textContent=message; bubbleUntil=performance.now()+ms;
  }
  function clearTrail(){trail.replaceChildren();}
  function setEnabled(v){
    enabled=v; route=[]; clearTrail(); pos=null; dirty=true;
    try{localStorage.setItem('sushi-guide-enabled',String(v));}catch(_){}
    toggle.textContent=v?'Hide sushi':'Show sushi 🍣';
    toggle.setAttribute('aria-pressed',String(v));
    guide.hidden=!v; bubble.hidden=true;
    if(v){lastInput=performance.now();say('Hi! I’m Salmon Sushi 🍣');}
  }
  toggle.addEventListener('click',()=>setEnabled(!enabled));
  guide.addEventListener('click',()=>{
    lastInput=performance.now();waveAt=lastInput;
    say('Nice to meet you! 🍣',2800);
  });
  setEnabled(enabled);

  // Treat visible page content as obstacles, padded by the mascot footprint.
  function buildGrid(){
    const W=document.documentElement.clientWidth,H=innerHeight;
    const cols=Math.floor(W/cell),rows=Math.floor(H/cell);
    const obstacles=[];
    const nodes=document.querySelectorAll(
      '.container p,.container h1,.container h2,.container h3,.container h4,.container li,.container img,.container table,.container figure,.container blockquote,.container .profile,.container .social,.container iframe,.container video,.container pre,.container .btn, nav, footer, .sushi-toggle'
    );
    for(const n of nodes){
      const r=n.getBoundingClientRect();
      if(visible(r)) obstacles.push({l:r.left-halfX,t:r.top-halfY,r:r.right+halfX,b:r.bottom+halfY});
    }
    const blocked=new Uint8Array(cols*rows);
    const valid=p=>p.x>=halfX+4&&p.x<=W-halfX-4&&p.y>=halfY+4&&p.y<=H-halfY-4&&!obstacles.some(r=>p.x>r.l&&p.x<r.r&&p.y>r.t&&p.y<r.b);
    const point=i=>({x:(i%cols+.5)*cell,y:(Math.floor(i/cols)+.5)*cell});
    for(let i=0;i<blocked.length;i++) blocked[i]=valid(point(i))?0:1;
    grid={cols,rows,blocked,point,valid}; dirty=false;
  }
  function nearest(p){
    let best=-1,d=Infinity;
    for(let i=0;i<grid.blocked.length;i++){
      if(grid.blocked[i])continue;
      const q=dist(p,grid.point(i));
      if(q<d){d=q;best=i;}
    }
    return best;
  }
  function segmentFree(a,b){
    const n=Math.max(1,Math.ceil(dist(a,b)/5));
    for(let j=0;j<=n;j++){
      const t=j/n;
      if(!grid.valid({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}))return false;
    }
    return true;
  }
  // A* with eight-connected neighbors and no diagonal corner cutting.
  function findPath(from,to){
    const s=nearest(from),g=nearest(to);
    if(s<0||g<0)return [];
    const {cols,rows,blocked,point}=grid;
    if(!segmentFree(from,point(s)))return [];
    if(s===g)return [point(g)];
    const prev=new Int32Array(blocked.length).fill(-1),cost=new Float64Array(blocked.length).fill(Infinity);
    const closed=new Uint8Array(blocked.length),open=[{i:s,f:0}];cost[s]=0;
    while(open.length){
      let best=0;for(let j=1;j<open.length;j++)if(open[j].f<open[best].f)best=j;
      const i=open.splice(best,1)[0].i;
      if(closed[i])continue;closed[i]=1;
      if(i===g){
        const path=[];for(let k=g;k!==-1;k=prev[k])path.push(point(k));path.reverse();
        const result=[];let a=from,j=0;
        while(j<path.length){
          let k=path.length-1;while(k>j&&!segmentFree(a,path[k]))k--;
          if(!segmentFree(a,path[k]))return [];
          result.push(path[k]);a=path[k];j=k+1;
        }
        return result;
      }
      const x=i%cols,y=Math.floor(i/cols);
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(!dx&&!dy)continue;
        const X=x+dx,Y=y+dy;
        if(X<0||Y<0||X>=cols||Y>=rows)continue;
        const n=Y*cols+X;
        if(blocked[n]||closed[n]||(dx&&dy&&(blocked[y*cols+X]||blocked[Y*cols+x])))continue;
        const c=cost[i]+Math.hypot(dx,dy);
        if(c>=cost[n])continue;
        cost[n]=c;prev[n]=i;open.push({i:n,f:c+dist(point(n),point(g))/cell});
      }
    }
    return [];
  }
  function goal(p){
    if(!enabled||reduce.matches||compact())return;
    if(dirty||!grid)buildGrid();
    const n=nearest(p);if(n<0)return;
    if(!pos||!grid.valid(pos)){pos=grid.point(n);route=[];return;}
    route=findPath(pos,grid.point(n));
  }
  function sectionTarget(el){
    const r=el.getBoundingClientRect();
    const y=clamp(r.top+70,halfY+8,innerHeight-halfY-8);
    const right={x:r.right+halfX+14,y},left={x:r.left-halfX-14,y};
    return right.x<innerWidth-halfX?right:left;
  }
  function sectionMessage(el){
    if(el.matches('.post-header'))return sections.profile;
    const name=Object.keys(sections).find(k=>el.classList.contains(k));
    return sections[name]||'Explore Junseok’s research!';
  }
  document.addEventListener('pointermove',e=>{
    if(!enabled||compact()||reduce.matches||guide.contains(e.target)||toggle.contains(e.target))return;
    cursor={x:e.clientX,y:e.clientY};lastInput=performance.now();
    const el=e.target instanceof Element?e.target.closest(sectionSelector):null;
    if(el!==activeSection){
      activeSection=el;
      if(el)say(sectionMessage(el));
    }
    clearTimeout(hoverTimer);
    hoverTimer=setTimeout(()=>{
      if(!enabled||!cursor)return;
      goal(activeSection?sectionTarget(activeSection):{x:cursor.x,y:cursor.y+30});
    },240);
  },{passive:true});
  function onLayout(){
    dirty=true;route=[];clearTrail();
    clearTimeout(layoutTimer);
    layoutTimer=setTimeout(()=>{
      if(!enabled||compact())return;
      const candidates=[...document.querySelectorAll(sectionSelector)].filter(el=>visible(el.getBoundingClientRect()));
      const el=candidates.sort((a,b)=>Math.abs(a.getBoundingClientRect().top-innerHeight*.42)-Math.abs(b.getBoundingClientRect().top-innerHeight*.42))[0];
      goal(el?sectionTarget(el):{x:innerWidth-70,y:innerHeight*.55});
      if(el&&el!==activeSection){activeSection=el;say(sectionMessage(el));}
    },180);
  }
  addEventListener('scroll',onLayout,{passive:true});
  addEventListener('resize',onLayout,{passive:true});
  addEventListener('load',onLayout,{once:true});
  if(document.fonts)document.fonts.ready.then(onLayout);
  const observer=new ResizeObserver(onLayout);
  observer.observe(document.querySelector('.container')||document.body);
  function printPair(){
    const a=yaw,dx=Math.sin(a),dy=Math.cos(a);
    for(const s of [-1,1]){
      const p=document.createElement('i');p.className='sushi-print';
      p.style.left=(pos.x+s*dx*0+s*dy*9)+'px';
      p.style.top=(pos.y+25-s*dx*9)+'px';
      p.style.transform='translate(-50%,-50%) rotate('+(-a)+'rad)';
      trail.append(p);p.addEventListener('animationend',()=>p.remove(),{once:true});
    }
    while(trail.childElementCount>44)trail.firstElementChild.remove();
  }
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
    if(!enabled||document.hidden)return;
    const small=compact(),quiet=reduce.matches;
    if(dirty||!grid)buildGrid();
    if(small){
      route=[];pos={x:document.documentElement.clientWidth-48,y:innerHeight-100};
    }else if(!pos||!grid.valid(pos)){
      const n=nearest({x:innerWidth-68,y:innerHeight*.55});
      if(n<0){guide.hidden=true;bubble.hidden=true;return;}
      pos=grid.point(n);route=[];clearTrail();
    }
    guide.hidden=false;
    let moving=false;
    if(!small&&!quiet&&route.length){
      const p=route[0],d=dist(pos,p);
      if(!segmentFree(pos,p)){route=[];}
      else if(d<2){route.shift();}
      else{
        const step=Math.min(d,160*dt),dx=(p.x-pos.x)/d,dy=(p.y-pos.y)/d;
        pos={x:pos.x+dx*step,y:pos.y+dy*step};
        const target=Math.atan2(dx,dy),delta=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw));
        yaw+=delta*Math.min(1,dt*12);distance+=step;moving=true;
        if(distance-lastPrint>=26){lastPrint=distance;printPair();}
      }
    }
    const asleep=now-lastInput>45000;
    if(!quiet&&!small&&!moving&&!route.length&&!asleep&&now-lastInput>3500&&now-lastWander>6500){
      lastWander=now;
      goal({x:pos.x+(Math.random()-.5)*200,y:pos.y+(Math.random()-.5)*260});
    }
    if(!moving){const target=small?-.25:cursor?clamp((cursor.x-pos.x)/240,-.65,.65):-.25;yaw+=(target-yaw)*Math.min(1,dt*5);}
    phase+=dt*(moving?11:2);
    const hop=quiet?0:moving?Math.abs(Math.sin(phase))*.20:Math.sin(phase)*.018;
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
    eyes.forEach(e=>e.scale.y=.112*blink);
    shadow.scale.setScalar(1-hop*.8);
    guide.style.transform='translate('+Math.round(pos.x)+'px,'+Math.round(pos.y)+'px) translate(-50%,-50%)';
    bubble.hidden=now>bubbleUntil||asleep;
    if(!bubble.hidden){
      const bw=bubble.offsetWidth,bh=bubble.offsetHeight;
      const x=clamp(pos.x-bw/2,8,document.documentElement.clientWidth-bw-8);
      const y=Math.max(8,pos.y-(small?40:52)-bh-5);
      bubble.style.transform='translate('+x+'px,'+y+'px)';
    }
    renderer.render(scene,camera);
  }
  requestAnimationFrame(frame);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
else start();
