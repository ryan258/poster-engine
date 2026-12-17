import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {settings} from './scene.js'
const host='127.0.0.1:4317'
let busy=false
http.createServer(async (req,res)=>{
  const send=(status,body,type='text/plain')=>{
    res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    res.end(body)
  }
  if(req.headers.host!==host)return send(403,'Local access only')
  try{
    if(req.url==='/export' && req.method==='POST'){
      if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403,'Local access only')
      if(busy)return send(409,'Export already in progress')
      let body=''
      for await(const chunk of req){body+=chunk;if(body.length>4096)return send(400,'Settings too large')}
      const data=settings(JSON.parse(body))
      if(busy)return send(409,'Export already in progress')
      busy=true
      try{
        const {stdout}=await promisify(execFile)(process.execPath,['render.mjs',JSON.stringify(data)])
        return send(200,stdout.trim())
      }finally{busy=false}
    }
    const path=req.url==='/'?'index.html':req.url.slice(1)
    if(!/^(index\.html|scene\.js|editor\.js|exports\/loop-\w+\/(poster\.(mp4|gif|png)|settings\.json))$/.test(path))return send(404,'Missing file')
    const type={html:'text/html',js:'text/javascript',png:'image/png',mp4:'video/mp4',gif:'image/gif',json:'application/json'}
    send(200,await readFile(path),type[path.split('.').pop()])
  }catch(e){console.error(e);send(500,'Could not complete request. Check FFmpeg and the terminal log.')}
}).listen(4317,'127.0.0.1',()=>console.log('http://'+host))
