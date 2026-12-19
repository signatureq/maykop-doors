const $ = (selector, root = document) => root.querySelector(selector)
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]
const main = $('#main')
const panel = $('#panel')
const viewer = $('#viewer')
const photo = key => `assets/photos/${key}.webp`
const door = (id, index = 0) => `assets/doors/${id}-${index}.webp`
const productById = id => products.find(p => p.id === id)
const numeric = n => String(n).padStart(2, '0')
const escapeHTML = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"','&quot;')
const phone = n => `<a href="tel:${n.replace(/[^+0-9]/g, '')}">${n}</a>`
const hotline = phone('8 (800) 775-91-17')
const email = '<a href="mailto:info@mkpdoors.ru">info@mkpdoors.ru</a>'
const messengers = `<a href="https://t.me/maikopdoors" target="_blank" rel="noopener">Telegram</a>
  <a href="https://wa.me/79180461717" target="_blank" rel="noopener">WhatsApp</a>`
const icons = {
  pause: '<path d="M8 5v14m8-14v14" stroke-width="2.3"/>',
  play: '<path d="M7 4.5 19 12 7 19.5Z" fill="currentColor" stroke="none"/>',
  search: '<circle cx="10.6" cy="10.6" r="7.5"/><path d="m16 16 5.3 5.3"/>',
  heart: '<path d="M12 21S2 14.4 2 8.6C2 3 8.4 1.3 12 6.4 15.6 1.3 22 3 22 8.6 22 14.4 12 21 12 21Z"/>',
  pin: '<path d="M19.5 10c0 5.2-7.5 12-7.5 12S4.5 15.2 4.5 10a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="9.8" r="2.6"/>',
  arrow: '<path d="M2 12h20m-7-7 7 7-7 7"/>',
  back: '<path d="M22 12H2m7-7-7 7 7 7"/>',
  up: '<path d="M5 19 19 5M6 5h13v13"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  close: '<path d="m5 5 14 14m0-14L5 19"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  menu: '<path d="M2 7h20M2 16h20"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  sort: '<path d="M7 3v18m-4-4 4 4 4-4m6 4V3m-4 4 4-4 4 4"/>',
  filters: '<path d="M3 7h10m4 0h4M3 17h4m4 0h10"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
}
function icon(name, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`
}
const logo = `<a class="brand" href="#home" aria-label="Майкопские двери БД — главная">
  <img src="assets/mark.svg" alt="" width="42" height="42">
  <span>Майкопские<small>Двери БД</small></span></a>`
const navigation = `<a href="#about">О фабрике</a><a href="#gallery">Галерея</a>
  <a href="#guide">Покупателям</a><a href="#contacts">Контакты</a>`
const categories = {
  interior: 'Межкомнатные двери', entrance: 'Входные двери', partitions: 'Перегородки',
  panels: 'Стеновые панели', slats: 'Плинтусы и рейки'
}
const collections = {
  europea: ['Europea','Современный','Дуб','Натуральный шпон дуба с разными направлениями волокон'],
  laconium: ['Laconium','Неоклассика','Бук','Рельефные полотна из бука в матовой эмали'],
  oak: ['Classic · Дуб','Классика','Дуб','Классические модели из массива дуба'],
  imperial: ['Imperial','Классика','Дуб','Дубовые двери с объёмным багетом'],
  beech: ['Classic · Бук','Классика','Бук','Глухие и остеклённые двери из бука'],
  standart: ['Standart','Современный','Инженерный массив','Декоративные покрытия с фактурой дерева и мягкие матовые оттенки'],
  entrance: ['Oakentry','Классика','Дуб','Входные двери из цельноламельного дуба'],
  partitions: ['Перегородки','','Дуб или бук','Раздвижные перегородки с остеклением'],
  panels: ['Стеновые панели','','','Панели и доборы для отделки стен и проёмов'],
  slats: ['Плинтусы и рейки','','','Плинтусы из дуба и бука, реечные перегородки']
}
const typeOf = p => categories[p.cat] ? p.cat : 'interior'
const categoryLinks = Object.entries(categories).map(([k,v])=>`<a href="#catalog?type=${k}">${v}</a>`).join('')
const collectionLinks = Object.entries(collections).slice(0,7).map(([k,v])=>`<a href="#catalog?series=${k}">${v[0]}</a>`).join('')
const textLink = (url,text) => `<a class="text-link" href="${url}">${text}${icon('arrow')}</a>`
const crumbs = (...items) => `<nav class="crumbs" aria-label="Путь к странице"><a href="#home">Главная</a>
  ${items.map(x=>`<span>/</span>${Array.isArray(x)?`<a href="${x[0]}">${x[1]}</a>`:x}`).join('')}</nav>`
const disclosure = (title, body, open=false) => `<details ${open?'open':''}>
  <summary>${title}${icon('plus',18)}</summary><div class="detail-body">${body}</div></details>`
const storeLink = `<a class="btn store" href="#contacts">${icon('pin',18)}Где купить</a>`
const contactStrip = `<section class="contact-strip wrap"><div><h2>Посмотрите двери вживую</h2>
  <p>Сравните оттенки дерева и эмали при разном освещении в ближайшем салоне.</p></div>
  <a class="btn" href="#contacts">Найти салон ${icon('pin',19)}</a></section>`
let saved = new Set()
try { saved = new Set(JSON.parse(localStorage.getItem('mkd-saved') || '[]')) } catch {}
function renderShell() {
  $('#header').innerHTML = `<div class="wrap head">
    <button class="mobile-menu icon-btn" data-panel="menu" aria-label="Открыть меню">${icon('menu')}</button>
    ${logo}
    <nav aria-label="Основное меню"><div class="catalog-nav">
      <a href="#catalog">Каталог</a>
      <button class="open-catalog" data-panel="catalog" aria-expanded="false" aria-label="Разделы каталога" aria-controls="panel">${icon('down',15)}</button>
    </div>
    ${navigation}</nav>
    <div class="tools">
      <button class="icon-btn" data-panel="search" aria-label="Поиск">${icon('search')}</button>
      <a href="#favorites" class="icon-btn favorites" aria-label="Избранное">${icon('heart')}<i></i></a>
      ${storeLink}
    </div></div>`
  $('#footer').innerHTML = `<div class="wrap footer-main">
    <div>${logo}</div>
    <nav><a href="#catalog">Каталог</a>${categoryLinks}</nav>
    <nav><b>Фабрика</b>${navigation}</nav>
    <section><h3>${hotline}</h3>${email}<div class="messengers">${messengers}</div></section>
  </div><div class="wrap copyright"><span>© Майкопские двери БД</span><button data-top>Наверх ${icon('arrow',18)}</button></div>`
  syncFavorites()
}
function favoriteLabel(id) {
  return saved.has(id) ? 'Убрать из избранного' : 'В избранное'
}
function favoriteButton(id) {
  return `<button type="button" class="favorite icon-btn" aria-label="${favoriteLabel(id)}" aria-pressed="${saved.has(id)}" data-favorite="${id}">${icon('heart')}</button>`
}
function syncFavorites() {
  $('.favorites i').textContent = saved.size || ''
  $$('[data-favorite]').forEach(btn=>{
    btn.setAttribute('aria-pressed',saved.has(btn.dataset.favorite))
    btn.setAttribute('aria-label',favoriteLabel(btn.dataset.favorite))
  })
}
function switchFavorite(id) {
  if (saved.has(id)) saved.delete(id)
  else saved.add(id)
  try { localStorage.setItem('mkd-saved',JSON.stringify([...saved])) } catch {}
  syncFavorites()
  $('#status').textContent = saved.has(id) ? 'Добавлено в избранное' : 'Удалено из избранного'
  if (lastHash === '#favorites') main.innerHTML = favoritesPage()
}
