import {trial} from './consent.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {URLSearchParams} from 'node:url'
// Drive the same Node request listener without opening a socket.
function transport(server){
 const handler=server.listeners('request')[0]
 return async(url,options={})=>{
  const req={url:url.replace('http://localhost:3000',''),method:options.method||'GET',
   headers:{host:'localhost:3000','content-type':'application/x-www-form-urlencoded',...options.headers},
   async *[Symbol.asyncIterator](){if(options.body)yield options.body.toString()}}
  const headers=new globalThis.Headers()
  let response
  await handler(req,{
   setHeader:(k,v)=>headers.set(k,v),
   writeHead(status,other={}){
    for(const [key,value] of Object.entries(other))headers.set(key,value)
    this.end=body=>{response=new globalThis.Response(body,{status,headers})};return this
   }
  })
  return response
 }
}
async function start(t){
 const server=trial()
 const fetch=transport(server)
 t.after(()=>server.close())
 const origin='http://localhost:'+3000
 const url=origin+'/oauth/consent'
 const page=await fetch(url)
 const cookie=page.headers.get('set-cookie').split(';')[0]
 let html=await page.text()
 const request=(action,extra={},source=origin)=>({method:'POST',redirect:'manual',headers:{cookie,origin:source},body:new URLSearchParams({nonce:html.match(/name="nonce" value="([^"]+)"/)[1],action,...extra})})
 async function post(action,extra){
  const res=await fetch(url,request(action,extra))
  html=await res.text()
  assert.equal(res.status,200)
  assert(!html.includes('Review unavailable'))
  return html
 }
 return {post,url,request,fetch}
}
test('synthetic group approval, retention, cancellation and disconnect',async t=>{
 const {post,request,url,fetch}=await start(t)
 await post('A')
 assert.match(await post('write'),/Bella/)
 const q=request('slots',{service:0,day:0})
 q.body.append('dog','0');q.body.append('dog','1')
 const r=await fetch(url,q)
 const form=async (response,action)=>{
  const h=await response.text()
  const nonce=h.match(/name="nonce" value="([^"]+)"/)[1]
  const next=request(action);next.body.set('nonce',nonce)
  return fetch(url,next)
 }
 const review=await form(r,'09:00')
 assert.match(await review.clone().text(),/09:30/)
 const saved=await form(review,'create')
 assert.match(await saved.clone().text(),/Demo visit booked/)
 const keep=await form(await form(saved,'cancel'),'keep')
 assert.match(await keep.clone().text(),/Demo visit booked/)
 const cancelled=await form(await form(keep,'cancel'),'remove')
 assert.match(await cancelled.clone().text(),/No active entries/)
 assert.equal((await form(cancelled,'reset')).status,303)
})
test('deny and reject repeated, cross-origin and external requests',async t=>{
 const {post,url,request,fetch}=await start(t)
 assert.equal((await fetch(url+'?authorization_id=external')).status,404)
 assert.equal((await fetch(url,request('A',{},'https://example.invalid'))).status,403)
 const prev=request('A')
 await post('A')
 assert.equal((await fetch(url,prev)).status,409)
 assert.match(await post('decline'),/Access declined/)
})
test('second synthetic account has only Otto, cannot create with read permission',async t=>{
 const {post,url,request,fetch}=await start(t)
 await post('B')
 const dogs=await post('read')
 assert.match(dogs,/Otto/);assert.doesNotMatch(dogs,/Bella/)
 assert.match(await post('slots',{dog:0,day:0,service:0}),/Read access only/)
 assert.match(await (await fetch(url,request('09:00'))).text(),/Review unavailable/)
})
