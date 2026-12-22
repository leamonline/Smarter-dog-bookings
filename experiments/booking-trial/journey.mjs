import process from 'node:process'
import console from 'node:console'
import {lab} from './lab.mjs'
import {createInterface} from 'node:readline/promises'
const labState=await lab({write:true,ticking:true})
const c=await labState.connect(await labState.sign())
const rl=createInterface({input:process.stdin,output:process.stdout})
async function tool(name,args){
 const r=await c.call(name,args)
 if(r.isError)throw Error('The request could not be verified.')
 return r.structuredContent
}
async function approve(request){
 const s=await c.ui.summary(request)
 console.log('\n'+s.action.toUpperCase(),s.date,'· Entire appointment')
 for(const r of s.rows)console.log(r.name,r.service,'· allocated slot',r.slot)
 if(s.reason)console.log('Reason',s.reason)
 console.log(s.terms)
 if((await rl.question('Type '+s.action+' to confirm, or press Enter to stop. ')).trim()!==s.action){c.ui.reject();return false}
 const receipt=await c.ui.confirm(request)
 console.log('Local rows affected',receipt.ids.length)
 return true
}
try{
 console.log('Offline trial · Fictional accounts only · January 2027')
 const {dogs}=await tool('list_my_dogs',{})
 const args={dogs:dogs.map(d=>d.ref),date:'2027-01-04',service:'Full groom'}
 const {times}=await tool('get_available_slots',args)
 console.log('Drop-off choices',times.join(', '))
 const time=(await rl.question('Choose a time [09:00] ')).trim()||'09:00'
 if(!times.includes(time))throw Error('Choose a listed time.')
 const start=await tool('prepare_create',{...args,time})
 if(await approve(start.request)){
  const {items}=await tool('list_my_bookings',{})
  console.log('Active local entries',items.length)
  const cancel=await tool('prepare_cancel',{booking:items[0].id,reason:'Plans changed'})
  await approve(cancel.request)
 }
 console.log('Active local entries before exit',(await tool('list_my_bookings',{})).items.length)
}catch{console.log('Trial stopped. Review unavailable or expired.')}
finally{rl.close();await c.close();labState.store.db.close()}
