import {diary} from './diary.mjs'
import {generateKeyPair,SignJWT} from 'jose'
import {randomUUID} from 'node:crypto'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {InMemoryTransport} from '@modelcontextprotocol/sdk/inMemory.js'
import {customerServer} from './pilot.mjs'
import {sample,services,dogs} from './fixtures.mjs'

export async function lab({write=false,ticking=false}={}){
 const {privateKey,publicKey}=await generateKeyPair('ES256')
 const state={clock:Date.parse('2026-12-22T12:00:00Z'),day:globalThis.structuredClone(sample),users:new Map()}
 const start=Date.now(),base=state.clock
 if(ticking)Object.defineProperty(state,'clock',{get:()=>base+Date.now()-start})
 const store=diary(state)
 for(const subject of ['A','B']){
  const own=subject==='A'?dogs:[dogs[1]]
  state.users.set(subject,{subject,deposit:false,policy:'standard-demo',grant:randomUUID(),role:'customer',active:true,linked:true,
   dogs:own.map(d=>({...d,id:subject==='A'?d.id:'second-'+d.id,owner:subject,ref:randomUUID(),services:[...services]}))})
 }
 async function sign(subject='A',extra={}){
  const iat=Math.floor(state.clock/1000)
  return new SignJWT({sub:subject,iss:'https://identity.invalid',aud:'https://booking.invalid/customer',
   client_id:'demo-client',role:'customer',scope:'dogs:read availability:read'+(write?' demo:commands':''),iat,exp:iat+300,
   jti:state.users.get(subject)?.grant??randomUUID(),...extra}).setProtectedHeader({alg:'ES256',typ:'at+jwt'}).sign(privateKey)
 }
 async function connect(token){
  const session={token},ui={}
  const server=customerServer({publicKey,session:()=>session.token,now:()=>state.clock,
   lookup:sub=>state.users.get(sub),load:store.load,commands:write?{diary:store,ui}:undefined})
  const client=new Client({name:'synthetic-client',version:'1.0.0'})
  const [a,b]=InMemoryTransport.createLinkedPair()
  await server.connect(a);await client.connect(b)
  return {ui,session,client,call:(name,args={})=>client.callTool({name,arguments:args}),close:()=>client.close()}
 }
 return {state,connect,sign,store}
}
