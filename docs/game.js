const $=s=>document.querySelector(s),main=$('main')
const names=['Reflex','Memory','Numbers','Logic','Precision','Mixed']
const colors=['#bcff35','#b18aff','#48cdff','#ffad51','#ff729f','#61f5c4']
const paths=['M14 2 4 14h7l-1 8 10-13h-7z','M4 3h6v7H3V3zM15 3h6v7h-7V3zM3 14h7v7H3zM14 14h7v7h-7z','M10 3 6 21M18 3l-4 18M4 9h17M3 15h17','M12 2l5 5-5 5-5-5zM6 12l5 5-5 5-5-5zM18 12l5 5-5 5-5-5z','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 8a4 4 0 1 0 .01 0M12 12h.01','M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3','M4 9h4l5-4v14l-5-4H4zM17 9q3 3 0 6M20 6q5 6 0 12','M4 9h4l5-4v14l-5-4H4zM17 10l5 5m0-5-5 5','M5 20v-6M12 20V4M19 20V9','M5 5l14 14M19 5 5 19','M8 5l11 7-11 7z','M5 4h14v16H5zM9 2v4m6-4v4M5 9h14m-10 5 2 2 4-4','M9 6l6 6-6 6']
const icon=i=>`<svg viewBox="0 0 24 24" fill="${i===10?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[i]}"/></svg>`
let data=JSON.parse(localStorage.seconds||'{"best":[0,0,0,0,0,0],"xp":0,"days":0,"sound":true,"rounds":0}')
let mode=0,day='',daily=false,audio,score,combo,max,correct,end,timer,frame,kind,level
function save(){localStorage.seconds=JSON.stringify(data)}
function tone(f){
 if(!data.sound||!window.AudioContext)return
 audio??=new AudioContext();audio.resume()
 let a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 a.frequency.value=f;g.gain.value=.085;g.gain.exponentialRampToValueAtTime(.001,t+.14)
 a.connect(g).connect(audio.destination);a.start();a.stop(t+.15)
}
const closeBtn='<button aria-label="Tilbake" onclick="home()">'+icon(9)+'</button>'
const progress=()=>`<section><em>Nivå ${1+Math.floor(data.xp/500)}</em><div class=track><div style="width:${data.xp%500/5}%"></div></div>${data.xp%500} / 500 XP</section>`
function home(){
 clearTimeout(timer);cancelAnimationFrame(frame);daily=false
 day=new Date().toDateString()
 main.innerHTML=`<header><strong><i></i> 60 SECONDS</strong><button aria-label="Lyd" aria-pressed="${data.sound}" onclick="data.sound=!data.sound;save();home();tone(600)">${icon(data.sound?6:7)}</button><button aria-label="Meny" onclick="menu()"><svg viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" d="M3 6h18M3 12h18M3 18h18"/></svg></button></header>
 <div class=hero><canvas></canvas><div class=dial><svg viewBox="0 0 200 200">${Array.from({length:60},(_,i)=>`<path transform="rotate(${i*6} 100 100)" stroke="#bdff35" stroke-width="${i%5?1.7:3}" d="M100 3V${i%5?12:18}"/>`).join('')}<circle cx="100" cy="100" r="78" fill="none" stroke="#bcff3533"/></svg><b>60</b><small>Sekunder</small></div></div>
 <div class=row><small>Velg modus</small><small id=best></small></div>
 <div class=grid>${names.map((n,i)=>`<button class=mode style="--c:${colors[i]}" onclick="selectMode(${i});tone(400+${i}*60)">${icon(i)}${n}</button>`).join('')}</div>
 <button class=play onclick="start()">${icon(10)}Start spill</button>
 <button class=daily onclick="challenge()">${icon(11)}<span>Dagens utfordring<div>${task()} · ${data.day===day?'Fullført ✓':'+100 XP'}</div></span>${icon(12)}</button>${progress()}`
 selectMode(mode);waves()
}
function selectMode(i){
 mode=i;document.querySelectorAll('.mode').forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)})
 $('#best').innerHTML='Rekord <em>'+data.best[i]+'</em>'
}
function waves(){
 const c=$('canvas');if(!c)return
 const w=c.width=c.clientWidth*2,h=c.height=c.clientHeight*2,x=c.getContext('2d')
 for(let j=0;j<35;j++)for(let i=0;i<w;i+=9){
 let a=(i-w/2)/h,b=j/35,y=h*(.47+b*.26+.13*Math.sin(a*5+b*4)+.09*Math.sin(a*9-b*3))
 x.fillStyle='rgba(174,255,38,'+(.48*(1-b)**1.5*Math.min(1,Math.abs(a)*2))+')'
 x.fillRect(i,y,2.6,2.6)
 }
}
addEventListener('resize',waves)
function stats(){
 main.innerHTML=`<header><h2>Personlige rekorder</h2>${closeBtn}</header>${progress()}<div class=panel>${names.map((n,i)=>`<div class=row style="color:${colors[i]}">${icon(i)}<b style="margin-right:auto">${n}</b>${data.best[i]}</div>`).join('')}</div><p>${data.rounds} runder · ${data.days} daglige utfordringer fullført</p>`
}
const goal=()=>200+new Date(day).getDate()%4*50
const task=()=>goal()+' poeng i '+names[new Date(day).getDate()%6]
function challenge(){
 day=new Date().toDateString();mode=new Date(day).getDate()%6;daily=true
 main.innerHTML=`<header><h2>Dagens utfordring</h2>${closeBtn}</header><h1>${names[mode]}</h1><p>Få minst ${task()} på 60 sekunder.<br>${data.day===day?'Du har allerede fått dagens bonus.':'Belønning · 100 XP'}</p><button class=play onclick="start()">Start utfordring</button>`
}
const rand=n=>Math.floor(Math.random()*n)
function start(){
 tone(480);score=combo=max=correct=0
 main.innerHTML=`<header><h2 id=time>60</h2><b>${names[mode]}</b><button aria-label="Avbryt runden" onclick="home()">${icon(9)}</button></header><div class=track><div id=bar></div></div><div class=row><small id=points>0 poeng</small><em id=combo>0× combo</em></div><h2 id=prompt></h2><div class=board></div><p id=hint></p>`
 end=performance.now()+60000;next();tick()
}
function tick(){
 let left=end-performance.now()
 if(left<=0)return finish()
 $('#time').textContent=Math.ceil(left/1000)+' s';$('#bar').style.transform='scaleX('+left/60000+')'
 frame=requestAnimationFrame(tick)
}
function next(){
 level=Math.min(5,Math.floor(correct/4))
 kind=mode===5?rand(5):mode
 const board=$('.board'),hint=$('#hint'),title=$('#prompt')
 let n=kind===0&&level>=2?4:3,locked=false
 board.innerHTML='';board.onclick=null;board.style.background='';board.style.borderRadius='20px'
 title.textContent=['Trykk på det grønne feltet','Husk rekkefølgen','Velg det minste tallet','Finn neste tall','Treff blinken'][kind]
 hint.textContent=names[kind]+' · Trinn '+(level+1)
 function answer(ok){
 if(locked||performance.now()>=end)return
 locked=true;clearTimeout(timer)
 combo=ok?combo+1:0;max=Math.max(max,combo)
 let gain=ok?(kind===1?40:kind===3?25:10)+Math.min(20,combo-1)*2:0
 if(ok)correct++
 score+=gain;tone(ok?520+Math.min(combo,16)*32:135)
 $('#points').textContent=score+' poeng';$('#combo').textContent=combo+'× combo'
 hint.innerHTML=ok?'<em>+'+gain+'</em>':'<span style="color:#ff7187">Bom!</span>'
 board.animate([{opacity:.55,transform:ok?'scale(.97)':'translateX(-7px)'},{opacity:1,transform:'none'}],{duration:160})
 timer=setTimeout(next,ok?115:390)
 }
 function grid(count,cols,fn){
 board.style.gridTemplateColumns='repeat('+cols+',1fr)'
 return Array.from({length:count},(_,i)=>{
 let b=document.createElement('button');board.append(b);b.onclick=()=>fn(i);return b
 })
 }
 if(kind===4){
 board.style.background='#171a20';board.onclick=e=>{if(e.target===board)answer(false)}
 let b=grid(1,1,()=>answer(true))[0],s=24-level*2
 b.className='hit target';b.style.cssText='width:'+s+'%;height:'+s+'%;left:'+rand(100-s)+'%;top:'+rand(100-s)+'%'
 }else if(kind===0){
 let k=rand(n*n),cells=grid(n*n,n,i=>answer(i===k))
 cells[k].className='hit';timer=setTimeout(()=>answer(false),1800-level*230)
 }else if(kind===1){
 let seq=Array.from({length:3+Math.floor(level/2)},()=>rand(9)),pos=0,show=true
 let cells=grid(9,3,i=>{
 if(show||locked)return
 if(i!==seq[pos++])return answer(false)
 tone(300+i*55);cells[i].animate([{background:'#bcff35'},{background:'#17191f'}],220)
 if(pos===seq.length)answer(true)
 })
 function flash(i){
 if(i===seq.length){show=false;title.textContent='Gjenta mønsteret';return}
 let b=cells[seq[i]];b.className='hit';tone(300+seq[i]*55)
 timer=setTimeout(()=>{b.className='';timer=setTimeout(()=>flash(i+1),125)},430-level*40)
 }
 timer=setTimeout(()=>flash(0),330)
 }else{
 let logic=kind===3,size=logic||level<2?4:9,values=new Set(),key
 if(logic){
 let a=rand(15)+1,d=1+rand(4+level*3),inc=level>=2?1+rand(level):0
 let seq=Array.from({length:5},(_,i)=>a+d*i+inc*i*(i-1)/2)
 key=seq.pop();title.textContent=seq.join(' · ')+' · ?';hint.textContent='Logic · Finn neste tall'
 values.add(key)
 }
 while(values.size<size)values.add(logic?key+rand(11)-5:rand(15+level*180)+1)
 let v=[...values];if(!logic)key=Math.min(...v)
 for(let i=size-1;i>0;i--){let j=rand(i+1);[v[i],v[j]]=[v[j],v[i]]}
 grid(size,Math.sqrt(size),i=>answer(v[i]===key)).forEach((b,i)=>b.textContent=v[i])
 }
}
function finish(){
 clearTimeout(timer);tone(880)
 let record=score>data.best[mode],bonus=daily&&score>=goal()&&data.day!==day
 if(bonus){data.day=day;data.days++}
 let xp=Math.ceil(score/10)+(bonus?100:0)
 data.xp+=xp;data.rounds++;if(record)data.best[mode]=score;save()
 main.innerHTML=`<header><h2>${names[mode]}</h2>${closeBtn}</header><p>${record?'Ny personlig rekord!':'Tiden er ute'}</p><h1>${score} poeng</h1><p>${correct} riktige · ${max}× beste combo<br>${daily?(score>=goal()?'Utfordring fullført!':'Mål · '+goal()+' poeng')+'<br>':''}<em>+${xp} XP</em></p>${progress()}<button class=play onclick="start()">Spill igjen</button><button style="height:54px" onclick="home()">Velg modus</button>`
}
home()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')

function menu(){
 main.innerHTML=`<header><h2>Meny</h2>${closeBtn}</header>
 <button class=play onclick="stats()">${icon(8)} Statistikk</button>
 <button style="min-height:58px" onclick="updateGame(this)">↻ Update game</button>
 <p role=status>Hent siste versjon. Rekorder og XP beholdes.</p>`
}
async function updateGame(button){
 const status=$('[role=status]')
 button.disabled=true
 status.textContent='Henter siste versjon …'
 try{
  const registration=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,8000))])
  registration.update().catch(()=>{})
  const channel=new MessageChannel()
  const success=await new Promise(resolve=>{
   const timeout=setTimeout(()=>resolve(false),15000)
   channel.port1.onmessage=e=>{clearTimeout(timeout);resolve(e.data)}
   registration.active.postMessage('refresh',[channel.port2])
  })
  if(!success)throw Error()
  if(button.isConnected)location.reload()
 }catch{
  status.textContent='Kunne ikke oppdatere. Sjekk nettet og prøv igjen.'
  button.disabled=false
 }
}
