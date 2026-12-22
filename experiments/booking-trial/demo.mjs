import console from 'node:console'
import {lab} from './lab.mjs'
const {sign,connect}=await lab()
const c=await connect(await sign())
try{
 const {dogs}=(await c.call('list_my_dogs')).structuredContent
 const args={dogs:dogs.map(d=>d.ref),date:'2027-01-05',service:'Full groom'}
 const {times}=(await c.call('get_available_slots',args)).structuredContent
 const {review}=(await c.call('prepare_review',{...args,time:times[0]})).structuredContent
 const result=(await c.call('check_review',{review})).structuredContent
 console.log('Fictional trial only',dogs.map(d=>d.name),args.date,times,{rechecked:result.rechecked,reserved:result.reserved})
}finally{await c.close()}
