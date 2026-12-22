import test from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPair,SignJWT} from 'jose'
import {audit,readIdentity} from './auth-review.mjs'
import evidence from './evidence.json' with {type:'json'}
const demo={project:evidence.project,issuer:'https://issuer.invalid/auth',resource:'https://demo.invalid/customer',
 callback:'https://client.invalid/return',client:'demo',codeFlow:true,pkceS256:true,exactCallback:true,
 independentAudience:true,syntheticOnly:true,revocationVerified:true,directAccessDenied:true,approved:true}
test('no hosted evidence, no access',()=>{
 assert.equal(audit(evidence).ready,false)
 assert.throws(()=>readIdentity(evidence))
 for(const key of Object.keys(demo))assert.equal(audit({...demo,[key]:undefined}).ready,false)
 for(const fields of [{project:'other'},{callback:'https://example.invalid/*'},{issuer:demo.resource},{secret:'excluded'}])assert.equal(audit({...demo,...fields}).ready,false)
})
test('review verifier binds issuer, resource, client and current customer grant',async()=>{
 const keys=await generateKeyPair('ES256')
 const iat=Math.floor(Date.now()/1000)
 const issue=extra=>new SignJWT({iss:demo.issuer,aud:demo.resource,sub:'one',jti:'id',client_id:demo.client,
  role:'customer',scope:'dogs:read availability:read',iat,exp:iat+240,...extra})
  .setProtectedHeader({alg:'ES256',typ:'at+jwt'}).sign(keys.privateKey)
 const grant={subject:'one',owner:'A',tokenId:'id',staff:false,linked:true,synthetic:true,active:true}
 const verify=readIdentity(demo,keys.publicKey,async()=>grant)
 assert.deepEqual(await verify(await issue()),{owner:'A'})
 for(const extra of [{aud:demo.issuer},{iss:demo.resource},{scope:'demo:commands'},{client_id:'web'},{jti:'other'},{sub:'two'},{role:'staff'},{exp:iat+900}])assert.equal(await verify(await issue(extra)),null)
 grant.active=false
 assert.equal(await verify(await issue()),null)
})
