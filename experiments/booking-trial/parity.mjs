import {createRequire} from 'node:module'
import console from 'node:console'
import process from 'node:process'
const load=createRequire(import.meta.url)
const R=load('node:path').resolve(process.argv[2])
const assert=load('node:assert/strict')
const {JSDOM}=load('jsdom')
const dom=new JSDOM('<div id="root"></div>')
Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true})
const React=load('react'),root=load('react-dom/client').createRoot(globalThis.document.querySelector('#root'))
async function run(){
const {sample,offers,dogs,days,services}=await import('./fixtures.mjs')
const build=await load('esbuild').build({
 entryPoints:[R+'/src/components/customer/booking/SlotSelection.tsx'],define:{'import.meta.env':'{}'},bundle:true,platform:'node',format:'cjs',jsx:'automatic',external:['react','react-dom','lucide-react'],write:false,
 plugins:[{name:'offline',setup(b){
 b.onResolve({filter:/useCustomerAvailability$|supabase\/transforms$/},a=>({path:a.path,namespace:'offline'}))
 b.onLoad({filter:/.*/,namespace:'offline'},()=>({contents:'export const useCustomerAvailability=()=>globalThis.fixtureAPI;export const toDateStr=()=>"2026-12-22"'}))
 }}]})
const mod={exports:{}}
new Function('module','exports','require',build.outputFiles[0].text)(mod,mod.exports,load)
let count=0
for(const date of days)for(const selected of [[dogs[0]],[dogs[1]],dogs])for(const service of services){
 globalThis.fixtureAPI={connected:true,loadDayAvailability:async()=>[{bookings:sample.bookings,error:null},{byDate:{[date]:sample.blocks}},{date:null,slots:[]},sample.rules]}
 await React.act(async()=>root.render(React.createElement(mod.exports.SlotSelection,{key:count,selectedDate:date,selectedDogs:selected.map(d=>({dogId:d.id,size:d.size,service})),slotAllocation:null,onSelect(){},onNext(){},onBack(){},humanId:'demo'})))
 const actual=[...globalThis.document.querySelectorAll('button[aria-pressed]')].map(b=>b.textContent.trim()).filter(t=>/^\d+:\d\d[ap]m$/.test(t))
 const expected=offers(date,selected.map(d=>d.id),service).map(t=>{let [h,m]=t.split(':');return (+h%12||12)+':'+m+(+h>=12?'pm':'am')})
 assert(expected.length);assert.deepEqual(actual.sort(),expected.sort());count++
}
await React.act(async()=>root.unmount())
console.log(count,'website slot comparisons passed')
}
run().catch(e=>{console.error(e);process.exitCode=1})
