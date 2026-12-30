import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {pathToFileURL} from 'node:url'
const {TURSO_DATABASE_URL:url,TURSO_AUTH_TOKEN:token,VERCEL}=process.env
const schema='CREATE TABLE IF NOT EXISTS trips(driver TEXT,run INTEGER,seconds INTEGER,damage INTEGER,earnings INTEGER,score INTEGER,PRIMARY KEY(driver,run))'
const read='SELECT count(*) trips, coalesce(sum(earnings),0) total, coalesce(max(score),0) best FROM trips WHERE driver=?'
const insert='INSERT OR IGNORE INTO trips VALUES(?,?,?,?,?,?)'
let db
async function stats(driver,values){
 if(url&&token){
 const run=(sql,args=[])=>({type:'execute',stmt:{sql,args:args.map(v=>({type:typeof v==='number'?'integer':'text',value:String(v)}))}})
 const requests=[run(schema)]
 if(values)requests.push(run(insert,values))
 requests.push(run(read,[driver]),{type:'close'})
 const r=await fetch(url.replace(/^libsql:/,'https:').replace(/\/$/,'')+'/v2/pipeline',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({requests})})
 const {results}=await r.json()
 if(!r.ok||results.some(t=>t.type==='error'))throw Error()
 const [trips,total,best]=results.at(-2).response.result.rows[0].map(c=>Number(c.value))
 return {trips,total,best}
 }
 if(VERCEL)throw Error('Storage not configured')
 if(!db){db=new DatabaseSync(process.env.DB_PATH||'bus.sqlite');db.exec(schema)}
 if(values)db.prepare(insert).run(...values)
 return db.prepare(read).get(driver)
}
export default async function handler(req,res){
 const reply=(code,obj)=>{res.writeHead(code,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(obj))}
 const path=new URL(req.url,'http://localhost').pathname
 if(path==='/'||path==='/index.html'){res.writeHead(200,{'content-type':'text/html;charset=utf-8'});res.end(readFileSync(new URL('./public/index.html',import.meta.url)));return}
 let id=path.match(/^\/api\/trips\/([a-f0-9]{32})$/)?.[1]
 if(!id)return reply(404,{error:'Route missing'})
 let row
 if(req.method==='POST'){
 try{
 let raw=''
 for await(const part of req){raw+=part;if(raw.length>1024)return reply(413,{})}
 const {seconds,damage,run}=JSON.parse(raw)
 if(![seconds,damage,run].every(Number.isSafeInteger)||seconds<87||seconds>86400||damage<0||damage>10000||run<1)return reply(400,{error:'Invalid trip'})
 const fare=120*(18+29+36+32)
 row=[id,run,seconds,damage,fare,Math.max(0,fare+3000-5*seconds-500*damage)]
 }catch{return reply(400,{error:'Invalid data'})}
 }else if(req.method!=='GET')return reply(405,{})
 try{return reply(200,await stats(id,row))}catch{return reply(503,{error:'Database unavailable'})}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)createServer(handler).listen(Number(process.env.PORT||3000),'127.0.0.1')
