import { layout,contacts } from './views'
import {startRoute} from './route'
import {gallery} from './projects'

document.querySelector('#app')!.innerHTML=layout()
const menu=document.querySelector<HTMLButtonElement>('#menu')!
const navigation=document.querySelector<HTMLDialogElement>('#navigation')!
function toggle(){
  menu.setAttribute('aria-expanded',String(navigation.open))
  route.update()
}
menu.addEventListener('click',()=>{navigation.showModal();toggle()})
navigation.querySelector('.close')!.addEventListener('click',()=>navigation.close())
navigation.addEventListener('close',toggle)

const route=startRoute(gallery(()=>route.update()))
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return
  const a=(e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
  if(!a)return
  e.preventDefault()
  if(navigation.open)navigation.close()
  route.go(a.hash.slice(1))
})
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach(b=>b.onclick=async()=>{
  const contact=contacts[Number(b.dataset.copy)]
  const text=contact.account
  const status=document.querySelector('#status')!
  try {
    await navigator.clipboard.writeText(text)
    status.textContent=contact.url?'Контакт скопирован':'Номер скопирован. Вставьте его в поиск MAX.'
  }catch{
    status.textContent='Скопируйте вручную — '+text
  }
})
