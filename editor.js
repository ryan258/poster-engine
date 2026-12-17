import {W,H,FPS,settings,poster,palettes} from './scene.js'
const $=id=>document.getElementById(id)
const make=(width,height)=>Object.assign(document.createElement('canvas'),{width,height})
let screen=$('screen'),s=settings(),phase=0,last=performance.now(),paused=matchMedia('(prefers-reduced-motion: reduce)').matches
let gpu,paint
try{s=settings(JSON.parse(localStorage.poster))}catch{}
async function compositor(){
  const adapter=await navigator.gpu?.requestAdapter()
  if(!adapter)return
  const device=await adapter.requestDevice()
  const format=navigator.gpu.getPreferredCanvasFormat()
  const module=device.createShaderModule({code:`
    @group(0) @binding(0) var paper:texture_2d<f32>;
    @group(0) @binding(1) var art:texture_2d<f32>;
    @group(0) @binding(2) var grain:texture_2d<f32>;
    @group(0) @binding(3) var linearSampler:sampler;
    @group(0) @binding(4) var<uniform> params:vec4f;
    @vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
      let v=array(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
      return vec4f(v[i],0,1);
    }
    @fragment fn fs(@builtin(position) pos:vec4f)->@location(0) vec4f {
      let p=vec2i(pos.xy);
      let uv=(pos.xy-params.xy)/vec2f(textureDimensions(art));
      let a=textureSample(art,linearSampler,uv);
      let base=textureLoad(paper,p,0).rgb*(1.-a.a)+a.rgb;
      let noise=textureLoad(grain,p%vec2i(256),0).rgb;
      return vec4f(mix(base,noise,params.z),1.);
    }`})
  const pipe=await device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'vs'},fragment:{module,entryPoint:'fs',targets:[{format}]}})
  const ctx=screen.getContext('webgpu')
  ctx.configure({device,format})
  const tex=(w,h)=>device.createTexture({size:[w,h],format:'rgba8unorm',usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT})
  const textures=[tex(W,H),tex(W,H),tex(256,256)]
  const params=device.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
  const resources=[...textures.map(x=>x.createView()),device.createSampler({minFilter:'linear',magFilter:'linear'}),{buffer:params}]
  const bind=device.createBindGroup({layout:pipe.getBindGroupLayout(0),entries:resources.map((resource,binding)=>({binding,resource}))})
  const upload=(i,source)=>device.queue.copyExternalImageToTexture({source},{texture:textures[i],premultipliedAlpha:true},[source.width,source.height])
  device.lost.then(fallback)
  return ()=>{
    const layer=make(W,H),draw=poster(layer,make,s,true)
    upload(0,layer)
    upload(2,draw(0))
    return p=>{
      draw(p);upload(1,layer)
      const t=2*Math.PI*p
      device.queue.writeBuffer(params,0,new Float32Array([s.drift*Math.sin(t),.6*s.drift*Math.cos(t),s.grain/100,0]))
      const enc=device.createCommandEncoder()
      const pass=enc.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store'}]})
      pass.setPipeline(pipe);pass.setBindGroup(0,bind);pass.draw(3);pass.end()
      device.queue.submit([enc.finish()])
    }
  }
}
function fallback(){
  const next=screen.cloneNode()
  screen.replaceWith(next);screen=next;gpu=null;refresh()
}
function refresh(){
  $('mode').textContent=(gpu?'WebGPU':'Canvas 2D')+' · 960 × 1200 · 30 fps export'
  $('g').value=s.grain+'%';$('d').value=s.drift+' px';$('l').value=s.duration+' s'
  screen.setAttribute('aria-label',s.title+' — an egg in a bowler hat balancing on a wall')
  paint=gpu?gpu():poster(screen,make,s)
  paint(phase)
  try{localStorage.poster=JSON.stringify(s)}catch{$('status').textContent='Local autosave unavailable.'}
}
function sync(){for(const k of Object.keys(s))$(k).value=s[k];refresh()}
function pause(value){paused=value;$('pause').textContent=value?'Play':'Pause'}
for(const name of Object.keys(palettes))$('palette').add(new Option(name,name))
try{gpu=await compositor();sync()}catch(error){console.warn(error);fallback();sync()}
pause(paused)
for(const k of Object.keys(s))$(k).oninput=e=>{
  s=settings({...s,[k]:e.target.type==='range'?+e.target.value:e.target.value});refresh()
}
$('title').onchange=()=>{$('title').value=s.title}
$('pause').onclick=()=>pause(!paused)
$('reset').onclick=()=>{s=settings();phase=0;sync()}
document.onkeydown=e=>{
  if(e.target.matches('input,select,button,a'))return
  if(e.code==='Space'){e.preventDefault();pause(!paused)}
  if(['ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault();pause(true)
    const n=FPS*s.duration
    phase=((Math.round(phase*n)+(e.code==='ArrowLeft'?-1:1)+n)%n)/n;paint(phase)
  }
}
function tick(now){
  if(!paused){phase=(phase+Math.max(0,now-last)/(1000*s.duration))%1;paint(phase)}
  last=now;requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
$('export').onclick=async()=>{
  const status=$('status')
  $('export').disabled=true;status.textContent='Rendering current settings…'
  try{
    const response=await fetch('/export',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(s)})
    const dir=await response.text()
    if(!response.ok)throw Error(dir)
    status.textContent='Saved in '+dir+'/'
    status.append(document.createElement('br'))
    for(const ext of ['mp4','gif','png','json']){
      const a=document.createElement('a')
      a.href=dir+'/'+(ext==='json'?'settings':'poster')+'.'+ext;a.download='';a.textContent=ext.toUpperCase();status.append(a)
    }
  }catch(e){status.textContent=e.message}finally{$('export').disabled=false}
}
