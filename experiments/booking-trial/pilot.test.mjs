import test from 'node:test'
import assert from 'node:assert/strict'
import {lab} from './lab.mjs'
import {offers,days,services} from './fixtures.mjs'
import calendar from './staging.json' with {type:'json'}
async function setup(t){
 const ctx=await lab()
 const c=await ctx.connect(await ctx.sign())
 t.after(c.close)
 const a=ctx.state.users.get('A'),b=ctx.state.users.get('B')
 const args={dogs:[a.dogs[0].ref],date:days[0],service:services[0]}
 const prepare=async()=> (await c.call('prepare_review',{...args,time:'11:00'})).structuredContent.review
 return {...ctx,...c,args,a,b,prepare}
}
function deny(r){assert.equal(r.isError,true);assert.equal(r.structuredContent,undefined)}
test('only four read-only tools, no mutation surface',async t=>{
 const {client}=await setup(t)
 const {tools}=await client.listTools()
 assert.deepEqual(tools.map(x=>x.name).sort(),['check_review','get_available_slots','list_my_dogs','prepare_review'])
 assert(tools.every(x=>x.annotations.readOnlyHint))
})
test('two isolated owners receive only their own references',async t=>{
 const {call,connect,sign,a,b}=await setup(t)
 a.dogs.push(b.dogs[0])
 const other=await connect(await sign('B'));t.after(other.close)
 assert.deepEqual((await call('list_my_dogs')).structuredContent.dogs.map(d=>d.ref),a.dogs.slice(0,2).map(d=>d.ref))
 assert.deepEqual((await other.call('list_my_dogs')).structuredContent.dogs.map(d=>d.ref),[b.dogs[0].ref])
})
test('three staging day labels × three groups × two services match the offline engine',async t=>{
 const {call,a}=await setup(t)
 assert.deepEqual(days,calendar.days)
 for(const date of days)for(const group of [[a.dogs[0]],[a.dogs[1]],a.dogs])for(const service of services){
  const r=await call('get_available_slots',{date,dogs:group.map(d=>d.ref),service})
  assert.deepEqual(r.structuredContent.times,offers(date,group.map(d=>d.id),service))
  assert.equal(r.structuredContent.reserved,false)
 }
})
test('missing, invalid and wrong-session claims are denied',async t=>{
 const {call,session,sign}=await setup(t)
 for(const token of ['', 'invalid',await (await lab()).sign(),await sign('unknown')]){
  session.token=token;deny(await call('list_my_dogs'))
 }
 for(const extra of [{exp:1},{iss:'other'},{aud:'other'},{aud:['https://booking.invalid/customer','other']},{client_id:'unknown'},{scope:'dogs:read'},{role:'staff'},{jti:'invalid'}]){
  session.token=await sign('A',extra);deny(await call('list_my_dogs'))
 }
})
test('revoked, staff and unlinked account records denied',async t=>{
 const {call,a}=await setup(t)
 for(const change of [{active:false},{linked:false},{role:'staff'}]){
  const copy={...a};Object.assign(a,change);deny(await call('list_my_dogs'));Object.assign(a,copy)
 }
})
test('session cannot switch owner after first call',async t=>{
 const {call,session,sign}=await setup(t)
 assert((await call('list_my_dogs')).structuredContent)
 session.token=await sign('B');deny(await call('list_my_dogs'))
})
test('foreign, duplicate, mixed-owner, invalid and restricted selection rejected',async t=>{
 const {call,args,a,b}=await setup(t)
 for(const change of [{dogs:[b.dogs[0].ref]},{dogs:[...args.dogs,b.dogs[0].ref]},{dogs:[...args.dogs,...args.dogs]},{owner:'B'},{date:'2027-01-10'},{date:'2027-02-30'}])
  deny(await call('get_available_slots',{...args,...change}))
 a.dogs[0].services=[];deny(await call('get_available_slots',args))
})
test('incomplete diary never treated as empty',async t=>{
 const {call,args,state}=await setup(t)
 for(const change of [{complete:false},{rules:null},{blocks:null},{bookings:null},{owner:'B'}]){
  const prev=state.day;state.day={...prev,...change};deny(await call('get_available_slots',args));state.day=prev
 }
})
test('review is single use and never reserves a seat',async t=>{
 const {call,prepare,state}=await setup(t)
 const before=globalThis.structuredClone(state.day),review=await prepare()
 const r=await call('check_review',{review})
 assert.equal(r.structuredContent.reserved,false);assert(r.structuredContent.rechecked)
 deny(await call('check_review',{review}));assert.deepEqual(before,state.day)
})
for(const mode of ['revoked','expired','closed','blocked','replaced','foreign session','token expired'])test('reject review when '+mode,async t=>{
 const {call,prepare,a,state,connect,sign}=await setup(t)
 const review=await prepare()
 if(mode==='revoked')a.active=false
 if(mode==='expired')state.clock+=120001
 if(mode==='token expired')state.clock+=301000
 if(mode==='closed')state.day.open=false
 if(mode==='blocked')state.day.rules.blockedSlots.push('11:00')
 if(mode==='replaced')await prepare()
 if(mode==='foreign session'){
  const other=await connect(await sign('B'));t.after(other.close)
  deny(await other.call('check_review',{review}));return
 }
 deny(await call('check_review',{review}))
})
