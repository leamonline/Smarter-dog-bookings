import {act, render, screen, fireEvent, waitFor} from '@testing-library/react';
import {it,expect,vi} from 'vitest';
import {CheckoutChain} from './CheckoutChain.jsx';
import {SquareTerminalContext} from './terminalContext.js';
import {useSquareTerminal} from '../../../../supabase/hooks/useSquareTerminal';
const b='11111111-1111-4111-8111-111111111111',other='33333333-3333-4333-8333-333333333333',id='22222222-2222-4222-8222-222222222222';
const TONE={ink:'#123',tint:'#fff',meta:'#555'}, fail={status:500,body:{ok:false}}, clear={status:200,body:{ok:true,containment:true,attempt:null}};
const held={ok:true,bookingId:b,checkoutId:id,status:'UNRESOLVED',providerStatus:'PENDING',holding:true,expired:true,finished:false,paid:false,amountPence:4700};
const holding={status:200,body:{ok:true,containment:true,attempt:held}};
function setup(find,{amount=47,active=true,invokeNull=false,statusReply=fail,cancelReply=fail}={}){
 const collect=vi.fn(); const invoke=vi.fn(async body=>{
  if(body.action==='config')return {status:200,body:{ok:true,enabled:false}};
  if(body.action==='open')return fail;
  if(body.action==='find'){const r=await find(body.bookingId);return {...r,body:{bookingId:body.bookingId,...r.body}};}
  if(body.action==='status')return statusReply;
  if(body.action==='cancel')return cancelReply;
  return fail;
 });
 function App(){const t=useSquareTerminal({invoke:invokeNull?null:invoke,active});return <SquareTerminalContext.Provider value={t}>
  <CheckoutChain bookingId={b} amountDue={amount} dogName="Biscuit" tone={TONE} onCollect={collect}/>
  <CheckoutChain bookingId={other} amountDue={42} dogName="Pippin" tone={TONE} onCollect={collect}/>
 </SquareTerminalContext.Provider>}
 render(<App/>);return {invoke,collect};
}
it('disabled Terminal still checks each booking before allowing manual tender',async()=>{
 let done;const pending=new Promise(r=>{done=r});const h=setup(booking=>booking===b?pending:clear);
 expect(screen.queryByLabelText('Cash £47 — Biscuit')).toBeNull();
 await waitFor(()=>expect(screen.getByLabelText('Cash £42 — Pippin')).toBeTruthy());
 await act(async()=>done(holding));
 await waitFor(()=>expect(screen.getByLabelText('Check again — Biscuit')).toBeTruthy());
 expect(screen.queryByLabelText('Cash £47 — Biscuit')).toBeNull();expect(screen.queryByLabelText(/Not paid on the Terminal|Take payment another way/)).toBeNull();
 fireEvent.click(screen.getByLabelText('Cash £42 — Pippin'));await waitFor(()=>expect(h.collect).toHaveBeenCalledWith({method:'cash',amountDue:42}));
});
it('legacy empty lookup and wrong-booking hold do not clear',async()=>{
 setup(booking=>booking===b?{status:200,body:{ok:true,attempt:null}}:{...holding,body:{...holding.body,attempt:{...held,bookingId:b}}});
 await waitFor(()=>expect(screen.getByLabelText('Check payment status — Biscuit')).toBeTruthy());
 expect(screen.queryByLabelText('Cash £47 — Biscuit')).toBeNull();
 expect(screen.queryByLabelText('Cash £42 — Pippin')).toBeNull();
});
it('fresh check before recording catches a newly held payment',async()=>{
 let hold=false;const h=setup(booking=>booking===b&&hold?holding:clear);
 await waitFor(()=>expect(screen.getByLabelText('Card £47 — Biscuit')).toBeTruthy());
 hold=true;fireEvent.click(screen.getByLabelText('Card £47 — Biscuit'));
 await waitFor(()=>expect(screen.getByLabelText('Check again — Biscuit')).toBeTruthy());
 expect(h.collect).not.toHaveBeenCalled();
});
it('unavailable online lookup remains blocked and retry works',async()=>{
 let first=true;setup(booking=>booking===b&&(first?(first=false,true):false)?fail:clear);
 await waitFor(()=>expect(screen.getByLabelText('Check payment status — Biscuit')).toBeTruthy());
 fireEvent.click(screen.getByLabelText('Check payment status — Biscuit'));
 await waitFor(()=>expect(screen.getByLabelText('Cash £47 — Biscuit')).toBeTruthy());
});
it('no-money collection on unaffected booking remains available',async()=>{
 const h=setup(()=>clear,{amount:0});
 await waitFor(()=>expect(screen.getByLabelText('Collected — Biscuit')).toBeTruthy());
 fireEvent.click(screen.getByLabelText('Collected — Biscuit'));
 await waitFor(()=>expect(h.collect).toHaveBeenCalledWith({method:null,amountDue:0}));
});
it('no-money collection on held booking cannot hide that hold',async()=>{
 const h=setup(booking=>booking===b?holding:clear,{amount:0});
 await waitFor(()=>expect(screen.getByLabelText('Check again — Biscuit')).toBeTruthy());
 expect(screen.queryByLabelText('Collected — Biscuit')).toBeNull();expect(h.collect).not.toHaveBeenCalled();
});
it('real connection offline does not expose a tender button',async()=>{
 setup(()=>clear,{active:false});await waitFor(()=>expect(screen.getByLabelText('Check payment status — Biscuit')).toBeTruthy());expect(screen.queryByLabelText('Cash £47 — Biscuit')).toBeNull();
});
it('explicit sample mode still supports local collection',async()=>{
 const h=setup(()=>clear,{invokeNull:true});fireEvent.click(screen.getByLabelText('Cash £42 — Pippin'));await waitFor(()=>expect(h.collect).toHaveBeenCalledWith({method:'cash',amountDue:42}));
});
it('stale earlier find cannot replace newer failed status',async()=>{
 let done;const pending=new Promise(r=>{done=r});let count=0;setup(booking=>booking===b?(++count===1?pending:fail):clear);
 await waitFor(()=>expect(count).toBe(1));act(()=>window.dispatchEvent(new Event('focus')));
 await waitFor(()=>expect(screen.getByLabelText('Check payment status — Biscuit')).toBeTruthy());
 await act(async()=>done(clear));expect(screen.queryByLabelText('Cash £47 — Biscuit')).toBeNull();
});
it('verified prior Terminal payment permits only no-money handover',async()=>{
 const paid={...held,status:'COMPLETED',providerStatus:'COMPLETED',holding:false,finished:true,paid:true,expired:false,takenPence:4800,outcome:'settled'};
 const h=setup(booking=>booking===b?{status:200,body:{ok:true,containment:true,attempt:paid}}:clear,{amount:0});
 await waitFor(()=>expect(screen.getByLabelText('Collected — Biscuit')).toBeTruthy());
 fireEvent.click(screen.getByLabelText('Collected — Biscuit'));await waitFor(()=>expect(h.collect).toHaveBeenCalledWith({method:null,amountDue:0}));
});
it('already paid prior Terminal payment never exposes a positive tender',async()=>{
 const paid={...held,status:'COMPLETED',providerStatus:'COMPLETED',holding:false,finished:true,paid:true,takenPence:4800,outcome:'settled'};
 const h=setup(booking=>booking===b?{status:200,body:{ok:true,containment:true,attempt:paid}}:clear);
 await waitFor(()=>expect(screen.getByText(/Paid £48 by card/)).toBeTruthy());
 expect(screen.queryByLabelText('Cash £47 — Biscuit')).toBeNull();expect(h.collect).not.toHaveBeenCalled();
});
it('missing verified payment amount never reveals tender',async()=>{
 const paid={...held,status:'COMPLETED',holding:false,finished:true,paid:true,takenPence:null,outcome:'settled'};
 setup(booking=>booking===b?{status:200,body:{ok:true,containment:true,attempt:paid}}:clear);
 await waitFor(()=>expect(screen.getByLabelText('Check payment status — Biscuit')).toBeTruthy());expect(screen.queryByLabelText('Cash £47 — Biscuit')).toBeNull();
});
it('a delayed open list must not erase a verified paid-twice warning',async()=>{
 let finishOpen;
 const pending=new Promise(resolve=>{finishOpen=resolve});
 const paid={...held,status:'COMPLETED',providerStatus:'COMPLETED',holding:false,finished:true,paid:true,takenPence:4800,outcome:'already_paid'};
 const invoke=vi.fn(async body=>body.action==='open'?pending:{status:200,body:{ok:true,containment:true,bookingId:b,attempt:paid}});
 const collect=vi.fn();
 function App(){const t=useSquareTerminal({invoke});return <SquareTerminalContext.Provider value={t}>
  <CheckoutChain bookingId={b} amountDue={47} dogName="Biscuit" tone={TONE} onCollect={collect}/>
 </SquareTerminalContext.Provider>}
 render(<App/>);
 await waitFor(()=>expect(screen.getByText(/Refund one of them in Square/)).toBeTruthy());
 await act(async()=>finishOpen({status:200,body:{ok:true,attempts:[held]}}));
 expect(screen.getByText(/Refund one of them in Square/)).toBeTruthy();
 expect(screen.queryByLabelText('Cash £47 — Biscuit')).toBeNull();
 expect(collect).not.toHaveBeenCalled();
});

it('a bound open checkout can be cancelled without releasing tender',async()=>{
 let row={...held,canCancel:true};
 const cancelled={...row,providerStatus:'CANCELED',canCancel:false};
 const h=setup(booking=>booking===b?{status:200,body:{ok:true,containment:true,attempt:row}}:clear,
  {cancelReply:{status:200,body:cancelled}});
 await waitFor(()=>expect(screen.getByLabelText('Cancel card payment — Biscuit')).toBeTruthy());
 row=cancelled;
 fireEvent.click(screen.getByLabelText('Cancel card payment — Biscuit'));
 await waitFor(()=>expect(h.invoke).toHaveBeenCalledWith({action:'cancel',checkoutId:id}));
 await waitFor(()=>expect(screen.queryByLabelText('Cancel card payment — Biscuit')).toBeNull());
 expect(screen.getByLabelText('Check again — Biscuit')).toBeTruthy();
 expect(screen.queryByLabelText('Cash £47 — Biscuit')).toBeNull();
 expect(h.collect).not.toHaveBeenCalled();
});
it('unbound and closed checkouts cannot offer a misleading cancellation action',async()=>{
 const row={...held,providerStatus:'CANCELED',canCancel:true}; // inconsistent response: fail closed
 setup(booking=>booking===b?{status:200,body:{ok:true,containment:true,attempt:row}}:clear);
 await waitFor(()=>expect(screen.getByLabelText('Check again — Biscuit')).toBeTruthy());
 expect(screen.queryByLabelText('Cancel card payment — Biscuit')).toBeNull();
 expect(screen.queryByLabelText('Cash £47 — Biscuit')).toBeNull();
});
