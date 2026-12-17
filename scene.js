export const W=960,H=1200,FPS=30
export const palettes={
  Vermilion:['#f6eacb','#171925','#f24724','#a53123'],
  Lagoon:['#fff0cd','#102734','#00a29b','#086269'],
  Plum:['#fbe6d4','#28152f','#ea4674','#932852'],
  Marigold:['#f9f0d8','#15273b','#ffa721','#c4541b']
}
export function settings(o={}){
  const clamp=(x,d,min,max)=>Number.isFinite(x)?Math.min(max,Math.max(min,Math.round(x))):d
  return {title:String(o.title||'Humpty Sutton').trim().slice(0,40)||'Humpty Sutton',
    palette:Object.hasOwn(palettes,o.palette)?o.palette:'Vermilion',
    grain:clamp(o.grain,8,0,30),drift:clamp(o.drift,12,0,36),duration:clamp(o.duration,4,2,10)}
}
const {sin,cos,PI}=Math
export function poster(canvas,make,s,gpu=false,Shape=globalThis.Path2D){
  const c=canvas.getContext('2d',{alpha:gpu})
  const [paper,ink,red,shade]=palettes[s.palette]
  const tile=make(256,256), tc=tile.getContext('2d')
  const tex=tc.createImageData(256,256)
  let seed=135
  for(let i=0;i<tex.data.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    tex.data.fill(seed>>>24,i,i+3)
    tex.data[i+3]=255
  }
  tc.putImageData(tex,0,0)
  const pat=c.createPattern(tile,'repeat')
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function dot(x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,r,0,2*PI);c.fill()}
  function path(d,color,width=0){
    const p=new Shape(d)
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
    else{c.fillStyle=color;c.fill(p)}
  }
  function group(x,y,r,draw){c.save();c.translate(x,y);c.rotate(r);draw();c.restore()}
  function star(x,y,size,r){
    group(x,y,r,()=>{c.scale(size,size);path('M0 -1 Q.08 -.07 .77 0 Q.08 .07 0 1 Q-.08 .07 -.77 0 Q-.08 -.07 0 -1',ink)})
  }
  function title(){
    const words=s.title.toUpperCase().split(/\s+/)
    let split=1
    for(let i=2;i<words.length;i++)if(Math.abs(words.slice(0,i).join(' ').length-words.slice(i).join(' ').length)<Math.abs(words.slice(0,split).join(' ').length-words.slice(split).join(' ').length))split=i
    const lines=words.length===1?words:[words.slice(0,split).join(' '),words.slice(split).join(' ')]
    c.font='200px "Arial Black", Impact, sans-serif'
    c.fillStyle=ink
    lines.forEach((line,i)=>{
      const box=c.measureText(line),h=box.actualBoundingBoxAscent+box.actualBoundingBoxDescent
      const scale=Math.min(2,852/(box.actualBoundingBoxLeft+box.actualBoundingBoxRight))
      group(480,lines.length===1?185:104+i*163,0,()=>{
        c.scale(scale,Math.min(1.85,(lines.length===1?288:145)/h))
        c.fillText(line,(box.actualBoundingBoxLeft-box.actualBoundingBoxRight)/2,(box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)/2)
      })
    })
  }
  if(gpu) {
    rect(0,0,W,H,paper)
    title()
  }
  return phase=>{
    const t=(phase%1)*2*PI,a=sin(t),b=cos(t)
    c.lineCap='round';c.lineJoin='round'
    if(gpu)c.clearRect(0,0,W,H)
    else {rect(0,0,W,H,paper);title()}
    group(gpu?0:s.drift*a,gpu?0:s.drift*.6*b,0,()=>{
      dot(480,726,323,323,red)
      star(127,565,44+6*a,.16*b)
      star(822,452,27-4*a,-.18*b)
      star(857,752,57-7*a,.16*a)
      star(212,415,18+4*b,.24)
      // Staggered courses, with a narrow lip and a cast shadow.
      rect(-70,905,1100,360,ink)
      for(let j=0;j<4;j++)for(let i=-1;i<5;i++){
        const x=i*255+(j%2)*128-60,y=917+j*101
        rect(x,y,246,91,red)
        rect(x,y+76,246,15,shade)
        rect(x+231,y,15,91,shade)
      }
      rect(-70,889,1100,36,ink)
      rect(-70,895,1100,12,paper)
      dot(485,893,240,16,ink)
      // Legs pivot at the seat and the shoes follow the ankles.
      for(const side of [-1,1]){
        group(477+side*75,862,-side*.12+.28*sin(t+side*.75),()=>{
          path('M0 0 Q-10 95 0 183',ink,24)
          c.scale(side,1)
          rect(-15,134,30,49,paper)
          rect(-15,142,30,6,ink)
          group(0,182,.12*b,()=>{
            path('M-23 -13 Q0 -4 18 -15 L37 -39 C76 -76 132 -27 95 6 Q61 30 -21 23 Z',ink)
            path('M58 -40 Q76 -46 86 -31',paper,5)
          })
        })
      }
      for(const side of [-1,1]){
        c.save();c.translate(480,889);c.scale(side,1)
        path(`M${132+side*(25*a-15)} -175 Q257 -148 230 -15`,ink,22)
        dot(231,-16,33,22,ink)
        path('M232 -28 Q250 -30 254 -15',paper,4)
        c.restore()
      }
      group(480,889,.14*a-.09,()=>{
        path('M0 -410 C-109 -410 -190 -250 -190 -164 C-190 55 190 55 190 -164 C190 -250 109 -410 0 -410 Z',ink)
        path('M0 -399 C-94 -399 -173 -257 -178 -171 Q0 -79 178 -171 C173 -257 94 -399 0 -399 Z',paper)
        path('M-110 -158 L0 -42 L110 -158 Z',paper)
        path('M-122 -137 L-90 -99 L-112 -96 L-39 -43 M122 -137 L90 -99 L112 -96 L39 -43',paper,4)
        path('M-54 -155 L54 -111 L54 -155 L-54 -111 Z',red)
        dot(0,-133,12,12,ink)
        dot(0,-93,6,6,ink)
        for(const side of [-1,1]){
          const x=side*48
          dot(x+11*b,-239,11,26,ink)
          group(x,-285,side*.34+.12*b,()=>path('M-20 0 Q0 -10 20 0',ink,8))
        }
        dot(7*b,-184,14,18,ink)
        // The hat completes two bobs during each sway.
        group(24*b+39,-399-18*(1-cos(2*t)),.23+.19*b,()=>{
          path('M-83 0 L-76 -38 C-66 -118 66 -118 76 -38 L83 0 Z',ink)
          path('M-78 -28 Q0 -14 78 -28 L81 -10 Q0 5 -81 -10 Z',red)
          dot(0,0,118,14,ink)
        })
      })
    })
    if(!gpu && s.grain){
      c.globalAlpha=s.grain/100
      rect(0,0,W,H,pat)
      c.globalAlpha=1
    }
    return tile
  }
}
