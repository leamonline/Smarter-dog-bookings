import {lab} from './lab.mjs'
import {days,services} from './fixtures.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const l=await lab({write:true}),c=await l.connect(await l.sign())
const {dogs}=(await c.call('list_my_dogs')).structuredContent
const matrix={}
for(const group of ['0','1','01'])for(const date of days)for(const service of services){
 const args={dogs:[...group].map(i=>dogs[i].ref),date,service}
 const times=(await c.call('get_available_slots',args)).structuredContent.times
 const options=matrix[[group,date,service]]={}
 for(const time of times.sort()){
  const review=await c.call('prepare_create',{...args,time})
  if(!review.isError) options[time]=(await c.ui.summary(review.structuredContent.request)).rows
 }
}
await c.close()
l.store.db.close()
const data=JSON.stringify({names:dogs.map(d=>d.name),matrix,days,services}).replaceAll('<','\\u003c')
writeFileSync('Smarter-Dog-Preview.html',readFileSync('preview.html','utf8').replace('/*fixture*/',()=>data))
