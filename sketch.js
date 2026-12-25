function sketch(i){
 const h=$('#copy h2'),frame=document.createElement('figure');frame.className='sketch'
 function line(x,y,a,b,c='#664733',w=3){return '<path d="M'+x+' '+y+' L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+w+'"/>'}
 function dot(x,y,r,c){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 let s='',desc=''
 if([0,3,27,34].includes(i)){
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
