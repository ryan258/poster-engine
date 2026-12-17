// Run from this directory with node fall.mjs
import {createCanvas,Path2D} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
const w=960,h=1200,canvas=createCanvas(w,h),c=canvas.getContext('2d')
const ink='#100f10',bone='#fff7de',signal='#fc4524'
const ease=x=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,x)))
function draw(t){
  c.fillStyle=ink;c.fillRect(0,0,w,h)
  c.fillStyle=bone
  c.fill(new Path2D('M480 165 C412 165 356 303 356 377 C356 455 409 510 480 510 C551 510 604 455 604 377 C604 303 548 165 480 165 Z'))
  const tilt=.105*(ease((t-.95)/.85)-ease((t-2.45)/.65))
  c.save();c.translate(480,510);c.rotate(tilt)
  c.fillStyle=signal;c.fillRect(-435,0,870,6)
  c.beginPath();c.rect(-650,6,1300,850);c.clip()
  c.font='200px "Arial Black"'
  for(let [j,word] of ['HUMPTY','SUTTON'].entries()){
    const box=c.measureText(word),sx=868/(box.actualBoundingBoxLeft+box.actualBoundingBoxRight)
    let x=-434+box.actualBoundingBoxLeft*sx
    for(let i=0;i<6;i++){
      const char=word[i],width=c.measureText(char).width*sx
      const delay=j===1 && i===5 ? -.16 : (5-i)*.078+(1-j)*.36
      const u=Math.max(0,t-1.42-delay)
      const drop=2300*u*u
      const reset=ease((t-3.04)/.63)
      c.save()
      c.translate(x+width/2,119+208*j+(t<3?drop:-450*(1-reset)))
      c.rotate(t<3?u*u*(i%2?1.6:-1.5):0)
      c.scale(sx,196/(box.actualBoundingBoxAscent+box.actualBoundingBoxDescent))
      c.fillStyle=bone
      c.fillText(char,-width/(2*sx),(box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)/2)
      c.restore()
      x+=width
    }
  }
  c.restore()
}
const strip=createCanvas(1200,375)
for(const [i,t] of [0,1.57,2.14,2.82].entries()){
  draw(t);strip.getContext('2d').drawImage(canvas,300*i,0,300,375)
  if(i===0)writeFileSync('still.png',canvas.toBuffer('image/png'))
}
writeFileSync('beats.png',strip.toBuffer('image/png'))
import {spawn} from 'node:child_process'
import {pipeline} from 'node:stream/promises'
import {once} from 'node:events'
async function* frames(fps){
  for(let i=0;i<4*fps;i++){draw(i/fps);yield Buffer.from(canvas.data())}
}
for(const [fps,ext,args] of [
  [30,'mp4',['-c:v','libx264','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart']],
  [20,'gif',['-filter_complex','scale=640:800:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none','-loop','0']]
]){
  const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size','960x1200','-framerate',String(fps),'-i','pipe:0',...args,'fall.'+ext],{stdio:['pipe','inherit','inherit']})
  const [[code]]=await Promise.all([once(proc,'close'),pipeline(frames(fps),proc.stdin)])
  if(code)throw Error(ext)
}
