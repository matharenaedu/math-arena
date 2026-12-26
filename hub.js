/* Math Arena Kids — original village, projected 3-D spatial scene / billboard art.
   Independent from the side-scrolling phase engine. No external dependencies. */
(()=>{
"use strict";
const el=id=>document.getElementById(id);
const canvas=el("hubCanvas"),g=canvas.getContext("2d",{alpha:false});
// Make the contextual action a real button, including on older installations
// whose hubNear element was originally a non-interactive visual notice.
let nearButton=el("hubNear");
if(nearButton.tagName!=="BUTTON"){
 const replacement=document.createElement("button");
 replacement.id="hubNear";replacement.className="hub-near";replacement.hidden=true;
 nearButton.replaceWith(replacement);nearButton=replacement;
}
nearButton.type="button";
Object.assign(nearButton.style,{pointerEvents:"auto",cursor:"pointer",zIndex:"3",minHeight:"44px",transform:"translateX(-50%)"});

let W=1280,F=780;const H=720,CY=418,angle=28*Math.PI/180,cs=Math.cos(angle),sn=Math.sin(angle);
function resizeHub(){if(el("hub").hidden)return;W=window.MathArenaDisplay.fit(canvas,H);F=Math.min(780,Math.max(390,W*.68))}
window.addEventListener("resize",resizeHub);window.addEventListener("arenaresize",resizeHub);window.visualViewport?.addEventListener("resize",resizeHub);
const bounds={minX:-12,maxX:12,minZ:1.1,maxZ:22};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const portal=[
 {kind:"portal",world:0,x:-7.8,z:17.8,entry:{x:-7.8,z:15.9},asset:2,height:5.0,label:"Floresta",color:"#3c8f4e"},
 {kind:"portal",world:1,x:7.8,z:17.8,entry:{x:7.8,z:15.9},asset:3,height:5.0,label:"Lago",color:"#277dba"}
];
const guide={kind:"guide",x:-1.95,z:8.7,entry:{x:-1.95,z:7.55},label:"Guia"};
const stars=[
 {id:0,x:-2.4,z:3.3},{id:1,x:2.4,z:5.5},{id:2,x:-4.8,z:10.8},{id:3,x:4.8,z:10.8},{id:4,x:-7.8,z:14.7},{id:5,x:7.8,z:14.7}
];
const props=[
 {asset:1,x:-6.6,z:5.0,height:4.9,r:1.6},{asset:1,x:6.8,z:6.0,height:4.7,r:1.6},
 {asset:4,x:.2,z:19.8,height:4.6,r:1.7},
 {asset:0,x:-11.6,z:3.6,height:6.1,r:1.0},{asset:0,x:11.4,z:3.9,height:6.4,r:1},
 {asset:0,x:-11.2,z:9.8,height:6.3,r:1.0},{asset:0,x:11.3,z:11.0,height:6.1,r:1.0},
 {asset:0,x:-11.6,z:15.6,height:6.4,r:.95},{asset:0,x:11.5,z:16.0,height:6.7,r:.95},
 {asset:0,x:-11.2,z:21.8,height:6.8,r:1},{asset:0,x:-6.6,z:23.2,height:6.6,r:0},{asset:0,x:6.4,z:23.3,height:6.5,r:0},{asset:0,x:11.5,z:22.4,height:6.6,r:1},
 {asset:0,x:-17,z:14,height:7.3,r:0},{asset:0,x:17,z:14.5,height:7.1,r:0},{asset:0,x:-17.8,z:24,height:7.3,r:0},{asset:0,x:17.5,z:25,height:7.3,r:0},
 {asset:0,x:-13,z:32,height:6.6,r:0},{asset:0,x:-6.7,z:32.5,height:6.1,r:0},{asset:0,x:0,z:34,height:6.7,r:0},{asset:0,x:6.8,z:32,height:6.2,r:0},{asset:0,x:13.2,z:32.4,height:6.4,r:0},
 {asset:5,x:-9.4,z:7.0,height:1.6,r:.75},{asset:5,x:9.6,z:8.5,height:1.3,r:.7},
 {asset:5,x:-3.7,z:18.9,height:1.35,r:.7},{asset:5,x:3.4,z:19.4,height:1.3,r:.7},
 {asset:5,x:-10.6,z:19.0,height:1.45,r:.65},{asset:5,x:10.7,z:19.3,height:1.5,r:.75},
 {asset:5,x:-4.7,z:1.2,height:1.2,r:0},{asset:5,x:4.7,z:1.6,height:1.15,r:0}
];
const solids=props.filter(p=>p.r>0).concat(portal.map(p=>({...p,r:1.15})));
const sceneAtlas=new Image();let art=[];
sceneAtlas.onload=()=>{
 const sw=sceneAtlas.width/3,sh=sceneAtlas.height/2;
 art=Array.from({length:6},(_,i)=>{
  const sx=Math.floor(i%3*sw),sy=Math.floor(Math.floor(i/3)*sh),w=Math.floor(sw),h=Math.floor(sh);
  const c=document.createElement("canvas");c.width=w;c.height=h;let cctx=c.getContext("2d",{willReadFrequently:true});cctx.drawImage(sceneAtlas,sx,sy,w,h,0,0,w,h);
  let data;try{data=cctx.getImageData(0,0,w,h)}catch{return {image:c,left:0,top:0,w,h}}
  let l=w,r=0,t=h,b=0;const d=data.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let j=(y*w+x)*4+3,a=d[j];if(a<80)d[j]=0;else if(a<180)d[j]=Math.round((a-80)/100*180);if(a>200){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}}
  cctx.putImageData(data,0,0);l=Math.max(0,l-4);t=Math.max(0,t-4);r=Math.min(w-1,r+4);b=Math.min(h-1,b+4);
  return {image:c,left:l,top:t,w:r-l+1,h:b-t+1}
 })
};
sceneAtlas.src="vila.png";
const scenery=new Image();scenery.src="floresta.png";
let playing=false,initialized=false,popup=null,near=null,route=[],routeAction=null,noticeTime=0,time=0,particles=[],padWasJump=false,padWasInteract=false;
const player={x:0,z:3.0,y:0,vy:0,face:1,walk:0,moving:false};
const camera={x:0,z:-9.2,y:7.0};
const keys={left:false,right:false,up:false,down:false},joystick={x:0,z:0,pointer:null};
function guideIndex(){return save.character===5?8:5}
function updateScore(){el("hubStarCount").textContent=save.hubStars.length+" / "+stars.length}
function notify(text,sec=2.4){el("hubNotice").textContent=text;el("hubNotice").classList.add("visible");noticeTime=sec}
function stopInput(){Object.keys(keys).forEach(k=>keys[k]=false);joystick.x=joystick.z=0;joystick.pointer=null;el("joyKnob").style.transform="translate(-50%,-50%)"}
function clearRoute(){route=[];routeAction=null}
function closeOverlay(){popup=null;el("hubPortal").hidden=true;el("hubGuide").hidden=true;stopInput()}
function suspend(){playing=false;clearRoute();closeOverlay();el("hub").hidden=true;el("hubNear").hidden=true}
function enter(resume=false){
 active=false;playing=true;closeOverlay();clearRoute();hubReturn=true;
 if(!initialized){initialized=true;Object.assign(player,{x:0,z:3,y:0,vy:0,face:1,walk:0,moving:false});Object.assign(camera,{x:0,z:-9.2,y:7.0})}
 el("menu").hidden=true;el("play").hidden=true;el("hub").hidden=false;window.MathArenaDisplay.enter();resizeHub();el("hubInteract").disabled=true;updateScore();window.scrollTo(0,0);
 notify(resume?"Bem-vindo de volta à vila!":"Explore a vila! Toque nos portais ou siga as estrelas.",3.8);
 if(!resume)speak("Bem-vindo à Vila dos Exploradores! Toque no chão para andar. Visite os portais da floresta e do lago.")
}
function toMenu(showLevels=false){
 suspend();hubReturn=false;window.MathArenaDisplay.leave();el("menu").hidden=false;el("play").hidden=true;
 if(showLevels)showWorlds();else {el("worlds").hidden=true;window.scrollTo(0,0)}
}
function launchLevel(i){hubReturn=true;suspend();startLevel(i)}
function openPortal(world){
 clearRoute();stopInput();popup="portal";el("hubNear").hidden=true;
 const list=el("hubPortalLevels");list.replaceChildren();
 const complete=levels.filter((l,i)=>l.world===world&&save.completed.includes(i)).length;
 el("hubPortalTitle").textContent=worldInfo[world].name;el("hubPortalProgress").textContent=complete+" de 5 fases concluídas";
 levels.forEach((l,i)=>{
  if(l.world!==world)return;
  const b=document.createElement("button");b.className="phase-button"+(save.completed.includes(i)?" done":"");b.innerHTML='<span class="phase-icon">'+l.target+'</span><span><strong>'+l.name+'</strong><small>'+l.desc+'</small></span><span class="state">'+(save.completed.includes(i)?"★":"➜")+'</span>';b.setAttribute("aria-label",l.name);b.onclick=()=>launchLevel(i);list.append(b)
 });
 el("hubPortal").hidden=false;speak("Você chegou ao mundo "+worldInfo[world].name+". Escolha uma aventura!")
}
function openGuide(){
 clearRoute();stopInput();popup="guide";el("hubNear").hidden=true;const a=guideIndex();
 el("hubGuideAvatar").style.backgroundPosition=(a%5*25)+"% "+(a<5?0:100)+"%";el("hubGuideTitle").textContent="Olá! Sou "+animals[a].name+"!";
 el("hubGuideText").textContent="Encontre as estrelas da vila e escolha um mundo para explorar.";el("hubGuide").hidden=false;speak("Olá! Sou "+animals[a].name+". Vamos explorar! Encontre as estrelas da vila e visite os portais.")
}
function interactWith(o){if(!o||popup)return;if(o.kind==="portal")openPortal(o.world);else openGuide()}
function nearest(){return [...portal,guide].map(o=>({o,d:dist(player,o.entry)})).sort((a,b)=>a.d-b.d).find(a=>a.d<1.7)?.o||null}
function interact(){if(!playing||popup)return;const n=nearest();if(n)interactWith(n);else {notify("Chegue perto de um portal ou do guia.");speak("Chegue perto de um portal ou do guia.")}}
function jump(){if(!playing||popup||player.y>.03)return;player.vy=6.4}
el("hubExit").onclick=()=>toMenu(false);el("hubMap").onclick=()=>toMenu(true);el("hubPortalClose").onclick=closeOverlay;el("hubGuideClose").onclick=closeOverlay;
el("guideForest").onclick=()=>{closeOverlay();goTo(portal[0].entry,portal[0])};
el("guideLake").onclick=()=>{closeOverlay();goTo(portal[1].entry,portal[1])};
el("hubJump").onclick=jump;el("hubInteract").onclick=interact;nearButton.onclick=interact;

// World-space walkability and a small 2-D A* grid for assisted taps.
function walkable(p){return p.x>=bounds.minX&&p.x<=bounds.maxX&&p.z>=bounds.minZ&&p.z<=bounds.maxZ&&!solids.some(o=>dist(p,o)<o.r+.25)}
function clearLine(a,b){let n=Math.max(1,Math.ceil(dist(a,b)/.25));for(let i=1;i<=n;i++){let t=i/n;if(!walkable({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}))return false}return true}
const STEP=.65,cols=Math.floor((bounds.maxX-bounds.minX)/STEP)+1,rows=Math.floor((bounds.maxZ-bounds.minZ)/STEP)+1;
const nodes=Array.from({length:cols*rows},(_,id)=>({id,x:bounds.minX+(id%cols)*STEP,z:bounds.minZ+Math.floor(id/cols)*STEP})).map(n=>({...n,ok:walkable(n)}));
function closest(p){let best=null,d=Infinity;for(let n of nodes)if(n.ok){let dd=dist(n,p);if(dd<d){best=n;d=dd}}return best}
function findPath(a,b){
 b={x:clamp(b.x,bounds.minX,bounds.maxX),z:clamp(b.z,bounds.minZ,bounds.maxZ)};
 if(walkable(b)&&clearLine(a,b))return [b];
 const start=closest(a),goal=closest(b);if(!start||!goal)return [];
 const open=[start.id],cost=new Map([[start.id,0]]),parent=new Map(),closed=new Set();
 for(let it=0;open.length&&it<1800;it++){
  let at=0,score=Infinity;for(let i=0;i<open.length;i++){let v=open[i],s=cost.get(v)+dist(nodes[v],goal);if(s<score){score=s;at=i}}
  const id=open.splice(at,1)[0],cur=nodes[id];if(id===goal.id){
   let raw=[goal];let j=id;while(j!==start.id&&parent.has(j)){j=parent.get(j);raw.push(nodes[j])}raw.reverse();if(walkable(b)&&clearLine(goal,b))raw.push(b);
   const out=[];let from=a;for(let k=0;k<raw.length;k++){let end=k;while(end+1<raw.length&&clearLine(from,raw[end+1]))end++;out.push({x:raw[end].x,z:raw[end].z});from=raw[end];k=end}return out;
  }
  if(closed.has(id))continue;closed.add(id);let cx=id%cols,cz=Math.floor(id/cols);
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dz)continue;let nx=cx+dx,nz=cz+dz;if(nx<0||nz<0||nx>=cols||nz>=rows)continue;
   let nb=nodes[nz*cols+nx];if(!nb.ok||closed.has(nb.id)||!clearLine(cur,nb))continue;let v=cost.get(id)+dist(cur,nb);
   if(v<(cost.get(nb.id)??Infinity)){cost.set(nb.id,v);parent.set(nb.id,id);if(!open.includes(nb.id))open.push(nb.id)}
  }
 }
 return [];
}
function goTo(p,action=null){
 if(!playing)return;stopInput();route=findPath(player,p);routeAction=action;
 if(!route.length){if(action&&dist(player,action.entry)<1.7)interactWith(action);else {routeAction=null;notify("Escolha outro caminho.")}}
}
function move(vx,vz,dt){
 let dx=vx*dt,dz=vz*dt;
 let p={x:player.x+dx,z:player.z+dz};
 if(walkable(p)){player.x=p.x;player.z=p.z}
 else {if(walkable({x:player.x+dx,z:player.z}))player.x+=dx;if(walkable({x:player.x,z:player.z+dz}))player.z+=dz}
 if(Math.abs(vx)>.07)player.face=vx>0?1:-1;
 player.moving=Math.hypot(vx,vz)>.15;
 if(player.moving)player.walk+=dt*12;
}

// Pointer joystick and keyboard; screen taps navigate by ray-to-ground projection.
function joystickMove(e){
 const r=el("joystick").getBoundingClientRect(),rad=Math.min(r.width,r.height)*.35;
 let dx=(e.clientX-r.left-r.width/2)/rad,dy=(e.clientY-r.top-r.height/2)/rad;let mag=Math.hypot(dx,dy);if(mag>1){dx/=mag;dy/=mag}
 if(Math.hypot(dx,dy)<.10){dx=0;dy=0}
 joystick.x=dx;joystick.z=-dy;el("joyKnob").style.transform="translate(calc(-50% + "+dx*rad+"px),calc(-50% + "+dy*rad+"px))"
}
const joy=el("joystick");
joy.onpointerdown=e=>{if(!playing||popup)return;e.preventDefault();clearRoute();joystick.pointer=e.pointerId;joy.setPointerCapture(e.pointerId);joystickMove(e)};
joy.onpointermove=e=>{if(joystick.pointer===e.pointerId)joystickMove(e)};
joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=e=>{if(joystick.pointer===e.pointerId){joystick.pointer=null;joystick.x=joystick.z=0;el("joyKnob").style.transform="translate(-50%,-50%)"}};
const keyMap={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",KeyA:"left",KeyD:"right",KeyW:"up",KeyS:"down"};
window.addEventListener("keydown",e=>{
 if(!playing)return;if(popup){if(e.code==="Escape")closeOverlay();return}
 if(keyMap[e.code]){e.preventDefault();clearRoute();keys[keyMap[e.code]]=true}
 else if(e.code==="Space"&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();if(!e.repeat)jump()}
 else if(e.code==="KeyE"||e.code==="Enter"&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();if(!e.repeat)interact()}
 else if(e.code==="Escape"){e.preventDefault();toMenu(false)}
});
window.addEventListener("keyup",e=>{if(keyMap[e.code])keys[keyMap[e.code]]=false});
window.addEventListener("blur",()=>{stopInput();clearRoute()});
function cameraSpace(x,y,z){let dx=x-camera.x,dy=y-camera.y,dz=z-camera.z;return {x:dx,up:cs*dy+sn*dz,d:cs*dz-sn*dy}}
function project(x,y,z){let p=cameraSpace(x,y,z);if(p.d<=.6)return null;let scale=F/p.d;return {x:W/2+p.x*scale,y:CY-p.up*scale,scale,d:p.d}}
function unproject(x,y){let ax=(x-W/2)/F,ay=(CY-y)/F,dy=cs*ay-sn,dz=cs+sn*ay;if(dy>=-.015)return null;const t=-camera.y/dy;return {x:camera.x+t*ax,z:camera.z+t*dz}}
function billBounds(o,height){
 const base=project(o.x,0,o.z),top=project(o.x,height,o.z);
 if(!base||!top)return null;
 return {x:base.x,y:top.y,w:Math.max(40,(base.y-top.y)*.8),h:base.y-top.y,base:base.y}
}
canvas.addEventListener("pointerdown",e=>{
 if(!playing||popup)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 for(let p of [...portal,guide]){
  const b=billBounds(p,p.kind==="portal"?p.height:2.1);
  if(b&&Math.abs(x-b.x)<b.w*.65&&y>b.y-50&&y<b.base+38){goTo(p.entry,p);return}
 }
 for(let s of stars){if(save.hubStars.includes(s.id))continue;const p=project(s.x,.6,s.z);if(p&&Math.hypot(x-p.x,y-p.y)<30){goTo(s);return}}
 const p=unproject(x,y);if(p)goTo(p)
});
function gamepad(){
 let pad=null;try{pad=navigator.getGamepads?.().find(p=>p?.connected)}catch{}if(!pad){padWasJump=padWasInteract=false;return {x:0,z:0}}
 const x=Math.abs(pad.axes[0]||0)>.18?pad.axes[0]:0,z=Math.abs(pad.axes[1]||0)>.18?-pad.axes[1]:0;
 const j=!!pad.buttons[0]?.pressed,a=!!pad.buttons[1]?.pressed;
 if(j&&!padWasJump)jump();if(a&&!padWasInteract)interact();padWasJump=j;padWasInteract=a;return {x,z}
}
function update(dt){
 if(!playing)return;time+=dt;if(noticeTime>0){noticeTime-=dt;if(noticeTime<=0)el("hubNotice").classList.remove("visible")}
 if(popup)return;
 const pad=gamepad();if(popup)return;let dx=(keys.right?1:0)-(keys.left?1:0)+joystick.x+pad.x,dz=(keys.up?1:0)-(keys.down?1:0)+joystick.z+pad.z;
 if(Math.hypot(dx,dz)>.1)clearRoute();else if(route.length){
  const to=route[0],d=dist(player,to);
  if(d<.16){route.shift();if(!route.length){let action=routeAction;routeAction=null;if(action){interactWith(action);return}}}
  if(route.length){dx=route[0].x-player.x;dz=route[0].z-player.z;let mag=Math.hypot(dx,dz);if(mag>0){dx/=mag;dz/=mag}}
 }
 const mag=Math.hypot(dx,dz);if(mag>1){dx/=mag;dz/=mag}
 move(dx*4.3,dz*4.3,dt);
 player.vy-=15*dt;player.y=Math.max(0,player.y+player.vy*dt);if(player.y===0)player.vy=0;
 for(let s of stars){if(!save.hubStars.includes(s.id)&&dist(player,s)<.8){save.hubStars.push(s.id);persist();updateScore();sound(true);for(let i=0;i<12;i++)particles.push({x:s.x,z:s.z,y:.9,vx:Math.cos(i*2.4)*1.9,vz:Math.sin(i*2.4)*1.9,vy:2+i%3*.3,age:0});if(save.hubStars.length===stars.length){notify("Parabéns! Você encontrou todas as estrelas da vila!",3.5);speak("Parabéns! Você encontrou todas as estrelas!") }else{notify("Mais uma estrela! ★",1.7);speak("Muito bem!")}}}
 near=nearest();el("hubInteract").disabled=!near;nearButton.hidden=!near;
 if(near){const label=near.kind==="portal"?"✦ Entrar: "+near.label:"✦ Conversar com "+animals[guideIndex()].name;if(nearButton.textContent!==label)nearButton.textContent=label}
 const k=1-Math.exp(-dt*5);camera.x+=(player.x-camera.x)*k;camera.z+=(player.z-12.2-camera.z)*k;
 for(let p of particles){p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.vy-=4*dt;p.age+=dt}particles=particles.filter(p=>p.age<.85)
}

// Perspective rendering, ground polygons clipped at the near plane.
function clipPolygon(points){
 let input=points.map(p=>cameraSpace(p[0],p[1],p[2])),out=[];const n=.65;
 for(let i=0;i<input.length;i++){
  const a=input[i],b=input[(i+1)%input.length],aIn=a.d>=n,bIn=b.d>=n;
  if(aIn)out.push(a);
  if(aIn!==bIn){let t=(n-a.d)/(b.d-a.d);out.push({x:a.x+(b.x-a.x)*t,up:a.up+(b.up-a.up)*t,d:n})}
 }return out
}
function worldPoly(points,fill,stroke=null){
 const p=clipPolygon(points);if(p.length<3)return;g.beginPath();p.forEach((v,i)=>g[i?"lineTo":"moveTo"](W/2+v.x*F/v.d,CY-v.up*F/v.d));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}
}
function quad(x1,z1,x2,z2,color,y=0){worldPoly([[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]],color)}
function disc(x,z,r,color,y=.018){
 const p=[];for(let i=0;i<40;i++){let a=i*2*Math.PI/40;p.push([x+Math.cos(a)*r,y,z+Math.sin(a)*r])}worldPoly(p,color)
}
function road(a,b,w,col){
 let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),px=-dz/d*w/2,pz=dx/d*w/2;
 worldPoly([[a.x+px,.025,a.z+pz],[b.x+px,.025,b.z+pz],[b.x-px,.025,b.z-pz],[a.x-px,.025,a.z-pz]],col)
}
function ellipse(x,y,rx,ry,color){if(rx<=0||ry<=0)return;g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
function round(x,y,w,h,r,fill){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill()}
function starPath(x,y,r,c,stroke=null){
 g.beginPath();for(let j=0;j<10;j++){let a=-Math.PI/2+j*Math.PI/5,k=j%2?r*.46:r;g[j?"lineTo":"moveTo"](x+Math.cos(a)*k,y+Math.sin(a)*k)}g.closePath();g.fillStyle=c;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=2.4;g.stroke()}
}
function seeded(i){let x=Math.sin(i*187.73+3.52)*43758.5453;return x-Math.floor(x)}
const texture=Array.from({length:1050},(_,i)=>({x:seeded(i*3)*44-22,z:seeded(i*3+1)*38-1,kind:seeded(i*3+2)}));
const cobbles=Array.from({length:210},(_,i)=>({x:(seeded(i*2+4001)-.5)*2.1,z:2+seeded(i*2+4002)*17,r:.07+seeded(i+5000)*.09}));
function terrain(){
 if(scenery.complete&&scenery.naturalWidth){let ih=scenery.naturalHeight||scenery.height||941,scale=Math.max(W/scenery.naturalWidth,H/ih),dw=scenery.naturalWidth*scale,dh=ih*scale;g.drawImage(scenery,(W-dw)/2,H-dh,dw,dh)}else{let sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#94dcf2");sky.addColorStop(1,"#d5f4a5");g.fillStyle=sky;g.fillRect(0,0,W,H)}
 const grass=g.createLinearGradient(0,100,0,H);grass.addColorStop(0,"#8ec865");grass.addColorStop(.58,"#84ba4d");grass.addColorStop(1,"#a9d265");
 quad(-48,-16,48,42,grass);
 // Rounded landscape patches and border tree belt give the village its own spatial identity.
 for(let n=0;n<18;n++){const x=(seeded(n+850)*2-1)*27,z=5+seeded(n+910)*28,r=1.7+seeded(n+930)*2.4;disc(x,z,r,n%2?"#acd66a55":"#588f4050",.014)}
 for(let t of texture){const p=project(t.x,.018,t.z);if(!p||p.x<0||p.x>W||p.y<95||p.y>H)continue;let rx=clamp(p.scale*(.06+t.kind*.07),.6,8);ellipse(p.x,p.y,rx,rx*.31,t.kind>.9?"#e7ed93b0":t.kind>.6?"#d0e78e66":"#548b354a");if(t.kind>.78&&p.scale>47){g.strokeStyle=t.kind>.91?"#e5e8a17d":"#587e3d81";g.lineWidth=1.35;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-rx*.42,p.y-rx*.67);g.moveTo(p.x,p.y);g.lineTo(p.x+rx*.38,p.y-rx*.86);g.stroke()}}
 // Paved branching trail, from the entrance through the plaza to each world.
 const start={x:0,z:0},plaza={x:0,z:9.0},fork={x:0,z:13.3},gaz={x:0,z:19.1};
 const paths=[[start,plaza],[plaza,fork],[fork,portal[0].entry],[fork,portal[1].entry],[fork,gaz],[{x:-6.6,z:5},{x:0,z:5}],[{x:6.8,z:6},{x:0,z:6}]];
 for(let [a,b] of paths)road(a,b,2.9,"#628e40");for(let [a,b] of paths)road(a,b,2.62,"#e1bf83");disc(plaza.x,plaza.z,3.3,"#729b45",.027);disc(plaza.x,plaza.z,3.04,"#e3ca96",.032);
 for(let p of portal){disc(p.entry.x,p.entry.z,2.1,"#729b45",.029);disc(p.entry.x,p.entry.z,1.86,"#e0cd9e",.033)}
 for(let c of cobbles){let p=project(c.x,.04,c.z);if(p&&p.y>0&&p.y<H&&p.x>0&&p.x<W)ellipse(p.x,p.y,Math.min(5,c.r*p.scale),Math.max(1,c.r*p.scale*.35),"#aa89534d")}
 // A petal-shaped mosaic in the plaza.
 const mid=project(0,.045,9);if(mid)for(let i=0;i<8;i++){let a=i*Math.PI/4;disc(Math.cos(a)*.82,9+Math.sin(a)*.82,.28,i%2?"#c08749":"#f0dda4",.046)}disc(0,9,.35,"#dea34d",.048)
}
function shadow(p,worldW=.9){const b=project(p.x,0,p.z);if(b)ellipse(b.x,b.y,clamp(b.scale*worldW,.2,130),clamp(b.scale*worldW*.21,.2,28),"#253f1e38")}
function sprite(o,asset,h,flip=1,y=0){
 const b=project(o.x,y,o.z),t=project(o.x,y+h,o.z);if(!b||!t)return;
 const hh=b.y-t.y;if(hh<4||hh>1300||b.x<-1000||b.x>W+1000)return;
 if(!asset||asset.w<3||asset.h<3){ellipse(b.x,b.y-hh*.48,hh*.31,hh*.48,"#619a46");return}
 const ww=hh*asset.w/asset.h;g.save();g.translate(b.x,b.y);g.scale(flip,1);g.drawImage(asset.image,asset.left,asset.top,asset.w,asset.h,-ww/2,-hh,ww,hh);g.restore();
}
function label(text,x,y,color="#24593e",size=19){
 if(x<-160||x>W+160||y<-60||y>H+40)return;g.font="900 "+size+"px system-ui, sans-serif";g.textAlign="center";let w=g.measureText(text).width+24;
 round(x-w/2,y-size*.9,w,size*1.55,10,"#fff8dfed");g.fillStyle=color;g.textBaseline="middle";g.fillText(text,x,y-size*.11);g.textBaseline="alphabetic";
}
function drawProp(o){shadow(o,o.asset===5?.65:1.35);sprite(o,art[o.asset],o.height)}
function drawPortal(o){
 shadow(o,1.6);sprite(o,art[o.asset],o.height);
 const t=project(o.x,o.height+.25,o.z);if(t)label(o.label,t.x,t.y,o.color,clamp(t.scale*.50,17,26));
 if(near===o){const p=project(o.x,1.6,o.z);if(p)ellipse(p.x,p.y,12+Math.sin(time*5)*3,12+Math.sin(time*5)*3,"#fff8c455")}
}
function drawActor(o,isGuide=false){
 const idx=isGuide?guideIndex():save.character,h=isGuide?2.05:2.3,bob=isGuide?Math.sin(time*2)*.025:player.moving?Math.abs(Math.sin(player.walk))*.085:Math.sin(time*3)*.035,yy=isGuide?bob:player.y+bob;
 shadow(o,isGuide?.55:.75);sprite(o,sprites[idx],h,isGuide?1:player.face,yy);
 if(isGuide){const t=project(o.x,h+.22,o.z);if(t)label("Guia",t.x,t.y,"#467e57",18)}
 else {const t=project(o.x,h+.18+yy,o.z);if(t&&player.y<.3){g.fillStyle="#f7e4ad";g.beginPath();g.moveTo(t.x,t.y+6);g.lineTo(t.x-7,t.y-4);g.lineTo(t.x+7,t.y-4);g.closePath();g.fill()}}
}
function drawStar(s){
 if(save.hubStars.includes(s.id))return;let p=project(s.x,.64+Math.sin(time*3+s.id)*.10,s.z);if(!p)return;
 const r=clamp(p.scale*.33,7,30);shadow(s,.35);ellipse(p.x,p.y,r*1.5,r*1.5,"#fff4a72f");starPath(p.x,p.y,r,"#ffd34e","#d99b25");starPath(p.x,p.y,r*.52,"#fff0a4")
}
function drawMiniMap(){
 let w=Math.min(138,W*.24),h=w*.79,x=W-w-14,y=W<600?117:88;round(x,y,w,h,13,"#153f36bd");
 const map=p=>({x:x+10+(p.x-bounds.minX)/(bounds.maxX-bounds.minX)*(w-20),y:y+h-8-(p.z-bounds.minZ)/(bounds.maxZ-bounds.minZ)*(h-20)});
 let a=map({x:0,z:2}),b=map({x:0,z:13}),l=map(portal[0]),r=map(portal[1]);
 g.strokeStyle="#a7d0a1";g.lineWidth=5;g.lineCap="round";g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.lineTo(l.x,l.y);g.moveTo(b.x,b.y);g.lineTo(r.x,r.y);g.stroke();
 ellipse(l.x,l.y,6,6,"#b7ef8e");ellipse(r.x,r.y,6,6,"#8ad5ff");for(let s of stars){if(!save.hubStars.includes(s.id)){let v=map(s);starPath(v.x,v.y,4,"#ffe083")}}
 const p=map(player);ellipse(p.x,p.y,5.5,5.5,"#fffdf4");ellipse(p.x,p.y,2.3,2.3,"#206e47")
}
function draw(){
 terrain();
 if(route.length){const target=route[route.length-1],p=project(target.x,.025,target.z);if(p){let r=clamp(p.scale*.3,9,26);g.strokeStyle="#ffecb4";g.lineWidth=3;g.beginPath();g.ellipse(p.x,p.y,r,r*.38,0,0,Math.PI*2);g.stroke()}}
 let render=props.map(o=>({z:o.z,fn:()=>drawProp(o)})).concat(portal.map(o=>({z:o.z,fn:()=>drawPortal(o)})),[{z:guide.z,fn:()=>drawActor(guide,true)},{z:player.z,fn:()=>drawActor(player)}],stars.map(o=>({z:o.z,fn:()=>drawStar(o)})));
 render.sort((a,b)=>b.z-a.z).forEach(o=>o.fn());
 for(let p of particles){let v=project(p.x,p.y,p.z);if(v){g.globalAlpha=1-p.age/.85;starPath(v.x,v.y,4,"#ffe489")}}g.globalAlpha=1;
 drawMiniMap();
}
let last=performance.now();
function frame(now){let dt=clamp((now-last)/1000,0,.05);last=now;if(playing){update(dt);draw()}requestAnimationFrame(frame)}requestAnimationFrame(frame);
// Public integration points; snapshot is read-only and useful for diagnostics.
window.MathArenaHub={open:()=>enter(false),resume:()=>enter(true),suspend,snapshot:()=>({playing,popup,position:{x:player.x,z:player.z,y:player.y},stars:save.hubStars.length,route:route.length})};
})();
