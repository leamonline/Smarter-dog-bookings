import process from 'node:process'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
test('the preview server offers only a static demo and its resource',async t=>{
 const c=new Client({name:'trial',version:'1.0.0'})
 await c.connect(new StdioClientTransport({command:process.execPath,args:['widget-server.mjs']}))
 t.after(()=>c.close())
 const {tools}=await c.listTools()
 assert.deepEqual(tools.map(x=>x.name),['show_booking_preview'])
 const uri=tools[0]._meta.ui.resourceUri
 assert.equal((await c.listResources()).resources[0].uri,uri)
 const {contents:[item]}=await c.readResource({uri})
 assert.equal(item.mimeType,'text/html;profile=mcp-app')
 assert.match(item.text,/Confirm cancellation/)
 assert.doesNotMatch(item.text,/fetch\(|https?:\/\/|<iframe|<form|localStorage/)
 assert.match((await c.callTool({name:tools[0].name,arguments:{}})).content[0].text,/never reach/)
})
