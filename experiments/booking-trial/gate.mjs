import process from 'node:process'
import console from 'node:console'
import evidence from './evidence.json' with {type:'json'}
import {audit} from './auth-review.mjs'
const result=audit(evidence)
console.log(result)
if(!result.ready)process.exitCode=1
