const featuredIds = [
  'europea-7','imperial-7','oak-1','laconium-3','europea-3','imperial-5',
  'imperial-6','oak-7','oak-2','europea-2','laconium-4','oak-12'
]
const ordered = [...featuredIds.map(productById), ...products.filter(p=>!featuredIds.includes(p.id))]
const normalize = str => str.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/g, '')
function material(p) {
  if (p.cat==='slats') return p.name.startsWith('Дуб') ? 'Дуб' : p.name.startsWith('Бук') ? 'Бук' : ''
  if (p.cat==='panels') return p.id==='panels-1'||p.id==='panels-2' ? 'Дуб' : 'МДФ'
  return collections[p.cat][2]
}
function matches(p,query) {
  const values = [p.name,categories[typeOf(p)],material(p),...collections[p.cat],...p.colors.map(i=>finishes[i])]
  const index = normalize(values.join(' '))
  return query.split(/\s+/).every(word => index.includes(normalize(word)))
}
const finishPhoto = id => door('finish',id)
function colorOrder(p) {
  const first={'standart-1':28,'standart-2':21,'standart-3':28,'standart-4':23,'standart-5':24,'standart-6':21,'standart-7':22,
    'standart-8':25,'standart-9':27,'standart-10':26,'laconium-3':19,'oak-2':5,'oak-3':9,'oak-7':7,'oak-9':11,
    'oak-13':5,'imperial-5':7,'imperial-6':9,'imperial-7':5,'europea-3':9,'europea-4':9,'europea-6':9}
  return [first[p.id],8,9,5,7,17,19,20,16,21,24,22,27,...p.colors].filter((v,i,a)=>p.colors.includes(v)&&a.indexOf(v)===i)
}
function productCard(p) {
  const colors = colorOrder(p)
  const {wide}=cover(p)
  return `<article class="product-card ${wide?'wide':''}" data-id="${p.id}"><a href="#product/${p.id}">
    <div class="card-photo">
      ${coverImg(p)}
      <span class="look" aria-hidden="true">Смотреть модель ${icon('up',17)}</span>
    </div>
    <div class="product-meta">
      <div><h3>${p.name}</h3><span>${collections[p.cat][0]}</span></div>
      <b>${p.price||'Цена по запросу'}</b>
    </div>
    ${colors.length?`<div class="swatches">${colors.slice(0,4).map(n=>`<img src="${finishPhoto(n)}" loading="lazy" title="${finishes[n]}" alt="${finishes[n]}">`).join('')}${colors.length>4?'+'+(colors.length-4):''}</div>`:''}
    </a>${favoriteButton(p.id)}</article>`
}
const productGrid = list => `<div class="products">${list.map(productCard).join('')}</div>`
const resetLink = `<a class="text-link" href="#catalog">Сбросить фильтры ${icon('close',17)}</a>`
function framePicker() {
  const whole=document.body.classList.contains('whole-frame')
  return `<div class="frame-picker" role="group" aria-label="Масштаб фотографий">
    <button data-scale="wide" aria-pressed="${whole}">Весь кадр</button>
    <button data-scale="close" aria-pressed="${!whole}">Крупнее</button>
  </div>`
}
function emptyState(title,desc,action) {
  return `<div class="empty"><h2>${title}</h2><p>${desc}</p>${action}</div>`
}
function favoritesPage() {
  const chosen = products.filter(p=>saved.has(p.id))
  return `<section class="wrap page">${crumbs('Избранное')}<h1>Избранное</h1>
   ${chosen.length?productGrid(chosen):emptyState('Здесь будут ваши модели','Нажмите на сердце в каталоге, чтобы вернуться к понравившимся дверям.',textLink('#catalog','Перейти в каталог'))}</section>`
}
function field(name,title,values,current) {
  const options = Object.entries(values)
  return `<label class="filter ${current?'selected':''}">
    ${name==='sort'?icon('sort',16):''}<span>${values[current]||title}</span>${icon('down',14)}
    <select name="${name}" aria-label="${title}">
      <option value="">${name==='sort'?title:'Все · '+title.toLowerCase()}</option>
      ${options.map(([k,v])=>`<option value="${k}" ${k===current?'selected':''}>${v}</option>`).join('')}
    </select></label>`
}
const expandedLists = new Map()
let catalogItems = []
function nextBatch(shown) {
  const left = catalogItems.length - shown
  return left>0 ? `<button data-more class="btn outline">Показать ещё ${Math.min(left,12)} ${icon('down',16)}</button>` : ''
}
function loadMore() {
  const grid=$('.catalog .products')
  const start=grid.childElementCount
  grid.insertAdjacentHTML('beforeend',catalogItems.slice(start,start+12).map(productCard).join(''))
  expandedLists.set(lastHash,grid.childElementCount)
  $('.pagination').innerHTML=nextBatch(grid.childElementCount)
  $('a',grid.children[start]).focus({preventScroll:true})
  revealGrid([...grid.children].slice(start))
}
function catalogPage(params) {
  const {type,series,style,wood,finish,sort,q} = Object.fromEntries(params)
  const group = Object.hasOwn(collections,series) && collections[series]
  const title = group ? group[0] : Object.hasOwn(categories,type) ? categories[type] : 'Каталог продукции'
  let list = ordered.filter(p=>
    (!q||matches(p,q)) && (!type||type===typeOf(p)) && (!series||p.cat===series)
    && (!style||collections[p.cat][1]===style)
    && (!wood||material(p).includes(wood)||material(p)==='Дуб или бук'&&wood==='Бук')
    && (!finish||p.colors.includes(Number(finish))))
  const classic=series==='oak'&&list.some(p=>classicShots[p.id])
  if(classic&&!sort){
    const order=Object.keys(classicShots)
    const rank=p=>classicShots[p.id]?order.indexOf(p.id):order.length
    list.sort((a,b)=>rank(a)-rank(b))
  }
  if (sort==='name') list.sort((a,b)=>a.name.localeCompare(b.name,'ru',{numeric:true}))
  if (sort==='asc'||sort==='desc') {
    const cost = p => p.price ? Number(p.price.replace(/\D/g,'')) * (sort==='desc'?-1:1) : Infinity
    list.sort((a,b)=>cost(a)-cost(b))
  }
  catalogItems=list
  const shown=expandedLists.get(lastHash)||12
  const filters = [
    field('type','Категория',categories,type),
    field('series','Коллекция',Object.fromEntries(Object.entries(collections).slice(0,7).map(([k,v])=>[k,v[0]])),series),
    field('style','Стиль',{'Современный':'Современный','Классика':'Классика','Неоклассика':'Неоклассика'},style),
    field('wood','Материал',{'Дуб':'Дуб','Бук':'Бук','Инженерный массив':'Инженерный массив','МДФ':'МДФ'},wood),
    field('finish','Отделка',finishes,finish),
    field('sort','По умолчанию',{asc:'Сначала дешевле',desc:'Сначала дороже',name:'По названию'},sort)
  ]
  return `<section class="wrap page catalog${classic?' classic':''}">
    ${group||type?crumbs(['#catalog','Каталог'],title):crumbs('Каталог')}
    <div class="catalog-title"><h1>${title}</h1><span>Найдено моделей — ${list.length}</span></div>
    ${group?`<p>${group[3]}</p>`:''}
    <div class="filters">${filters.join('')}</div>
    ${list.length&&(type||series||style||wood||finish||q)?`<div class="reset">
      ${q?`<span>Поиск «${escapeHTML(q)}»</span>`:''}
      ${classic?`<a class="text-link" href="#catalog">Сбросить ${icon('close',16)}</a>${framePicker()}`:resetLink}
    </div>`:''}
    ${list.length?productGrid(list.slice(0,shown)):emptyState('Моделей не найдено','Измените один из параметров или посмотрите весь каталог.',resetLink)}
    <div class="pagination">${nextBatch(shown)}</div>
    </section>${contactStrip}`
}
function changeFilter(input) {
  const params = parseRoute().params
  if (input.name==='type') params.delete('series')
  if (input.name==='series' && input.value) params.delete('type')
  if (input.value) params.set(input.name,input.value)
  else params.delete(input.name)
  const target = '#catalog'+(params.size?'?'+params:'')
  if (target!==lastHash) goTo(target)
}
function galleryImage(pic, index) {
  return `<button class="zoom" data-zoom="${index}" aria-label="Увеличить фото — ${pic.label}">
    <img alt="${pic.label}" src="${pic.src}"${frameAttr(pic.frame)} style="object-position:${pic.position||'center'}">
    <span>${icon('expand',18)}</span></button>`
}
function galleryDisplay(p,n=0) {
  const pics=fullGallery(p)
  const side=n===0?1:0
  const single=pics.length===1||cover(p).wide
  return `<div class="thumbnails">${pics.map((pic,i)=>`<button data-thumb="${i}" aria-label="${pic.title}" title="${pic.title}" aria-pressed="${i===n}"><img alt="" style="object-position:${pic.position||'center'}" src="${pic.src}"></button>`).join('')}</div>
    <div class="photo-pair">
      <div class="pictures ${single?'single':''}">
        ${galleryImage(pics[n],n)}${single?'':galleryImage(pics[side],side)}
      </div>
      <div class="angle-labels"><span>${pics[n].title}</span>${single?'':`<span>${pics[side].title}</span>`}</div>
    </div>`
}
function decoration(p) {
  const groups = [...new Set(p.extras.map(i=>accessories[i].type))]
  return groups.map(t=>disclosure(t,`<div class="trims">${p.extras.filter(i=>accessories[i].type===t).map(i=>`<button data-extra="${i}"><img loading="lazy" src="${door('extra',i)}" alt="">${accessories[i].name}</button>`).join('')}</div>`)).join('')
}
function priceBlock(p) {
  const price = (label,value)=>`<div><span>${label}</span><b>${value}</b></div>`
  return `<div class="prices">${p.price?price('Полотно',p.price):'<b>Цена по запросу</b>'}
    ${p.kit?price('Комплект',p.kit):''}</div>
    <p class="note">${p.price?'Цены в салонах могут отличаться.':'Стоимость и сроки уточните в салоне.'}</p>`
}
function productPage(p) {
  const [series,style,wood,short] = collections[p.cat]
  const colors = colorOrder(p)
  const {wide}=cover(p)
  const related=ordered.filter(x=>x.cat===p.cat&&p!==x).slice(0,3)
  const path=crumbs(['#catalog','Каталог'],['#catalog?'+(p.cat===typeOf(p)&&p.cat!=='entrance'?'type=':'series=')+p.cat,series],p.name)
  return `<div class="wrap page product${classicShots[p.id]?' classic':''}">
    ${classicShots[p.id]?`<div class="product-path">${path}
      <a class="back-series" href="#catalog?series=oak">${icon('back',16)} ${series}</a>
      ${framePicker()}</div>`:path}
    <section class="detail">
      <div class="gallery-display ${wide?'landscape':''}">${galleryDisplay(p)}</div>
      <div class="options">
        <a class="series" href="#catalog?series=${p.cat}">${p.cat===typeOf(p)&&p.cat!=='entrance'?series:'Коллекция '+series}</a>
        <div class="detail-title"><h1>${p.name}</h1>${favoriteButton(p.id)}</div>
        <p>${short}.</p>
        ${colors.length?`<div class="finishes">
          <div class="finish-label">Отделка <button data-sample>Все образцы ${icon('expand',14)}</button></div>
          <div class="swatches">${colors.map(n=>`<button data-color="${n}" aria-pressed="false" aria-label="${finishes[n]}" title="${finishes[n]}"><img src="${finishPhoto(n)}" alt=""></button>`).join('')}</div>
          <button class="sample-preview" data-sample hidden></button>
        </div>`:''}
        ${priceBlock(p)}
        ${storeLink}
        <button class="btn outline" data-panel="consult">Запросить расчёт</button>
        ${disclosure('Описание',p.desc||short+'.')}
        ${p.spec.length?disclosure('Характеристики и размеры',p.spec.map(line=>line.includes(':')?`<div>${line}</div>`:`<strong>${line}</strong>`).join('')):''}
        ${p.kit?disclosure('Состав комплекта','Полотно высотой 2000 мм, короб 75 × 2070 мм и прямой шпонированный наличник (2,5 шт.).'):''}
        ${decoration(p)}
      </div>
    </section>
    <section class="block related"><h2>Из этой коллекции</h2>${productGrid(related)}</section></div>`
}
function selectColor(p,n) {
  $$('[data-color]').forEach(btn=>btn.setAttribute('aria-pressed', Number(btn.dataset.color)===n))
  $('[data-sample]').innerHTML=finishes[n]+' '+icon('expand',14)
  const preview=$('.sample-preview')
  preview.hidden=false
  preview.innerHTML=`<img src="${finishPhoto(n)}" alt="${finishes[n]}"><span>Увеличить образец ${icon('expand',15)}</span>`
  revealPhoto($('img',preview))
}
