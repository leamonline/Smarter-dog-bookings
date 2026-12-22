import {findGroupedSlots,partitionSlotsForHuman,SALON_SLOTS,DAY_CAPACITY} from './engine.mjs'
export const dogs=[{id:'bella',name:'Bella',size:'small'},{id:'otto',name:'Otto',size:'large'}]
export const services=['Full groom','Bath & brush']
export const days=['2027-01-04','2027-01-05','2027-01-06']
export const sample={
 open:true,bookings:[{slot:'09:00',size:'small',status:'Booked',_dogId:'other'}],
 blocks:{'10:00':{0:'blocked',1:'blocked'}},rules:{blockedSlots:['08:30'],preferredSlots:['11:00']}}
export function offers(date,ids,service,day=sample){
 if(!days.includes(date)||!day?.open||!services.includes(service)||!ids.length||new Set(ids).size!==ids.length||!day.blocks||!day.rules||!Array.isArray(day.bookings))return []
 const selected=ids.map(id=>id==='second-otto'?{id,size:'large'}:dogs.find(d=>d.id===id))
 if(selected.includes(undefined))return []
 const choices=findGroupedSlots(selected,day.bookings,SALON_SLOTS,DAY_CAPACITY,day.blocks)
 const {preferred,rest}=partitionSlotsForHuman(choices,day.rules)
 return [...new Set([...preferred,...rest].map(a=>a.dropOffTime))]
}
