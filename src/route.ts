import {sections} from './views'
import type { State,startScene } from './scene'

type Stop={ start:number,end:number,hold:number }
const clamp=(x:number)=>Math.max(0,Math.min(x,1))
const ease=(x:number)=>x*x*(3-2*x)
const byId=(id:string)=>Math.max(0,sections.findIndex(([key])=>key===id))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')

// A normal scroll track. Each panel consumes its real overflow first. Only two
// neighbouring panels are drawn during a crossing. No wheel or gesture handlers.
export function startRoute(gallery:(visible:boolean,motion:boolean)=>void) {
  const root=document.documentElement
  const track=document.querySelector<HTMLElement>('#route')!
  const panels=[...document.querySelectorAll<HTMLElement>('.panel')]
  const next=document.querySelector<HTMLAnchorElement>('.next')!
  const progress=document.querySelector<HTMLElement>('.progress')!
  const stepList=document.querySelector<HTMLElement>('.steps')!
  const steps=[...stepList.querySelectorAll('li')]
  const work=document.querySelector<HTMLElement>('#work')!
  const live=document.createElement('div')
  live.className='live'
  const state:State={phase:0,turn:0,split:0,show:false}
  let renderer:ReturnType<typeof startScene>
  let rows:Stop[]=[],active=-1,h=innerHeight,w=innerWidth,frame=0
  let animated=false, target=-1, timer=0, revision=0
  history.scrollRestoration='manual'

  function mark(i:number){
    if(i===active)return
    active=i
    const [id,title]=sections[i]
    document.querySelectorAll('nav a').forEach(a=>{
      if(a.getAttribute('href')==='#'+id)a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    })
    progress.querySelector('#current')!.textContent=title
    progress.querySelector('strong')!.textContent=String(i+1).padStart(2,'0')
    const last=i===panels.length-1
    next.classList.toggle('up',last)
    next.href='#'+(last?'home':sections[i+1][0])
    next.lastElementChild!.textContent=last?'Наверх':'Прокрутите вниз'
  }

  function paint() {
    frame=0
    const y=Math.max(0,scrollY)
    let i=rows.findLastIndex(r=>r.start<=y+.1)
    if(i<0)i=0
    const row=rows[i],after=rows[i+1]
    const fraction=after?clamp((y-row.end)/(after.start-row.end)):0
    const direction=i===0?1:i===2?-1:0
    const f=direction?ease(fraction):fraction
    const index=animated?i+Number(f>.5):Math.max(0,rows.findLastIndex(r=>r.start<y+h*.48))
    mark(index)
    if(animated) {
      const over=Math.max(0,Math.min(y-row.start,row.hold))
      panels.forEach((panel,j)=>{
        const visible=j===i||j===i+1&&f>0
        panel.inert=j!==index
        panel.classList.toggle('visible',visible)
        if(!visible)return
        const part=(j-i)-f
        const x=direction*part*w
        const dy=direction?0:part*h
        panel.style.transform=`translate3d(${x}px,${dy-(j===i?over:0)}px,0)`
      })
      // Move the seam of the K through the architectural frame into the screens.
      work.style.setProperty('--arrival',String(i===0?1-f:0))
      const aboutVisible = i===2 || (i===1 && f>0)
      const contactsVisible = i===5 || (i===4 && f>0)
      const owner=i===0?0:aboutVisible?2:contactsVisible?5:-1
      const slot=panels[owner]?.querySelector<HTMLElement>('.art')
      if(slot && slot!==live.parentElement)slot.append(live)
      state.show=!!slot&&!document.querySelector('dialog[open]')
      if(slot){
        const r=slot.getBoundingClientRect()
        state.show=state.show&&r.top<h&&r.bottom>0
        state.phase=owner===0?f:0
        state.turn=owner===2?1.14+(i===2?f*.68:-(1-f)*.72):0
        state.split=owner===2?.96:owner===0?f*1.65:i===4?(1-f)*1.6:0
        renderer?.play()
      }
    }
    const rect=stepList.getBoundingClientRect()
    const amount=clamp((h*.82-rect.top)/rect.height)
    stepList.style.setProperty('--progress',String(amount))
    steps.forEach((step,i)=>step.classList.toggle('passed',amount>i/steps.length))
    gallery(index===1,animated)
  }

  function measure(restore:boolean){
    // Re-map the current interval on resize, including the long, stacked phone sections.
    const prev=Math.max(0,rows.findLastIndex(row=>row.start<=scrollY+.1))
    const old=rows[prev]
    const portion=old?clamp((scrollY-old.start)/Math.max(1,(rows[prev+1]?.start??old.end)-old.start)):0
    h=document.querySelector('#lens')!.clientHeight
    if(!animated)h=innerHeight
    w=root.clientWidth
    let pos=0
    rows=panels.map((panel,i)=>{
      const height=panel.offsetHeight
      const hold=Math.max(0,height-h)
      const start=pos
      const end=start+hold+(animated && i!==5?Math.round(h*(i===0?.025:.112)):0)
      const length=(i===0||i===2)?Math.min(h*1.05,w*1.29):h
      pos=animated?end+Math.round(length):start+height
      return {start,end,hold}
    })
    track.style.height=animated?(rows.at(-1)!.end+Math.max(innerHeight,h))+'px':''
    if(restore&&old){
      const row=rows[prev]
      const anchor=row.start+((rows[prev+1]?.start??row.end)-row.start)*portion
      if(Math.abs(anchor-scrollY)>1)scrollTo({top:anchor,behavior:'instant'})
    }
    paint()
  }
  function finish(){
    if(target>=0 && target===active)panels[target].focus({preventScroll:true})
    target=-1
    if(active!==0||location.hash)history.replaceState(null,'','#'+sections[active][0])
  }
  function update(){
    if(!frame)frame=requestAnimationFrame(paint)
  }
  function move(i:number,smooth:boolean,focus:boolean){
    target=focus?i:-1
    const top=rows[i].start
    const behavior=smooth&&animated?'smooth':'instant'
    clearTimeout(timer)
    scrollTo({top,behavior})
    paint()
    if(behavior==='instant'||Math.abs(scrollY-top)<1)finish()
  }
  function go(id:string){
    const i=byId(id)
    if(location.hash!=='#'+id){
      if(active>0||location.hash)history.replaceState(null,'','#'+sections[active][0])
      history.pushState(null,'','#'+sections[i][0])
    }
    move(i,true,true)
  }
  function mode(on:boolean){
    const selected=active
    animated=on
    root.classList.toggle('routed',animated)
    root.classList.toggle('static',!animated)
    if(!animated){
      renderer?.dispose()
      renderer=undefined
      live.remove()
      for(const panel of panels){panel.inert=false;panel.style.transform=''}
    }
    measure(selected>=0)
  }
  function choose(){
    const token=++revision
    const nav=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean}}
    const test=new URLSearchParams(location.search).get('motion')==='on'
    const weak=nav.hardwareConcurrency<=2||(nav.deviceMemory??8)<=2||nav.connection?.saveData
    if(reduced.matches||(weak&&!test)){mode(false);return}
    const canvas=document.createElement('canvas')
    const gl=canvas.getContext('webgl2',{alpha:false, antialias:true,powerPreference:'low-power'})
    if(!gl){mode(false);return}
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    if(!test && ext && /SwiftShader|llvmpipe|Software Renderer/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))){
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      mode(false);return
    }
    mode(true)
    const fallback=()=>{if(token===revision)mode(false)}
    import('./scene').then(({startScene})=>{
      if(token!==revision)return
      renderer=startScene(live,state,fallback,canvas)
      paint()
    }).catch(fallback)
  }
  choose()
  const anchor=()=>move(byId(location.hash.slice(1)),false,false)
  anchor()
  const ro=new ResizeObserver(()=>measure(true))
  panels.forEach(p=>ro.observe(p))
  addEventListener('resize',()=>measure(true),{passive:true})
  addEventListener('popstate',anchor)
  addEventListener('hashchange',anchor)
  addEventListener('scroll',()=>{
    update()
    clearTimeout(timer)
    timer=window.setTimeout(finish,170)
  },{passive:true})
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return
    const forward=e.key==='PageDown', back=e.key==='PageUp'
    if(!forward&&!back&&e.key!=='Home'&&e.key!=='End')return
    e.preventDefault()
    const r=rows[active]
    const bottom=r.start+r.hold
    if((forward&&scrollY<bottom-1)||(back&&scrollY>r.start+1)){
      const top=forward?Math.min(scrollY+h*.72,bottom):Math.max(scrollY-h*.72,r.start)
      scrollTo({top,behavior:animated?'smooth':'instant'})
    }else{
      const i=e.key==='Home'?0:e.key==='End'?rows.length-1:
        Math.max(0,Math.min(rows.length-1,active+(forward?1:-1)))
      go(sections[i][0])
    }
  })
  // Keep the focused control within the readable band of a pinned panel.
  document.addEventListener('focusin',e=>{
    const el=e.target as HTMLElement
    if(!animated||el===panels[active]||!panels[active].contains(el)||!el.matches(':focus-visible'))return
    const b=el.getBoundingClientRect()
    const extra=b.bottom>h*.87?b.bottom-h*.87:b.top<h*.13?b.top-h*.13:0
    if(extra)scrollTo({top:Math.min(rows[active].start+rows[active].hold, Math.max(rows[active].start,scrollY+extra)),behavior:'instant'})
  })
  reduced.addEventListener('change',choose)
  return {go,update}
}
