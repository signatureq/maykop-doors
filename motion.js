const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const easeOut = 'cubic-bezier(.2,.72,.24,1)'
const easeInOut = 'cubic-bezier(.72,0,.2,1)'
function animateElement(el, frames, duration, delay=0, easing=easeOut) {
  if(!el||reduceMotion.matches||!el.animate)return
  return el.animate(frames,{duration,delay,easing,fill:'backwards'})
}
function revealPhoto(img) {
  if(!img) return
  const reveal=()=>animateElement(img,[{opacity:.28,transform:'scale(1.035)'},{opacity:1,transform:'none'}],480)
  if(img.complete)reveal()
  else img.addEventListener('load',reveal,{once:true})
}

let reveals
function revealGrid(elements) {
  if(!reveals||reduceMotion.matches)return
  for(const el of elements)reveals.observe(el)
}
function initReveals() {
  reveals?.disconnect()
  if(reduceMotion.matches||!window.IntersectionObserver)return
  reveals=new IntersectionObserver(entries=>{
    let i=0
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      const el=entry.target
      reveals.unobserve(el)
      if(entry.boundingClientRect.top<0)continue
      const delay=Math.min(i++,3)*75
      const art=$('.collection-photo, .card-photo, .interior-frame',el)
      if(art) {
        animateElement(art,[{clipPath:'inset(0 0 30% 0)',opacity:.15},{clipPath:'inset(0)',opacity:1}],760,delay)
        animateElement($('img',art),[{transform:'scale(1.055)'},{transform:'scale(1)'}],950,delay)
        for(const label of $$('h3, p, .product-meta, .swatches, .interiors span',el)){
          if(label.closest('.product-meta')!==label&&label.closest('.product-meta'))continue
          appear(label,delay+80)
        }
      } else if (el.matches('.story')) {
        animateElement($('img',el),[{clipPath:'inset(0 18% 0 0)',opacity:.4},{clipPath:'inset(0)',opacity:1}],920)
        appear($('div',el),100)
      } else appear(el,delay)
    }
  },{rootMargin:'0px 0px -22px 0px',threshold:.035})
  revealGrid($$('.collection-cover,.interiors a,.story,.mosaic figure,.process article,.product-card,.contact-strip,.wood,.shops article'))
}
function appear(el,delay=0) {
  animateElement(el,[{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],650,delay)
}

// У времени показа, полосы прогресса и фонового движения единая пауза.
let carousel
let autoPlay=!reduceMotion.matches
function stopCarousel() {
  if(!carousel)return
  carousel.abort.abort()
  carousel.visibility?.disconnect()
  carousel.progress?.cancel()
  carousel.drift?.cancel()
  carousel=null
}
function syncPlayback() {
  if(!carousel)return
  const {hero,inView,progress,drift}=carousel
  const hold=hero.querySelector('a:focus-visible') || (matchMedia('(hover:hover)').matches&&hero.querySelector('a:hover:not(.hero-scene)'))
  const running=autoPlay&&inView&&!hold&&!document.hidden&&!panel.open&&!viewer.open
  for(const effect of [progress,drift]){
    if(!effect)continue
    if(running&&effect.playState==='paused')effect.play()
    if(!running&&effect.playState==='running')effect.pause()
  }
  const action=$('.playback',hero)
  const label=autoPlay?'Пауза':'Включить показ'
  if(action.getAttribute('aria-label')!==label){
    action.innerHTML=icon(autoPlay?'pause':'play',16)
    action.setAttribute('aria-label',label)
    action.title=label
    $('.hero-content',hero).setAttribute('aria-live',autoPlay?'off':'polite')
  }
}
function beginSlide() {
  const {hero}=carousel
  carousel.progress?.cancel()
  carousel.drift?.cancel()
  carousel.progress=carousel.drift=null
  const timer=$('.counter b',hero)
  timer.style.transform='scaleX('+((slideIndex+1)/slides.length)+')'
  if(autoPlay&&timer.animate){
    const duration=9500
    carousel.progress=timer.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration,fill:'forwards'})
    carousel.progress.onfinish=()=>{
      if(carousel?.hero===hero&&autoPlay)changeSlide(1,true)
    }
    if(!reduceMotion.matches)carousel.drift=$('.hero-scene img',hero).animate([{transform:'scale(1.038)'},{transform:'scale(1)'}],{duration,fill:'forwards',easing:'ease-out'})
  }
  syncPlayback()
}
function revealCopy(first) {
  const delay=first?120:60
  if(first)animateElement($('.hero-copy'),[{clipPath:'inset(-50px 100% -1px 0)'},{clipPath:'inset(-50px 0 -1px 0)'}],760,0,easeInOut)
  animateElement($('.ribbon'),[{opacity:0,translate:'-24px 0'},{opacity:1,translate:'0px 0'}],650,delay+140)
  $$('.hero-copy h1 b').forEach((el,i)=>animateElement(el,[{transform:'translateY(110%)'},{transform:'translateY(0)'}],760,delay+145+85*i))
  appear($('.hero-copy p'),delay+290)
  appear($('.hero-actions'),delay+360)
  animateElement($('.featured'),[{opacity:0,translate:'28px 0'},{opacity:1,translate:'0px 0'}],720,delay+200)
}
function startCarousel(first) {
  const hero=$('.hero')
  if(!hero)return
  const abort=new AbortController()
  const {signal}=abort
  // Готовим соседние интерьеры заранее, чтобы при свайпе не мелькало пустое поле.
  const preload=()=>{
    if(signal.aborted||navigator.connection?.saveData)return
    for(const s of slides)if(s!==slides[slideIndex]){
      const img=new Image()
      img.fetchPriority='low'
      img.src=photo(s.image)
    }
  }
  const current=$('.hero-scene img',hero)
  if(current.complete)preload()
  else current.addEventListener('load',preload,{once:true,signal})
  carousel={hero,abort,inView:true}
  if(window.IntersectionObserver){
    carousel.visibility=new IntersectionObserver(([entry])=>{
      if(carousel?.hero!==hero)return
      carousel.inView=entry.isIntersecting
      syncPlayback()
    },{threshold:.18})
    carousel.visibility.observe(hero)
  }
  const updatePlayback=()=>requestAnimationFrame(syncPlayback)
  for(const event of ['pointerover','pointerout','focusin','focusout'])hero.addEventListener(event,updatePlayback,{signal})
  document.addEventListener('visibilitychange',syncPlayback,{signal})
  const rail=$('.collection-rail')
  rail.addEventListener('scroll',syncRail,{signal,passive:true})
  window.addEventListener('resize',syncRail,{signal})
  syncRail()
  if(first) {
    revealCopy(true)
    appear($('.controls'),420)
  }
  beginSlide()
}
function changeSlide(by,automatic=false) {
  if(!carousel)return
  const {hero}=carousel
  const previous=$('.hero-scene',hero)
  slideIndex=(slideIndex+by+slides.length)%slides.length
  const s=slides[slideIndex]
  $('.leaving',hero)?.remove()
  const outgoing=$('img',previous)
  outgoing.style.transform=getComputedStyle(outgoing).transform
  previous.classList.add('leaving')
  previous.setAttribute('aria-hidden','true')
  previous.insertAdjacentHTML('beforebegin',scene(s))
  const next=$('.hero-scene',hero)
  const transition=animateElement(previous,[
    {clipPath:'inset(0)',opacity:1},
    {clipPath:by>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)',opacity:.72}
  ],900,0,easeInOut)
  if(transition)transition.finished.then(()=>previous.remove(),()=>previous.remove())
  else previous.remove()
  const content=$('.hero-content',hero)
  content.innerHTML=slideInfo(s)
  $('.counter span',hero).textContent=numeric(slideIndex+1)
  if(!automatic)autoPlay=false
  revealCopy(false)
  beginSlide()
  if(!automatic)animateElement($('img',next),[{transform:'scale(1.035)'},{transform:'scale(1)'}],1400)
  animateElement(next,[{opacity:.67},{opacity:1}],680)
}
function togglePlayback() {
  autoPlay=!autoPlay
  if(!carousel.progress||carousel.progress.playState==='finished')beginSlide()
  else syncPlayback()
}
reduceMotion.addEventListener('change',()=>{
  autoPlay=!reduceMotion.matches
  if(carousel)beginSlide()
  initReveals()
})

function animateDialog(dialog) {
  const from=dialog===viewer?'scale(.985)':dialog.classList.contains('panel-catalog')?'translateY(-28px)':'translateX(16%)'
  animateElement(dialog,[{opacity:0,transform:from},{opacity:1,transform:'none'}],420)
  syncPlayback()
}

let pageTransition
function transitionToPage(draw, source, route, returning) {
  if(pageTransition){
    pageTransition.skipTransition()
    for(const photo of $$('.card-photo, .pictures .zoom',main))photo.style.viewTransitionName=''
  }
  if(reduceMotion.matches||!document.startViewTransition||matchMedia('(hover:none)').matches){
    draw()
    if(!returning)animateElement(main,[{opacity:.12,transform:'translateY(18px)'},{opacity:1,transform:'none'}],440)
    return
  }
  const preview=source?.closest('.product-card')?.querySelector('.card-photo')
  const shared=route.page==='product'&&preview
  if(shared)preview.style.viewTransitionName='model'
  const transition=document.startViewTransition(()=>{
    draw()
    if(shared){
      const large=$('.pictures .zoom')
      if(large)large.style.viewTransitionName='model'
    }
  })
  pageTransition=transition
  // При быстром переходе дальше браузер отменяет ещё не начавшийся кадр.
  transition.ready.catch(error=>{
    if(error.name!=='AbortError')throw error
  })
  transition.finished.finally(()=>{
    if(pageTransition!==transition)return
    pageTransition=null
    const large=$('.pictures .zoom')
    if(large)large.style.viewTransitionName=''
  })
}
