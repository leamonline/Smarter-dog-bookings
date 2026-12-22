// Local SQLite test double only. No hosted credentials, SQL or network clients.
import {DatabaseSync} from 'node:sqlite'
import {randomUUID} from 'node:crypto'
import {findGroupedSlots,partitionSlotsForHuman,SALON_SLOTS,DAY_CAPACITY} from './engine.mjs'
import {days,services} from './fixtures.mjs'

const check=value=>{if(!value) throw Error('Return to portal')}
export function diary(state){
 const db=new DatabaseSync(':memory:')
 db.exec(`CREATE TABLE bookings (
   id TEXT PRIMARY KEY, group_id TEXT NOT NULL, owner TEXT NOT NULL,
   dog TEXT NOT NULL, size TEXT NOT NULL, date TEXT NOT NULL, slot TEXT NOT NULL,
   service TEXT NOT NULL, status TEXT NOT NULL, reason TEXT
 );
 CREATE UNIQUE INDEX one_demo_visit ON bookings(owner,dog,date) WHERE status='Booked';
 CREATE TABLE receipts (request TEXT PRIMARY KEY, owner TEXT, result TEXT);`)
 function load(owner,date){
  const extra=db.prepare("SELECT dog AS _dogId,size,slot,status FROM bookings WHERE date=? AND status='Booked'").all(date)
  return {owner,date,complete:true,...state.day,bookings:state.day.bookings?.concat(extra)}
 }
 function list(owner){
  return db.prepare("SELECT id,group_id,date,slot,service,dog FROM bookings WHERE owner=? AND status='Booked' ORDER BY date,slot").all(owner)
 }
 function review(a,action,args){
  check(a.active&&a.linked&&a.role==='customer'&&a.deposit===false&&a.policy==='standard-demo')
  const owner=a.subject
  let date,rows,payload
  if(action==='create'){
   date=args.date
   const day=load(owner,date)
   check(days.includes(date)&&day.complete===true&&day.owner===owner&&day.date===date&&day.open===true&&day.blocks&&day.rules&&Array.isArray(day.bookings))
   const selected=args.dogs.map(ref=>a.dogs.find(d=>d.owner===owner&&d.ref===ref&&d.services.includes(args.service)))
   check(selected.every(Boolean)&&services.includes(args.service)&&new Set(selected.map(d=>d.id)).size===selected.length)
   check(!list(owner).some(r=>r.date===date&&selected.some(d=>d.id===r.dog)))
   const slots=findGroupedSlots(selected,day.bookings,SALON_SLOTS,DAY_CAPACITY,day.blocks)
   const {preferred,rest}=partitionSlotsForHuman(slots,day.rules)
   const choice=[...preferred,...rest].find(x=>x.dropOffTime===args.time)
   check(choice&&choice.assignments.length===selected.length)
   rows=choice.assignments.map(({dogId,slot})=>{
    const dog=selected.find(d=>d.id===dogId)
    check(dog&&slot)
    return {dog:dogId,name:dog.name,size:dog.size,slot,service:args.service}
   })
   payload={p_booking_date:date,p_bookings:rows.map(r=>({dog_id:r.dog,slot:r.slot,service:r.service}))}
  }else{
   check(action==='cancel')
   const own=list(owner),target=own.find(b=>b.id===args.booking)
   check(target)
   date=target.date
   rows=own.filter(r=>r.group_id===target.group_id).map(r=>{
    const dog=a.dogs.find(d=>d.id===r.dog&&d.owner===owner)
    check(dog&&r.date===date)
    return {...r,name:dog.name}
   })
   check(rows.length===db.prepare('SELECT count(*) n FROM bookings WHERE group_id=?').get(target.group_id).n)
   payload={p_booking_id:target.id,p_reason:args.reason}
  }
  // Fictional January GMT dates only. Route near-start and policy-sensitive cases away.
  check(days.includes(date)&&rows.length>0&&rows.every(r=>Date.parse(date+'T'+r.slot+':00Z')>state.clock+86400000))
  return {action,date,rows,payload,terms:'Synthetic trial only. No charge, payment, notification or live appointment.'}
 }
 function commit(a,pending){
  db.exec('BEGIN IMMEDIATE')
  try{
   const saved=db.prepare('SELECT result FROM receipts WHERE request=? AND owner=?').get(pending.id,a.subject)
   if(saved){db.exec('COMMIT');return JSON.parse(saved.result)}
   check(pending.expires>state.clock&&pending.owner===a.subject&&pending.grant===a.grant)
   const fresh=review(a,pending.action,pending.args)
   check(JSON.stringify(fresh)===pending.snapshot)
   const ids=[]
   if(fresh.action==='create'){
    const group=randomUUID()
    for(const r of fresh.rows){
     const id=randomUUID()
     db.prepare("INSERT INTO bookings VALUES (?,?,?,?,?,?,?,?,'Booked',NULL)").run(id,group,a.subject,r.dog,r.size,fresh.date,r.slot,r.service)
     ids.push(id)
    }
   }else{
    for(const r of fresh.rows){
     check(db.prepare("UPDATE bookings SET status='Cancelled',reason=? WHERE id=? AND owner=? AND status='Booked'").run(fresh.payload.p_reason,r.id,a.subject).changes===1)
     ids.push(r.id)
    }
   }
   const result={simulation:true,operation:fresh.action,ids,request:pending.id}
   db.prepare('INSERT INTO receipts VALUES (?,?,?)').run(pending.id,a.subject,JSON.stringify(result))
   db.exec('COMMIT')
   return result
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 return {db,review,commit,list,load}
}
