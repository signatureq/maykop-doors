const guide = [
  ['Что измерить перед консультацией?', 'Измерьте высоту проёма от уровня чистового пола. Замерьте ширину проёма и толщину стены в нескольких точках. Запишите все значения и отметьте наибольшие. Для расчёта также пригодятся фото проёма и план комнаты с расстановкой мебели.'],
  ['Чем отличаются массив и шпон?', 'Массив — это основа полотна. В цельноламельном щите длинные планки соединяют по ширине, в сращённом — ещё и по длине. Шпон — тонкий срез натуральной древесины. Им облицовывают основу, чтобы получить определённый рисунок на поверхности двери.'],
  ['Как выбрать оттенок?', 'Посмотрите на образец рядом с напольным покрытием и цветом стены. Сравните их при дневном свете и под теми лампами, которые будут в комнате. Рисунок волокон и тон натуральной древесины от полотна к полотну могут немного отличаться.'],
  ['Как хранить двери до монтажа?', 'Оставьте двери в упаковке в сухом помещении с температурой от +7 до +40 °C. Берегите их от влаги и резких перепадов температуры.'],
  ['Когда устанавливать двери?', 'Завершите отделку стен, откосов, потолка и пола до установки. Фабрика рекомендует температуру от +16 до +25 °C и влажность 40–60% при монтаже и использовании дверей.'],
  ['Как ухаживать за деревом?', 'Протрите поверхность хорошо отжатой микрофиброй со слабым мыльным раствором, затем вытрите насухо. Избегайте жёстких губок, абразивных порошков и растворителей.'],
  ['Что входит в гарантию?', 'Фабрика указывает гарантию 36 месяцев на двери. При производственном дефекте предусмотрен ремонт или замена. Механические повреждения, изменения конструкции и последствия неправильного хранения в гарантию не входят. За точными условиями обратитесь в салон покупки.']
]
function guidePage() {
  return `<div class="wrap page">${crumbs('Полезное')}<h1>Покупателям</h1>
    <div class="guide-layout"><img src="${door('europea-3',1)}" alt="Ручка и рисунок шпона дуба">
    <section>${guide.map(([title,text],i)=>disclosure(title,text,i===0)).join('')}</section></div>
    </div>${contactStrip}`
}
const woods = [
  ['Дуб','Выраженный рисунок дуба особенно заметен под прозрачной отделкой. На ровном полотне направление волокон становится частью дизайна.','europea-7',1,'wood=Дуб'],
  ['Бук','Бук с мелкими равномерными волокнами хорошо подходит для эмали. В однотонном покрытии внимание переходит к пропорциям филёнок и глубине фрезеровки.','laconium-3',0,'wood=Бук'],
  ['Шпон','Срезы древесины подбирают и соединяют в единый рисунок. Меняя направление укладки, можно получить «ёлочку» или чередование полос разной ширины.','europea-2',1,'series=europea']
]
function woodContent(index) {
  const [,desc,id,n,filter]=woods[index]
  return `<img src="${door(id,n)}" alt="${woods[index][0]} крупным планом"><div><p>${desc}</p>
   ${textLink('#catalog?'+filter,'Посмотреть модели')}</div>`
}
const archive = ['Сертификат соответствия', 'Диплом Batimat Russia 2018', 'Диплом Batimat Russia 2017', 'Почётная грамота'].map((label,i)=>({src:photo('cert-'+i),label}))
function aboutPage() {
  return `<div class="about">
    <div class="wrap">${crumbs('О фабрике')}<h1>Майкопские двери БД</h1></div>
    <section class="story factory"><img src="${photo('about1')}" alt="Деревянные заготовки в цехе фабрики">
      <div><h2>В предгорьях Кавказа</h2><p>Здесь, в Майкопе, мы делаем двери из дуба, бука и ясеня. На фабрике разрабатываем конструкцию, готовим древесину и подбираем отделку для каждой модели.</p>
      <p>Вместе с дверями выпускаем перегородки, стеновые панели и плинтусы. Так в одном проекте можно повторить породу, рисунок и тон дерева.</p>
      ${textLink('#gallery','Смотреть интерьеры')}</div>
    </section>
    <section class="wrap block">
      <div class="section-title"><h2>Дерево и отделка</h2></div>
      <div class="material-tabs">${woods.map(([name],i)=>`<button data-wood="${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
      <div class="wood" aria-live="polite">${woodContent(0)}</div>
    </section>
    <section class="wrap block process"><h2>От древесины до двери</h2><div>
      ${[['about12','Подготовка','Из заготовок собирают щиты. В цельноламельном щите планки идут по всей длине, а в сращённом соединяются ещё и торцами.'],
         ['about3','Обработка','На оборудовании фабрики заготовке придают размеры и профиль. В зависимости от модели формируют рельеф или оставляют гладкую поверхность.'],
         ['about6','Отделка','Натуральный шпон подчёркивает рисунок дерева. Эмаль даёт ровный цвет и выделяет линии фрезеровки.']].map(([key,title,copy],i)=>`<article>
          <img loading="lazy" src="${i===2?door('europea-9',1):photo(key)}" alt=""><h3>${title}</h3><p>${copy}</p></article>`).join('')}
    </div></section>
    <section class="wrap block">
      ${disclosure('Архив фабрики — сертификаты и дипломы',`<div class="archive">${archive.map(({src,label},i)=>`<button data-cert="${i}"><img loading="lazy" src="${src}" alt="">${label}</button>`).join('')}</div>`)}
    </section>
    <section class="contact-strip wrap"><div><h2>Дизайнерам и партнёрам</h2><p>Обсудите комплектацию объекта, поставки материалов или открытие салона.</p></div>
      <a class="btn" href="mailto:info@mkpdoors.ru">Написать фабрике ${icon('up',19)}</a></section>
    </div>`
}
const clientPhotos = [13,14,2,17,4,0,15,12,8]
const galleryItems = ['standart-1','imperial-7','beech-1','oak-1','standart-5','imperial-6',
  'laconium-3','standart-3','imperial-5','beech-8','europea-3','beech-4']
function galleryPage(mode) {
  const clients = mode==='clients'
  const entries = clients ? clientPhotos.map(n=>({src:photo('gallery'+n),label:'Фото покупателей',ratio:n===8?'9/16':'3/4'})) :
    galleryItems.map(id=>{
      const p=productById(id)
      const {src,wide}=cover(p)
      return {id,src,label:p.name,ratio:wide?'4/3':['oak-1','imperial-6'].includes(id)?'3/4':'2/3'}
    })
  return `<div class="wrap page">${crumbs('Галерея')}<h1>Двери в интерьере</h1>
    <div class="material-tabs"><a ${!clients?'aria-current="page"':''} href="#gallery">Интерьеры</a><a ${clients?'aria-current="page"':''} href="#gallery/clients">Фото покупателей</a></div>
    <section class="mosaic ${clients?'clients':''}">${entries.map((pic,i)=>`<figure>
      <button data-photo="${i}"><img loading="lazy" alt="${pic.label}" style="aspect-ratio:auto ${pic.ratio}" src="${pic.src}"><span>${icon('expand',18)}</span></button>
      ${pic.id?textLink('#product/'+pic.id,pic.label):''}</figure>`).join('')}
    </section></div>${contactStrip}`
}
function shopCards(city) {
  const list=city?shops.filter(s=>s.city===city):shops
  return list.map(s=>`<article><small>${s.city}</small><h3>${s.name}</h3><p>${s.address}</p>
    <div>${s.phones.map(phone).join('')}</div>
    <a class="text-link" href="https://yandex.ru/maps/?text=${encodeURIComponent(s.city+', '+s.address.split(' (')[0])}" target="_blank" rel="noopener">На карте ${icon('up',16)}</a></article>`).join('')
}
function contactsPage(params) {
  const cities=[...new Set(shops.map(s=>s.city))].sort((a,b)=>a.localeCompare(b,'ru'))
  const city=cities.includes(params.get('city'))?params.get('city'):''
  return `<div class="wrap page">${crumbs('Контакты')}
    <section class="contact-head"><h1>Контакты</h1>
      <div><span>Телефон фабрики</span>${hotline}</div><div><span>Электронная почта</span>${email}</div>
      <div><span>Мессенджеры</span><div class="messengers">${messengers}</div></div></section>
    <section><div class="store-title"><h2>Где купить</h2>
      <label>${icon('pin',18)}<select id="city" aria-label="Выберите город"><option value="">Все города</option>
       ${cities.map(c=>`<option ${city===c?'selected':''}>${c}</option>`).join('')}</select></label></div>
      <div class="shops">${shopCards(city)}</div>
    </section></div>`
}
