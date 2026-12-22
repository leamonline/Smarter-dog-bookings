import {randomUUID} from 'node:crypto'
import {z} from 'zod/v4'

// The model can prepare a summary. Only the local customer interface can accept it.
export function addActions({register,schema,account,diary,now,ui}){
 let pending
 function prepare(a,action,args){
  pending=undefined
  const details=diary.review(a,action,args)
  const id=randomUUID(),expires=now()+120000
  pending={id,expires,action,args:globalThis.structuredClone(args),owner:a.subject,grant:a.grant,snapshot:JSON.stringify(details)}
  return {request:id,action,expires:new Date(expires).toISOString(),date:details.date,
   dogs:details.rows.map(({name,service,slot})=>({name,service,slot})),reason:args.reason,terms:details.terms}
 }
 register('list_my_bookings',{},a=>({items:diary.list(a.subject)}))
 register('prepare_create',{...schema,time:z.string().regex(/^\d{2}:\d{2}$/)},(a,args)=>prepare(a,'create',args))
 register('prepare_cancel',{booking:z.string().uuid(),reason:z.enum(['Plans changed','No longer needed'])},(a,args)=>prepare(a,'cancel',args))
 ui.summary=async id=>{
  const a=await account()
  if(!pending||pending.id!==id||pending.owner!==a.subject||pending.grant!==a.grant||now()>=pending.expires)throw Error('Review required')
  const {action,date,rows,terms}=JSON.parse(pending.snapshot)
  return {action,date,rows:rows.map(({name,service,slot})=>({name,service,slot})),reason:pending.args.reason,terms}
 }
 ui.reject=()=>{pending=undefined}
 ui.confirm=async id=>{
  const a=await account()
  const p=pending
  if(!p||id!==p.id||p.owner!==a.subject||p.grant!==a.grant)throw Error('Review required')
  try{return diary.commit(a,p)}
  catch{pending=undefined;throw Error('Review required')}
 }
}
