// Номера относятся к исходным файлам фабрики. Сначала показываем модель
// целиком, после неё — фактуру, затем другие исполнения и ракурсы.
const views = {
  front:'Общий вид', interior:'В интерьере', detail:'Деталь', handle:'Ручка и отделка',
  glass:'Со стеклом', pair:'Варианты полотна', finish:'Другой цвет', open:'В открытом виде',
  exterior:'На фасаде', vertical:'Вертикальная раскладка', horizontal:'Горизонтальная раскладка',
  profile:'Профиль', joint:'Соединение', closed:'В закрытом виде', double:'Двустворчатая дверь',
  glazedDetail:'Деталь остекления', decor:'Вариант декора'
}
const specificShots = {
  'europea-3': [[2,'interior'],[1,'handle'],[0,'front'],[3,'detail']],
  'europea-6': [[0,'front'],[1,'glass']],
  'oak-4': [[3,'interior'],[2,'handle'],[0,'front'],[1,'glass']],
  'oak-5': [[0,'front'],[3,'handle'],[1,'glass'],[2,'detail']],
  'oak-6': [[0,'front'],[2,'handle'],[1,'glass']],
  'oak-11': [[3,'interior'],[2,'handle'],[0,'front'],[1,'glass']],
  'oak-12': [[3,'interior'],[2,'handle'],[0,'front'],[1,'glass']],
  'imperial-1': [[2,'interior'],[3,'handle'],[0,'front'],[1,'glass']],
  'imperial-2': [[2,'interior'],[3,'glazedDetail'],[0,'front'],[1,'glass']],
  'imperial-3': [[0,'front'],[1,'glass'],[2,'interior'],[3,'detail']],
  'imperial-4': [[0,'front'],[3,'handle'],[2,'interior'],[1,'glass']],
  'imperial-6': [[2,'interior'],[3,'glazedDetail'],[0,'front'],[1,'glass']],
  'imperial-7': [[3,'interior'],[2,'open'],[0,'front'],[1,'glass']],
  'imperial-8': [[0,'front'],[1,'glass'],[2,'interior'],[3,'detail']],
  'imperial-9': [[2,'interior'],[3,'front'],[0,'front'],[1,'glass']],
  'imperial-10': [[0,'front'],[3,'handle'],[1,'decor'],[2,'interior']],
  'imperial-12': [[0,'front'],[1,'glass']],
  'beech-1': [[1,'interior'],[0,'pair'],[2,'finish']],
  'beech-2': [[2,'interior'],[0,'pair'],[1,'front']],
  // В исходном наборе к «Королевскому ореху» приложено серое полотно с филёнками.
  'standart-1': [[1,'interior'],[2,'handle']],
  'standart-2': [[1,'interior'],[2,'handle'],[0,'front']],
  'standart-3': [[1,'interior'],[2,'handle'],[0,'front']],
  'standart-4': [[1,'interior'],[0,'front'],[2,'interior']],
  'standart-6': [[0,'front'],[1,'interior']],
  'standart-7': [[0,'front'],[1,'interior']],
  'standart-9': [[0,'front']],
  'standart-10': [[0,'front'],[1,'interior']],
  // У Vatson и Floks второй кадр изображает другую конструкцию проёма.
  'entrance-2': [[0,'front']],
  'entrance-5': [[0,'front']],
  'entrance-6': [[0,'front'],[1,'double']],
  'slats-13': [[0,'front'],[1,'joint'],[2,'detail']]
}
const shotSequences = {
  europea:[[0,'front'],[1,'handle']],
  laconium:[[0,'front']],
  oak:[[2,'interior'],[3,'detail'],[0,'front'],[1,'glass']],
  imperial:[[2,'interior'],[3,'detail'],[0,'front'],[1,'glass']],
  beech:[[1,'interior'],[0,'pair']],
  standart:[[1,'interior'],[0,'front']],
  entrance:[[1,'exterior'],[0,'front']],
  partitions:[[1,'closed'],[0,'open']],
  panels:[[0,'vertical'],[1,'horizontal']],
  slats:[[0,'profile'],[1,'detail']]
}
function sequence(p) {
  if(specificShots[p.id])return specificShots[p.id]
  if(['laconium-1','laconium-2'].includes(p.id))return [[0,'front'],[1,'glass']]
  if(['laconium-3','laconium-7'].includes(p.id))return [[1,'interior'],[0,'front']]
  if(p.cat==='panels'&&p.pics===1)return [[0,'interior']]
  return shotSequences[p.cat].filter(([i])=>i<p.pics)
}
// Центр полотна в горизонтальной фотографии. При мобильной обрезке
// смещаем окно к двери, чтобы не оставить в кадре одну мебель или стену.
const focalPoints = {
  'beech-1':40, 'beech-2':66, 'beech-3':75, 'beech-4':78, 'beech-5':26,
  'beech-6':64, 'beech-7':49, 'beech-8':47, 'beech-9':75, 'beech-10':60,
  'standart-1':27,'standart-2':20,'standart-3':23,'standart-4':30,
  'standart-5':20,'standart-6':29,'standart-7':29,'standart-8':62,
  'standart-9':29,'standart-10':29,
  'entrance-1':51,'entrance-2':39,'entrance-3':52,'entrance-4':57,'entrance-5':39,'entrance-6':39,
  'panels-1':47,'panels-2':49,'panels-3':43
}
const framing={'oak-1-2':100,'imperial-6-2':0}
// Примерка по рисунку полотна. В архиве фотографии сгруппированы по
// отделкам, без артикулов. Порядок моделей задаёт витрину Classic.
const classicShots = {
  'oak-1': ['Пшеница','Со стеклом','Орех с патиной','Прованс'],
  'oak-12':['Прованс','Со стеклом','Орех с патиной','Дуб'],
  'oak-8': ['Орех с патиной','Со стеклом','Прованс','Пшеница'],
  'oak-7': ['Со стеклом'],
  'oak-3': ['Дуб','Орех с патиной','Пшеница','Прованс'],
  'oak-10':['Прованс','Со стеклом','Пшеница','Тёмный орех'],
  'oak-9': ['Пшеница','Со стеклом','Прованс','Орех с патиной'],
  'oak-13':['Дуб','Со стеклом','Орех с патиной','Прованс'],
  'oak-6': ['Орех с патиной','Со стеклом','Дуб','Прованс'],
  'oak-2': ['Прованс','Дуб','Пшеница','Тёмный орех'],
  'oak-4': ['Орех с патиной','Со стеклом','Дуб','Прованс'],
  'oak-11':['Тёмный орех','Со стеклом','Сращённый дуб','Прованс']
}
// Несколько исходников уже сняты ближе. Оставляем видимыми наличник и порог.
const closerFrames = {
  '6-0':'near','6-2':'near','6-3':'near','6-4':'near','6-5':'near','6-6':'near','11-1':'near',
  '1-1':'mid','6-1':'mid','8-1':'mid','9-0':'mid','9-2':'mid','9-3':'mid','9-4':'mid','9-5':'mid','9-6':'mid'
}
function classicShot(p,i) {
  const key=p.id.slice(4)+'-'+i
  const title=classicShots[p.id][i]
  return {src:photo('classic-'+key),type:title==='Со стеклом'?'glass':'interior',
    title,label:p.name+' · '+title,frame:closerFrames[key]||'room'}
}
const frameAttr = frame => frame ? ` data-classic="${frame}"` : ''
function fullGallery(p) {
  const pics=sequence(p).map(([i,type])=>({
    src:door(p.id,i), type, title:views[type], label:p.name+' · '+views[type],
    position:(framing[p.id+'-'+i]??50)+'%'
  }))
  if(classicShots[p.id]){
    const shots=classicShots[p.id].map((_,i)=>classicShot(p,i))
    return shots.length===1 ? [...shots,...pics.filter(pic=>pic.type!=='glass')] : shots
  }
  if(p.id==='europea-7'||p.id==='laconium-4'){
    const s=slides.find(slide=>slide.item===p.id)
    pics.push({src:photo(s.image),type:'concept',position:s.position,title:'Визуализация',label:'Интерьерная визуализация · '+collections[p.cat][0]})
  }
  return pics
}
function cover(p) {
  if(classicShots[p.id])return {...classicShot(p,0),wide:false,focus:50}
  const index=sequence(p)[0][0]
  const wide=['beech','standart','entrance','slats','panels'].includes(p.cat)
  const center=focalPoints[p.id]??(p.cat==='panels'?33:50)
  const focus=framing[p.id+'-'+index]??Math.max(0,Math.min(100,50+(center-50)*2.15))
  return {src:door(p.id,index),wide,focus}
}
function coverImg(p,loading='lazy') {
  const {src,focus,frame}=cover(p)
  return `<img loading="${loading}" src="${src}"${frameAttr(frame)} style="object-position:${focus}% 50%" alt="${p.name}">`
}
