import {createServer} from 'node:http'
import assert from 'node:assert/strict'
process.env.DB_PATH=':memory:'
const {default:handler}=await import('./server.mjs')
const s=createServer(handler)
s.listen(0,'127.0.0.1',async()=>{
 try{
 const url='http://127.0.0.1:'+s.address().port+'/api/trips/'+'a'.repeat(32)
 const post=(seconds)=>fetch(url,{method:'POST',body:JSON.stringify({seconds,damage:1,run:100})})
 assert.equal((await post(1)).status,400)
 await post(150);await post(150)
 assert.deepEqual(await (await fetch(url)).json(),{trips:1,total:13800,best:15550})
 console.log('API checks passed')
 }finally{s.close()}
})
