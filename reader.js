const info={
 light:['06','Свет и объём','Как понять, где высветлять форму','Рельеф при боковом освещении'],
 air:['08','Аэрография','Как провести мягкую полосу аэрографом','Плавный переход на выпуклой поверхности'],
 color:['05','Цвет','Как высветлить красный и сохранить цвет','Переход от красного к светлой охре'],
 surface:['03','Поверхность','Ступенька или пятно? Как увидеть разницу','Слоистая поверхность под боковым светом'],
 design:['02','Проектирование','Сколько места оставить для вставки','Буква «Н» с выступающим рельефом'],
 letter:['10','Практикум','Буква в разрезе','Три варианта надписи']
}
const ids=Object.keys(info),norm05=x=>x.toLowerCase().replaceAll('ё','е')
let pins=new Set(),only=false
try{pins=new Set(JSON.parse(localStorage.atlasPins||'[]'))}catch{}
const groupsArt=[
 ['Композиция и силуэт','design',[0,1,3,27]],
 ['Рисунок и перспектива','air',[2,24,25,31]],
 ['Свет, тень и объём','light',['light','photo',4,5,6]],
 ['Цвет и палитра','color',[7,8,9,10,11,28,29,'color']],
 ['Кисть и аэрограф','surface',[12,13,14,15,30,'air']],
 ['Скульптура и пластика','matte',[26,32,16,17,33]],
 ['Материалы и фактуры','gloss',[18,19,34]],
 ['Проектирование и 3D-печать','design',['design','letter','surface',20]],
 ['От эскиза до портфолио','satin',[22,35,21,23]]
]
info.photo=['06','Лаборатория','Карта света по фотографии','Учебный рельеф']
stories.photo=`<p>Как разметить высветления на своей работе? Сведите фотографию к трём большим тональным пятнам. Сравните их с исходником, прежде чем переносить рисунок на модель.</p><div id="photolab"></div>
<h2>С чего начать</h2><ol><li>Поставьте модель в основной ракурс и осветите сбоку. Возьмите матовую однотонную заготовку. Если предмет тёмный и глянцевый, изолируйте его от ярких отражений.</li><li>В режиме «Без цвета» проследите один изгиб от вершины до основания. Выберите участок, на котором поверхность отворачивается от лампы.</li><li>В «Трёх тонах» двигайте границу тени до тех пор, пока перестанут сливаться важные детали. Затем подберите границу света. Старайтесь сохранить широкую связную форму полутона.</li><li>Переключите на «Свет». Оранжевым выделены самые светлые пиксели. Переносите на эскиз только те крупные пятна, которые объясняют поворот формы.</li></ol>
<h2>Проверка вторым снимком</h2><p>Сохраните карту. Не меняя ракурс и экспозицию, переставьте лампу на другую сторону и сравните результат. Если пятно осталось там же, проверьте цвет поверхности. Узор на материале может выглядеть как тень. Узкая белая полоска на лаке может оказаться отражением окна. Подбирать цвет краски по таким участкам рискованно.</p>
<aside>Карта показывает яркость изображения вместе с фоном и отражениями. Она не восстанавливает геометрию модели или расположение ламп. При экспорте длинная сторона ограничена 1400 пикселями.</aside>
<h2>Как считается тон</h2><p>Цвет переводится из sRGB в линейные значения. Относительная яркость рассчитывается по <a href="https://www.w3.org/TR/WCAG22/#dfn-relative-luminance">формуле W3C</a> и переводится обратно в экранную шкалу серого. Границы тонов выбираете вы.</p>`
let done=new Set(),recent='',opened=-1
try{done=new Set(JSON.parse(localStorage.atlasDone||'[]'));recent=localStorage.atlasRecent||''}catch{}
const pathArt=k=>k==='letter'?'#lesson-letter':'#read-'+k
const ordered=[]
groupsArt.forEach(([title,pic,keys],i)=>{keys.forEach((v,j)=>{
 const key=typeof v==='number'?'art'+v:v;keys[j]=key;ordered.push(key)
 const meta=info[key]||[null,title,shorts[v].title];meta[0]=String(i+1).padStart(2,'0')+'.'+String(j+1).padStart(2,'0');info[key]=meta
 if(typeof v==='number')stories[key]=shorts[v].html
})})
function shelf(){
 let q=norm05($('#scan').value.trim())
 $('#favorites').textContent='Избранное · '+pins.size
 $('#favorites').setAttribute('aria-pressed',only)
 $('#outline').innerHTML=groupsArt.map(([title,pic,keys],i)=>{
 const entries=keys.filter(k=>(!only||pins.has(k))&&norm05(title+' '+info[k].join(' ')+' '+(k==='letter'?page.textContent:stories[k].replace(/<[^>]*>/g,' '))).includes(q))
 if(!entries.length)return ''
 return '<details '+(q||only||opened===i?'open':'')+' data-i="'+i+'"><summary><img alt="" src="plate'+[0,24,4,7,12,16,23,39,35][i]+'.webp"><div><small>Тема '+String(i+1).padStart(2,'0')+' · '+keys.filter(k=>done.has(k)).length+' из '+keys.length+'</small>'+title+'</div></summary>'+entries.map(k=>'<a href="'+pathArt(k)+'"><span>'+info[k][0]+'</span>'+info[k][2]+(done.has(k)?' ✓':'')+'</a>').join('')+'</details>'
 }).join('')||'<p>'+(only&&!pins.size?'Откройте урок и нажмите «В избранное». Закладки хранятся в этом браузере.':'Совпадений нет. Измените запрос или отключите фильтр.')+'</p>'
 $('#outline').querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open)opened=+d.dataset.i})
 $('#resume').hidden=!ordered.includes(recent)
 if(ordered.includes(recent)){$('#resume').href=pathArt(recent);$('#resume').textContent='Последний урок · '+info[recent][2]+' →'}
}
function remember(k){
 recent=k;opened=groupsArt.findIndex(g=>g[2].includes(k));try{localStorage.atlasRecent=k}catch{}
 const target=k==='letter'?$('#return-end'):$('#next')
 let b=$('#completed');if(!b){b=document.createElement('button');b.className='done';b.id='completed'}
 target.before(b)
 const update=()=>{b.setAttribute('aria-pressed',done.has(k));b.textContent=done.has(k)?'✓ Урок пройден':'Отметить как пройденный'}
 b.onclick=()=>{if(done.has(k))done.delete(k);else done.add(k);try{localStorage.atlasDone=JSON.stringify([...done])}catch{}update();shelf()}
 update();shelf()
}
$('#favorites').onclick=()=>{only=!only;shelf()}
$('#scan').oninput=shelf
function pin(k,b){
 const draw=()=>{b.setAttribute('aria-pressed',pins.has(k));b.textContent=pins.has(k)?'✓ В избранном':'+ В избранное'}
 draw();b.onclick=()=>{if(pins.has(k))pins.delete(k);else pins.add(k);draw();shelf();try{localStorage.atlasPins=JSON.stringify([...pins])}catch{b.textContent+=' · до закрытия'}}
}
pin('letter',$('#save-letter'))
function widget(k){
 let w=document.createElement('div');w.className='interactive'
 if(k==='air'){
 w.innerHTML='<b>Одна линия, два прохода</b><canvas width="980" height="245"></canvas><label>Ширина пятна<input type="range" min="10" max="60" value="28"></label><label>Замедление в центре<input type="range" min="0" max="10" value="6"></label>Сверху движение равномерное. Внизу рука задерживается в середине. Учебная схема накопления цвета без привязки к соплу и давлению.'
 w.oninput=()=>{let c=w.querySelector('canvas').getContext('2d'),[r,s]=[...w.querySelectorAll('input')].map(e=>+e.value)
 c.fillStyle='#e7e8e4';c.fillRect(0,0,980,245)
 for(let y of [62,183])for(let x=80;x<=900;x+=2){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(9,65,123,'+(1.6/r*(1+(y>100?s:0)*Math.exp(-(((x-490)/80)**2))))+')');g.addColorStop(1,'rgba(9,65,123,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}}
 }else if(k==='color'){
 w.innerHTML='<b>Сравните два пути высветления</b><div class="samples"></div><div class="samples"></div><label>Степень высветления<input type="range" min="10" max="100" value="75"></label>Верхний ряд идёт к белому, нижний — к тёплому жёлто-оранжевому. Это интерполяция экранных цветов sRGB. У реальных пигментов результат проверьте на выкраске.'
 w.oninput=()=>w.querySelectorAll('.samples').forEach((row,i)=>{row.innerHTML='';for(let j=0;j<6;j++){const v=j*w.querySelector('input').value/500;let el=document.createElement('span');el.style.background='rgb('+[174,29,25].map((n,t)=>Math.round(n+((i?[255,192,62][t]:255)-n)*v)).join(',')+')';row.append(el)}})
 }else if(k==='surface'){
 w.innerHTML='<b>Что изменится, если переставить лампу?</b><canvas width="820" height="320" aria-label="Слева полоса на плоскости, справа выпуклый валик"></canvas><label>Свет слева ↔ справа<input type="range" min="-75" max="75" value="-55"></label>Слева полоса пигмента, справа выпуклый валик. Переведите ползунок через центр и проследите за светлым краем валика. Условная матовая поверхность без бликов и падающих теней.'
 w.oninput=()=>{let c=w.querySelector('canvas').getContext('2d'),im=c.createImageData(820,320),a=+w.querySelector('input').value*Math.PI/180
 for(let y=0;y<320;y++)for(let x=0;x<820;x++){let d=(x%410-195-47*Math.sin(y/110))/23,g=Math.exp(-d*d),m=x<410?0:d*g*1.6,v=(.28+.72*Math.max(0,(Math.cos(a)+m*Math.sin(a))/Math.hypot(1,m)))*(x<410?1-.36*g:1);im.data.set(Math.abs(x-410)<4?[255,255,255,255]:[146*v,211*v,193*v,255],4*(x+y*820))}
 c.putImageData(im,0,0)}
 }else if(k==='design'){
 w.innerHTML='<b>Проверка посадки по замерам, мм</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0">'+['Ширина гнезда','Ширина вставки','Слой на стенке гнезда','Слой на боку вставки'].map(n=>'<label>'+n+'<input style="width:100%;border-radius:8px;padding:8px" inputmode="decimal" placeholder="мм"></label>').join('')+'</div><div role="status"></div><p>Введите ширины после подготовки до нанесения покрытия в одном сечении и суммарный прирост на каждой отдельной стороне от всех слоёв. Если покрытия нет, введите 0. Расчёт предполагает симметрию, равномерный слой и центрирование. Углы и глубину проверьте отдельно.</p>'
 w.oninput=()=>{const [a,b,c,d]=[...w.querySelectorAll('input')].map(e=>/^\d+([.,]\d+)?$/.test(e.value.trim())?Number(e.value.replace(',','.')):NaN),g=a-b-2*(c+d),fmt=n=>n.toLocaleString('ru',{maximumFractionDigits:6})
 w.querySelector('[role=status]').textContent=!(a>0&&b>0&&Number.isFinite(g))?'Для расчёта заполните все поля. Ширины должны быть положительными.':Math.abs(g)<1e-8?'Расчётный зазор равен нулю. Запаса на сборку нет.':g<0?'Натяг '+fmt(-g)+' мм. Для свободной посадки места не хватает.':'Зазор после покрытия '+fmt(g)+' мм, на сторону '+fmt(g/2)+' мм.'}
 }else return
 $('#copy h2').before(w);w.oninput()
}
function openRead(){
 document.getElementById('zoomArt')?.close()
 const k=location.hash.slice(6),yes=location.hash.startsWith('#read-')&&Object.hasOwn(stories,k)
 const prev=!$('#read').hidden
 $('#read').hidden=!yes;$('#progress').hidden=!yes
 if(!yes){if(!page.hidden)remember('letter');$('#copy').replaceChildren();if(page.hidden){$('#home').hidden=false;document.title=homeTitle;if(prev){let el=document.getElementById(location.hash.slice(1));if(el){el.scrollIntoView();if(el.id==='catalog')$('#query').focus({preventScroll:true})}else scrollTo(0,0)}}return}
 $('#home').hidden=true
 const [n,t,h,alt]=info[k];document.title=h+' — Атлас 3D'
 $('#read .label').textContent=n+'   /   '+t
 $('#read h1').textContent=h
 $('#copy').innerHTML=stories[k]
 if(k==='light')mountLight($('#lab'))
 else if(k==='photo')photoLab($('#photolab'))
 else if(k.startsWith('art')){const i=+k.slice(3);if([0,5,11,12,24,25,28,30,31].includes(i))sketch(i);showPlate(i)}
 else showPlate({air:36,color:37,surface:38,design:39}[k])
 widget(k);pin(k,$('#pin'))
 remember(k);let next=ordered[(ordered.indexOf(k)+1)%ordered.length];$('#next').href=next==='letter'?'#lesson-letter':'#read-'+next;$('#next').textContent='Дальше · '+info[next][2]+' →'
 $('#read h1').focus({preventScroll:true});scrollTo(0,0);$('#progress').style.width='0%'
}
$('#find').href='#books';$('#find').onclick=()=>requestAnimationFrame(()=>$('#scan').focus())
document.addEventListener('scroll',()=>$('#progress').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%')
window.addEventListener('hashchange',openRead)
shelf();openRead()
