import {createCanvas,Path2D} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {pipeline} from 'node:stream/promises'
import {once} from 'node:events'
const W=960,H=1200,C=()=>createCanvas(W,H),sheet=C(),strip=createCanvas(1440,450)
let c,seed
const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
const {sin,cos,PI,abs,max}=Math
const tau=2*PI,black='#191516',paper='#ffebbc',red='#e3391a',gold='#dcac63',snow='#fff4da',blue='#1934c7'
const egg=new Path2D('M0 -340 C-69 -340 -128 -210 -128 -133 C-128 45 128 45 128 -133 C128 -210 69 -340 0 -340Z')
function group(x,y,r,f){c.save();c.translate(x,y);c.rotate(r);f();c.restore()}
function paint(p,col,w=0){if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}else{c.fillStyle=col;c.fill(p)}}
function path(d,...a){paint(new Path2D(d),...a)}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,...a){const p=new Path2D();p.ellipse(x,y,w,h,0,0,tau);paint(p,...a)}
function grain(amount){
 const im=c.getImageData(0,0,W,H),d=im.data
 for(let i=0;i<d.length;i+=4){
  let n=(rand()-.5)*amount
  for(let j=0;j<3;j++)d[i+j]+=n
 }
 c.putImageData(im,0,0)
}
function neon(draw,col){
 c.save();c.shadowColor=col
 for(const blur of [44,18,7]){c.shadowBlur=blur;draw(col,10)}
 c.shadowBlur=0;draw('#fff8ec',4);c.restore()
}
function background(k){
 seed=816
 if(k===1){
  rect(0,0,W,H,paper)
  group(404,370,0,()=>{
   for(let i=0;i<29;i++)group(0,0,i*tau/29,()=>path('M-3 0 L-77 -1120 L106 -1120 Z',red))
   oval(0,0,229,229,red)
   for(let i=0;i<80;i++)group(0,0,i*tau/80,()=>path(`M-3 -201 L0 ${-213-rand()*40} L4 -194Z`,red))
  })
  group(404,539,-.18,()=>{
   paint(egg,black)
   c.clip(egg)
   for(let i=0;i<15;i++)path(`M${-120+i*6} -30 Q${-186+i*6} -180 ${-5+i*6} -332 Q${-181+i*6} -188 ${-120+i*6} -30`,paper)
   for(let i=0;i<360;i++)rect(rand()*250-125,rand()*330-333,rand()*4,rand()*8,paper)
  })
  group(404,531,-.079,()=>rect(-650,-4,1400,18,black))
  for(let i=0;i<3400;i++)rect(rand()*W,rand()*H,rand()*4,rand()*6,paper)
  grain(39)
 }
 if(k===2){
  rect(0,0,W,H,'#081a22')
  for(let i=0;i<840;i++)oval(rand()*W,rand()*H,rand()*1.7,rand()*1.7,'#efd698bb')
  for(let i=0;i<3;i++)rect(36+i*8,38+i*8,888-i*16,1,gold)
  for(let x of [36,44,916,924])rect(x,38,1,1124,gold)
  for(let y of [1154,1162])rect(36,y,888,1,gold)
  group(480,326,0,()=>{
   for(let i=0;i<120;i++)group(0,0,i*tau/120,()=>rect(-.8,-238,1.6,i%5?8:21,gold))
   for(let r of [210,215,243])oval(0,0,r,r,gold,1.5)
   for(let a of [-.36,.36])group(0,0,a,()=>oval(0,0,408,102,gold,1.7))
   for(let x of [-335,335])group(x,0,0,()=>{
    path('M0 -56 Q4 -4 33 0 Q4 4 0 56 Q-4 4 -33 0 Q-4 -4 0 -56',gold)
    oval(0,0,21,21,gold,1)
   })
   group(0,184,0,()=>{
    paint(egg,snow);c.clip(egg)
    for(let y=-347;y<75;y+=4){
     const w=1+2.4*((y+350)/420)**2
     path(`M-160 ${y-38} Q0 ${y+38} 160 ${y-38}`,'#112329',w)
    }
    for(let i=0;i<105;i++)path(`M${i*.91} -340 Q${120+i*.84} -140 ${-20+i*.9} 0`,'#112329',1.45)
    const g=c.createRadialGradient(-56,-221,0,-56,-221,150)
    g.addColorStop(0,snow);g.addColorStop(1,'#fff4da00');paint(egg,g)
   })
  })
  rect(111,592,738,2,gold);rect(111,1044,738,2,gold)
  group(480,1094,PI/4,()=>rect(-10,-10,20,20,gold))
  grain(17)
 }
 if(k===3){
  rect(0,0,W,H,blue)
  group(480,509,0,()=>{
   path('M-34 -15 L550 -238 L550 -162 L34 0 Z','#0b156e')
   const g=c.createLinearGradient(-108,-210,123,-130)
   g.addColorStop(0,'#fffdec');g.addColorStop(.52,'#fdedb3');g.addColorStop(.76,'#ffa220');g.addColorStop(1,'#f05318')
   paint(egg,g)
   oval(0,-1,46,4,'#0b156e')
  })
  grain(12)
 }
 if(k===4){
  rect(0,0,W,H,'#100c22')
  const g=c.createRadialGradient(480,328,0,480,328,500)
  g.addColorStop(0,'#421337');g.addColorStop(1,'#100c22');rect(0,0,W,H,g)
  for(let y=0;y<H;y+=34)for(let x=-(y%68?78:0);x<W;x+=156)rect(x,y,153,31,'#ffffff06')
  c.lineCap='round'
  group(480,505,0,()=>{
   neon((col,w)=>paint(egg,col,w),'#ff326d')
   neon((col,w)=>path('M-83 -158 Q-78 -224 -39 -265',col,w),'#ff326d')
   for(let side of [-1,1])group(0,0,0,()=>{
    c.scale(side,1)
    for(let i=0;i<3;i++)neon((col,w)=>path(`M180 ${-204+i*46} l${151-i*38} ${-55+i*55}`,col,w),'#ffae18')
   })
  })
  neon((col,w)=>path('M80 531 H880',col,w),'#12dcff')
  grain(10)
 }
}
function block(k,char,j,i){
 const tile=createCanvas(306,390);c=tile.getContext('2d')
 c.translate(153,195)
 const face=[null,'Impact','Didot','Arial Black','Arial Narrow'][k]
 c.font='200px "'+face+'"'
 const b=c.measureText(char)
 const x=(b.actualBoundingBoxLeft-b.actualBoundingBoxRight)/2,y=(b.actualBoundingBoxAscent-b.actualBoundingBoxDescent)/2
 const sx=[0,133,114,108,93][k]/(b.actualBoundingBoxLeft+b.actualBoundingBoxRight)
 const sy=[0,221,151,134,155][k]/(b.actualBoundingBoxAscent+b.actualBoundingBoxDescent)
 function text(color,width=0){
  group(0,0,0,()=>{
   c.scale(sx,sy);c.fillStyle=c.strokeStyle=color;c.lineWidth=width
   if(width)c.strokeText(char,x,y);else c.fillText(char,x,y)
  })
 }
 if(k===1){
  c.rotate(.047*sin(i*8+j*4))
  text(paper,13);text(black)
  c.globalCompositeOperation='source-atop'
  for(let n=0;n<460;n++)rect(rand()*146-73,rand()*234-117,rand()*3,rand()*6,paper)
  for(let n=0;n<9;n++)rect(rand()*140-70,rand()*218-109,1.3,rand()*58,paper)
 }
 if(k===2)text(snow)
 if(k===3){
  path('M-67 -90 L-37 -122 H97 L67 -90Z','#fff6d5')
  path('M67 -90 L97 -122 V58 L67 90Z','#d04718')
  rect(-67,-90,134,180,j?'#ffad22':'#ffda69');text('#152994')
 }
 if(k===4){
  c.lineJoin='round'
  neon(text,j?'#03dfff':'#ff1d67')
 }
 return tile
}
const ease=x=>.5-.5*cos(PI*max(0,Math.min(1,x)))
function study(k){
 const bg=C();c=bg.getContext('2d');background(k)
 const tiles=Array.from('HUMPTYSUTTON',(ch,n)=>block(k,ch,n>5?1:0,n%6))
 const out=C()
 return t=>{
  c=out.getContext('2d');c.drawImage(bg,0,0)
  const reset=ease((t-2.96)/.73)
  if(k===2){c.save();c.beginPath();c.rect(48,595,864,447);c.clip()}
  for(let n=11;n>=0;n--){
   const i=n%6,j=n>5?1:0,q=i-2.5
   let x=480+q*[0,146,131,139,132][k],y=[0,680,713,628,674][k]+j*[0,237,202,187,224][k]
   let delay=[0,i*.077,abs(q)*.174,(5-i)*.086,(i*5+3)%7*.068][k]+(1-j)*.345
   const u=max(0,t-1.24-delay),v=t<2.96?u:0
   let r=0,alpha=1
   const drop=v*v
   if(k===1){y-=(x-404)*.079;r=-.079+drop*(i%2?2:-2);x+=drop*95*sin(n*8);y+=2200*drop}
   if(k===2){x+=q*95*drop;r=q*drop*.62;y+=1550*drop}
   if(k===3){x-=150*drop;r=-.95*drop;y+=2400*drop}
   if(k===4){
    if(t<2.96 && u>0 && u<.23)alpha=.4+.6*abs(cos(u*13))
    r=sin(n*5)*2.7*drop;y+=2040*drop
   }
   if(t>=2.96){
    alpha=k===1?1:k===4?ease((t-3.1-.07*((n*5)%6))/.18):reset
    y+=k===3?640*(1-reset):k===2?65*(1-reset):0
   }
   group(x,y,r,()=>{if(k===1&&t>=2.96){c.beginPath();c.rect(-153,-195,306,390*ease((t-3-j*.26-i*.026)/.3));c.clip()}c.globalAlpha=alpha;c.drawImage(tiles[n],-153,-195)})
  }
  if(k===2)c.restore()
  return out
 }
}
const studies=[1,2,3,4].map(study)
for(let i=0;i<4;i++){
 const still=studies[i](0)
 strip.getContext('2d').drawImage(still,i*360,0,360,450)
 writeFileSync('E'+(i+1)+'.png',still.toBuffer('image/png'))
}
writeFileSync('lineup.png',strip.toBuffer('image/png'))
const board=createCanvas(864,1176)
function compare(t){
 const ctx=board.getContext('2d')
 ctx.fillStyle='#161616';ctx.fillRect(0,0,864,1176)
 for(let i=0;i<4;i++){
  const x=12+426*(i%2),y=11+582*(i>>1)
  ctx.drawImage(studies[i](t),x,y,414,518)
  ctx.fillStyle='#fff7e5';ctx.font='bold 23px Arial'
  ctx.fillText(['E1    Woodcut','E2    Celestial atlas','E3    Building blocks','E4    Neon'][i],x+4,y+550)
 }
 return board
}
const beats=createCanvas(1200,900)
for(let i=0;i<4;i++)for(let j=0;j<5;j++){
 const tile=studies[i]([0,1.74,2.04,2.36,3.34][j])
 beats.getContext('2d').drawImage(tile,j*240+30,i*225,180,225)
}
writeFileSync('beats.png',beats.toBuffer('image/png'))
async function encode(name,draw,gif=false){
 const fps=gif?20:30
 const {width,height}=draw(0)
 const args=gif?['-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0']:['-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart']
 const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',width+'x'+height,'-framerate',String(fps),'-i','pipe:0',...args,name+(gif?'.gif':'.mp4')],{stdio:['pipe','inherit','inherit']})
 async function* frames(){for(let i=0;i<fps*4;i++)yield Buffer.from(draw(i/fps).data())}
 const [[code]]=await Promise.all([once(proc,'close'),pipeline(frames(),proc.stdin)])
 if(code)throw Error(name)
}
if(!process.argv.includes('--proof')){
 for(let i=0;i<4;i++)await encode('E'+(i+1),studies[i])
 await encode('compare',compare)
 await encode('compare',compare,true)
}
