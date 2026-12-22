import {URL} from 'node:url'
// Review candidate only. Inject reviewed configuration and authoritative grant lookup.
// No discovery, credentials, hosted routes or account provisioning.
import {jwtVerify} from 'jose'
import {z} from 'zod/v4'
const url=z.string().url().refine(s=>{
 const u=new URL(s)
 return u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash&&!s.includes('*')&&s===u.href
})
const profile=z.strictObject({
 project:z.literal('btjnxvgkpdbfrrqxvkfj'),
 issuer:url,resource:url,callback:url,client:z.string().min(1),
 codeFlow:z.literal(true),pkceS256:z.literal(true),
 exactCallback:z.literal(true),independentAudience:z.literal(true),
 syntheticOnly:z.literal(true),revocationVerified:z.literal(true),
 directAccessDenied:z.literal(true),approved:z.literal(true)
})
export function audit(evidence){
 const parsed=profile.safeParse(evidence)
 if(!parsed.success)return {ready:false,missing:[...new Set(parsed.error.issues.map(i=>i.path[0]??'unexpected fields'))]}
 const {issuer,resource,callback}=parsed.data
 if(new Set([issuer,resource,callback]).size!==3)return {ready:false,missing:['distinct locations']}
 return {ready:true,missing:[]}
}
// The return value is an internal identity, never an account ID supplied by chat.
// Verification keys must be pinned by the deployment, not selected from request data.
export function readIdentity(evidence,key,lookup){
 if(!audit(evidence).ready)throw Error('Disabled')
 const {issuer,resource,client}=profile.parse(evidence)
 return async token=>{
  try{
   const {payload:p}=await jwtVerify(token,key,{algorithms:['ES256'],issuer,audience:resource,
    typ:'at+jwt',requiredClaims:['sub','iat','exp','jti'],maxTokenAge:'5m'})
   if(p.aud!==resource||p.role!=='customer'||p.client_id!==client||p.exp<=p.iat||p.exp-p.iat>300||
      typeof p.sub!=='string'||!p.sub||typeof p.jti!=='string'||!p.jti||
      typeof p.scope!=='string'||p.scope.split(' ').sort().join(' ')!=='availability:read dogs:read')return null
   const g=await lookup({issuer,subject:p.sub,client,resource,tokenId:p.jti})
   if(!g||g.subject!==p.sub||g.tokenId!==p.jti||g.active!==true||g.linked!==true||
      g.staff!==false||g.synthetic!==true||typeof g.owner!=='string'||!g.owner||p.exp<=Date.now()/1000)return null
   return Object.freeze({owner:g.owner})
  }catch{return null}
 }
}
