"use strict";
const $=id=>document.getElementById(id);
let W=1280;const H=720,GROUND=574,LENGTH=2840;
// The visible area adapts to the device aspect ratio without stretching sprites.
const display=(()=>{
 let entered=false;
 const root=()=>document.documentElement;
 function fullscreen(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
 function request(){const node=root(),fn=node?.requestFullscreen||node?.webkitRequestFullscreen;if(fn){try{Promise.resolve(fn.call(node)).catch(()=>{})}catch{}}}
 function exit(){const fn=document.exitFullscreen||document.webkitExitFullscreen;if(fullscreen()&&fn){try{Promise.resolve(fn.call(document)).catch(()=>{})}catch{}}}
 function syncButtons(){for(const id of ["phaseFullscreen","hubFullscreen","launchFullscreen"]){const b=$(id);if(b){b.textContent=fullscreen()?"↙":"⛶";b.title=fullscreen()?"Sair da tela cheia":"Tela cheia";b.setAttribute("aria-label",b.title);b.setAttribute("aria-pressed",String(fullscreen()))}}}
 function toggle(){fullscreen()?exit():request()}
 function ensureButtons(){
  for(const [id,selector] of [["phaseFullscreen","#play .game-top"],["hubFullscreen","#hub .game-top"]]){
   let b=$(id);if(!b){const bar=document.querySelector?.(selector);if(!bar)continue;b=document.createElement("button");b.id=id;b.className="round screen-toggle";b.type="button";bar.append(b)}
   b.onclick=toggle;
  }
  syncButtons();
 }
 function enter(){document.body?.classList.add("immersive");if(!entered){entered=true;request()}syncButtons()}
 function leave(){entered=false;document.body?.classList.remove("immersive");exit();syncButtons()}
 function menu(){document.body?.classList.remove("immersive");syncButtons()}
 function fit(canvas,height=720){
  const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return canvas.width||1280;
  const width=Math.max(240,Math.round(height*rect.width/rect.height));
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  return width
 }
 function changes(){syncButtons();window.dispatchEvent?.(new Event("arenaresize"))}
 document.addEventListener?.("fullscreenchange",changes);document.addEventListener?.("webkitfullscreenchange",changes);
 return {ensureButtons,enter,leave,menu,fit,toggle}
})();
window.MathArenaDisplay=display;
display.ensureButtons();
const animals=[
 {name:"Bolt",species:"Cachorro",emoji:"🐶"},
 {name:"Pando",species:"Panda",emoji:"🐼"},
 {name:"Juma",species:"Onça-pintada",emoji:"🐆"},
 {name:"Lumi",species:"Raposa",emoji:"🦊"},
 {name:"Lola",species:"Coelha",emoji:"🐰"},
 {name:"Capi",species:"Capivara",emoji:"🦫"},
 {name:"Nino",species:"Lontra",emoji:"🦦"},
 {name:"Pingo",species:"Pinguim",emoji:"🐧"},
 {name:"Teko",species:"Tartaruga",emoji:"🐢"},
 {name:"Aru",species:"Arara",emoji:"🦜"}
];
const worldInfo=[
 {name:"Floresta das descobertas",description:"Cores, formas e primeiros conceitos",className:"forest"},
 {name:"Lago das aventuras",description:"Quantidades, padrões e associações",className:"lake"}
];
const levels=[
 {name:"Jardim das cores",mission:"Pegue as flores vermelhas!",voice:"Encontre três flores vermelhas. Toque nas flores ou caminhe até elas!",target:"🌺",type:"flower",wanted:"red",desc:"Reconhecer cores",wrong:"Procure uma flor vermelha.",items:["yellow","red","blue","red","yellow","red","blue"],color:"#ef5547",finish:"Você encontrou as três flores vermelhas!"},
 {name:"Trilha das formas",mission:"Pegue os círculos!",voice:"Encontre três círculos. O círculo é redondinho!",target:"🔵",type:"shape",wanted:"circle",desc:"Reconhecer círculos",wrong:"Procure uma figura redondinha.",items:["square","circle","triangle","circle","square","circle","triangle"],color:"#269cd4",finish:"Você encontrou os três círculos!"},
 {name:"Vale dos tamanhos",mission:"Pegue as maçãs grandes!",voice:"Encontre três maçãs grandes. Veja qual é maior!",target:"🍎",type:"size",wanted:"big",desc:"Diferenciar grande e pequeno",wrong:"Procure uma maçã maior.",items:["small","big","small","small","big","big","small"],color:"#dc4d44",finish:"Você encontrou as três maçãs grandes!"},
 {name:"Amigos da floresta",mission:"Encontre o par!",voice:"Ajude os animais a encontrar figuras iguais. Toque no baú para descobrir!",target:"🦋",type:"puzzle",desc:"Associar figuras iguais",color:"#dc9c52",finish:"Você encontrou todos os pares!",rounds:[
  {prompt:"Qual é igual à borboleta?",ref:["🦋"],options:[["🐞"],["🦋"]],answer:1,wrong:"Procure a mesma borboleta."},
  {prompt:"Qual é igual à joaninha?",ref:["🐞"],options:[["🐞"],["🐝"]],answer:0,wrong:"Procure outra joaninha."},
  {prompt:"Qual é igual à tartaruga?",ref:["🐢"],options:[["🐸"],["🐢"],["🐌"]],answer:1,wrong:"Procure a mesma tartaruga."}
 ]},
 {name:"Cabanas do alto e de baixo",mission:"Onde está a estrela?",voice:"Descubra se a estrela está em cima ou embaixo da madeira!",target:"⭐",type:"puzzle",desc:"Perceber posição espacial",color:"#e9ad36",finish:"Você descobriu o que fica em cima e embaixo!",rounds:[
  {prompt:"Onde a estrela está em cima?",options:[{position:"below",icon:"⭐"},{position:"above",icon:"⭐"}],answer:1,wrong:"Em cima é acima da madeira."},
  {prompt:"Onde o passarinho está embaixo?",options:[{position:"below",icon:"🐦"},{position:"above",icon:"🐦"}],answer:0,wrong:"Embaixo é abaixo da madeira."},
  {prompt:"Onde a flor está em cima?",options:[{position:"below",icon:"🌷"},{position:"above",icon:"🌷"}],answer:1,wrong:"Procure a flor acima da madeira."}
 ]},
 {name:"Pomar de um, dois, três",mission:"Vamos contar maçãs!",voice:"Ajude a encher três cestas. Primeiro uma maçã, depois duas e depois três.",target:"🍎",type:"count",desc:"Contar até três",color:"#dc4d44",finish:"Você contou uma, duas e três maçãs!"},
 {name:"Cestas do lago",mission:"Qual cesta tem mais?",voice:"Compare as frutas. Escolha a cesta com mais ou menos maçãs.",target:"🧺",type:"puzzle",desc:"Comparar quantidades",color:"#eba349",finish:"Você comparou todas as cestas!",rounds:[
  {prompt:"Qual cesta tem mais maçãs?",options:[{group:["🍎"],basket:true},{group:["🍎","🍎","🍎"],basket:true}],answer:1,wrong:"Conte as maçãs de cada cesta."},
  {prompt:"Qual cesta tem menos maçãs?",options:[{group:["🍎"],basket:true},{group:["🍎","🍎"],basket:true}],answer:0,wrong:"Escolha a cesta com menos maçãs."},
  {prompt:"Qual cesta tem a mesma quantidade?",ref:["🍎","🍎"],options:[{group:["🍎","🍎","🍎"],basket:true},{group:["🍎"],basket:true},{group:["🍎","🍎"],basket:true}],answer:2,wrong:"Procure uma cesta com duas maçãs."}
 ]},
 {name:"Ponte das cores",mission:"Complete o caminho!",voice:"Descubra qual figura vem depois e complete as pontes de luz.",target:"🌈",type:"puzzle",desc:"Completar padrões simples",color:"#c49de7",finish:"Você completou os três caminhos de cores!",rounds:[
  {prompt:"Qual cor vem depois?",ref:["red","blue","red","missing"],options:[["yellow"],["blue"]],answer:1,wrong:"Vermelho, azul, vermelho..."},
  {prompt:"Qual cor vem depois?",ref:["yellow","red","yellow","missing"],options:[["red"],["blue"]],answer:0,wrong:"Amarelo, vermelho, amarelo..."},
  {prompt:"Qual figura vem depois?",ref:["circle","square","circle","missing"],options:[["triangle"],["square"]],answer:1,wrong:"Círculo, quadrado, círculo..."}
 ]},
 {name:"As portas das formas",mission:"Encontre a forma certa!",voice:"Abra as portas escolhendo a forma que encaixa no desenho.",target:"🔑",type:"puzzle",desc:"Distinguir três formas",color:"#62afa2",finish:"Você abriu todas as portas geométricas!",rounds:[
  {prompt:"Qual peça cabe na abertura?",ref:["circle"],outline:true,options:[["square"],["circle"],["triangle"]],answer:1,wrong:"Procure a peça redonda."},
  {prompt:"Qual peça cabe na abertura?",ref:["square"],outline:true,options:[["square"],["triangle"],["circle"]],answer:0,wrong:"Procure o quadrado."},
  {prompt:"Qual peça cabe na abertura?",ref:["triangle"],outline:true,options:[["circle"],["square"],["triangle"]],answer:2,wrong:"Procure o triângulo."}
 ]},
 {name:"Festa dos exploradores",mission:"Prepare a festa!",voice:"Ajude a turma a preparar a festa com as cores, os tamanhos e as quantidades certas!",target:"🎉",type:"puzzle",desc:"Revisar o que aprendeu",color:"#f1bf47",finish:"A festa dos exploradores está pronta!",rounds:[
  {prompt:"Escolha a maçã pequena.",options:[[{icon:"🍎",size:"big"}],[{icon:"🍎",size:"tiny"}]],answer:1,wrong:"Procure a maçã menor."},
  {prompt:"Escolha a cor amarela.",options:[["yellow"],["red"],["blue"]],answer:0,wrong:"Procure a cor amarela."},
  {prompt:"Escolha três presentes.",options:[["🎁"],["🎁","🎁","🎁"],["🎁","🎁"]],answer:1,wrong:"Vamos contar: um, dois, três."}
 ]}
];
levels.forEach((l,i)=>l.world=Math.floor(i/5));
const STORE="mathArenaKids.v1";
let save={character:0,completed:[],sound:true,hubStars:[]};
try{const x=JSON.parse(localStorage.getItem(STORE)||"null");if(x){save={...save,...x};save.character=Number.isInteger(save.character)&&save.character>=0&&save.character<10?save.character:0;save.completed=Array.isArray(save.completed)?[...new Set(save.completed.filter(x=>Number.isInteger(x)&&x>=0&&x<levels.length))]:[];save.sound=save.sound!==false;save.hubStars=Array.isArray(save.hubStars)?[...new Set(save.hubStars.filter(x=>Number.isInteger(x)&&x>=0&&x<6))]:[]}}catch{}
function persist(){try{localStorage.setItem(STORE,JSON.stringify(save))}catch{}}
let audioCtx;
function speak(text,interrupt=true){if(!save.sound||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;try{if(interrupt)speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(text);u.lang="pt-BR";u.rate=.88;const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase()==="pt-br");if(voice)u.voice=voice;speechSynthesis.speak(u)}catch{}}
function sound(good){if(!save.sound)return;try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==="suspended")audioCtx.resume().catch(()=>{});const now=audioCtx.currentTime,o=audioCtx.createOscillator(),gain=audioCtx.createGain();o.type="sine";o.frequency.setValueAtTime(good?650:300,now);o.frequency.exponentialRampToValueAtTime(good?965:250,now+.15);gain.gain.setValueAtTime(.055,now);gain.gain.exponentialRampToValueAtTime(.001,now+.24);o.connect(gain);gain.connect(audioCtx.destination);o.start(now);o.stop(now+.25)}catch{}}
function updateSound(){ $("soundToggle").textContent=save.sound?"🔊":"🔇";$("soundToggle").setAttribute("aria-label",save.sound?"Desativar voz e efeitos":"Ativar voz e efeitos");$("soundToggle").setAttribute("aria-pressed",String(!save.sound)); }
$("soundToggle").onclick=()=>{save.sound=!save.sound;if(!save.sound&&window.speechSynthesis)speechSynthesis.cancel();updateSound();persist();if(save.sound)speak("Som ativado!")};updateSound();
const chars=$("characters");
animals.forEach((a,i)=>{const b=document.createElement("button");b.className="character";b.style.backgroundPosition=`${(i%5)*25}% ${i<5?0:100}%`;b.type="button";b.innerHTML='<span class="character-fallback"><span class="fallback-animal">'+a.emoji+'</span><strong>'+a.name+'</strong></span>';b.setAttribute("aria-label",`${a.name}, ${a.species}`);b.title=`${a.name} — ${a.species}`;b.addEventListener("click",()=>{save.character=i;persist();updateCharacters();speak(a.name)});chars.append(b)});
const rosterImage=new Image();rosterImage.onload=()=>chars.classList.add("roster-ready");rosterImage.onerror=()=>chars.classList.remove("roster-ready");rosterImage.src="./personagens.png";
function updateCharacters(){[...chars.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===save.character)));$("selectionLabel").textContent=animals[save.character].name;$("selectionSpecies").textContent=animals[save.character].species}updateCharacters();
function renderLevels(){
 const box=$("levelCards");box.replaceChildren();
 $("worldProgress").textContent=save.completed.length+" de "+levels.length+" aventuras concluídas";
 worldInfo.forEach((world,w)=>{
  const card=document.createElement("section");card.className="world-card "+world.className;
  const completed=levels.filter((l,i)=>l.world===w&&save.completed.includes(i)).length;
  const cover=document.createElement("div");cover.className="world-cover";
  cover.innerHTML='<div><small>'+world.description+'</small><h3>'+world.name+'</h3></div><span>★ '+completed+'/5</span>';
  const list=document.createElement("div");list.className="world-levels";
  levels.forEach((l,i)=>{if(l.world!==w)return;const b=document.createElement("button");b.className="phase-button"+(save.completed.includes(i)?" done":"");b.setAttribute("aria-label","Fase "+(i+1)+": "+l.name+(save.completed.includes(i)?", concluída":""));b.innerHTML='<span class="phase-icon">'+l.target+'</span><span><strong>'+l.name+'</strong><small>'+l.desc+'</small></span><span class="state">'+(save.completed.includes(i)?"★":"➜")+'</span>';b.onclick=()=>{hubReturn=false;startLevel(i)};list.append(b)});
  card.append(cover,list);box.append(card)
 })
}
function showLauncherScreen(screen){
 $("menu").dataset.stage=screen;
 $("launchTitle").hidden=screen!=="title";$("launchSelect").hidden=screen!=="select";$("worlds").hidden=screen!=="worlds";$("launchBack").hidden=screen==="title";
}
function showCharacters(){showLauncherScreen("select")}
function showWorlds(){renderLevels();showLauncherScreen("worlds")}
function beginAdventure(){hubReturn=false;const next=levels.findIndex((_,i)=>!save.completed.includes(i));startLevel(next<0?0:next)}
let hubReturn=false;
$("chooseLevel").onclick=()=>window.MathArenaHub?window.MathArenaHub.open():showWorlds();$("quickLevels").onclick=()=>{hubReturn=false;showWorlds();speak("Escolha sua aventura")};$("backCharacters").onclick=showCharacters;$("startAdventure").onclick=beginAdventure;
function back(){active=false;closePuzzle();keys.left=keys.right=false;autotarget=null;if(window.speechSynthesis)speechSynthesis.cancel();$("finish").hidden=true;$("play").hidden=true;if(hubReturn&&window.MathArenaHub){window.MathArenaHub.resume();return}$("menu").hidden=false;display.menu();showWorlds()}
$("exitGame").onclick=back;$("finishExit").onclick=back;
$("repeat").onclick=()=>{if(!save.sound){save.sound=true;persist();updateSound()}speak(puzzleOpen&&levels[level].rounds?levels[level].rounds[found]?.prompt||levels[level].voice:levels[level].type==="count"?$("missionText").textContent:levels[level].voice)};
$("replay").onclick=()=>startLevel(level);$("nextLevel").onclick=()=>level<levels.length-1?startLevel(level+1):back();
const canvas=$("canvas"),ctx=canvas.getContext("2d",{alpha:false});
function resizePhase(){if($("play").hidden)return;W=display.fit(canvas,H)}
window.addEventListener("resize",resizePhase);window.addEventListener("arenaresize",resizePhase);window.visualViewport?.addEventListener("resize",resizePhase);
const bg=new Image();bg.src="floresta.png";
const lake=new Image();lake.src="lago.png";
const atlas=new Image();atlas.src="sprites.png";
let sprites=[];
atlas.onload=()=>{
 const cells=[
 [30,0,366,390],[422,0,365,390],[805,0,369,390],[1192,0,374,390],[1592,0,380,390],
 [30,397,366,396],[422,397,365,396],[805,397,369,396],[1192,397,374,396],[1592,397,380,396]
 ];
 sprites=cells.map(([sx,sy,sw,sh])=>{
   // Store precomputed sprite rendering cells; clean low-opacity antialiasing haze
   // so the approved transparent art composites cleanly against the new scene.
   let sc=document.createElement("canvas");sc.width=sw;sc.height=sh;let cc=sc.getContext("2d",{willReadFrequently:true});cc.drawImage(atlas,sx,sy,sw,sh,0,0,sw,sh);
   let d;try{d=cc.getImageData(0,0,sw,sh)}catch{return {image:sc,left:0,top:0,w:sw,h:sh}}const a=d.data;
   let left=sw,right=0,top=sh,bottom=0;
   for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){let i=(y*sw+x)*4+3,v=a[i];if(v<95)a[i]=0;else if(v<200)a[i]=Math.round((v-95)/105*200);if(v>205){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}}
   cc.putImageData(d,0,0);
   return {image:sc,left:Math.max(0,left-3),top:Math.max(0,top-3),w:Math.min(sw,right+4)-Math.max(0,left-3),h:Math.min(sh,bottom+4)-Math.max(0,top-3)};
 });
};
const keys={left:false,right:false};
let active=false,level=0,player=null,items=[],platforms=[],bonus=[],camera=0,found=0,particles=[],autotarget=null,time=0,msgTimer=0,doneAt=0;
let puzzleOpen=false,puzzleNextAt=0,roundCollected=0;
const pos=[400,620,840,1060,1280,1500,1720];
const gateXs=[540,1150,1760];
const countStarts=[390,930,1550];
const tokenLabels={circle:"círculo",square:"quadrado",triangle:"triângulo",red:"vermelho",blue:"azul",yellow:"amarelo",missing:"figura que falta","🍎":"maçã","🎁":"presente","🦋":"borboleta","🐞":"joaninha","🐝":"abelha","🐢":"tartaruga","🐸":"sapo","🐌":"caracol","⭐":"estrela","🐦":"passarinho","🌷":"flor"};
function correct(item,l=levels[level]){return l.type==="count"||item.kind===l.wanted}
function tokenMarkup(t){
 const obj=typeof t==="object"?t:{icon:t},v=obj.icon;
 return '<span class="token '+(["circle","square","triangle","red","blue","yellow","missing"].includes(v)?v:"")+(obj.size==="tiny"?" tiny":obj.size==="big"?" big-token":"")+'" aria-hidden="true">'+(v==="missing"?"?":tokenLabels[v]&&["circle","square","triangle","red","blue","yellow"].includes(v)?"":v)+'</span>'
}
function optionMarkup(o){
 if(o.position){const mark=tokenMarkup(o.icon);return '<span class="spatial-choice">'+(o.position==="above"?mark:'<span class="token"></span>')+'<span class="spatial-line"></span>'+(o.position==="below"?mark:'<span class="token"></span>')+'</span>'}
 const list=Array.isArray(o)?o:o.group;
 return '<span class="token-group'+(o.basket?' basket':'')+'">'+list.map(tokenMarkup).join("")+'</span>'
}
function optionLabel(o){
 if(o.position)return (tokenLabels[o.icon]||o.icon)+(o.position==="above"?" em cima":" embaixo");
 return (Array.isArray(o)?o:o.group).map(t=>typeof t==="object"?(tokenLabels[t.icon]||t.icon)+(t.size==="tiny"?" pequena":t.size==="big"?" grande":""):tokenLabels[t]||t).join(", ")
}
function closePuzzle(){puzzleOpen=false;puzzleNextAt=0;$("puzzle").hidden=true}
function showPuzzle(){
 if(puzzleOpen||found>=3||!active)return;
 puzzleOpen=true;puzzleNextAt=0;keys.left=keys.right=false;autotarget=null;player.vx=0;
 const r=levels[level].rounds[found];$("puzzlePrompt").textContent=r.prompt;$("missionText").textContent=r.prompt;
 $("puzzleReference").className="puzzle-reference"+(r.outline?" choice-outline":"");$("puzzleReference").innerHTML=(r.ref||[]).map(tokenMarkup).join("");
 const c=$("puzzleChoices");c.replaceChildren();r.options.forEach((o,i)=>{let b=document.createElement("button");b.type="button";b.className="puzzle-choice";b.innerHTML=optionMarkup(o);b.setAttribute("aria-label",optionLabel(o));b.onclick=()=>answerPuzzle(i,b);c.append(b)});
 $("puzzleFeedback").textContent="";$("puzzle").hidden=false;speak(r.prompt);
}
function answerPuzzle(i,button){
 if(!puzzleOpen||puzzleNextAt||doneAt)return;
 const r=levels[level].rounds[found];
 if(i!==r.answer){button.classList.add("try-again");$("puzzleFeedback").textContent=r.wrong;sound(false);speak(r.wrong);return}
 button.classList.add("correct");[...$("puzzleChoices").children].forEach(b=>b.disabled=true);
 $("puzzleFeedback").textContent="Muito bem! ★";sound(true);burst(gateXs[found],GROUND-110,levels[level].color);found++;updateProgress();speak("Muito bem!");
 if(found===3){doneAt=time+1.25}else{puzzleNextAt=time+.95}
}
function countRound(){
 roundCollected=0;let n=found+1,base=countStarts[found];items=Array.from({length:n},(_,j)=>({kind:"apple",x:base+j*140,y:GROUND-73,got:false,cool:0,phase:j*.7}));
 $("targetIcon").textContent=n+" 🍎";$("missionText").textContent="Pegue "+n+(n===1?" maçã!":" maçãs!");speak($("missionText").textContent);
}
function startLevel(i){
 if(!levels[i])return;if(window.MathArenaHub)window.MathArenaHub.suspend();closePuzzle();level=i;active=true;found=0;roundCollected=0;camera=0;time=0;particles=[];autotarget=null;doneAt=0;keys.left=keys.right=false;
 const l=levels[i];player={x:130,y:GROUND,vy:0,vx:0,face:1,ground:true,walk:0,squash:0};
 items=(l.items||[]).map((kind,j)=>({kind,x:pos[j],y:GROUND-73,got:false,cool:0,phase:j*.7}));
 platforms=l.type==="puzzle"?[{x:260,y:GROUND-125,w:145},{x:800,y:GROUND-125,w:130},{x:1410,y:GROUND-116,w:135}]:l.type==="count"?[{x:550,y:GROUND-125,w:130},{x:1240,y:GROUND-115,w:130}]:[{x:260,y:GROUND-128,w:120},{x:700,y:GROUND-115,w:130},{x:1270,y:GROUND-128,w:150}];
 bonus=platforms.map(p=>({x:p.x+p.w/2,y:p.y-52,got:false}));
 $("menu").hidden=true;$("play").hidden=false;$("finish").hidden=true;display.enter();resizePhase();$("exitGame").textContent=hubReturn?"← Vila":"← Aventuras";$("exitGame").setAttribute("aria-label",hubReturn?"Voltar à vila":"Voltar às aventuras");$("finishExit").textContent=hubReturn?"Voltar à vila":"Voltar às aventuras";$("levelName").textContent=worldInfo[l.world].name+" · "+l.name;$("missionText").textContent=l.mission;$("targetIcon").textContent=l.target;
 $("controlHint").textContent=l.type==="puzzle"?"Toque no baú para avançar!":"Toque nas figuras para buscar!";
 updateProgress();message(l.type==="puzzle"?"Vá até o baú de descobertas!":"Toque nas figuras ou use as setas!",3.5);window.scrollTo(0,0);
 if(l.type==="count")countRound();else speak(l.voice);
}
function updateProgress(){$("count").textContent=found+" / 3";$("stars").innerHTML=Array.from({length:3},(_,i)=>'<span class="'+(i<found?"on":"")+'">★</span>').join("");$("stars").setAttribute("aria-label",found+" de 3 desafios concluídos")}
function message(text,seconds=1.8){$("gameMessage").textContent=text;$("gameMessage").classList.add("visible");msgTimer=seconds}
function finish(){active=false;closePuzzle();autotarget=null;keys.left=keys.right=false;if(!save.completed.includes(level))save.completed.push(level);persist();const completeAdventure=save.completed.length===levels.length;const resultText=completeAdventure?"Todas as 10 fases do Infantil 1 foram concluídas!":levels[level].finish;$("finishText").textContent=resultText;$("nextLevel").textContent=level===levels.length-1?(hubReturn?"Voltar à vila ➜":"Ver aventuras ➜"):"Próxima aventura ➜";$("finish").hidden=false;$("gameMessage").classList.remove("visible");sound(true);speak("Parabéns! "+resultText)}
function burst(x,y,col){for(let j=0;j<16;j++)particles.push({x,y,vx:Math.cos(j*2.4)*(3+j%5),vy:-2-Math.sin(j*2.4)*4,age:0,life:45+j%16,color:col,size:4+j%5})}
function take(item){
 if(item.got||item.cool>0||doneAt)return;
 const l=levels[level];if(!correct(item,l)){item.cool=2.2;autotarget=null;message(l.wrong,2.3);sound(false);speak(l.wrong);return}
 item.got=true;sound(true);burst(item.x,item.y,l.color);player.squash=.3;autotarget=null;
 if(l.type==="count"){
  roundCollected++;let required=found+1;
  if(roundCollected<required){message(roundCollected+" de "+required+" maçãs!",1.5);speak(String(roundCollected));return}
  found++;updateProgress();if(found===3){message("Muito bem! Todas as cestas cheias!",2);speak("Muito bem!");doneAt=time+1.15}else{message("Cesta completa! Agora a próxima.",2);countRound()}return;
 }
 found++;updateProgress();message(found===3?"Muito bem! Você encontrou todos!":"Muito bem! "+found+" de 3 ★",2);speak(found===3?"Muito bem!":found+"! Muito bem!");if(found===3)doneAt=time+1.15
}
function jump(){if(active&&player&&player.ground&&!doneAt&&!puzzleOpen){player.vy=-17.8;player.ground=false;player.squash=.12;autotarget=null}}
function bindHold(id,key){let b=$(id);const stop=()=>{keys[key]=false;b.classList.remove("pressed")};b.onpointerdown=e=>{e.preventDefault();if(!active||puzzleOpen)return;autotarget=null;keys[key]=true;b.classList.add("pressed");b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=stop;b.addEventListener("keydown",e=>{if(e.code==="Space"||e.code==="Enter"){e.preventDefault();autotarget=null;keys[key]=true}});b.addEventListener("keyup",e=>{if(e.code==="Space"||e.code==="Enter"){e.preventDefault();stop()}})}
bindHold("left","left");bindHold("right","right");$("jump").onpointerdown=e=>{e.preventDefault();jump()};$("jump").addEventListener("keydown",e=>{if(e.code==="Enter"||e.code==="Space"){e.preventDefault();jump()}});
window.addEventListener("keydown",e=>{if(!active)return;const k=e.code;if(puzzleOpen){if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(k)){e.preventDefault();const buttons=[...$("puzzleChoices").children];let i=buttons.indexOf(document.activeElement);buttons[(i+(k==="ArrowLeft"||k==="ArrowUp"?-1:1)+buttons.length)%buttons.length]?.focus()}return;}if(["ArrowLeft","ArrowRight","ArrowUp","Space","KeyA","KeyD","KeyW"].includes(k)){if(e.target instanceof HTMLButtonElement&&(k==="Space"||k==="Enter"))return;e.preventDefault();if(k==="ArrowLeft"||k==="KeyA"){keys.left=true;autotarget=null}if(k==="ArrowRight"||k==="KeyD"){keys.right=true;autotarget=null}if(["ArrowUp","Space","KeyW"].includes(k)&&!e.repeat)jump()}});
window.addEventListener("keyup",e=>{if(["ArrowLeft","KeyA"].includes(e.code))keys.left=false;if(["ArrowRight","KeyD"].includes(e.code))keys.right=false});
window.addEventListener("blur",()=>{keys.left=keys.right=false;autotarget=null});
canvas.addEventListener("pointerdown",e=>{
 if(!active||doneAt||puzzleOpen)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width+camera,y=(e.clientY-r.top)*H/r.height;
 if(levels[level].type==="puzzle"&&found<3&&Math.abs(x-gateXs[found])<140&&Math.abs(y-(GROUND-72))<150){autotarget={x:gateXs[found],item:null};keys.left=keys.right=false;return}
 let hit=items.filter(o=>!o.got&&Math.abs(o.x-x)<80&&Math.abs(o.y-y)<115).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
 if(hit){if(!correct(hit)){take(hit);return}autotarget={x:hit.x,item:hit};keys.left=keys.right=false;message("Vamos buscar!",1.4)}
 else if(Math.abs(x-player.x)<95&&Math.abs(y-player.y+65)<140)jump();
 else {autotarget={x:Math.max(65,Math.min(LENGTH-45,x)),item:null};keys.left=keys.right=false}
});
function update(dt){
 if(!active||!player)return;
 time+=dt;let step=Math.min(dt*60,2.2);
 if(msgTimer>0){msgTimer-=dt;if(msgTimer<=0)$("gameMessage").classList.remove("visible")}
 if(doneAt&&time>=doneAt){finish();return}
 if(puzzleOpen){
  if(puzzleNextAt&&time>=puzzleNextAt){closePuzzle();$("missionText").textContent=levels[level].mission;message("Vamos para o próximo baú!",2);autotarget={x:gateXs[found],item:null}}
  else return;
 }
 for(let o of items)o.cool=Math.max(0,o.cool-dt);
 let direction=doneAt?0:(keys.right?1:0)-(keys.left?1:0);
 if(!direction&&autotarget&&!doneAt){let dist=autotarget.x-player.x;if(Math.abs(dist)>12)direction=Math.sign(dist);else{if(autotarget.item)take(autotarget.item);autotarget=null}}
 const speed=direction*5.9;player.vx+=(speed-player.vx)*Math.min(.23*step,1);if(Math.abs(player.vx)<.08)player.vx=0;
 player.x=Math.max(55,Math.min(LENGTH-55,player.x+player.vx*step));if(direction)player.face=direction;
 if(levels[level].type==="puzzle"&&found<3&&!doneAt&&player.x>=gateXs[found]-90){player.x=gateXs[found]-90;showPuzzle();return}
 const oldY=player.y;player.vy+=.7*step;player.y+=player.vy*step;player.ground=false;
 let landing=GROUND;
 for(let p of platforms){if(player.vy>=0&&oldY<=p.y+4&&player.y>=p.y&&player.x>p.x-10&&player.x<p.x+p.w+10)landing=Math.min(landing,p.y)}
 if(player.y>=landing){if(player.vy>4)player.squash=.18;player.y=landing;player.vy=0;player.ground=true}
 if(player.y>H+100){player.y=GROUND;player.vy=0}
 if(Math.abs(player.vx)>1&&player.ground)player.walk+=Math.abs(player.vx)*dt*2.55;
 player.squash=Math.max(0,player.squash-dt*2);
 if(!doneAt){
  if(autotarget?.item&&Math.abs(player.x-autotarget.item.x)<38&&player.y<GROUND-30){if(Math.abs(player.vx)<1)player.vx=0}
  for(let o of items){if(o.got)continue;if(autotarget?.item&&autotarget.item!==o)continue;if(Math.abs(o.x-player.x)<45&&Math.abs(o.y-(player.y-65))<70)take(o)}
  for(let b of bonus)if(!b.got&&Math.abs(b.x-player.x)<48&&Math.abs(b.y-(player.y-75))<78){b.got=true;burst(b.x,b.y,"#ffda6a");sound(true)}
 }
 const targetCamera=Math.max(0,Math.min(LENGTH-W,player.x-W*.36));camera+=(targetCamera-camera)*Math.min(.12*step,1);
 for(let a of particles){a.x+=a.vx*step;a.y+=a.vy*step;a.vy+=.17*step;a.age+=step}particles=particles.filter(a=>a.age<a.life);
}
function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function pathRound(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function rectRound(x,y,w,h,r,color){pathRound(x,y,w,h,r);ctx.fillStyle=color;ctx.fill()}
function star(x,y,r,color,stroke){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.48:r;ctx[i===0?"moveTo":"lineTo"](x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.stroke()}}
function platform(p){
 const x=p.x-camera;
 if(x<-p.w||x>W+10)return;
 ellipse(x+p.w/2,p.y+83,p.w*.54,12,"#163b1420");
 const wood=ctx.createLinearGradient(0,p.y,0,p.y+44);wood.addColorStop(0,"#ab713b");wood.addColorStop(.3,"#8c552b");wood.addColorStop(1,"#6b3d25");
 rectRound(x,p.y+4,p.w,36,14,wood);
 ctx.strokeStyle="#c7965b";ctx.lineWidth=2;for(let a=12;a<p.w-7;a+=20){ctx.beginPath();ctx.moveTo(x+a,p.y+14);ctx.lineTo(x+a-4,p.y+29);ctx.stroke()}
 const grass=ctx.createLinearGradient(0,p.y-10,0,p.y+13);grass.addColorStop(0,"#b1e66b");grass.addColorStop(.45,"#6cab36");grass.addColorStop(1,"#477934");rectRound(x-5,p.y-7,p.w+10,21,11,grass);
 for(let a=0;a<p.w;a+=18)ellipse(x+a+4,p.y+4,8,5,"#75af38");
}
function flower(x,y,color,r=32){
 const palette={red:["#f96b60","#da2e36","#ffb097"],yellow:["#ffe367","#dcab27","#fff1a6"],blue:["#78c7f2","#3776bb","#d0edff"]}[color];
 ctx.save();ctx.translate(x,y);
 ctx.strokeStyle="#298040";ctx.lineWidth=8;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(0,12);ctx.quadraticCurveTo(-3,32,0,48);ctx.stroke();ctx.save();ctx.rotate(-.5);ellipse(-16,30,17,7,"#57a73e");ctx.restore();ctx.save();ctx.rotate(.5);ellipse(16,30,17,7,"#73ba43");ctx.restore();
 for(let i=0;i<6;i++){let a=i*Math.PI/3;ctx.save();ctx.translate(Math.cos(a)*r*.8,Math.sin(a)*r*.8);ctx.rotate(a+Math.PI/2);let g=ctx.createLinearGradient(-15,-22,15,20);g.addColorStop(0,palette[2]);g.addColorStop(.48,palette[0]);g.addColorStop(1,palette[1]);ellipse(0,0,r*.61,r*.83,g);ctx.restore()}
 ellipse(0,0,r*.44,r*.44,"#ffd763");ellipse(-4,-4,7,5,"#fff3b0");ctx.restore();
}
function shape(x,y,kind){
 ctx.save();ctx.translate(x,y);ctx.lineWidth=4;
 const [base,light,dark]=kind==="circle"?["#329fdd","#8fe5ff","#1d6cbd"]:kind==="square"?["#f4c749","#fff09e","#b98117"]:["#f56a61","#ffc1a4","#bd3b45"];
 let g=ctx.createLinearGradient(-27,-31,32,30);g.addColorStop(0,light);g.addColorStop(.33,base);g.addColorStop(1,dark);
 ctx.beginPath();
 if(kind==="circle")ctx.arc(0,0,34,0,Math.PI*2);
 if(kind==="square")ctx.roundRect(-31,-31,62,62,8);
 if(kind==="triangle"){ctx.moveTo(0,-38);ctx.lineTo(38,31);ctx.lineTo(-38,31);ctx.closePath()}
 ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=dark;ctx.stroke();ellipse(-9,-14,10,5,"#fff8ed99");ctx.restore();
}
function apple(x,y,r){
 ctx.save();ctx.translate(x,y);const g=ctx.createRadialGradient(-r*.4,-r*.55,1,0,0,r*1.3);g.addColorStop(0,"#ffb09b");g.addColorStop(.45,"#f65a4f");g.addColorStop(1,"#b62d3e");
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-r*.74);ctx.bezierCurveTo(-r*1.38,-r*1.6,-r*1.35,r*.65,-r*.3,r);ctx.quadraticCurveTo(0,r*1.08,r*.15,r*.88);ctx.bezierCurveTo(r*1.25,r*1.2,r*1.48,-r*1.48,0,-r*.74);ctx.fill();
 ctx.strokeStyle="#74472a";ctx.lineWidth=Math.max(3,r*.13);ctx.beginPath();ctx.moveTo(0,-r*.75);ctx.lineTo(r*.18,-r*1.23);ctx.stroke();ctx.save();ctx.translate(r*.3,-r*1.14);ctx.rotate(-.55);ellipse(0,0,r*.46,r*.2,"#5cb646");ctx.restore();ellipse(-r*.43,-r*.35,r*.16,r*.25,"#ffe4d490");ctx.restore();
}
function drawItem(o,l){
 if(o.got)return;let x=o.x-camera;if(x<-85||x>W+85)return;
 const y=o.y+Math.sin(time*2.4+o.phase)*4;
 ellipse(x,GROUND-3,l.type==="size"&&o.kind==="small"?20:39,8,"#1e481a30");
 if(autotarget?.item===o){ctx.strokeStyle="#fff8ad";ctx.lineWidth=5;ctx.beginPath();ctx.arc(x,y,57+Math.sin(time*9)*3,0,Math.PI*2);ctx.stroke()}
 if(o.cool>0){ctx.globalAlpha=.67+.2*Math.sin(time*10)}
 if(l.type==="flower")flower(x,y-8,o.kind);
 if(l.type==="shape")shape(x,y,o.kind);
 if(l.type==="size")apple(x,y+(o.kind==="small"?14:0),o.kind==="small"?21:40);
 if(l.type==="count")apple(x,y,36);
 ctx.globalAlpha=1;
}
function backdrop(){
 const scenery=levels[level].world===1&&lake.complete&&lake.naturalWidth?lake:bg;
 if(scenery.complete&&scenery.naturalWidth){
  const ratio=scenery.naturalWidth/(scenery.naturalHeight||scenery.height||941);
  const tileW=Math.max(W,H*ratio),tileH=tileW/ratio,offset=(camera*.19+(tileW-W)*.5)%tileW;
  ctx.drawImage(scenery,-offset,H-tileH,tileW,tileH);
  if(offset+W>tileW){ctx.save();ctx.translate(tileW*2-offset,0);ctx.scale(-1,1);ctx.drawImage(scenery,0,H-tileH,tileW,tileH);ctx.restore()}
 }
 else{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#72d5f2");g.addColorStop(1,"#d5f2af");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(let i=0;i<8;i++)ellipse(i*180,510,140,125,"#79b660")}
 // Playable grassy meadow lip and layered earth, with natural rounded edges.
 const g=ctx.createLinearGradient(0,GROUND,0,H);g.addColorStop(0,"#7ebd43");g.addColorStop(.15,"#5c9f32");g.addColorStop(.17,"#867347");g.addColorStop(.37,"#876343");g.addColorStop(1,"#6a492d");ctx.fillStyle=g;ctx.fillRect(0,GROUND-3,W,H-GROUND+3);
 for(let i=-2;i<Math.ceil(W/24)+2;i++){const n=i+Math.floor(camera/24),x=n*24-camera,h=5+Math.sin(n*3.1)*6;ellipse(x,GROUND+1,17,9+h*.25,"#7ebb45");ellipse(x+5,GROUND-3,9,4,"#b0d65c")}
 for(let i=-2;i<W/48+2;i++){const n=i+Math.floor(camera/48),x=n*48-camera,yy=GROUND+44+Math.abs(Math.sin(n*9.21))*90;ellipse(x,yy,13+Math.abs(Math.sin(n))*10,5,"#aa805344");ellipse(x+20,yy-12,6,3,"#49382535")}
 // Tiny natural flowers along the foreground.
 for(let i=-1;i<W/120+2;i++){const n=i+Math.floor(camera/120),x=n*120-camera+25,yy=GROUND+10;for(let j=0;j<3;j++)ellipse(x+j*5,yy+Math.sin(j*2+n)*3,2.4,2.4,j%2?"#feeeb2":"#f5f7dc")}
}
function sign(x,y,text){x-=camera;if(x<-120||x>W+100)return;rectRound(x-6,y+3,12,70,6,"#94613a");rectRound(x-46,y-12,92,41,10,"#9e7541");rectRound(x-43,y-15,86,38,8,"#f4db8f");if(text==="➜"){ctx.strokeStyle="#526234";ctx.lineWidth=5;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(x-17,y+4);ctx.lineTo(x+17,y+4);ctx.moveTo(x+5,y-8);ctx.lineTo(x+17,y+4);ctx.lineTo(x+5,y+16);ctx.stroke()}else{star(x,y+4,13,"#e5a43b","#a67b36")}}
function drawPlayer(){
 let p=player,x=p.x-camera,y=p.y;
 ellipse(x,Math.min(GROUND,p.y)+2,43,8,"#24421c47");
 let walking=p.ground&&Math.abs(p.vx)>.6;
 const bob=walking?Math.abs(Math.sin(p.walk))*8:Math.sin(time*3)*2,tilt=walking?Math.sin(p.walk)*.055+p.face*.025:0,sy=1-p.squash*.36,sx=1+p.squash*.25;
 ctx.save();ctx.translate(x,y-bob);ctx.scale(p.face*sx,sy);ctx.rotate(tilt);
 const s=sprites[save.character];
 if(s?.w>5&&s?.h>5){let h=158,w=h*s.w/s.h;ctx.drawImage(s.image,s.left,s.top,s.w,s.h,-w/2,-h,w,h)}
 else {ctx.font="105px sans-serif";ctx.textAlign="center";ctx.fillText(animals[save.character].emoji,0,-12)}
 ctx.restore();
}
function drawGate(x,index){
 const sx=x-camera;if(sx<-155||sx>W+155)return;
 const done=index<found;let y=GROUND-72;
 ellipse(sx,GROUND-2,76,11,"#22472a44");
 const wood=ctx.createLinearGradient(sx-50,y-44,sx+55,y+55);wood.addColorStop(0,"#df9f49");wood.addColorStop(.52,"#b16c32");wood.addColorStop(1,"#754323");
 rectRound(sx-64,y-29,128,94,14,wood);rectRound(sx-69,y-52,138,43,18,done?"#78bb68":"#eeb756");
 rectRound(sx-65,y+11,130,10,4,"#f5c871");rectRound(sx-12,y-19,24,38,6,done?"#b7e89c":"#ffdb79");
 if(done){ctx.strokeStyle="#215f42";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(sx-7,y-1);ctx.lineTo(sx-1,y+5);ctx.lineTo(sx+9,y-8);ctx.stroke()}else{star(sx,y-82,21,"#ffe68a","#e3a83b")}
}
function draw(){
 if(!player)return;
 backdrop();
 for(let p of platforms)platform(p);
 sign(225,GROUND-72,"➜");sign(2550,GROUND-72,"★");
 for(let b of bonus){if(!b.got){let x=b.x-camera,y=b.y+Math.sin(time*3+b.x)*5;if(x>-40&&x<W+40){ellipse(x,y,35,35,"#fff09a26");star(x,y,27,"#ffdc59","#e1a532");star(x-2,y-3,14,"#fff4a7")}}}
 if(levels[level].type==="puzzle")gateXs.forEach(drawGate);
 for(let o of items)drawItem(o,levels[level]);
 drawPlayer();
 for(let a of particles){ctx.globalAlpha=Math.max(0,1-a.age/a.life);star(a.x-camera,a.y,a.size,a.color)}ctx.globalAlpha=1;
 // Mini journey strip shows location without interrupting the game.
 
 if(doneAt){for(let i=0;i<7;i++){star(W*.5+Math.cos(time*2+i)*170,170+Math.sin(time*2+i)*50,17,"#ffdf63")}}
}
let last=performance.now();
function loop(now){let dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;if(active){update(dt);draw()}requestAnimationFrame(loop)}requestAnimationFrame(loop);
let promptEvent;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;$("install").hidden=false});
$("install").onclick=async()=>{if(promptEvent){await promptEvent.prompt();promptEvent=null;$("install").hidden=true}};
if("serviceWorker"in navigator&&/^https?:$/.test(location.protocol)){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
