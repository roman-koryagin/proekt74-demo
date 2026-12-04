import {test} from 'node:test'
import assert from 'node:assert/strict'
import {variant,itemsFor,jobText} from '../src/assets/job.js'
import {project} from '../src/assets/blueprint.js'
const base={mode:"velocity",shape:"round",diameter:"400",flow:"1080",unit:"m3h"}
const job={sector:'industry',systems:['ventilation','heating'],area:'1 200,5',state:'Реконструкция',work:'Только монтаж',calcs:[variant(base).summary]}
test('Same comparison across equivalent SI units',()=>{
 const item=variant(base)
 assert.equal(item.id,variant({...base,flow:300,unit:'ls'}).id)
 assert.deepEqual(item.fields,['Ø 400 мм','1080 м³/ч','0,1257 м²','2,39 м/с'])
 assert.equal(variant({...base,diameter:0}),null)
})
test('Cross-section and input size kept in the report',()=>{
 assert.match(variant({...base,mode:'area',velocity:3}).summary,/356,8 мм.*0,1 м².*3 м\/с/)
 assert.match(variant({...base,shape:'rectangle',width:500,height:300}).summary,/500 × 300 мм.*0,15 м².*2 м\/с/)
})
test('Object, work stage and selected systems control the checklist',()=>{
 const items=itemsFor(job)
 assert.equal(items.length,5)
 assert.match(items.join(' '),/цеха.*Фотографии.*Рабочий проект.*оборудования.*Источник тепла/)
 assert.deepEqual(itemsFor({...job,sector:'home',systems:[],state:'Пока только идея',work:'Консультация'}),['Поэтажные планы дома и схема участка'])
})
test('Calculations are excluded when ventilation is unchecked',()=>{
 assert.match(jobText(job),/Ø 400 мм/)
 assert.match(jobText(job),/1.200,5 м²/)
 assert.doesNotMatch(jobText({...job,systems:['heating']}),/Воздуховоды|Ø 400/)
})
test('Rotating the drawing preserves its vertical axis and returns to home',()=>{
 const a=project([2,5,3],0),b=project([2,5,3],Math.PI*2)
 assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-10)
 assert.ok(project([0,0,4],0)[1]<project([0,0,2],0)[1])
})
