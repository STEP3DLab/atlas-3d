function photoLab(host){
 host.innerHTML=`<div class="interactive"><b>Разберите свет на своём снимке</b>
 <p>Поставьте однотонную модель под одну лампу. Снимите её на спокойном фоне. Выберите снимок или попробуйте на нашем рельефе.</p>
 <label>Фото модели<input type="file" accept="image/jpeg,image/png,image/webp"></label>
 <div class="modes"><button aria-pressed="false">Фото</button><button aria-pressed="false">Без цвета</button><button aria-pressed="true">Три тона</button><button aria-pressed="false">Свет</button></div>
 <canvas aria-label="Учебная тональная карта фотографии"></canvas>
 <label>Граница тени <output></output><input type="range" min="1" max="253" value="106"></label>
 <label>Граница света <output></output><input type="range" min="2" max="254" value="186"></label>
 <div class="modes"><button id="restart">Вернуть пример</button><button id="download">Скачать PNG</button></div>
 <p role="status"></p><small>Снимок остаётся в браузере. В карту попадают фон, цвет предмета и блики. Пороги задают уровни экранного серого от 0 до 255.</small></div>`
 const c=host.querySelector('canvas'),ctx=c.getContext('2d',{willReadFrequently:true}),[file,lo,hi]=host.querySelectorAll('input'),status=host.querySelector('[role=status]'),buttons=[...host.querySelectorAll('button')].slice(0,4)
 let mode=2,src,version=0,light
 const lut=Array.from({length:256},(_,i)=>i<11?i/3294.6:((i/255+.055)/1.055)**2.4)
 function draw(){
  host.querySelectorAll('output').forEach((el,i)=>el.value=[lo,hi][i].value)
  if(!src)return
  if(!mode)return ctx.putImageData(src,0,0)
  const dest=ctx.createImageData(c.width,c.height),a=dest.data,b=+lo.value,h=+hi.value
  for(let i=0,j=0;i<a.length;i+=4,j++){
   const l=light[j],v=mode===1?l:l>=h?248:mode===3?47:l<b?42:145
   a[i]=v;a[i+1]=mode===3&&l>=h?111:v;a[i+2]=mode===3&&l>=h?56:v;a[i+3]=255
  }ctx.putImageData(dest,0,0)
 }
 function select(i){mode=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));draw()}
 buttons.forEach((b,i)=>b.onclick=()=>select(i))
 lo.oninput=()=>{if(+lo.value>=+hi.value)hi.value=+lo.value+1;select(mode<2?2:mode)}
 hi.oninput=()=>{if(+hi.value<=+lo.value)lo.value=hi.value-1;select(mode<2?2:mode)}
 async function loadPhoto(f){
  const n=++version,img=new Image(),url=f?URL.createObjectURL(f):'light.webp'
  try{
   img.src=url;await img.decode();if(n!==version)return
   const scale=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight))
   c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale))
   ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
   src=ctx.getImageData(0,0,c.width,c.height);let a=src.data;light=new Uint8ClampedArray(a.length/4)
   for(let i=0;i<a.length;i+=4){const y=.2126*lut[a[i]]+.7152*lut[a[i+1]]+.0722*lut[a[i+2]];light[i/4]=255*(y<.0031308?12.92*y:1.055*y**(1/2.4)-.055)}
   lo.value=106;hi.value=186;select(2);status.textContent=f?'Ваш снимок · обработан локально':'Рельеф · учебная визуализация «Атласа 3D»'
  }catch{status.textContent='Не удалось открыть снимок. Выберите JPEG, PNG или WebP.'}finally{if(f)URL.revokeObjectURL(url)}
 }
 file.onchange=()=>{let f=file.files[0];if(!f)return;if(!['image/jpeg','image/webp','image/png'].includes(f.type)||f.size>25e6){status.textContent='Выберите JPEG, PNG или WebP до 25 МБ.';return}loadPhoto(f)}
 host.querySelector('#restart').onclick=()=>{file.value='';loadPhoto()}
 host.querySelector('#download').onclick=()=>{if(!src)return;const a=document.createElement('a');a.href=c.toDataURL();a.download='Atlas3D-tones.png';a.click()}
 loadPhoto()
}
