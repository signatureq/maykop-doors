// Отделки из фотосессии. Порядок соответствует индексам classic-N-I.webp.
// Первые четыре кадра остаются в галерее, остальные открываются по свотчам.
const photoFinishes=['Пшеница','Прованс','Дуб','Тёмный орех','Сращённый дуб','Орех с патиной']
const firstPhotoFinish=finishes.length
finishes.push(...photoFinishes)
const otherShots={
  1:[2,3,4], 2:[5,4], 3:[3,4], 4:[0,3,4], 6:[0,3,4], 8:[2,3,4],
  9:[2,3,4], 10:[2,5,4], 11:[5,0,2], 12:[0,3,4], 13:[0,3,4]
}
const finishPhotos={}
for(const [id,extra] of Object.entries(otherShots)){
  const key='oak-'+id
  const indices=[...classicShots[key].map(name=>photoFinishes.indexOf(name)),...extra]
  const photos=finishPhotos[key]={}
  indices.forEach((value,i)=>{
    if(value<0)return
    const n=firstPhotoFinish+value
    photos[n]={src:photo('classic-'+id+'-'+i),frame:closerFrames[id+'-'+i]||'room',index:i}
  })
  productById(key).colors.push(...Object.keys(photos).map(Number))
}
function finishPhoto(n){
  if(n<firstPhotoFinish)return door('finish',n)
  // У ореха с патиной в архиве есть только фотография двери.
  return n===firstPhotoFinish+5?photo('classic-1-2'):photo('sample-'+(n-firstPhotoFinish))
}
function photoOrder(p){
  const photos=finishPhotos[p.id]
  if(!photos)return []
  const order=[1,0,5,2,3,4].map(v=>firstPhotoFinish+v)
  return order.filter(n=>photos[n].index!==0).concat(order.filter(n=>photos[n].index===0))
}
function swatch(n,selected){
  return `<button data-color="${n}" aria-pressed="${n===selected}" aria-label="${finishes[n]}" title="${finishes[n]}"><img src="${finishPhoto(n)}" alt=""></button>`
}
function finishChoices(p,selected){
  const colors=colorOrder(p)
  const count=photoOrder(p).length
  const row=list=>`<div class="swatches">${list.map(n=>swatch(n,selected)).join('')}</div>`
  if(!count)return row(colors)
  return `${row(colors.slice(0,count))}
    <details class="more-tones" ${selected<firstPhotoFinish?'open':''}>
      <summary>Другие оттенки · ${colors.length-count} ${icon('plus',15)}</summary>
      ${row(colors.slice(count))}
    </details>`
}
// Для отделок без фотографии накладываем цвет только на полотно во фронтальном
// ракурсе. Границы заданы в процентах исходного кадра, последний параметр —
// медианная яркость материала, относительно которой сохраняется светотень.
const toneHex=['794931','ad874f','855631','4e464e','47372b','dddcd9','e9dfc9','463125','603a26','ae9273','605950','733425','513e35','937658',
  'eeeeed','f2ebdc','d0d1d2','c8c3b6','e1dacc','858383','453d3d','e3e1dd','606060','a4a39f','c4bcb0','918e89','987554','a49587','804224']
const frontLuma={
  europea:[101,109,154,145,190,176,109,109,109,109,109,109],
  laconium:[98,98,170,197,173,165,159,165],
  oak:[109,152,144,147,126,146,111,147,148,131,117,130,149],
  imperial:[231,161,228,225,62,159,203,158,199,68],
  beech:[155,103,213,162,89,89,213,77,233,79],
  standart:[60,209,113,183,180,218,133,189,159,142]
}
function frontView(p){
  const n=Number(p.id.split('-')[1])
  const oak=finishPhotos[p.id]
  const photoBase=oak?.[firstPhotoFinish+(n===1?0:2)]
  const src=photoBase?.src||door(p.id,p.id==='standart-1'?1:0)
  let bounds=[20.8,6.9,79.2,95.8]
  if(p.cat==='laconium'&&n>2)bounds=[22.5,7.5,77.5,95.8]
  if(p.cat==='oak')bounds=n===6?[24.4,9.3,75.6,93.4]:n===9?[27.6,12.2,72.5,89.3]:
    !oak?[22.5,7,77.5,95.7]:[29.7,17,70.6,89.3]
  if(p.cat==='imperial'&&![5,8,10].includes(n))bounds=[22.4,7.1,78,95.8]
  if(p.cat==='beech')bounds=[10.2,13.4,36,92.9]
  if(p.cat==='standart')bounds=n===1?[16.7,12.7,41.5,86.2]:[16.7,11.6,43.9,93.5]
  return {src,frame:photoBase?.frame,bounds,level:frontLuma[p.cat][n-1]}
}
function finishVisual(p,n,area){
  const original=finishPhotos[p.id]?.[n]
  const alt=p.name+' · '+finishes[n]
  if(original)return `<img src="${original.src}" alt="${alt}"${frameAttr(original.frame)}>`
  const {src,frame,bounds:[l,t,r,b],level}=frontView(p)
  const color=toneHex[n].match(/../g).map(v=>parseInt(v,16))
  const id='tone-'+area
  // Таблица уровней оставляет глубокие тени тёмными даже при выборе белой эмали.
  const curves=color.map((mid,i)=>{
    const points=Array.from({length:33},(_,j)=>{
      const x=j*255/32,d=x-level
      const light=d>0?mid+(255-mid)*(1-Math.exp(-d/Math.max(28,(255-mid)*.95))):
        Math.min(mid*Math.pow(x/level,.72),mid+d*Math.min(.95,mid/level))
      return (Math.min(255,Math.max(0,light))/255).toFixed(4)
    })
    return `<feFunc${'RGB'[i]} type="table" tableValues="${points.join(' ')}"/>`
  }).join('')
  const wide=cover(p).wide
  return `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
    <filter id="${id}" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer x="${l}%" y="${t}%" width="${r-l}%" height="${b-t}%" result="wood">${curves}</feComponentTransfer>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="wood"/></feMerge>
    </filter>
  </defs></svg>
  <span class="render-window${wide?' wide-render':''}"${frameAttr(frame)}>
    <img alt="${alt} · Визуализация" src="${src}" style="filter:url(#${id})">
  </span>`
}
function toneLabel(p,n) {
  return finishes[n]+(finishPhotos[p.id]?.[n]?'':' · Визуализация')
}
function showFinish(p,n){
  const gallery=$('.gallery-display')
  const match=finishPhotos[p.id]?.[n]
  const index=match?.index
  gallery.innerHTML=galleryDisplay(p,index<4?index:0)
  if(!(index<4)){
    $$('[data-thumb]',gallery).forEach(btn=>btn.setAttribute('aria-pressed','false'))
    const primary=$('.zoom',gallery)
    primary.innerHTML=finishVisual(p,n,'gallery')+`<span>${icon('expand',18)}</span>`
  }
  const primary=$('.zoom',gallery)
  primary.setAttribute('aria-label','Увеличить фото — '+p.name+' · '+finishes[n])
  primary.dataset.preview=n
  $('.angle-labels span',gallery).textContent=toneLabel(p,n)
  revealPhoto($('img',primary))
}
const fitting=$('#fitting')
function openFitting(p,n){
  if(!fitting.open){
    fitting.innerHTML=`<div class="fit-head"><h2>${p.name}</h2>${closeButton}</div>
      <div class="fit-art"></div>
      <div role="status" class="fit-name"></div>
      <div class="fit-tones">${finishChoices(p,n)}</div>
      <button class="btn" data-close>Готово ${icon('arrow',18)}</button>`
    fitting.showModal()
    animateDialog(fitting)
  }
  $('.fit-name',fitting).textContent=toneLabel(p,n)
  $('.fit-art',fitting).innerHTML=finishVisual(p,n,'fitting')
  revealPhoto($('.fit-art img',fitting))
}
fitting.addEventListener('close',()=>{fitting.innerHTML=''})
function selectColor(p,n){
  $$('[data-color]').forEach(btn=>btn.setAttribute('aria-pressed', Number(btn.dataset.color)===n))
  const extra=$('.finishes .more-tones')
  if(extra&&n<firstPhotoFinish)extra.open=true
  $('.finish-choice').textContent=finishes[n]
  showFinish(p,n)
  if(fitting.open||matchMedia('(max-width:720px)').matches)openFitting(p,n)
}
