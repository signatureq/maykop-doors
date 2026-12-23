const parseRoute = (hash=lastHash) => {
  const [path,query] = hash.slice(1).split('?')
  const [page,id] = path.split('/')
  return {page:page||'home',id,params:new URLSearchParams(query)}
}
const closeButton = `<button class="icon-btn close" data-close aria-label="Закрыть">${icon('close',25)}</button>`
const currentProduct = () => productById(parseRoute().id)
const selectedFinish = () => $('.finishes [data-color][aria-pressed=true]')?.getAttribute('data-color')
function consultPanel() {
  const p = currentProduct()
  const color = finishes[selectedFinish()]
  const subject = `Расчёт стоимости — ${p.name}, ${collections[p.cat][0]}`
  const body = `Здравствуйте! Прошу рассчитать стоимость модели «${p.name}» (${collections[p.cat][0]})${color?', отделка «'+color+'»':''}.\nГород: \nРазмеры проёма: \nКоличество: `
  return `<div class="consult">
    ${color?`<div class="consult-finish">${finishVisual(p,+selectedFinish(),'consult')}</div>`:coverImg(p,'eager')}<div><h3>${p.name}</h3><p>${collections[p.cat][0]}${color?' · '+color:''}</p></div>
    </div><p>Для расчёта укажите город, количество и размеры проёмов. В черновике письма уже есть модель${color?' и выбранная отделка':''}.</p>
    <a class="btn" href="mailto:info@mkpdoors.ru?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}">Открыть письмо ${icon('up',17)}</a>
    <div class="contact-options">${hotline}${email}</div>`
}
function searchResults(q) {
  const list=q ? ordered.filter(p=>matches(p,q)) : ordered.slice(0,4)
  $('#results').innerHTML = !list.length ?
    `<p>Ничего не найдено. Попробуйте название модели, материал или другой оттенок.</p>${textLink('#catalog','Весь каталог')}` :
    `<p>${q?'Найдено моделей — '+list.length:'Модели фабрики'}</p>
      ${list.slice(0,6).map(p=>`<a href="#product/${p.id}">${coverImg(p,'eager')}
      <div><h3>${p.name}</h3><small>${collections[p.cat][0]}</small></div>${icon('up',18)}</a>`).join('')}
      ${textLink(q?'#catalog?q='+encodeURIComponent(q):'#catalog',q?'Все результаты':'Весь каталог')}`
}
function openPanel(mode) {
  const title = {catalog:'Каталог',menu:'Меню',search:'Поиск',consult:'Запросить расчёт'}[mode]
  let html = ''
  if (mode==='catalog') html = `<div class="mega">
    <nav><h3>Продукция</h3>${categoryLinks}${textLink('#catalog','Весь каталог')}</nav>
    <nav><h3>Коллекции</h3>${collectionLinks}</nav>
    <a class="mega-image" href="#catalog?series=europea"><img src="${photo('hero')}" alt="">Europea ${icon('up',17)}</a>
    </div>`
  if (mode==='menu') html = `<nav class="menu-links"><a href="#catalog">Весь каталог</a>${categoryLinks}
    ${disclosure('Коллекции',collectionLinks)}${navigation}
    <a href="#favorites">Избранное</a></nav>${storeLink}`
  if (mode==='search') html = `<form id="search">${icon('search')}<input type="search" autofocus placeholder="Модель, коллекция или материал" aria-label="Поиск по каталогу" autocomplete="off">
    <button class="icon-btn" aria-label="Показать результаты">${icon('arrow')}</button></form>
    <div id="results" aria-live="polite"></div>`
  if (mode==='consult') html = consultPanel()
  panel.className = 'panel-'+mode
  panel.innerHTML = `<div class="panel-top"><h2 id="panel-title">${title}</h2>${closeButton}</div>${html}`
  if(mode==='search') {
    searchResults('')
    const input=$('#search input')
    input.oninput=()=>searchResults(input.value.trim())
    $('#search').onsubmit=e=>{
      e.preventDefault()
      goTo(input.value.trim() ? '#catalog?q='+encodeURIComponent(input.value.trim()) : '#catalog')
    }
  }
  $('.open-catalog').setAttribute('aria-expanded',mode==='catalog')
  panel.showModal()
  panel.scrollTop=0
  animateDialog(panel)
}
panel.onclose=()=>$('.open-catalog').setAttribute('aria-expanded','false')
for(const dialog of [panel,viewer])dialog.addEventListener('close',syncPlayback)
for (const modal of [panel,viewer]) modal.addEventListener('click',e=>{
  if(e.target!==modal) return
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
})
let pictures = []
let viewIndex = 0
function showPhoto(index) {
  viewIndex=(index+pictures.length)%pictures.length
  const pic = pictures[viewIndex]
  $('#big-photo').src=pic.src
  $('#big-photo').alt=pic.label
  revealPhoto($('#big-photo'))
  $('#caption').textContent=pic.label+(pictures.length>1?'    '+numeric(viewIndex+1)+' / '+numeric(pictures.length):'')
}
function openViewer(list,index=0) {
  pictures=list
  viewer.innerHTML=`${closeButton}<img id="big-photo" alt=""><div id="caption"></div>
    ${list.length>1?`<button class="round prev" data-view="-1" aria-label="Предыдущее фото">${icon('back')}</button>
      <button class="round next" data-view="1" aria-label="Следующее фото">${icon('arrow')}</button>`:''}`
  showPhoto(index)
  viewer.showModal()
  animateDialog(viewer)
}
viewer.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight') showPhoto(viewIndex+(e.key==='ArrowLeft'?-1:1))
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a')
  if(link&&link.getAttribute('href')?.startsWith('#')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
    e.preventDefault()
    if(link.hash==='#main')main.focus()
    else goTo(link.hash,link)
    return
  }
  const button=e.target.closest('button')
  if(!button) return
  const d=button.dataset
  const p=currentProduct()
  if(d.scale) {
    document.body.classList.toggle('whole-frame',d.scale==='wide')
    $$('[data-scale]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.scale===d.scale))
  }
  if(d.panel) openPanel(d.panel)
  if('close' in d) button.closest('dialog').close()
  if('top' in d) scrollTo({top:0,behavior:reduceMotion.matches?'instant':'smooth'})
  if(d.slide) changeSlide(+d.slide)
  if('play' in d) togglePlayback()
  if(d.rail)scrollRail(+d.rail)
  if(d.favorite) switchFavorite(d.favorite)
  if(d.wood) {
    $$('.material-tabs button').forEach(el=>el.setAttribute('aria-pressed',el===button))
    $('.wood').innerHTML=woodContent(+d.wood)
    revealPhoto($('.wood img'))
    appear($('.wood div'))
  }
  if(d.thumb) {
    $('.gallery-display').innerHTML=galleryDisplay(p,+d.thumb)
    $('[data-thumb="'+d.thumb+'"]').focus({preventScroll:true})
    for (const img of $$('.pictures img')) revealPhoto(img)
  }
  if(d.preview)openFitting(p,+d.preview)
  else if(d.zoom) openViewer(fullGallery(p),+d.zoom)
  if(d.cert) openViewer(archive,+d.cert)
  if('more' in d) loadMore()
  if(d.view) showPhoto(viewIndex+(+d.view))
  if(d.color) selectColor(p,+d.color)
  if('sample' in d) {
    const order=colorOrder(p)
    openViewer(order.map(n=>({src:finishPhotos[p.id]?.[n]?.src||finishPhoto(n),label:finishes[n]})),Math.max(0,order.indexOf(Number(selectedFinish()))))
  }
  if(d.extra) {
    const ids=p.extras.filter(i=>accessories[i].type===accessories[d.extra].type)
    openViewer(ids.map(i=>({src:door('extra',i),label:accessories[i].type+' · '+accessories[i].name})),ids.indexOf(+d.extra))
  }
  if(d.photo) {
    const entries=$$('.mosaic img').map(el=>({src:el.src,label:el.alt}))
    openViewer(entries,+d.photo)
  }
})
let swipe
document.addEventListener('touchcancel',()=>{swipe=null},{passive:true})
document.addEventListener('touchstart',e=>{
  const region=e.target.closest('.hero,#viewer,.pictures')
  swipe=region&&e.touches.length===1 ? {region,x:e.touches[0].clientX,y:e.touches[0].clientY} : null
},{passive:true})
function trackSwipe(e) {
  if(!swipe||!e.cancelable)return
  const dx=Math.abs(swipe.x-e.touches[0].clientX)
  const dy=Math.abs(swipe.y-e.touches[0].clientY)
  if(dx>8&&dx>dy*1.5)e.preventDefault()
}
viewer.addEventListener('touchmove',trackSwipe,{passive:false})
document.addEventListener('touchend',e=>{
  if(!swipe) return
  const dx=swipe.x-e.changedTouches[0].clientX
  const dy=swipe.y-e.changedTouches[0].clientY
  const direction=Math.sign(dx)
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){
    if(e.cancelable)e.preventDefault()
    if(swipe.region===viewer)showPhoto(viewIndex+direction)
    else if(swipe.region.matches('.hero'))changeSlide(direction)
    else {
      const tabs=$$('[data-thumb]')
      const selected=tabs.findIndex(t=>t.getAttribute('aria-pressed')==='true')
      tabs[(selected+direction+tabs.length)%tabs.length].click()
    }
  }
  swipe=null
},{passive:false})
document.addEventListener('change',e=>{
  if(e.target.matches('.filter select')) changeFilter(e.target)
  if(e.target.id==='city') goTo('#contacts'+(e.target.value?'?city='+encodeURIComponent(e.target.value):''))
})
const scrollPositions = new Map()
let lastHash = ''
let activeHash = location.hash || '#home'
history.scrollRestoration='manual'

function goTo(hash,source) {
  panel.close()
  viewer.close()
  if(activeHash===hash) {
    scrollTo({top:0,behavior:reduceMotion.matches?'instant':'smooth'})
    return
  }
  // Открываем экран по клику, даже если просмотрщик локальных файлов
  // не сообщает о смене фрагмента URL.
  try { history.pushState(null,'',hash) }
  catch { try { location.hash=hash } catch {} }
  navigate(hash,{source})
}
function navigate(hash,{source,back=false,first=false}={}) {
  activeHash=hash
  const route=parseRoute(hash)
  const {page,id,params}=route
  const pos=scrollY
  const filtersOffset=$('.filters')?.scrollLeft || 0
  if(lastHash)scrollPositions.set(lastHash,pos)
  const sameList=['catalog','contacts'].includes(page)&&lastHash.split('?')[0]==='#'+page
  const y=back?(scrollPositions.get(hash)??0):sameList&&!source?pos:0
  const pages={
    home:homePage,about:aboutPage,guide:guidePage,contacts:()=>contactsPage(params),
    gallery:()=>galleryPage(id),favorites:favoritesPage,catalog:()=>catalogPage(params),
    product:()=>productById(id)?productPage(productById(id)):catalogPage(params)
  }
  const draw=()=>{
    if(activeHash!==hash)return
    stopCarousel()
    fitting.close()
    panel.close()
    viewer.close()
    lastHash=hash
    main.innerHTML=Object.hasOwn(pages,page)?pages[page]():homePage()
    $('.hero,.gallery-display',main)?.addEventListener('touchmove',trackSwipe,{passive:false})
    const title=$('h1',main)?.textContent
    document.title=page==='home'?'Майкопские двери БД — фабрика дверей из массива':(page==='about'?'О фабрике':title)+' — Майкопские двери БД'
    $$('.head nav a').forEach(link=>{
      if(link.hash==='#'+(page==='product'?'catalog':page))link.setAttribute('aria-current','page')
      else link.removeAttribute('aria-current')
    })
    if(sameList&&page==='catalog')$('.filters').scrollLeft=filtersOffset
    if(!first)main.focus({preventScroll:true})
    scrollTo(0,y)
    startCarousel(first)
    initReveals()
    if(sameList&&!back)appear($('.catalog-title span'))
  }
  if(first||sameList)draw()
  else transitionToPage(draw,source,route,back)
}
function followAddress() {
  const hash=location.hash||'#home'
  if(hash!==activeHash&&hash!=='#main')navigate(hash,{back:true})
}
window.addEventListener('popstate',followAddress)
window.addEventListener('hashchange',followAddress)
renderShell()
navigate(activeHash,{first:true})
