/* Атлас 3D · Локальная программная растеризация трёх параметрических поверхностей */
window.mountLight = function mountLight(container) {
  const box=document.createElement('div');
  box.className='a3lum';
  box.innerHTML=`
<style>
.a3lum{color:#262521;font:inherit;line-height:1.45;--lit:#b0360e;container-type:inline-size}
.a3lum *{box-sizing:border-box}
.a3lum .lgrid{display:grid;grid-template-columns:1.5fr 1fr;gap:20px;align-items:center}
.a3lum .lscene{isolation:isolate;position:relative;background:linear-gradient(142deg,#f9f8f6,#eeece8);border-radius:18px;overflow:hidden}
.a3lum .lscene canvas{position:relative;display:block;width:100%;height:auto;cursor:crosshair;outline-offset:-4px;touch-action:pan-y}
.a3lum .lscene:before{content:'';position:absolute;inset:79% 21% 1%;background:radial-gradient(closest-side,rgba(74,49,32,.26),transparent);transform:translateX(var(--offset,0%))}
.a3lum .lscene small{display:block;color:#57554c;font-size:12px;line-height:1.3;text-align:center;padding:0 10px 12px}
.a3lum .lcontrol{display:grid;gap:16px;min-width:0}
.a3lum .lcontrol>div{display:grid;gap:6px}
.a3lum .lcontrol label,.a3lum .lcontrol b{display:flex;justify-content:space-between;font-size:14px;color:#292724;font-weight:600;letter-spacing:normal}
.a3lum output{font-variant-numeric:tabular-nums;color:var(--lit);font-weight:600}
.a3lum .lcontrol input{width:100%;height:24px;padding:0;margin:0;accent-color:#d94919;cursor:pointer;appearance:auto}
.a3lum .lrow{display:flex;flex-wrap:wrap;gap:4px}
.a3lum button{appearance:none;display:inline-flex;align-items:center;justify-content:center;flex:1 0 auto;width:auto;line-height:1.3;font-family:inherit;font-weight:500;letter-spacing:normal;text-transform:none;font-size:13px;border:1px solid #dedcd5;background:white;color:#36332e;border-radius:10px;padding:9px 10px;margin:0;box-shadow:none;cursor:pointer}
.a3lum button:hover{border-color:#d94919}
.a3lum button[aria-pressed=true]{background:#252422;color:white;border-color:#252422}
.a3lum :focus-visible{outline:3px solid #d94919;outline-offset:2px}
.a3lum .ltext{display:grid;gap:5px;margin:15px 0 0;padding:14px 16px;border:1px solid #e6e2db;border-radius:14px;background:white;font-size:15px}
.a3lum .ltext strong{display:flex;align-items:center;gap:9px;color:#252422;font-size:16px}
.a3lum i{display:inline-block;width:15px;height:15px;border-radius:50%;box-shadow:inset 0 0 0 1px #0002;flex:none}
.a3lum .llegend{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;font-size:12px;color:#47433f;margin-top:12px}
.a3lum .llegend span{display:inline-flex;align-items:center;gap:5px}
.a3lum .lnote{margin-top:10px;color:#66615b;font-size:13px}
@container(max-width:625px){.a3lum .lgrid{grid-template-columns:1fr;gap:12px}.a3lum .lcontrol{grid-template-columns:1fr 1fr;gap:10px 18px}.a3lum .lcontrol>div:nth-child(-n+2){grid-column:1/-1}.a3lum .lcontrol label{flex-wrap:wrap;gap:2px}.a3lum .lcontrol b{display:none}.a3lum .lscene canvas{max-width:440px;margin:auto}}
</style>
<div class="lgrid">
  <div class="lscene"><canvas tabindex="0" role="application" aria-label="Выберите участок модели касанием или стрелками. Ответ под моделью."></canvas><small>Выберите точку на модели касанием или стрелками</small></div>
  <div class="lcontrol">
    <div><b>Форма</b><div class="lrow" role="group" aria-label="Форма"><button>Шар</button><button>Цилиндр</button><button>Рельеф</button></div></div>
    <div><b>Отображение</b><div class="lrow" role="group" aria-label="Отображение"><button>Модель</button><button>Карта зон</button></div></div>
    <div><label>Направление <output></output></label><input aria-label="Направление света от левого края к правому" type="range" min="-90" max="90" value="-42"></div>
    <div><label>Высота <output></output></label><input aria-label="Высота света над горизонтом" type="range" min="0" max="90" value="44"></div>
  </div>
</div>
<div class="llegend"></div>
<div class="ltext" role="status" aria-live="polite" aria-atomic="true"><strong><i></i><span></span></strong><div></div></div>
<div class="lnote">Учебная визуализация с одним источником. Направление 0° — перед моделью, высота 90° — строго сверху. Карта условно делит плавные переходы на четыре тона. Блик зависит от положения глаза и блеска поверхности, поэтому на карте он не выделен.</div>`;
  container.replaceChildren(box);
  const el=q=>box.querySelector(q), all=q=>[...box.querySelectorAll(q)];
  const cv=el('canvas'), ctx=cv.getContext('2d'), [az,alt]=all('input'), values=all('output');
  const W=cv.width=740,H=cv.height=600,R=263,N=W*H,SW=430;
  const {sin,cos,PI,hypot,max,min}=Math;
  const zones=[
    [[91,55,47],'Тень','Оставьте тёмную основу. Сравните с соседним выступом. Если граница тени идёт по округлой поверхности, смягчите её переходным тоном.'],
    [[170,93,47],'Полутон','Сохраните основной цвет. Растяните переход к освещённому участку, постепенно уменьшая долю светлого оттенка к тени.'],
    [[228,153,72],'Свет','Наметьте широкое высветление. Ведите его по форме, постепенно сводя к основному цвету. Оставьте место для более узкого светлого участка.'],
    [[255,224,157],'Сильный свет','Участок почти прямо обращён к источнику. Здесь можно усилить светлый тон. Самый яркий акцент оставьте лишь на части этого пятна.']
  ];
  el('.llegend').innerHTML=zones.map(([color,name])=>'<span><i style="background:rgb('+color+')"></i>'+name+'</span>').join('');
  const image=ctx.createImageData(W,H),pix=image.data,depth=new Float32Array(N),norm=new Float32Array(N*3),shadow=new Float32Array(SW*SW),zone=new Uint8Array(N);
  let shape=2,mode=0,px,py,points,indices,project,tilt,frame;
  function geometry(){
    const n=shape===2?320:152,m=shape===1?22:128;
    points=[];indices=[];project=[];
    tilt=[.3,.34,.83][shape];
    const c=cos(tilt),s=sin(tilt);
    function pos(u,t){
      let r,y;
      if(shape===0){r=.92*cos((t-.5)*PI);y=.92*sin((t-.5)*PI)}
      if(shape===1){
        const k=Math.round(m*t), a=PI*.5*(k<=10?(k-10)/9:(k-12)/9);
        r=(k===0||k===m)?0:.635+.055*cos(a);
        y=(k===0||k===m)?(k?1:-1)*.745:(k<=10?-.69:.69)+.055*sin(a);
      }
      if(shape===2){
        const v=2*PI*t,h=.309*(1+.162*cos(14*u+3*v));
        r=.649+h*cos(v);y=h*sin(v);
      }
      const z=r*cos(u);return [r*sin(u),y*c-z*s,y*s+z*c];
    }
    for(let i=0;i<n;i++)for(let j=0;j<=m;j++){
      const u=i*2*PI/n,t=j/m,[x,y,z]=pos(u,t);
      let nx,ny,nz;
      if(shape===0){nx=x;ny=y;nz=z}
      if(shape===1){
        const a=PI*.5*(j<=10?(max(j,1)-10)/9:(min(j,21)-12)/9);
        nx=sin(u)*cos(a);ny=sin(a)*c-cos(u)*cos(a)*s;nz=sin(a)*s+cos(u)*cos(a)*c;
      }
      if(shape===2){
        const e=.00001,[a,b,d]=pos(u+e,t),[f,g,h]=pos(u,t+e);
        nx=(b-y)*(h-z)-(d-z)*(g-y);ny=(d-z)*(f-x)-(a-x)*(h-z);nz=(a-x)*(g-y)-(b-y)*(f-x);
      }
      const len=hypot(nx,ny,nz);
      points.push([x,y,z,nx/len,ny/len,nz/len]);project.push([W/2+x*R,H/2-y*R,z]);
      if(j<m){
        const a=i*(m+1)+j,b=((i+1)%n)*(m+1)+j;
        indices.push(a,b,a+1,b,b+1,a+1);
      }
    }
    raster(project,depth,W,H,true);
    px=Math.round(W/2-R*[.34,.3,.47][shape]);py=Math.round(H/2-R*[.45,.42,.38][shape]);
  }
  function raster(v,buf,w,h,visible){
    buf.fill(-10);
    for(let k=0;k<indices.length;k+=3){
      const ia=indices[k],ib=indices[k+1],ic=indices[k+2],a=v[ia],b=v[ib],c=v[ic];
      const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;
      if(Math.abs(det)<1e-8)continue;
      const x0=max(0,Math.ceil(min(a[0],b[0],c[0]))),x1=min(w-1,Math.floor(max(a[0],b[0],c[0]))),y0=max(0,Math.ceil(min(a[1],b[1],c[1]))),y1=min(h-1,Math.floor(max(a[1],b[1],c[1])));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const s=((x-a[0])*ey-(y-a[1])*ex)/det,t=(dx*(y-a[1])-dy*(x-a[0]))/det,u=1-s-t;
        if(s<-.00001||t<-.00001||u<-.00001)continue;
        const z=u*a[2]+s*b[2]+t*c[2],i=y*w+x;
        if(z<=buf[i])continue;
        buf[i]=z;
        if(visible)for(let l=0;l<3;l++)norm[i*3+l]=u*points[ia][3+l]+s*points[ib][3+l]+t*points[ic][3+l];
      }
    }
  }
  function render(){
    const a=az.value*PI/180,b=alt.value*PI/180,c=cos(tilt),s=sin(tilt);
    const lx=sin(a)*cos(b),ly=sin(b)*c-cos(a)*cos(b)*s,lz=sin(b)*s+cos(a)*cos(b)*c;
    const rx=cos(a),ry=sin(a)*s,rz=-sin(a)*c,ux=ly*rz-lz*ry,uy=lz*rx-lx*rz,uz=lx*ry-ly*rx;
    const S=SW*.45,T=SW/2,il=1/hypot(lx,ly,1+lz);
    if(shape===2){
      for(let i=0;i<points.length;i++){
        const p=points[i],v=project[i];v[0]=T+S*(rx*p[0]+ry*p[1]+rz*p[2]);v[1]=T+S*(ux*p[0]+uy*p[1]+uz*p[2]);v[2]=lx*p[0]+ly*p[1]+lz*p[2];
      }
      raster(project,shadow,SW,SW,false);
    }
    pix.fill(0);
    for(let i=0;i<N;i++){
      const z=depth[i];if(z< -2)continue;
      const nx=norm[3*i],ny=norm[3*i+1],nz=norm[3*i+2],x=(i%W-W/2)/R,y=(H/2-((i/W)|0))/R;
      const d=max(0,nx*lx+ny*ly+nz*lz);
      let vis=1;
      if(shape===2&&d>0){
        const j=(T+S*(rx*x+ry*y+rz*z)+.5)|0,k=(T+S*(ux*x+uy*y+uz*z)+.5)|0,q=k*SW+j;
        const l=lx*x+ly*y+lz*z+.008+.006/max(.15,d);
        vis=((shadow[q]<l)*2+(shadow[q+1]<l)+(shadow[q-1]<l)+(shadow[q+SW]<l)+(shadow[q-SW]<l))/6;
      }
      const tone=d*vis,id=tone<.06?0:tone<.42?1:tone<.8?2:3;
      zone[i]=id;
      if(mode){
        const rgb=zones[id][0];pix[i*4]=rgb[0];pix[i*4+1]=rgb[1];pix[i*4+2]=rgb[2];
      }else{
        const up=ny*c+nz*s,hemi=(1+up)*.5;
        const ao=shape===2?min(1,.31+1.25*hypot(x,z*c-y*s)):1;
        const shine=vis*Math.pow(max(0,(nx*lx+ny*ly+nz*(lz+1))*il),35);
        const rim=Math.pow(max(0,1-nz),3),diff=Math.pow(tone,.71),ambient=(.68+.46*hemi)*ao;
        const grain=(((i*1483)^(i*15731>>5))&31)*.104-1.6;
        pix[i*4]=87*ambient+159*diff+shine*24+rim*37+grain;
        pix[i*4+1]=45*ambient+115*diff+shine*48+rim*25+grain;
        pix[i*4+2]=29*ambient+47*diff+shine*61+rim*22+grain;
      }
      pix[i*4+3]=255;
    }
    el('.lscene').style.setProperty('--offset',(-lx*12)+'%');mark();
  }
  function mark(){
    ctx.putImageData(image,0,0);
    const idx=py*W+px;
    ctx.beginPath();ctx.arc(px,py,12,0,2*PI);ctx.strokeStyle='#282414';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke();
    ctx.fillStyle='white';ctx.beginPath();ctx.arc(px,py,3,0,2*PI);ctx.fill();
    const [color,name,desc]=zones[zone[idx]];
    el('.ltext i').style.background='rgb('+color+')';
    el('.ltext span').textContent=name;
    el('.ltext div').textContent=desc;
  }
  function move(x,y){if(x>=0&&x<W&&y>=0&&y<H&&depth[y*W+x]>-2){px=x;py=y;mark();return true}}
  cv.onclick=e=>{const r=cv.getBoundingClientRect();move(Math.floor((e.clientX-r.left)*W/r.width),Math.floor((e.clientY-r.top)*H/r.height))};
  cv.onkeydown=e=>{
    const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!dir)return;
    e.preventDefault();for(let i=e.shiftKey?2:12;i<W;i++)if(move(px+dir[0]*i,py+dir[1]*i))break;
  };
  function update(){
    values[0].textContent=(az.value>0?'+' : '')+az.value+'°';values[1].textContent=alt.value+'°';
    cancelAnimationFrame(frame);frame=requestAnimationFrame(render);
  }
  all('.lrow').forEach((row,k)=>{
    const buttons=[...row.children],select=i=>buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    select(k?mode:shape);
    buttons.forEach((b,i)=>{b.type='button';b.onclick=()=>{select(i);if(k)mode=i;else if(i!==shape){shape=i;geometry()}update()}});
  });
  az.oninput=alt.oninput=update;geometry();update();
};
