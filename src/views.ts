import { cases, contactConfig, author, services, steps, type Case } from './config'

export const sections=[
  ['home','Главная'],['work','Работы'],['about','Обо мне'],['services','Услуги'],['process','Процесс'],['contacts','Контакты']
]

const svg = (body:string)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${body}</svg>`
export const arrow=svg('<path d="M3 12h17M13 5l7 7-7 7"/>')
export const diagonal=svg('<path d="M5 19 19 5M6 5h13v13"/>')
export const closeIcon=svg('<path d="M4 20 20 4M4 4l16 16"/>')
const copy=svg('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M15 6V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h1"/>')
const mark=`<svg class="logo" viewBox="0 0 40 38" fill="currentColor" aria-hidden="true"><path d="M0 1h10v36H0zM13 17 26 1h12L13 32Z"/><path d="m18 27 6-7.5L39 37H26z" fill="#b53c59"/></svg>`
const brand=`<a href="#home" class="brand" aria-label="KanS1x — На главную">${mark}KanS1x</a>`
const button=(href:string,label:string,primary=false)=>`<a class="button ${primary?'primary':''}" href="#${href}">${label}${primary?arrow:diagonal}</a>`
const discuss=button('contacts','Обсудить проект')
const linkList=sections.slice(1).map(([id,label])=>`<a href="#${id}">${label}</a>`).join('')
const idx=(id:number)=>String(id).padStart(2,'0')
const label=(i:number,text:string)=>`<div class="eyebrow"><span> ${idx(i)} </span><i>/</i> ${text}</div>`
const asset=(file:string)=>new URL(import.meta.env.BASE_URL+file, document.baseURI).href
const art=(img='k')=>`<div class="art" role="img" aria-label="${img==='k'?'Объёмный знак K с бордовой световой прослойкой':'Знак K в разобранном виде'}">
  <img alt="" src="${asset(img+'.webp')}" width="1540" height="1540" ${img==='k'?'fetchpriority="high"':'loading="lazy"'}></div>`

export function devices(c:Case) {
  function display(kind:string) {
    const src=asset('showcase/'+c.id+'-'+kind)
    const device=kind==='desktop'?'на ноутбуке':'на телефоне'
    return `<div class="${kind}"><div class="screen">
      <img src="${src}.webp" alt="Сайт «${c.name}» ${device}" loading="lazy">
      <video muted playsinline loop preload="none" data-src="${src}.mp4" aria-hidden="true"></video>
    </div></div>`
  }
  return `<div class="devices">${display('desktop')}${display('mobile')}</div>`
}

const reviews=author.reviews.filter(r=>r.approved)
type Channel = {name:string, account:string, url?:string, label?:string}
const {phone,phoneLabel,maxByPhone,email,messengers}=contactConfig
export const contacts:Channel[]=[
  ...(phone ? [{name:'Телефон',account:phone,label:phoneLabel,url:'tel:'+phone}] : []),
  ...(email ? [{name:'Электронная почта',account:email,
    url:'mailto:'+email+'?subject='+encodeURIComponent('Обсудить проект с KanS1x')}] : []),
  ...messengers.filter(m=>m.url.startsWith('https://')),
  ...(phone && maxByPhone ? [{name:'MAX · Поиск по номеру',account:phone,label:phoneLabel}] : [])
]
const contactList=contacts.map((c,i)=>{
  const label=`<small>${c.name}</small>${c.label || c.account}`
  const hint=`Скопировать контакт — ${c.name}`
  return `<div class="channel">
    ${c.url ? `<a href="${c.url}" rel="noreferrer">${label} ${diagonal}</a>` :
      `<button data-copy="${i}" aria-label="Скопировать номер для MAX">${label}</button>`}
    <button class="circle" data-copy="${i}" title="${hint}" aria-label="${hint}">${copy}</button>
  </div>`
}).join('')

const hero=`<div class="hero-copy">
  <div class="intro">
    <div class="eyebrow"><b></b> Digital Studio <i>/</i> Уфа</div>
    <h1>KanS1x</h1>
    <p class="name">${author.name}</p>
  </div>
  ${art()}
  <div class="offer">
    <p>Создаю сайты, которые решают<br>задачи бизнеса</p>
    <div class="actions">${button('work','Смотреть работы',true)}${discuss}</div>
  </div>
</div>`
const works=`<div class="work-head">${label(1,'Портфолио')}<h2>Мои работы</h2></div>
  <div class="cases">${cases.map((c,i)=>`<article data-case="${i}">
    <div class="showroom">${devices(c)}</div>
    <div class="caption"><div><p class="tag">Демо-проект</p><h3>${c.name}</h3>
    <p class="subtitle">${c.label}</p></div>
    <button class="case-open" aria-label="Смотреть проект — ${c.name}" aria-haspopup="dialog"><span>Смотреть проект</span>${diagonal}</button></div>
  </article>`).join('')}</div>`
const about=`<div class="bio">
  ${label(2,'Обо мне')}
  <h2>Артём<br>Александрович</h2>
  <p class="role">Разработчик сайтов и цифровых концепций</p>
  <p>Создаю сайты и интерфейсы для малого бизнеса. Сначала разбираюсь, что важно вашим клиентам и как им удобнее сделать следующий шаг.</p>
  <p>Люблю работать с 3D и продумывать детали взаимодействия, особенно на телефоне.</p>
  ${author.practiceYears===2?'<p class="experience"><strong>2 года</strong> самостоятельной практики</p>':''}
  <ul class="skills">${author.skills.map(s=>`<li>${s}</li>`).join('')}</ul>
</div>${art('parts')}
${reviews.length?`<aside><h3>Отзывы</h3>${reviews.map(r=>`<blockquote>${r.text}<cite>${r.author}</cite></blockquote>`).join('')}</aside>`:''}`
const prices=`${label(3,'Услуги')}<h2>Услуги и цены</h2>
  <div class="service-list">${services.map((s,i)=>`<article>
    <span class="number">${idx(i+1)}</span><h3>${s.title}</h3><p>${s.text}</p><strong>${s.price}</strong>
  </article>`).join('')}</div>
  <div class="terms">
    <p>Домен, хостинг, CRM и сложные интеграции обсуждаем отдельно от базовой разработки.</p>
    <a class="text-link" href="#process">Как проходит работа ${arrow}</a>
  </div>`
const process=`<div class="process-intro">${label(4,'Процесс')}<h2>Как проходит<br>работа</h2>
   <p>Начнём с эскиза без обязательств. Если у вас уже есть удобная система приёма заказов, сохраним её.</p>
   <a class="text-link" href="#contacts">Обсудить проект ${diagonal}</a>
  </div>
  <ol class="steps">${steps.map(([title,text],i)=>`<li><span class="number">${idx(i+1)}</span><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol>`
const finish=`<div class="finish-head">${label(5,'Контакты')}<h2>Давайте<br>обсудим ваш<br>проект</h2></div>
    ${art()}
    <section class="contact-list" aria-label="Для связи">
      <div class="eyebrow"><b></b> KanS1x <i>/</i> Уфа</div>
      <h3>${author.name}</h3>
      ${contactList}
      <div role="status" id="status"></div>
    </section>`
export function layout() {
  const blocks=[hero,works,about,prices,process,finish]
  return `
    <a class="skip" href="#work">Перейти к работам</a>
    <header><div class="wrap">${brand}<nav aria-label="Разделы">${linkList}</nav>${discuss}
      <button id="menu" aria-haspopup="dialog" aria-label="Меню" aria-expanded="false"><span></span><span></span></button>
    </div></header>
    <main id="route"><div id="lens">
      ${sections.map(([id,title],i)=>`<section class="panel" id="${id}" tabindex="-1" aria-label="${title}">
        <div class="wrap">${blocks[i]}</div></section>`).join('')}
    </div></main>
    <footer><div class="wrap">
      <a class="next" href="#work"><span class="circle">${arrow}</span><span>Прокрутите вниз</span></a>
      <nav class="progress" aria-label="Маршрут">
        <span id="current">Главная</span><div class="score"><strong>01</strong> <i>/</i> ${idx(sections.length)}</div>
        <div class="ticks">${sections.map(([id,label])=>`<a href="#${id}" aria-label="${label}"></a>`).join('')}</div>
      </nav>
    </div></footer>
    <dialog id="navigation" aria-label="Меню">
      <div class="wrap"><div class="menu-top">${brand}<button class="circle close" aria-label="Закрыть меню">${closeIcon}</button></div>
        <nav>${linkList}</nav>${discuss}
      </div>
    </dialog>
    <dialog id="detail" aria-labelledby="case-name"></dialog>
  `
}
