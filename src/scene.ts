import {
  WebGLRenderer, WebGLRenderTarget, PerspectiveCamera, Scene, Mesh, Group, Shape, ExtrudeGeometry,
  Float32BufferAttribute, ShaderMaterial, Vector2, Vector3, PlaneGeometry, Raycaster, OrthographicCamera
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import metal from './metal.glsl?raw'
import stage from './stage.glsl?raw'

export type State = {phase:number,split:number,turn:number,show:boolean}
const strokes = [
  [[-1.77,-2],[-.863,-2],[-.863,2],[-1.77,2]],
  [[-.732,-1.28],[1.81,2],[.62,2],[-.732,.25]],
  [[-.231,-.951],[.603,-2],[1.864,-2],[.4,-.14]],
]
const layers=[
  // rear plate, smoked spacers, illuminated core, front cover
  [-.59,.376,.029,0],[-.168,.112,.014,1],[-.023,.036,.006,2],
  [.039,.113,.012,1],[.195,.296,.032,0],
]
function castStroke(path:number[][]) {
  const shape=new Shape(path.map(([x,y])=>new Vector2(x,y)))
  const shells=layers.map(([z,depth,bevelSize,layer])=>{
    const g=new ExtrudeGeometry(shape, {depth,bevelEnabled:true,bevelSize,bevelThickness:bevelSize,bevelSegments:6})
    g.translate(0,0,z)
    g.setAttribute('layerID',new Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(layer),1))
    return g
  })
  const geometry=mergeGeometries(shells)
  shells.forEach(g=>g.dispose())
  return geometry
}
const vertexShader=`
  attribute float layerID;
  varying float layer;
  varying vec3 world, localP, N;
  void main(){
    layer=layerID;
    localP=position;
    N=mat3(modelMatrix)*normal;
    vec4 w=modelMatrix*vec4(position,1.);
    world=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }`
export function startScene(element:HTMLElement, state:State, fallback:()=>void,canvas:HTMLCanvasElement) {
  const gl=canvas.getContext('webgl2',{alpha:false, antialias:true,powerPreference:'low-power'})
  if(!gl) {fallback();return}
  const renderer=new WebGLRenderer({canvas,context:gl,alpha:false,antialias:true})
  const scene=new Scene(), model=new Group()
  const camera=new PerspectiveCamera(31,1,.1,65)
  const raycaster=new Raycaster(), pointer=new Vector2(3,3)
  const u={eye:{value:camera.position},hit:{value:new Vector3()},strength:{value:0},reflected:{value:0}}
  const shader=new ShaderMaterial({vertexShader, fragmentShader:metal, uniforms:u})
  const parts=strokes.map(path=>new Mesh(castStroke(path),shader))
  model.add(...parts)
  scene.add(model)
  const mirror=new WebGLRenderTarget(320,320)
  const ground=new Scene(), flat=new OrthographicCamera(-1,1,1,-1,0,1)
  const g={mirror:{value:mirror.texture},lift:{value:0}}
  const plane=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({
    uniforms:g,depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 uvP; void main(){uvP=uv; gl_Position=vec4(position,1.);}`,
    fragmentShader:stage
  }))
  ground.add(plane)
  let frame=0, last=0, t=0, px=0,py=0,tap=0, ended=false
  const touch=(event:PointerEvent)=>{
    const rect=canvas.getBoundingClientRect()
    pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2)
    if(event.pointerType!=='mouse') tap=performance.now()+560
  }
  const leave=()=>{if(!tap)pointer.set(3,3)}
  const size=()=>{
    const s=Math.max(1,element.clientWidth)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,state.phase>0?1.35:1.6,1550/Math.max(1,s)))
    renderer.setSize(s,s,false)
  }
  const ro=new ResizeObserver(size)
  function render(now:number){
    frame=0
    if(ended || document.hidden || !state.show) return
    frame=requestAnimationFrame(render)
    if(now-last<1000/50 && !state.phase) return
    const dt=Math.min(.09,(now-last)/1000)
    last=now
    t+=dt
    if(tap&&now>tap){tap=0;leave()}
    const hover=pointer.x<=1&&pointer.y<=1
    px+=((hover?pointer.x:0)-px)*(1-Math.exp(-dt*5))
    py+=((hover?pointer.y:0)-py)*(1-Math.exp(-dt*5))
    const {split,phase,turn}=state
    camera.position.set(phase*1.6,1.37+phase*1.3+py*.21,11.8+split*1.4-phase*2.7)
    camera.lookAt(0,0,0)
    camera.updateMatrixWorld()
    model.rotation.y=-.55+Math.sin(t*.47)*.046+px*.185+turn+phase*1.22
    model.rotation.x=-.018-py*.05+split*.1
    parts[0].position.set(-.4*split,-.1*split,.4*split)
    parts[1].position.set(.25*split,.54*split,-.46*split)
    parts[2].position.set(.42*split,-.23*split,.46*split)
    parts[1].rotation.z=-split*.11
    parts[2].rotation.z=split*.12
    scene.updateMatrixWorld()
    let power=0
    if(hover){
      raycaster.setFromCamera(pointer,camera)
      const collision=raycaster.intersectObjects(parts,false)[0]
      if(collision){u.hit.value.copy(collision.point);power=1}
    }
    u.strength.value+=(power-u.strength.value)*(1-Math.exp(-dt*(power?16:6)))
    g.lift.value=Math.min(1,split*1.25)
    renderer.autoClear=false
    if(g.lift.value<1){
      renderer.setRenderTarget(mirror)
      renderer.setClearColor(0,0)
      renderer.clear()
      model.scale.y=-1
      model.position.y=-4.05
      u.reflected.value=1
      renderer.render(scene,camera)
      model.scale.y=1
      model.position.y=0
      u.reflected.value=0
      renderer.setRenderTarget(null)
    }
    renderer.clear()
    renderer.render(ground,flat)
    renderer.render(scene,camera)
    if(!canvas.isConnected) element.append(canvas)
  }
  const play=()=>{if(!frame&&state.show&&!document.hidden) frame=requestAnimationFrame(render)}
  const abort=new AbortController(), options={signal:abort.signal,passive:true}
  function dispose() {
    if(ended)return
    ended=true
    cancelAnimationFrame(frame)
    ro.disconnect()
    abort.abort()
    parts.forEach(p=>p.geometry.dispose())
    plane.geometry.dispose()
    plane.material.dispose()
    shader.dispose()
    mirror.dispose()
    renderer.dispose()
    canvas.remove()
  }
  canvas.addEventListener('webglcontextlost',()=>{dispose();fallback()},options)
  element.addEventListener('pointermove',touch,options)
  element.addEventListener('pointerdown',touch,options)
  element.addEventListener('pointerleave',leave,options)
  element.addEventListener('pointercancel',leave,options)
  document.addEventListener('visibilitychange',play,options)
  ro.observe(element)
  size()
  play()
  return {dispose,play}
}
