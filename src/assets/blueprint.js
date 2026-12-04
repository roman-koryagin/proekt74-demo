import {ductCalculation} from './duct.js'
const colors=['#067c91','#ef520e','#155ed4','#89419e']
export function project([x,y,z],a){
 const s=Math.sin(a),c=Math.cos(a)
 return [x*c-y*s,(x*s+y*c)*.38-z*.925]
}
function model(root){
 const q=s=>root.querySelector(s),canvas=q('canvas'),ctx=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion:reduce)')
 let angle=-.46,delta=0,target=0,paused=reduce.matches,layer=-1,visible=false,raf=0,last=0,time=0
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!ctx||!w||!h)return
  const d=Math.min(devicePixelRatio||1,2),scale=Math.min(w/17.1,(h-45)/(13.2+delta*1.85))
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
  ctx.translate(w/2,(h-38)/2);ctx.scale(scale,scale);ctx.lineJoin='round';ctx.lineCap='round'
  const step=3.2+delta
  function path(pts,col,width=.02,fill='',flow=false){
   ctx.beginPath()
   pts.forEach(([x,y,z],i)=>{const p=project([x,y,z-step-.3],angle);i?ctx.lineTo(...p):ctx.moveTo(...p)})
   if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
   if(flow){ctx.setLineDash([.12,.5]);ctx.lineDashOffset=-(time/450)%1.24}
   ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()
   if(flow){ctx.setLineDash([]);ctx.lineDashOffset=0}
  }
  const rect=(x,y,z,a,b)=>[[x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z],[x-a,y-b,z]]
  function box(x,y,z,a,b,t){
   const lo=rect(x,y,z,a,b),hi=rect(x,y,z+t,a,b)
   for(let i=0;i<4;i++){
    const j=i+1
    if(Math.sin(angle)*(lo[j][1]-lo[i][1])-Math.cos(angle)*(lo[j][0]-lo[i][0])>=0)
      path([lo[i],lo[j],hi[j],hi[i]],'#425665',.025,'#c4d1db')
   }
   path(hi,'#425665',.03,'#f5faff')
  }
  function pipe(id,pts,size=.13){
   ctx.globalAlpha=layer<0||id===layer?1:.075
   path(pts,colors[id],size)
   path(pts,'#fffd',size*.33,'',true)
   ctx.globalAlpha=1
  }
  for(let i=0;i<=2;i++){
   const z=i*step,top=z+2.76
   path(rect(0,0,z,7,3.1),'#647583',.035,i===0?'#dce5edcc':'#c6d5e32c')
   path(rect(0,0,z-.14,7,3.1),'#718592',.025)
   for(let x=-6.8;x<=6.9;x+=3.4){
    path([[x,-3,z],[x,3,z]],'#93a5b380')
    if(i<2)for(const y of [-3,3]){
     path([[x,y,z],[x,y,z+3.2]],'#687986',.07)
     if(delta)path([[x,y,z+3.2],[x,y,z+step]],'#a9b5c1',.025)
    }
   }
   if(i===2)break
   pipe(0,[[-5,-1,z+step+.22],[-5,-1,top],[5.6,-1,top]],.32)
   for(const x of [-3.9,-.8,2.3,5.3]){
    pipe(0,[[x,-1,top],[x,1.7,top],[x,1.7,top-.26]],.18)
    box(x,1.7,top-.32,.35,.22,.1)
   }
   pipe(1,[[6.3,2.45,z+.2],[6.3,2.45,top-.35],[-6,2.45,top-.35]])
   pipe(1,[[6,2.16,z+.2],[6,2.16,top-.58],[-5.75,2.16,top-.58]],.085)
   for(const x of [-5.8,-2.5,1,4.4]){
    pipe(1,[[x,2.45,top-.35],[x,2.45,z+.4],[x+.92,2.45,z+.4],[x+.92,2.16,top-.58]],.08)
    for(let k=0;k<7;k++)pipe(1,[[x+.15*k,2.45,z+.35],[x+.15*k,2.45,z+.88]],.074)
   }
   pipe(2,[[5.7,-2.32,z+.3],[-4.2,-2.32,z+.3]])
   pipe(3,[[-4.5,-1.8,z+.24],[-4.5,-1.8,z+.06],[6.5,-1.8,z-.1]],.15)
   for(const x of [-4,0,3.8]){
    pipe(2,[[x,-2.32,z+.3],[x,-2.32,z+1.25],[x,-1.85,z+1.25]],.085)
    pipe(3,[[x,-1.8,z+.78],[x,-1.8,z-.05]],.12)
   }
   if(!i){
    pipe(2,[[5.7,-2.32,z+.3],[5.7,-2.32,step+.3]])
    pipe(3,[[6.5,-1.8,step-.1],[6.5,-1.8,-.4],[7.65,-1.8,-.4]])
    pipe(1,[[6.3,2.45,z+.2],[6.3,2.45,step+.2]])
    pipe(1,[[6,2.16,z+.2],[6,2.16,step+.2]],.085)
    box(5.5,-2.3,.06,.7,.5,1.1)
   }
  }
  const roof=2*step
  box(-3.5,-1,roof,2,.84,.92);box(2.5,-1,roof,1.5,.75,.88)
  pipe(0,[[-1.5,-1,roof+.48],[1,-1,roof+.48]],.4)
  for(const x of [-4.6,-3.5,-2.4,1.9,3.1]){
   const circle=Array.from({length:31},(_,i)=>[x+Math.sin(i*Math.PI/15)*.45,-1+Math.cos(i*Math.PI/15)*.45,roof+1])
   path(circle,'#263442',.04,'#617480')
   for(let a=0;a<6;a++)path([[x,-1,roof+1],circle[a*5]],'#dde9ee',.046)
  }
 }
 function tick(now){
  raf=0;if(!visible||root.hidden)return
  const dt=Math.min(60,now-last);last=now
  if(!paused)time+=dt
  delta=reduce.matches?target:delta+(target-delta)*dt*.014
  if(Math.abs(target-delta)<.005)delta=target
  draw();if(!paused||target!==delta)raf=requestAnimationFrame(tick)
 }
 function start(){if(!raf&&visible&&!root.hidden){last=performance.now();raf=requestAnimationFrame(tick)}}
 new IntersectionObserver(r=>{visible=r[0].isIntersecting;start()}).observe(canvas)
 new ResizeObserver(draw).observe(canvas)
 function pause(){q('[data-pause]').textContent=paused?'Потоки':'Пауза';start()}
 pause();q('[data-pause]').onclick=()=>{paused=!paused;pause()}
 q('[data-split]').onclick=e=>{target=target?0:1.9;e.currentTarget.setAttribute('aria-pressed',String(!!target));e.currentTarget.textContent=target?'Свести этажи':'Разнести этажи';start()}
 reduce.onchange=()=>{paused=reduce.matches;pause()}
 root.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>{angle+=Number(b.dataset.turn)*Math.PI/8;draw()})
 let drag
 canvas.onpointerdown=e=>{drag=[e.clientX,angle];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag){angle=drag[1]+(e.clientX-drag[0])*.009;draw()}}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();angle+=e.key==='ArrowLeft'?-.22:.22;draw()}}
 return id=>{layer=id;draw();start()}
}
export function setupStudio(){
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],scene=q('.model'),belt=all('.belt button')
 let layer=-1,show
 function view(is3d){
  scene.hidden=!is3d;q('.render').hidden=is3d
  all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.view==='model')===is3d)))
  belt.forEach((b,i)=>{
    if(is3d){b.removeAttribute('aria-haspopup');b.setAttribute('aria-pressed',String(i===layer))}
    else{b.removeAttribute('aria-pressed');b.setAttribute('aria-haspopup','dialog')}
  })
  if(is3d){show??=model(scene);show(layer)}
  q('[data-hint]').textContent=is3d?(layer<0?'Вращайте схему и выбирайте систему ниже':belt[layer].textContent+' · нажмите для сброса'):'Выберите узел на разрезе'
  q('.figfoot span+span').hidden=is3d
  q('[data-from-model]').hidden=!is3d||layer===-1
  if(is3d&&layer>=0){
    q('[data-from-model]').href='/brief/?system='+belt[layer].dataset.system
    q('[data-from-model]').setAttribute('aria-label','В задание: '+belt[layer].textContent)
  }
 }
 all('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view==='model'))
 all('[data-node]').forEach(b=>b.onclick=()=>{
  const id=Number(b.dataset.node)
  if(!scene.hidden){layer=layer===id?-1:id;view(true);return}
  const dialog=all('.node')[id];dialog.showModal();dialog.scrollTop=0
 })
 all('.node').forEach(el=>el.onclick=e=>{if(e.target===el||e.target.closest('.close-button'))el.close()})
 all('[data-case]').forEach((b,i)=>b.onclick=()=>{
  all('[data-case]').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
  all('[data-story]').forEach((el,j)=>el.hidden=i!==j)
 })
 const diam=q('#diam')
 diam.oninput=()=>{
  const d=Number(diam.value),r=ductCalculation({flow:1080,unit:'m3h',shape:'round',diameter:d,mode:'velocity'})
  q('[data-speed]').textContent=r.velocity.toLocaleString('ru',{maximumFractionDigits:2})+' м/с'
  q('.circle').style.width=d/630*86+'%';q('output[for=diam]').textContent=d+' мм'
  q('[data-go]').href='/calculator/?diameter='+d
 };diam.oninput()
}
