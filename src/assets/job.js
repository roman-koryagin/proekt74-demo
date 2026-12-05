import {decimal,ductCalculation} from './duct.js'
const key='p74.job.2'
const pendingCalculations='p74.attached'
export function read(k,fallback){try{return JSON.parse(sessionStorage.getItem(k))??fallback}catch{return fallback}}
export function write(k,data){try{sessionStorage.setItem(k,JSON.stringify(data));return true}catch{return false}}
export function download(text,name,mime='text/plain'){
 const url=URL.createObjectURL(new Blob(['\uFEFF',text],{type:mime+';charset=utf-8'}))
 const link=document.createElement('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export const systems={
 ventilation:['Вентиляция','Назначение помещений, число людей и режим работы оборудования'],
 heating:['Отопление','Источник тепла, данные об утеплении и желаемая температура помещений'],
 water:['Водоснабжение','Место ввода воды, условия подключения и расположение сантехники'],
 drainage:['Канализация','Расположение выпусков, точка отвода стоков и известные высотные отметки'],
 'air-conditioning':['Кондиционирование','Назначение и теплопритоки помещений, место для наружных блоков и отвод конденсата'],
 'heat-supply':['Теплоснабжение','Точка подключения, технические условия и расчётная нагрузка'],
 itp:['Тепловой пункт (ИТП)','Технические условия, тепловые нагрузки и параметры существующего ввода']
}
const sectors={
 home:['Частный дом','Этажность и режим проживания','Поэтажные планы дома и схема участка'],
 industry:['Производство или склад','Высота цеха, оборудование или режим смен','План цеха с высотами и расстановкой оборудования'],
 business:['Коммерческий объект','Назначение помещения и часы работы','План помещения и технические условия собственника']
}
export function itemsFor(job){
 const items=[sectors[job.sector]?.[2]||'План объекта с основными размерами']
 if(['Действующий объект','Реконструкция'].includes(job.state))items.push('Фотографии действующих сетей и описание того, что нужно изменить')
 if(job.work==='Только монтаж')items.push('Рабочий проект и спецификация оборудования')
 for(const id of job.systems)if(Object.hasOwn(systems,id))items.push(systems[id][1])
 return items
}
export function jobText(j){
 const [type,prompt]=sectors[j.sector]
 return ['Объект — '+type,j.city&&'Город — '+j.city,j.area&&'Площадь — '+decimal(j.area).toLocaleString('ru',{maximumFractionDigits:6})+' м²','Стадия — '+j.state,j.specific&&prompt+' — '+j.specific,'Работы — '+j.work,'Системы — '+j.systems.map(id=>systems[id][0]).join(', '),j.notes&&'Комментарий — '+j.notes,
 j.systems.includes('ventilation')&&j.calcs.length?'\nВоздуховоды · предварительные расчёты\n'+j.calcs.join('\n'):'',
 '\nЧто подготовить\n'+itemsFor(j).map(x=>'• '+x).join('\n')].filter(Boolean).join('\n')
}
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
export function setupJob(form){
 const field=name=>form.elements.namedItem(name),err=q('#job .input-error'),status=q('#job .save-state')
 const params=new URLSearchParams(location.search),system=params.get('system'),sector=params.get('sector')
 const draft=read(key,{}),values=['city','area','specific','notes','work','state']
 let calcs=Array.isArray(draft.calcs)?draft.calcs:[]
 const incoming=params.has('attach')?read(pendingCalculations,[]):[]
 let attached=Array.isArray(incoming)&&incoming.length>0
 if(attached)calcs=[...new Set([...calcs,...incoming])]
 let step=0
 for(const name of values)if(typeof draft[name]==='string')field(name).value=draft[name]
 field('sector').value=Object.hasOwn(sectors,sector)?sector:draft.sector||''
 if(field('sector').value!==draft.sector)field('specific').value=''
 all('[name=systems]').forEach(b=>b.checked=(draft.systems||[]).includes(b.value)||system===b.value||system==='engineering')
 if(sector||system||params.has('attach'))history.replaceState(null,'',location.pathname)
 function extract(){
  return {...Object.fromEntries(values.map(name=>[name,field(name).value.trim()])),sector:field('sector').value,systems:new FormData(form).getAll('systems'),calcs}
 }
 function render(){
  const j=extract()
  q('[data-spec]').hidden=!j.sector
  q('[data-spec] span').textContent=sectors[j.sector]?.[1]||''
  q('[data-checklist]').replaceChildren(...itemsFor(j).map(text=>{const e=document.createElement('li');e.textContent=text;return e}))
  q('[data-linked]').hidden=!calcs.length||!j.systems.includes('ventilation')
  q('[data-linked] p').textContent=calcs.join('\n')
  if(write(key,j)){
   status.textContent=attached?'Расчёты включены в задание. Черновик сохранён в этой вкладке.':'Черновик сохранён в этой вкладке. Данные не отправлены.'
   if(attached){write(pendingCalculations,[]);attached=false}
  }else status.textContent='Хранение недоступно. Скачайте задание перед уходом со страницы.'
  if(step===2){
   q('.document').textContent=jobText(j)
   const trigger=q('[data-request=brief]');trigger.dataset.sector=j.sector
   trigger.dataset.service=j.systems.length===1?j.systems[0]:'engineering'
  }
 }
 function go(next,focus=true){
  const j=extract();err.hidden=true
  let problem=''
  if(next>0&&!j.sector){problem='Выберите тип объекта.';next=0}
  else if(next>0&&j.area&&!(decimal(j.area)>=.000001)){problem='Укажите положительную площадь в м² или оставьте поле пустым.';next=0}
  else if(next===2&&!j.systems.length){problem='Отметьте хотя бы одну систему.';next=1}
  step=next;all('[data-stage]').forEach((p,i)=>p.hidden=step!==i)
  all('[data-step]').forEach((b,i)=>{if(i===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})
  q('[data-prev]').hidden=!step;q('[data-next]').hidden=step===2
  q('[data-next]').textContent=step===0?'Выбрать системы':'Собрать задание'
  if(problem){err.textContent=problem;err.hidden=false}
  render()
  if(focus){
   all('[data-stage] h2')[step].focus({preventScroll:true})
   if(form.getBoundingClientRect().top<80)form.scrollIntoView({block:'start'})
   if(problem)err.scrollIntoView({block:'nearest'})
  }
 }
 form.onsubmit=e=>{e.preventDefault();go(Math.min(2,step+1))}
 form.oninput=e=>{if(e.target.name==='sector')field('specific').value='';err.hidden=true;render()}
 all('[data-step]').forEach(b=>b.onclick=()=>go(Number(b.dataset.step)))
 q('[data-prev]').onclick=()=>go(step-1)
 q('[data-drop]').onclick=()=>{calcs=[];render()}
 q('[data-save]').onclick=()=>download('Проект 74 · Задание для инженера\n\n'+jobText(extract()),'proekt74-zadanie.txt')
 q('[data-copy]').onclick=async()=>{
  try{await navigator.clipboard.writeText(jobText(extract()));status.textContent='Задание скопировано.'}
  catch{const r=document.createRange();r.selectNodeContents(q('.document'));getSelection().removeAllRanges();getSelection().addRange(r);status.textContent='Текст выделен. Выберите «Копировать» в меню устройства.'}
 }
 q('[data-print]').onclick=()=>window.print()
 const dialog=q('#confirm')
 q('[data-clear]').onclick=()=>dialog.showModal();q('[data-cancel]').onclick=()=>dialog.close()
 q('[data-erase]').onclick=()=>{dialog.close();form.reset();calcs=[];go(0);status.textContent='Черновик очищен.'}
 go(0,false)
}
const fmt=(v,n=3)=>v>0&&v<10**-n?v.toExponential(2).replace('.',','):v.toLocaleString('ru',{maximumFractionDigits:n,useGrouping:false})
export function variant(data){
 const r=ductCalculation(data);if(r.error)return null
 const size=data.mode==='area'?'Круг равной площади Ø '+fmt(r.diameter,1)+' мм':data.shape==='round'?'Ø '+fmt(decimal(data.diameter),4)+' мм':fmt(decimal(data.width),4)+' × '+fmt(decimal(data.height),4)+' мм'
 const fields=[size,fmt(r.flow*3600,3)+' м³/ч',fmt(r.section,4)+' м²',fmt(r.velocity,2)+' м/с']
 return {fields,summary:fields.join(' · '),id:JSON.stringify([size,r.flow.toPrecision(12),r.section.toPrecision(12)])}
}
export function drawSection(data){
 const svg=q('.calc-shape svg'),r=ductCalculation(data)
 if(r.error){svg.replaceChildren();return}
 const round=data.mode==='area'||data.shape==='round'
 const w=round?r.diameter:decimal(data.width),h=round?w:decimal(data.height)
 const k=Math.min(165/w,76/h),a=w*k,b=h*k,x=146-a/2,y=72-b/2
 const label=(round?'Ø ':'')+fmt(w,2)+' мм'
 svg.innerHTML=`<g fill="none" stroke="#c9ef9a" stroke-width="2"><rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${round?a/2:0}" fill="#c9ef9a1a"/></g>
 <g fill="none" stroke="#afbac4" stroke-width="1"><path d="M${x} ${y-3}V20m${a} 0V${y-3} M${x-4} 24h${a+8}"/><path stroke-dasharray="5 3" d="M${x-10} 72h${a+20}M146 ${y-7}v${b+14}"/></g>
 <g fill="white" font-family="monospace" font-size="13"><text x="146" y="15" text-anchor="middle">${label}</text>${round?'':'<text x="'+(x+a+10)+'" y="64">'+fmt(h,1)+' мм</text>'}</g>`
}
export function setupCompare(){
 const box=q('.compare'),compareLink=q('[data-comparison-link]'),status=q('[data-info]'),storage='p74.compare.v2',names=['Сечение','Расход','Площадь','Скорость']
 let entries=read(storage,[])
 if(!Array.isArray(entries))entries=[]
 entries=entries.filter(row=>row&&Array.isArray(row.fields)&&row.fields.length===4&&typeof row.summary==='string').slice(0,5)
 function update(){
  box.hidden=!entries.length
  if(compareLink)compareLink.hidden=!entries.length
  q('[data-rows]').replaceChildren(...entries.map(({fields},i)=>{
   const row=document.createElement('div');row.className='comparison'
   fields.forEach((text,j)=>{const cell=document.createElement('span'),small=document.createElement('small');small.textContent=names[j];cell.append(small,document.createTextNode(text));row.append(cell)})
   const remove=document.createElement('button');remove.type='button';remove.className='close-button';remove.textContent='×';remove.setAttribute('aria-label','Убрать вариант '+(i+1));remove.onclick=()=>{entries.splice(i,1);status.textContent=entries.length?'Вариант удалён.':'Сравнение очищено.';update()};row.append(remove);return row
  }))
  write(storage,entries)
 }
 q('[data-reset]').onclick=()=>{entries=[];update();status.textContent='Сравнение очищено.'}
 q('[data-attach]').onclick=()=>{
  if(write(pendingCalculations,entries.map(v=>v.summary)))location.assign('/brief/?system=ventilation&attach=1')
  else status.textContent='Хранение недоступно. Скачайте сравнение в CSV.'
 }
 q('[data-csv]').onclick=()=>download([names,...entries.map(e=>e.fields)].map(row=>row.join(';')).join('\r\n'),'proekt74-vozduhovody.csv','text/csv')
 update()
 return data=>{
  const item=variant(data);if(!item)return
  if(entries.some(e=>e.id===item.id)){status.textContent='Этот вариант уже есть в сравнении. Измените размеры или расход.';return}
  if(entries.length>=5){status.textContent='Уже добавлено пять вариантов. Уберите один, чтобы добавить другой.';return}
  entries.push(item);update();status.textContent='В сравнении '+entries.length+' из 5. Измените параметры, чтобы добавить ещё один вариант.'

 }
}
