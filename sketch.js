function sketch(i){
 const h=$('#copy h2'),frame=document.createElement('figure');frame.className='sketch'
 function line(x,y,a,b,c='#664733',w=3){return '<path d="M'+x+' '+y+' L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+w+'"/>'}
 function dot(x,y,r,c){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 let s='',desc=''
 if([11,28,0].includes(i)){
  const w=document.createElement('div');w.className='interactive'
  const rgb=i===11,gray=i===28
  w.innerHTML='<b>'+(rgb?'Сложение каналов и обычный слой':gray?'Одинаковый серый':'Как меняется доминанта')+'</b><div style="display:flex;height:150px;margin:12px 0;border-radius:12px;overflow:hidden"></div><label>'+(rgb?'Вклад красного':gray?'Разница фонов':'Размер акцента')+'<input type="range" min="0" max="100" value="65"></label><div role="status"></div>'
  const field=w.querySelector('div'),input=w.querySelector('input')
  w.oninput=()=>{
   const v=+input.value,t=Math.round(v*2.55)
   field.replaceChildren()
   for(let j=0;j<(rgb||gray?2:6);j++){
    const block=document.createElement('div');block.style.cssText='display:grid;place-items:center;flex:1;min-width:0'
    block.style.background=rgb?'rgb('+t+','+(j?255-t:255)+',0)':gray?'hsl(0 0% '+(50+(j?1:-1)*v*.5)+'%)':'#ede7dd'
    if(!rgb){const disk=document.createElement('span');disk.style.cssText='width:'+(gray?36:j===2?15+.8*v:43)+'%;max-width:85px;aspect-ratio:1;border-radius:50%;background:'+(gray?'#888':j===2?'#cf4819':'#4a5457');block.append(disk)}
    field.append(block)
   }
   w.querySelector('[role=status]').textContent=rgb?'Слева сумма кодов RGB ('+t+', 255, 0). Справа красный слой на зелёном ('+t+', '+(255-t)+', 0).':gray?'Оба круга имеют цвет #888888. Сведите разницу фонов к нулю.':'Уменьшите оранжевый круг. В какой момент размер соседних кругов перевесит цветовой акцент?'
  };w.oninput();h.before(w);return
 }
 if([3,27,34].includes(i)){
  s=repeat(8,j=>dot(60+j*84,116, j===2?50:20, j===2?'#d94416':'#525959'))
  desc='Какое пятно первым притягивает взгляд? Сравните размер, цвет и расстояние между элементами.'
 }else if([28,8,7,10,9,11].includes(i)){
  s=['#253744','#f7dda4','#c75132','#95abb4'].map((c,j)=>'<rect x="'+j*180+'" width="180" height="230" fill="'+c+'"/>'+dot(90+j*180,115,40,'#8e8e8e')).join('')
  desc='Цвет всех четырёх кругов одинаков. Перекройте фон листом с отверстием и сравните.'
 }else if([24,29].includes(i)){
  s=repeat(7,j=>line(j*140-60,230,398,80,'#ad957d',2))+repeat(6,j=>line(0,80+145*Math.pow(.6,j),720,80+145*Math.pow(.6,j),'#b19e88',2))+line(0,80,720,80,'#212828')+dot(398,80,7,'#c54f18')
  desc='Линии пола уходят в одну точку на горизонте. Промежутки между поперечными линиями сокращаются.'
 }else if([25,31,20].includes(i)){
  s=repeat(3,j=>{let x=133+j*225,r=10+16*j;return '<path d="M'+(x-83)+' 63v100a83 '+r+' 0 0 0 166 0v-100" fill="#cca57f" stroke="#67472f" stroke-width="3"/><ellipse cx="'+x+'" cy="63" rx="83" ry="'+r+'" fill="#fff6e8" stroke="#67472f" stroke-width="3"/>'+line(x,7,x,220,'#c7491a',2)})
  desc='Три условных ракурса цилиндра. Сравните раскрытие верхнего эллипса при одинаковой ширине.'
 }else if([4,5,6,18,19,23,32].includes(i)){
  s='<defs><radialGradient id="ball" cx=".28" cy=".26" r=".75"><stop stop-color="#ffebce"/><stop offset=".54" stop-color="#c88a5f"/><stop offset="1" stop-color="#503428"/></radialGradient></defs>'+repeat(3,j=>dot(126+234*j,110,87,'url(#ball)'))+dot(332,74,16,'#fff7ee')+line(552,60,552,116,'#fff7ee',12)
  desc='Одинаковая основная форма с разными светлыми акцентами. Сравните, как меняется впечатление от материала.'
 }else if([12,14,15,30,13].includes(i)){
  s=repeat(3,j=>repeat(36,n=>line(55+220*j+n*4.6,163+Math.cos(n*.22)*14,84+220*j+n*4.6,58+Math.sin(n*.27)*11,'rgba(39,92,98,'+(j===0?.85:j===1?.06+.9*Math.sin(n/36*Math.PI):.52)+')',j===2?1+n%4:6)))
  desc='Сравните сплошной край, плавное затухание плотности и прерывистый след. Это схема, а не физическая симуляция кисти.'
 }else return
 frame.innerHTML='<svg role="img" aria-label="'+desc+'" viewBox="0 0 720 230"><rect width="720" height="230" fill="#efe9e1"/>'+s+'</svg><figcaption>Схема «Атласа 3D». '+desc+'</figcaption>';h.before(frame)
}
