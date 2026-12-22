import test from 'node:test'
import assert from 'node:assert/strict'
import {lab} from './lab.mjs'
async function setup(t){
 const l=await lab({write:true})
 const c=await l.connect(await l.sign())
 const b=await l.connect(await l.sign('B'))
 t.after(async()=>{await c.close();await b.close();l.store.db.close()})
 const args={dogs:l.state.users.get('A').dogs.map(d=>d.ref),date:'2027-01-04',service:'Full groom',time:'09:00'}
 const create=async(extra={})=>(await c.call('prepare_create',{...args,...extra})).structuredContent.request
 const cancel=async booking=>(await c.call('prepare_cancel',{booking,reason:'Plans changed'})).structuredContent.request
 const rows=()=>l.store.db.prepare('SELECT * FROM bookings ORDER BY slot').all()
 return {...l,c,b,args,create,cancel,rows}
}
test('model can prepare only, no confirmation tool or caller-supplied approval',async t=>{
 const {c,args,create,rows}=await setup(t)
 const id=await create()
 assert.equal(rows().length,0)
 assert(!(await c.client.listTools()).tools.some(x=>/confirm|execute/.test(x.name)))
 assert((await c.call('prepare_create',{...args,confirmed:true})).isError)
 c.ui.reject();await assert.rejects(c.ui.confirm(id));assert.equal(rows().length,0)
})
test('actual two-row group and cancellation from either dog, retry is idempotent',async t=>{
 const {c,b,create,cancel,rows}=await setup(t)
 const id=await create()
 const summary=await c.ui.summary(id)
 assert.deepEqual(summary.rows.map(r=>r.slot),['09:00','09:30'])
 const receipt=await c.ui.confirm(id)
 assert.deepEqual(await c.ui.confirm(id),receipt)
 assert.equal(rows().length,2)
 assert.deepEqual(rows().map(r=>[r.dog,r.slot,r.service,r.date,r.owner,r.status]),[['otto','09:00','Full groom','2027-01-04','A','Booked'],['bella','09:30','Full groom','2027-01-04','A','Booked']])
 assert.equal(new Set(rows().map(x=>x.group_id)).size,1)
 assert.equal((await b.call('list_my_bookings')).structuredContent.items.length,0)
 assert((await b.call('prepare_cancel',{booking:receipt.ids[0],reason:'Plans changed'})).isError)
 const ref=await cancel(receipt.ids[1])
 assert.equal((await c.ui.summary(ref)).rows.length,2)
 await assert.rejects(b.ui.confirm(ref))
 assert.equal(rows().filter(r=>r.status==='Booked').length,2)
 const result=await c.ui.confirm(ref);assert.deepEqual(await c.ui.confirm(ref),result)
 assert.deepEqual(rows().map(r=>[r.status,r.reason]),Array(2).fill(['Cancelled','Plans changed']))
 assert.equal((await c.call('list_my_bookings')).structuredContent.items.length,0)
})
for(const mode of ['create','cancel'])test('second row fails, undo whole '+mode,async t=>{
 const {store,c,create,cancel,rows}=await setup(t)
 let id=await create()
 if(mode==='cancel')id=await cancel((await c.ui.confirm(id)).ids[0])
 const before=rows()
 store.db.exec("CREATE TRIGGER synthetic_failure BEFORE "+(mode==='create'?'INSERT':'UPDATE')+" ON bookings WHEN NEW.dog='bella' BEGIN SELECT RAISE(ABORT,'fixture'); END")
 await assert.rejects(c.ui.confirm(id));assert.deepEqual(rows(),before)
})
for(const change of ['revocation','expiry','deposit','policy','closure','dog removed','blocked seat','replacement','stale rules'])test('no writes after '+change,async t=>{
 const {state,c,create,rows}=await setup(t),a=state.users.get('A')
 const id=await create()
 if(change==='revocation')a.active=false
 if(change==='expiry')state.clock+=120000
 if(change==='deposit')a.deposit=true
 if(change==='policy')a.policy='unknown'
 if(change==='closure')state.day.open=false
 if(change==='dog removed')a.dogs.pop()
 if(change==='blocked seat')state.day.blocks['09:30']={0:'blocked',1:'blocked'}
 if(change==='replacement')await create({time:'12:00'})
 if(change==='stale rules')state.day.rules.blockedSlots.push('09:00')
 await assert.rejects(c.ui.confirm(id));assert.equal(rows().length,0)
})
test('read grant has no command rights',async t=>{
 const {sign,connect,args}=await setup(t)
 const x=await connect(await sign('A',{scope:'dogs:read availability:read'}));t.after(x.close)
 assert((await x.call('prepare_create',args)).isError)
})
test('competing synthetic customers, one large dog slot',async t=>{
 const {c,b,state,args,rows}=await setup(t)
 const refs=await Promise.all([c,b].map(async(x,i)=>{
  const dog=state.users.get(i?'B':'A').dogs.find(d=>d.size==='large')
  return (await x.call('prepare_create',{...args,dogs:[dog.ref],time:'12:00'})).structuredContent.request
 }))
 const results=await Promise.allSettled([c.ui.confirm(refs[0]),b.ui.confirm(refs[1])])
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1)
 assert.equal(rows().length,1)
})
test('stale cancellation cannot cancel a different appointment or part of a group',async t=>{
 const {c,create,cancel,rows,store}=await setup(t)
 const receipt=await c.ui.confirm(await create())
 const ref=await cancel(receipt.ids[0])
 store.db.prepare("UPDATE bookings SET status='Cancelled' WHERE id=?").run(receipt.ids[1])
 const before=rows()
 await assert.rejects(c.ui.confirm(ref));assert.deepEqual(rows(),before)
})
test('no second active booking for this demo dog after retry through a new review',async t=>{
 const {c,create,rows,args}=await setup(t)
 await c.ui.confirm(await create())
 assert((await c.call('prepare_create',{...args,time:'12:00'})).isError)
 assert.equal(rows().length,2)
})
