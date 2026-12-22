import {URL} from 'node:url'
// Embed only the generated, synthetic HTML. This resource has no bridge to booking actions.
import {readFileSync} from 'node:fs'
import {z} from 'zod/v4'
const uri='ui://smarter-dog/booking-trial.html'
const mimeType='text/html;profile=mcp-app'
export function addPreview(server){
 const html=readFileSync(new URL('./Smarter-Dog-Preview.html',import.meta.url),'utf8')
 server.registerResource('booking-preview',uri,{mimeType,description:'Offline, fictional booking walkthrough.'},async()=>({
  contents:[{uri,mimeType,text:html,_meta:{ui:{csp:{connectDomains:[],resourceDomains:[]}}}}]
 }))
 server.registerTool('show_booking_preview',{
  description:'Open a self-contained fictional demo. It cannot book, cancel or access any real appointment.',
  inputSchema:z.strictObject({}),annotations:{readOnlyHint:true,openWorldHint:false},
  _meta:{ui:{resourceUri:uri},'openai/outputTemplate':uri}
 },async()=>({content:[{type:'text',text:'Interactive preview only. Changes disappear on reload and never reach the salon.'}]}))
}
