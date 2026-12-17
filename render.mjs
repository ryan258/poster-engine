import {createCanvas,Path2D} from '@napi-rs/canvas'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {pipeline} from 'node:stream/promises'
import {mkdir,writeFile,rename,mkdtemp} from 'node:fs/promises'
import {settings,poster,W,H,FPS} from './scene.js'

const config=settings(JSON.parse(process.argv[2] || '{}'))
await mkdir('exports',{recursive:true})
const dir=await mkdtemp('exports/loop-')
const canvas=createCanvas(W,H)
const paint=poster(canvas,createCanvas,config,false,Path2D)

async function encode(name,args,feed){
  const child=spawn('ffmpeg',['-loglevel','error','-nostdin',...args,dir+'/part.'+name],{stdio:['pipe','inherit','inherit']})
  const done=once(child,'close')
  const [code]=await Promise.all([done,pipeline(feed,child.stdin)])
  if(code[0]!==0)throw Error('FFmpeg failed')
  await rename(dir+'/part.'+name,dir+'/poster.'+name)
}
await writeFile(dir+'/settings.json',JSON.stringify(config,null,2))
function input(rate){
  return ['-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-framerate',String(rate),'-i','pipe:0']
}
async function* frames(rate){
  const count=rate*config.duration
  for(let i=0;i<count;i++){
    paint(i/count)
    if(!i && rate===FPS)await writeFile(dir+'/poster.png',canvas.toBuffer('image/png'))
    yield Buffer.from(canvas.data())
  }
}
await encode('mp4',[...input(FPS),'-an','-c:v','libx264','-preset','fast','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart'],frames(FPS))
// Sample directly on GIF's 50 ms grid to avoid alternating short and long steps.
await encode('gif',[...input(20),'-filter_complex','scale=640:800:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0'],frames(20))
console.log(dir)
