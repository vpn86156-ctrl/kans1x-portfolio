import {cases} from './config'
import {closeIcon,devices} from './views'

const videos=(node:Element)=>Array.from(node.querySelectorAll('video'))
function stop(node:Element, unload=false){
  videos(node).forEach(v=>{
    v.pause()
    v.classList.remove('playing')
    if(unload&&v.hasAttribute('src')){
      v.removeAttribute('src')
      v.load()
    }
  })
}
function play(node:Element){
  videos(node).forEach(v=>{
    if(!v.offsetWidth || !v.dataset.src){v.pause();return}
    v.muted=true
    if(!v.hasAttribute('src')) v.src=v.dataset.src
    v.play().then(()=>{if(!v.paused)v.classList.add('playing')}).catch(()=>v.classList.remove('playing'))
  })
}

export function gallery(onModal:()=>void) {
  const detail=document.querySelector<HTMLDialogElement>('#detail')!
  const cards=[...document.querySelectorAll<HTMLElement>('[data-case]')]
  let paused=false, active:HTMLElement|undefined, interactive=false
  const activate=(card?:HTMLElement)=>{
    if(active===card)return
    if(active){
      stop(active,true)
      active.classList.remove('active')
    }
    active=card
    if(card){
      card.classList.add('active')
      play(card)
    }
  }
  function open(i:number) {
    activate()
    const c=cases[i]
    paused=!interactive
    detail.dataset.zoom=''
    detail.innerHTML=`
      <div class="modal-head"><h2 id="case-name">${c.name}</h2><button class="circle close" autofocus aria-label="Закрыть проект">${closeIcon}</button></div>
      <div class="paper">
        <p class="tag">Демонстрационная концепция</p>
        <div class="fullscreen">${devices(c)}</div>
        <div class="tools">
          <button class="freeze"></button>
          <button data-size="desktop">Ноутбук</button><button data-size="mobile">Телефон</button>
        </div>
        <div class="case-info"><div><h3>Задача</h3><p>${c.task}</p>
          <h3>Решение</h3><p>${c.solution}</p></div>
          <div><h3>Функции</h3><ul>${c.features.map(s=>`<li>${s}</li>`).join('')}</ul></div>
        </div>
      </div>`
    const stage=detail.querySelector('.fullscreen')!
    stage.replaceChildren(...stage.querySelectorAll('.screen'))
    detail.showModal()
    detail.scrollTop=0
    onModal()
    detail.querySelector('.close')!.addEventListener('click',()=>detail.close())
    const freeze=detail.querySelector<HTMLButtonElement>('.freeze')!
    const update=()=>{
      freeze.textContent=paused?'Смотреть видео':'Пауза'
      if(paused) videos(detail).forEach(v=>v.pause())
      else play(detail)
    }
    freeze.addEventListener('click',()=>{paused=!paused;update()})
    detail.querySelectorAll<HTMLButtonElement>('[data-size]').forEach(btn=>{
      const text=btn.textContent
      btn.addEventListener('click',()=>{
        detail.dataset.zoom=detail.dataset.zoom===btn.dataset.size?'':btn.dataset.size
        detail.querySelectorAll<HTMLButtonElement>('[data-size]').forEach(other=>{
          other.textContent=detail.dataset.zoom===other.dataset.size?'Оба экрана':other===btn ? text :
            other.dataset.size==='desktop'?'Ноутбук':'Телефон'
        })
        detail.scrollTo(0,0)
        update()
      })
    })
    update()
  }
  cards.forEach((card,i)=>{
    const choose=()=>{if(interactive && !detail.open) activate(card)}
    card.addEventListener('pointerenter',choose)
    card.addEventListener('focusin',choose)
    card.addEventListener('pointerleave',()=>{if(active===card)activate()})
    card.addEventListener('focusout',()=>{if(active===card)activate()})
    card.querySelector('button')!.addEventListener('click',()=>open(i))
  })
  detail.addEventListener('close',()=>{stop(detail,true);detail.replaceChildren();onModal()})
  detail.addEventListener('click',e=>{
    if(e.target!==detail)return
    const box=detail.getBoundingClientRect()
    if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)detail.close()
  })
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){activate();videos(detail).forEach(v=>v.pause())}
    else if(detail.open&&!paused)play(detail)
  })
  return (visible:boolean, motion:boolean)=>{
    if(interactive&&!motion && detail.open){paused=true;stop(detail)}
    interactive=motion
    if(!visible||!motion||document.querySelector('dialog[open]')) {activate();return}
    if(matchMedia('(hover:none)').matches){
      const center=innerHeight*.5
      activate(cards.find(card=>{
        const r=card.getBoundingClientRect()
        return r.top<=center&&r.bottom>=center
      }))
    }
  }
}
