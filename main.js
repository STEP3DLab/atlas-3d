const $=s=>document.querySelector(s), modal=$('dialog'), article=modal.querySelector('article');
const author='<a href="https://www.pbrt.org/">Matt Pharr, Wenzel Jakob, Greg Humphreys</a>';
const refs=[
['Form 4 Design Guide','https://formlabs.com/white-papers/form-4-design-guide/','Formlabs','Обозначения для выступающих и углублённых деталей. Размеры в руководстве относятся к указанным условиям печати.'],
['Working with Radiometric Integrals','https://pbr-book.org/4ed/Radiometry,_Spectra,_and_Color/Working_with_Radiometric_Integrals',author,'Рисунок 4.5 объясняет, как угол падения света влияет на освещённость.'],
['Roughness Using Microfacet Theory','https://pbr-book.org/4ed/Reflection_Models/Roughness_Using_Microfacet_Theory',author,'Схемы микрорельефа и отражения света в главе 9.6.'],
['Rhopoint IQ · руководство по измерению блеска','https://www.rhopointinstruments.com/wp-content/uploads/2022/02/rhopoint-iq-instruction-manual-english-201911-l.pdf#page=34','Rhopoint Instruments','Как выглядит зеркальное отражение и что измеряет прибор. PDF на английском языке.']];
const names={form:$('#lesson-letter h1').textContent,light:'Куда поставить свет',finish:'Как читать блик'};
const link=i=>'<a href="'+refs[i][1]+'">'+refs[i][0]+'</a>';
$('#refs').innerHTML=refs.map((r,i)=>'<div>'+link(i)+'<p>'+r[2]+' · '+r[3]+'</p></div>').join('');
function switches(root,items,index,change){
 const buttons=items.map((title,i)=>{const b=document.createElement('button');b.textContent=title;root.append(b);b.onclick=()=>select(i);return b});
 function select(i){buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));change(i)}select(index)
}
const coatingImages=['matte.webp','satin.webp','gloss.webp'];const coats=['Матовый','Сатин','Глянец'],files=['matte','satin','gloss'];
let coat=2;
function finish(img,i){img.src=coatingImages[i];img.alt='Объёмный узел. Финиш — '+coats[i]}
switches($('#coats'),coats,coat,i=>{coat=i;finish($('#knot'),i)});
let group=0;
function studyLink(key){
 if(!key)return 'Глава в плане';
 const label='Открыть упражнение «'+names[key]+'»';
 return key==='form'?'<a href="#lesson-letter">'+label.replace("упражнение","урок")+'</a>':'<button data-study="'+key+'">'+label+'</button>';
}
function list(){
 const norm=s=>s.toLowerCase().replaceAll('ё','е');
 const q=norm($('#query').value.trim());
 $('#rows').innerHTML=chapters.filter(c=>(!group||group===c[4])&&norm([...c.slice(0,4),names[c[5]]].join(' ')).includes(q)).map(([id,title,goal,tags,g,study])=>
 '<details><summary><span>'+String(id).padStart(2,'0')+'</span>'+title+'</summary><div><p>'+goal+'</p><p>'+tags+'</p>'+({2:'design',3:'surface',5:'color',6:'light',8:'air'}[id]?'<a href="#read-'+({2:'design',3:'surface',5:'color',6:'light',8:'air'}[id])+'">Читать статью →</a> &nbsp; ':'')+(study||![3,5,8].includes(id)?studyLink(study):'')+'</div></details>').join('')||'<p>Совпадений нет. Измените запрос или выберите «Все разделы».</p>'
}
switches($('#filters'),groups,0,i=>{group=i;list()});$('#query').oninput=list;
let searching=false;
$('#find').onclick=()=>{
 searching=!page.hidden;
 if(!searching)$('#query').focus()
};
function sphere(deg){
 const canvas=article.querySelector('canvas'),ctx=canvas.getContext('2d'),n=500,img=ctx.createImageData(n,n),a=deg*Math.PI/180;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 let x=(i-250)/242,y=(j-250)/242,z=1-x*x-y*y;if(z<0)continue;
 let v=Math.sqrt(.055+.945*Math.max(0,.866*(x*Math.sin(a)-y*Math.cos(a))+.5*Math.sqrt(z)));
 img.data.set([250*v,173*v,46*v,255],4*(i+n*j))}
 ctx.putImageData(img,0,0);
 article.querySelector('output').textContent=deg==0?'Сверху':(deg<0?'Слева':'Справа')+' · '+Math.abs(deg)+'° от вертикали'
}
function openStudy(key){

 article.innerHTML='<h2 id="heading">'+names[key]+'</h2>'+({
 light:'<p>Поставьте источник слева. Предскажите, куда сдвинется светлое пятно, если перенести источник вправо.</p><canvas width="500" height="500" aria-label="Матовый шар под направленным светом"></canvas><output></output><input type="range" min="-90" max="90" value="-48" aria-label="Направление света"><p><strong>Самопроверка.</strong> Самый светлый участок движется вслед за лампой. На нём лучи падают почти перпендикулярно поверхности. Там, где свет скользит вдоль формы, получается полутон.</p><p>Это расчёт для матового шара с постоянной слабой подсветкой. Отражения окружающих предметов не моделируются.</p>'+link(1),
 finish:'<p>Следите за верхним изгибом. Цвет основы, геометрия, освещение и камера во всех трёх визуализациях одинаковы.</p><img alt=""><div class="switch"></div><p id="tip"></p><p><strong>Самопроверка.</strong> Где легче различить контур лампы? На глянце. Чем сильнее различаются наклоны микроскопических участков поверхности, тем шире распределяется отражённый свет.</p><p>Это условные варианты блеска без привязки к конкретному лаку.</p>'+link(2)+'<br>'+link(3)
 })[key];
 if(key==='finish')switches(article.querySelector('.switch'),coats,coat,i=>{finish(article.querySelector('img'),i);article.querySelector('#tip').textContent=['На матовой поверхности светлое пятно широкое, с размытым краем.','На сатине видна мягкая светлая полоса вдоль изгиба.','На глянце узкий светлый блик резко выделяется на фоне основного цвета.'][i]});
 if(key==='light'){sphere(-48);article.querySelector('input').oninput=e=>sphere(+e.target.value)}
 modal.showModal();modal.scrollTop=0
}

switches($('#lesson-letter .switch'),['Выступ','Канавка','Вставка'],0,i=>{
 $('#base').setAttribute('d','M25 78H133V'+(i?115:41)+'H227V78H335V144H25Z');
 $('#mark').setAttribute('d',['M133 36h94v5h-94Z','M133 104h94v11h-94Z','M136 78h88v37h-88Z'][i]);
 $('#section-tip').textContent=['Цвет выделяет вершину рельефа. Штрих поднимается выше лицевой плоскости.','Оранжевым показана краска на дне углубления. Верхняя кромка остаётся цветом основы.','Отдельный цветной элемент занимает углубление. Его верх совпадает с плоскостью детали.'][i]});

$('#guide').innerHTML=link(0)+' · '+refs[0][2]+'<p>'+refs[0][3]+'</p>';
const homeTitle=document.title, page=$('#lesson-letter'), back=$('#return');
let origin=null;
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-study]');
 if(button)openStudy(button.dataset.study);
 if(!e.defaultPrevented&&!page.hidden&&e.target.closest('a[href="#"]'))origin=null;
 const entry=e.target.closest('a[href="#lesson-letter"]');
 if(entry&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)origin=entry;
});
function route(){
 const section=document.getElementById(location.hash.slice(1));
 const show=location.hash==='#lesson-letter'||(location.hash.startsWith('#letter-')&&page.contains(section));
 if(!show&&page.hidden)return;
 $('#home').hidden=show;
 page.hidden=!show;
 document.title=show?names.form+' — Атлас 3D':homeTitle;
 if(show){
  const catalog=origin?.closest('#catalog'),book=origin?.closest('#books,#read');
  back.hash=book?'books':catalog?'catalog':'practice';
  back.textContent=book?'← Все статьи':catalog?'← К разделам':'← К практикуму';
  $('#return-end').href=back.href;
  $('#return-end').textContent=back.textContent;
  if(section!==page){
   section.focus({preventScroll:true});
   section.scrollIntoView();
   return;
  }
  page.querySelector('h1').focus({preventScroll:true});
  window.scrollTo(0,0);
  return;
 }
 // Native fragment navigation can run while its target is hidden.
 const hash=location.hash;
 const target=document.getElementById(hash.slice(1));
 if(searching){
  searching=false;
  $('#query').focus({preventScroll:true});
  target?.scrollIntoView();
  return;
 }
 if(origin?.isConnected && (hash===back.hash || !hash)){
  origin.focus({preventScroll:true});
  origin.scrollIntoView({block:'center'});
 }else if(target)target.scrollIntoView();
 else window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
route();

$('footer a').addEventListener('click',e=>{
 if(page.hidden)return;
 e.preventDefault();
 if(location.hash!=='#lesson-letter')history.replaceState(null,'','#lesson-letter');
 page.querySelector('h1').focus({preventScroll:true});
 window.scrollTo(0,0);
});
