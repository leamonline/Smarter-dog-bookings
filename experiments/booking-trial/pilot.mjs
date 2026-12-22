// Offline only. The local test issuer and private customer tools have no HTTP route.
import {addActions} from './approvals.mjs'
import {jwtVerify} from 'jose'
import {randomUUID} from 'node:crypto'
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js'
import {z} from 'zod/v4'
import {offers,services} from './fixtures.mjs'
import calendar from './staging.json' with {type:'json'}

const audience='https://booking.invalid/customer'
const issuer='https://identity.invalid'
const scopes=['dogs:read','availability:read']
const fail=()=>{throw new Error('Unavailable')}
const reply=data=>({structuredContent:data,content:[{type:'text',text:JSON.stringify(data)}]})
// Each server belongs to exactly one transport session. Never accept identity from tool inputs.
export function customerServer({publicKey,session,lookup,load,now=Date.now,commands}){
 const server=new McpServer({name:'customer-read-pilot',version:'0.1.0'})
 const reviews=new Map()
 let bound
 async function account(){
  const {payload:p}=await jwtVerify(await session(),publicKey,{
   algorithms:['ES256'],issuer,audience,typ:'at+jwt',currentDate:new Date(now()),
   requiredClaims:['sub','exp','iat','jti'],maxTokenAge:'5m'
  })
  if(p.aud!==audience||p.client_id!=='demo-client'||p.role!=='customer'||
    p.scope!==(commands?[...scopes,'demo:commands']:scopes).join(' ')||typeof p.sub!=='string'||!p.sub||!p.jti)fail()
  const a=await lookup(p.sub)
  if(!a?.active||a.subject!==p.sub||a.grant!==p.jti||a.role!=='customer'||!a.linked)fail()
  if(bound && (bound.subject!==a.subject||bound.grant!==a.grant))fail()
  bound={subject:a.subject,grant:a.grant}
  return a
 }
 function register(name,schema,handler){
  server.registerTool(name,{description:'Synthetic offline trial. No real booking or reservation.',inputSchema:z.strictObject(schema),annotations:{readOnlyHint:true}},async args=>{
   try{
    const a=await account()
    const result=await handler(a,args)
    await account()
    return reply({simulation:true,reserved:false,...result})
   }catch{
    return {isError:true,content:[{type:'text',text:'Cannot verify this request. Return to the portal.'}]}
   }
  })
 }
 register('list_my_dogs',{},a=>({dogs:a.dogs.filter(d=>d.owner===a.subject).map(({ref,name})=>({ref,name}))}))
 const schema={dogs:z.array(z.string().uuid()).min(1).max(2).refine(ids=>new Set(ids).size===ids.length),date:z.iso.date(),service:z.enum(services)}
 async function times(a,args){
  if(!calendar.days.includes(args.date))fail()
  const ids=args.dogs.map(ref=>{
   const dog=a.dogs.find(d=>d.ref===ref&&d.owner===a.subject&&d.services.includes(args.service))
   return dog?.id||fail()
  })
  const day=await load(a.subject,args.date)
  if(!day?.complete||day.date!==args.date||day.owner!==a.subject||!day.rules||!day.blocks||!Array.isArray(day.bookings)||typeof day.open!=='boolean')fail()
  return offers(args.date,ids,args.service,day)
 }
 register('get_available_slots',schema,async(a,args)=>({times:await times(a,args)}))
 register('prepare_review',{...schema,time:z.string().regex(/^\d{2}:\d{2}$/)},async(a,args)=>{
  if(!(await times(a,args)).includes(args.time))fail()
  reviews.clear()
  const ref=randomUUID(),expires=now()+120000
  reviews.set(ref,{args,expires})
  return {review:ref,expires:new Date(expires).toISOString(),...args}
 })
 register('check_review',{review:z.string().uuid()},async(a,{review})=>{
  const entry=reviews.get(review)
  if(!entry||now()>=entry.expires)fail()
  reviews.delete(review)
  if(!(await times(a,entry.args)).includes(entry.args.time)||now()>=entry.expires)fail()
  return {rechecked:true,...entry.args}
 })
 if(commands)addActions({register,schema,account,now,...commands})
 return server
}
