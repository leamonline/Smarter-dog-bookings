// Local synthetic consent rehearsal. Reject real Supabase authorisation requests.
import {createServer} from 'node:http'
import {randomUUID} from 'node:crypto'
import {URLSearchParams} from 'node:url'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import process from 'node:process'
import console from 'node:console'
import {lab} from './lab.mjs'
import {days,services} from './fixtures.mjs'

const css=readFileSync(new globalThis.URL('./consent.css',import.meta.url),'utf8')
const path='/oauth/consent'
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const labels=['Monday 4 January','Tuesday 5 January','Wednesday 6 January']
const button=(action,label,cls='')=>`<button name="action" value="${action}" class="${cls}">${esc(label)}</button>`
const reset=button('reset','Disconnect and erase demo','quiet')
const requireValue=value=>{if(!value)throw Error('Unavailable');return value}

async function close(s){
 if(s.client)await s.client.close()
 s.lab?.store.db.close()
}
async function call(s,name,args={}){
 const result=await s.client.call(name,args)
 requireValue(!result.isError&&result.structuredContent?.simulation)
 return result.structuredContent
}
function select(s){
 s.step='choose'
 return `<h1>Find a groom</h1><p>January 2027 · London time</p>
 <fieldset><legend>Who’s coming?</legend>${s.dogs.map((d,i)=>`<label><input type="checkbox" name="dog" value="${i}" checked> ${esc(d.name)}</label>`).join('')}</fieldset>
 <label>Service<select name="service">${services.map((v,i)=>`<option value="${i}">${esc(v)}</option>`).join('')}</select></label>
 <label>Day<select name="day">${labels.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></label>
 ${button('slots','Show drop-off times')}${reset}`
}
function summary(s){
 return `<article><strong>${labels[days.indexOf(s.args.date)]} 2027</strong><p>Drop-off at ${esc(s.time)}</p>${s.details.rows.map(r=>`<div class="row"><b>${esc(r.name)}</b> ${esc(r.service)} · ${esc(r.slot)}</div>`).join('')}</article>`
}
function booked(s){
 s.step='booked'
 return '<h1>Demo visit booked</h1>'+summary(s)+'<p>Saved only in this temporary diary.</p>'+button('cancel','Review cancellation','secondary')+reset
}
async function step(s,form){
 const action=form.get('action')
 if(s.step==='start'&&['A','B'].includes(action)){
  s.owner=action;s.step='consent'
  return `<h1>Connect your demo account?</h1><p>Sample account ${action} · Smarter Dog for ChatGPT</p>
  <article><strong>Read access</strong><p>Show your fictional dogs and suitable grooming times for five minutes.</p>
  <strong>Optional booking access</strong><p>Create or cancel visits in a temporary diary. Each action needs a separate confirmation.</p></article>
  <p>Disconnect at any time to erase this session. No payments or messages.</p>
  ${button('read','Allow read access')}${button('write','Allow reading and demo bookings','secondary')}${button('decline','Don’t connect','quiet')}`
 }
 if(s.step==='consent'&&action==='decline'){
  s.step='end';return '<h1>Access declined</h1><p>No session was issued.</p>'+button('reset','Start again')
 }
 if(s.step==='consent'&&['read','write'].includes(action)){
  s.write=action==='write'
  s.lab=await lab({write:s.write,ticking:true})
  s.client=await s.lab.connect(await s.lab.sign(s.owner))
  s.dogs=(await call(s,'list_my_dogs')).dogs
  return select(s)
 }
 if(s.step==='choose'&&action==='slots'){
  const ids=form.getAll('dog').map(i=>requireValue(s.dogs[i]?.ref))
  if(!ids.length)return '<p role="alert">Choose at least one dog.</p>'+select(s)
  s.args={dogs:ids,service:services[form.get('service')],date:days[form.get('day')]}
  s.times=(await call(s,'get_available_slots',s.args)).times.sort()
  s.step='slots'
  return '<h1>Drop-off times</h1><p>'+labels[days.indexOf(s.args.date)]+' · '+esc(s.args.service)+'</p>'+
    (s.times.length?'<div class="grid">'+s.times.map(t=>s.write?button(t,t,'secondary'):'<b>'+esc(t)+'</b>').join('')+'</div>':'<p>No matching times.</p>')+
    (s.write?'<p>Choose a time to review before booking.</p>':'<p>Read access only. No appointment has been booked.</p>')+button('edit','Change selection','secondary')+reset
 }
 if(['slots','review'].includes(s.step)&&action==='edit'){
  s.client.ui.reject?.()
  return select(s)
 }
 requireValue(s.write)
 if(s.step==='slots'&&s.times.includes(action)){
  s.time=action
  s.id=(await call(s,'prepare_create',{...s.args,time:s.time})).request
  s.details=await s.client.ui.summary(s.id)
  s.step='review'
  return '<h1>Review your visit</h1>'+summary(s)+'<p>No slot held. Confirm within two minutes.</p>'+button('create','Confirm demo booking')+button('edit','Change selection','quiet')+reset
 }
 if(s.step==='review'&&action==='create'){
  const receipt=await s.client.ui.confirm(s.id)
  s.booking=receipt.ids[0]
  return booked(s)
 }
 if(s.step==='booked'&&action==='cancel'){
  s.id=(await call(s,'prepare_cancel',{booking:s.booking,reason:'Plans changed'})).request
  s.details=await s.client.ui.summary(s.id)
  s.step='cancel'
  return '<h1>Cancel the whole visit?</h1>'+summary(s)+'<p>Reason — Plans changed. This cancels every dog shown.</p>'+button('keep','Keep appointment')+button('remove','Confirm cancellation','danger')+reset
 }
 if(s.step==='cancel'&&action==='keep'){s.client.ui.reject();return booked(s)}
 if(s.step==='cancel'&&action==='remove'){
  const r=await s.client.ui.confirm(s.id)
  requireValue(r.ids.length===s.details.rows.length&&!(await call(s,'list_my_bookings')).items.length)
  s.step='end'
  return '<h1>Demo visit cancelled</h1><p>No active entries remain.</p>'+reset
 }
 throw Error('Unexpected action')
}
export function trial(){
 const sessions=new Map()
 const server=createServer(async(req,res)=>{
  const host='localhost:'+(server.address()?.port??3000)
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'")
  res.setHeader('Referrer-Policy','no-referrer')
  if(req.headers.host!==host||req.url!==path)return res.writeHead(404).end('Local simulation only. No external authorisation requests.')
  let s
  const send=body=>{
   s.nonce=randomUUID()
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
   res.end(`<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Smarter Dog · Consent trial</title><style>${css}</style><main><header>Smarter Dog <small>Simulation</small></header><form method="post"><input type="hidden" name="nonce" value="${s.nonce}">${body}</form><footer>Fictional data only · No connection to the salon</footer></main></html>`)
  }
  try{
   if(req.method==='GET'){
    if(sessions.size>=64)return res.writeHead(429).end()
    const key=randomUUID()
    s={step:'start',expires:Date.now()+300000}
    sessions.set(key,s)
    res.setHeader('Set-Cookie','sdtrial='+key+'; Path='+path+'; HttpOnly; SameSite=Strict; Max-Age=300')
    return send('<h1>Try signing in</h1><p>Choose a fictional customer. No password or phone number needed.</p>'+button('A','Use demo account A')+button('B','Use demo account B','secondary'))
   }
   if(req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/x-www-form-urlencoded')return res.writeHead(403).end()
   const key=req.headers.cookie?.match(/(?:^|; *)sdtrial=([a-f0-9-]+)/)?.[1]
   s=sessions.get(key)
   let data=''
   for await(const chunk of req){data+=chunk;if(data.length>2048)return res.writeHead(413).end()}
   const form=new URLSearchParams(data)
   if(!s||s.expires<=Date.now()||!s.nonce||form.get('nonce')!==s.nonce)return res.writeHead(409).end('Expired or already used. Reopen the preview.')
   s.nonce=null
   if(form.get('action')==='reset'){
    sessions.delete(key)
    await close(s)
    res.setHeader('Set-Cookie','sdtrial=; Path='+path+'; Max-Age=0; HttpOnly; SameSite=Strict')
    return res.writeHead(303,{Location:path}).end()
   }
   return send(await step(s,form))
  }catch{
   if(!s)return res.writeHead(400).end()
   s.step='end'
   return send('<h1>Review unavailable</h1><p>We could not verify that request. Restart the trial to clear the demo diary.</p>'+reset)
  }
 })
 const timer=globalThis.setInterval(()=>{for(const [key,s] of sessions)if(s.expires<=Date.now()){sessions.delete(key);void close(s)}},15000)
 timer.unref()
 server.on('close',()=>{globalThis.clearInterval(timer);for(const s of sessions.values())void close(s)})
 return server
}
if(process.argv[1]===fileURLToPath(import.meta.url))trial().listen(3000,'127.0.0.1',()=>console.log('http://localhost:3000/oauth/consent'))
