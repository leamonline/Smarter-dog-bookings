import {createRequire} from 'node:module'
import console from 'node:console'
const load=createRequire(import.meta.url)
const {JSDOM}=load('jsdom')
const assert=load('node:assert/strict')
const {window:w}=new JSDOM(load('fs').readFileSync('Smarter-Dog-Preview.html','utf8'),{runScripts:'dangerously'})
const doc=w.document,button=k=>doc.querySelector('[data-action="'+k+'"]'),click=k=>button(k).click(),has=t=>assert(doc.body.textContent.includes(t),t)
try{
 click('g0');has('Select a dog');click('g0');click('g1');click('t0');click('d1')
 assert(button('review').disabled)
 click('s1');click('t0');click('review');has('Otto');has('Bella');has('09:30');has('Bath & brush')
 click('edit');assert(button('review').disabled);click('t0');click('review')
 const clock=w.Date.now;w.Date.now=()=>clock()+121000;click('create');has('Review expired')
 w.Date.now=clock;click('edit');click('t0');click('review');click('create');click('cancel');click('keep');has('Your demo appointment')
 click('cancel');w.Date.now=()=>clock()+121000;click('remove');has('Cancellation expired')
 w.Date.now=clock;click('keep');has('Your demo appointment')
 click('cancel');doc.querySelector('[value="1"]').click();click('remove');has('No longer needed');has('No active demo');click('reset');has('Find a groom')
 console.log('Preview walkthrough passed')
}finally{w.close()}
