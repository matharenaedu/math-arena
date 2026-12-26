"use strict";
// Full-screen, in-world title and explorer carousel. Uses only the game's own artwork.
(()=>{
 const menu=$("menu"),screen=$("launcherCanvas"),c=screen.getContext("2d");
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const max=animals.length;let hits=[],last=performance.now(),anim=save.character,clock=0,seenStage="",navLock=false,padConfirm=false,padBack=false;
 const mod=x=>(x%max+max)%max;
 const diff=(a,b)=>mod(a-b+max/2)-max/2;
 function select(i,voice=true){
   const j=mod(i);if(j!==save.character){save.character=j;persist();updateCharacters();if(voice)speak(animals[j].name)}
 }
 function openSelect(){
   display.enter();showCharacters();anim=save.character;try{$("startAdventure").focus({preventScroll:true})}catch{}
 }
 $("launchStart").onclick=openSelect;
 $("launchBack").onclick=()=>{if(menu.dataset.stage==="worlds")showCharacters();else showLauncherScreen("title")};
 $("previousAnimal").onclick=()=>select(save.character-1);
 $("nextAnimal").onclick=()=>select(save.character+1);
 $("launchFullscreen").onclick=display.toggle;
 function fit(){
   let r=screen.getBoundingClientRect(),d=Math.min(1.5,devicePixelRatio||1);
   if(r.width<1||r.height<1)return null;
   let w=Math.round(r.width*d),h=Math.round(r.height*d);
   if(screen.width!==w)screen.width=w;if(screen.height!==h)screen.height=h;
   c.setTransform(d,0,0,d,0,0);return {w:r.width,h:r.height};
 }
 function sprite(i,x,foot,h,scale,phase,enabled){
   const s=sprites[i], bob=reduced?0:Math.sin(clock*2.1+phase)*h*.013;
   c.save();c.globalAlpha=enabled?1:.91;
   c.fillStyle="rgba(20,44,20,.25)";c.beginPath();c.ellipse(x,foot+3,h*.23,h*.044,0,0,Math.PI*2);c.fill();
   if(s?.w>5&&s?.h>5){const w=h*s.w/s.h;c.drawImage(s.image,s.left,s.top,s.w,s.h,x-w/2,foot-h+bob,w,h);if(enabled)hits.push({i,x:x-w/2-6,y:foot-h-6,w:w+12,h:h+12})}
   else{c.font=`${Math.round(h*.60)}px sans-serif`;c.textAlign="center";c.textBaseline="bottom";c.fillText(animals[i].emoji,x,foot);if(enabled)hits.push({i,x:x-h*.36,y:foot-h,w:h*.72,h})}
   c.restore();
 }
 function draw(now){
   const dt=Math.min(.05,(now-last)/1000);last=now;clock+=dt;
   if(!menu.hidden){
     const dims=fit();if(dims){const {w,h}=dims,portrait=w/h<.86,small=w/h<1.35,stage=menu.dataset.stage;
       c.clearRect(0,0,w,h);hits=[];
       if(stage!==seenStage){seenStage=stage;anim=save.character}
       if(stage==="title"){
         const center=portrait?w*.5:w*.72, ground=portrait?h*.72:h*.81,
           base=portrait?Math.min(h*.30,w*.61):Math.min(h*.65,w*.28),spacing=portrait?w*.22:w*.145;
         const cast=[{i:1,x:center-spacing,foot:ground-base*.09,h:base*.77},{i:2,x:center+spacing,foot:ground-base*.075,h:base*.82},{i:0,x:center,foot:ground,h:base}];
         for(const o of cast)sprite(o.i,o.x,o.foot,o.h,1,o.i,false)
       }else if(stage==="select"){
         anim+=diff(save.character,anim)*(reduced?1:Math.min(1,dt*10));
         if(Math.abs(diff(save.character,anim))<.012)anim=save.character;
         let center=w*.5,base=portrait?Math.min(h*.36,w*.65):Math.min(h*.52,w*.28),ground=portrait?h*.61:h*.70;
         let sep=portrait?w*.30:w*.205;
         const people=animals.map((_,i)=>({i,d:diff(i,anim)})).filter(o=>Math.abs(o.d)<(portrait?1.65:2.55)).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d));
         for(const o of people){const distance=Math.abs(o.d),height=base*(1-.19*Math.min(distance,2.35)),x=center+o.d*sep,foot=ground-base*.15*Math.min(distance,2);
           if(distance<.65){c.save();c.fillStyle="#fff0a126";c.beginPath();c.ellipse(x,foot+3,height*.37,height*.063,0,0,Math.PI*2);c.fill();c.strokeStyle="#ffe5a8a6";c.lineWidth=2;c.stroke();c.restore()}
           sprite(o.i,x,foot,height,1,o.i,true);
         }
       }
     }
     const gp=navigator.getGamepads?.()[0];if(gp){
       const a=gp.axes[0]||0,left=gp.buttons[14]?.pressed||a<-.55,right=gp.buttons[15]?.pressed||a>.55,confirm=!!gp.buttons[0]?.pressed,back=!!gp.buttons[1]?.pressed;
       if(menu.dataset.stage==="select"&&!navLock&&(left||right))select(save.character+(right?1:-1));
       if(confirm&&!padConfirm){if(menu.dataset.stage==="title")openSelect();else if(menu.dataset.stage==="select")beginAdventure()}
       if(back&&!padBack){if(menu.dataset.stage==="worlds")showCharacters();else if(menu.dataset.stage==="select")showLauncherScreen("title")}
       navLock=left||right;padConfirm=confirm;padBack=back;
     }
   }
   requestAnimationFrame(draw)
 }
 screen.addEventListener("pointerdown",e=>{
  if(menu.dataset.stage!=="select")return;
  const r=screen.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  const hit=[...hits].reverse().find(o=>x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h);
  if(hit)select(hit.i);
 });
 window.addEventListener("keydown",e=>{
   if(menu.hidden||e.altKey||e.ctrlKey||e.metaKey)return;
   const stage=menu.dataset.stage;
   if(stage==="title"&&(e.code==="Enter"||e.code==="Space")&&!e.repeat&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();openSelect()}
   else if(stage==="select"&&["ArrowLeft","ArrowRight"].includes(e.code)){e.preventDefault();select(save.character+(e.code==="ArrowRight"?1:-1));}
   else if(stage==="select"&&e.code==="Enter"&&!(e.target instanceof HTMLButtonElement)&&!e.repeat){e.preventDefault();beginAdventure()}
   else if(e.code==="Escape"&&stage!=="title"){e.preventDefault();stage==="worlds"?showCharacters():showLauncherScreen("title")}
 });
 requestAnimationFrame(draw);
})();
