const slides = [
  // Рекламный слайд. Замените фото в assets/photos, тексты и ссылку кнопки.
  { promo:'Двери из массива', image:'hero', title:['Europea'], series:'europea', item:'europea-7',
    copy:'Межкомнатные двери из кавказского дуба с отделкой натуральным шпоном.',
    action:'Смотреть коллекцию', link:'#catalog?series=europea', caption:'Натуральный шпон', position:'51%' },
  { image:'enamel', title:['Двери','в эмали'], series:'laconium', item:'laconium-4',
    copy:'Матовая эмаль и тонкий рельеф филёнок на полотне из массива бука.',caption:'Бук в эмали',position:'58%' },
  { image:'entry', title:['Входные','двери'], series:'entrance', item:'entrance-6',
    copy:'Двери из цельноламельного массива дуба для входа в загородный дом.',caption:'Массив дуба',position:'59%' },
  { image:'glass', title:['Дерево','и стекло'], series:'partitions', item:'partitions-3',
    copy:'Раздвижные перегородки разделяют комнаты и пропускают дневной свет.',caption:'Дерево и стекло',position:'65%' }
]
let slideIndex = 0
const elevations = {
  interior:'M8 41V3h24v38M11 41V6h18v35M14 24h4',
  entrance:'M5 41V3h30v38M8 41V6h24v35M11 9h18v14H11zM11 28h18v10H11zM11 25.5h5',
  partitions:'M2 41V4h36v37M5 41V7h30v34M20 7v34M5 19h30M5 30h30M17 22v5m6-5v5',
  panels:'M2 41V4h36v37M10 4v37m10-37v37M30 4v37M6 4v37M34 4v37',
  slats:'M4 35V9l18-6 14 6v26M4 29l18-6 14 6M22 3v26M4 35l18-6 14 6M4 32l18-6 14 6'
}
function categoryBar() {
  return `<nav class="wrap category-bar" aria-label="Каталог по категориям">
    ${Object.entries(categories).map(([id,title])=>`<a href="#catalog?type=${id}">
      <svg viewBox="0 0 40 44" width="38" height="42" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.15"><path d="${elevations[id]}"/></svg>
      <span>${title}</span>${icon('up',16)}</a>`).join('')}
  </nav>`
}
const collectionCovers=['europea-3','imperial-7','oak-1','laconium-3','standart-3','beech-8','entrance-3']
function collectionRail() {
  return `<section class="wrap block home-catalog">
    <div class="section-title"><h2>Коллекции дверей</h2>
      <div class="rail-tools">${textLink('#catalog','Весь каталог')}
      <button class="round" data-rail="-1" aria-label="Предыдущие коллекции" disabled>${icon('back')}</button>
      <button class="round" data-rail="1" aria-label="Следующие коллекции">${icon('arrow')}</button></div>
    </div>
    <div class="collection-rail">
    ${collectionCovers.map(id=>{
      const p=productById(id)
      const [title,,,desc]=collections[p.cat]
      return `<a class="collection-cover" href="#catalog?series=${p.cat}">
        <div class="collection-photo">${coverImg(p)}</div>
        <h3>${title} ${icon('up',24)}</h3><p>${desc}</p>
      </a>`
    }).join('')}
    </div>
  </section>`
}
function syncRail() {
  const rail=$('.collection-rail')
  if(!rail)return
  $('[data-rail="-1"]').disabled=rail.scrollLeft<2
  $('[data-rail="1"]').disabled=rail.scrollWidth-rail.clientWidth-rail.scrollLeft<2
}
function scrollRail(direction) {
  const rail=$('.collection-rail')
  const step=rail.children[1].offsetLeft-rail.children[0].offsetLeft
  rail.scrollBy({left:step*direction,behavior:reduceMotion.matches?'instant':'smooth'})
}
function slideInfo(s) {
  const product=productById(s.item)
  const partitions=s.series==='partitions'
  const url=s.link||(partitions?'#catalog?type=partitions':'#catalog?series='+s.series)
  return `<article class="hero-copy promo">
    <span class="ribbon">${s.promo||(partitions?'Раздвижные перегородки':'Коллекция '+collections[s.series][0])}</span>
    <h1 class="${s.title.length>1?'long-title':'short-title'}">${s.title.map(line=>`<span><b>${line}</b></span>`).join(' ')}</h1>
    <p>${s.copy}</p>
    <div class="hero-actions"><a class="btn" href="${url}">${s.action||(partitions?'Все перегородки':'Смотреть коллекцию')} ${icon('arrow',23)}</a>
      <a class="all-link" href="#catalog">Весь каталог</a></div>
  </article>
  <a class="featured" href="#product/${s.item}" aria-label="Смотреть модель ${product.name}">
    ${coverImg(product,'eager')}
    <span><b>${partitions?'Модель № 3':product.name}</b><small>${s.caption}</small></span>${icon('up',19)}
  </a>`
}
function scene(s) {
  return `<a class="hero-scene scene-${s.image}" aria-label="Открыть ${collections[s.series][0]}" href="${s.link||(s.series==='partitions'?'#catalog?type=partitions':'#catalog?series='+s.series)}" tabindex="-1">
    <img fetchpriority="high" src="${photo(s.image)}" style="object-position:${s.position}" alt="">
  </a>`
}
function controls() {
  return `<div class="controls">
    <button class="round" data-slide="-1" aria-label="Предыдущий слайд">${icon('back')}</button>
    <button class="round" data-slide="1" aria-label="Следующий слайд">${icon('arrow')}</button>
    <div class="counter"><span>${numeric(slideIndex+1)}</span><i><b></b></i>${numeric(slides.length)}</div>
    <button class="playback icon-btn" data-play></button>
  </div>`
}
function homePage() {
  const s=slides[slideIndex]
  return `<section class="hero" aria-label="Коллекции" aria-roledescription="Карусель">
    ${scene(s)}
    <div class="hero-content">${slideInfo(s)}</div>
    ${controls()}
  </section>
  ${categoryBar()}
  ${collectionRail()}
  <section class="story workshop">
    <img loading="lazy" src="${photo('about2')}" alt="Мастер осматривает деревянную заготовку">
    <div><h2>Фабрика в предгорьях Кавказа</h2>
    <p>В Майкопе мы работаем с дубом, буком и ясенем. Из одного дерева можно получить десятки разных рисунков. Для каждой двери подбираем направление волокон и оттенок отделки.</p>
    ${textLink('#about','О фабрике и производстве')}</div>
  </section>
  <section class="wrap block home-gallery">
    <div class="section-title"><h2>Двери в интерьере</h2>${textLink('#gallery','Вся галерея')}</div>
    <div class="interiors">${['standart-1','beech-1','standart-5'].map(id=>`<a href="#product/${id}">
      <div class="interior-frame">${coverImg(productById(id))}</div>
      <span>${productById(id).name} ${icon('up',18)}</span></a>`).join('')}</div>
  </section>${contactStrip}`
}

