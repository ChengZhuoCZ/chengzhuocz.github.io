/* A fivefold wave study. The profiles are illustrative, not computed eigenfunctions. */
(() => {
  const canvas=document.getElementById('surface');
  if (!canvas) return;
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  const {cos,sin,exp,sqrt,atan2,PI}=Math,
    clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v)),
    W=900, H=560, M=328, N=216, count=(M+1)*(N+1);
  const radial=new Float32Array(count), lobes=new Float32Array(count),
    drift=new Float32Array(count), quadrature=new Float32Array(count), fade=new Float32Array(count),
    h=new Float32Array(count);
  let mix=.87, angle=-.22, tilt=.40, phase=0;
  // Each fixed depth is a whole profile. Only the phase coefficients change on drag.
  for(let v=0,k=0;v<=N;v++){
    const y=2.4*(2*v/N-1);
    for(let u=0;u<=M;u++,k++){
      const x=2.5*(2*u/M-1), r=sqrt(x*x+y*y), t=atan2(y,x);
      const e=exp(-r*r/2.85);
      radial[k]=e*.89*cos(2.97*r);
      const a=.65*e*r*sin(2.55*r)*(1-exp(-r*r*2.6));
      lobes[k]=a*cos(5*t);
      quadrature[k]=a*sin(5*t);
      drift[k]=e*sin(3.22*r)*Math.min(1,r*2);
      fade[k]=clamp((2.55-r)*1.85)*clamp((2.46-Math.abs(y))*3)*clamp((2.5-Math.abs(x))*3);
    }
  }
  let lastWidth=0;
  function resize(){
    const cw=canvas.getBoundingClientRect().width;
    if(!cw) return;
    const width=Math.round(Math.min(1960,Math.max(850,cw*Math.max(1.5,window.devicePixelRatio||1))));
    if(width===lastWidth)return;
    lastWidth=width;
    canvas.width=width;canvas.height=Math.round(width*H/W);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    paint();
  }
  function paint(){
    const cp=cos(phase), sp=sin(phase), ca=cos(5*angle)*mix,sa=sin(5*angle)*mix;
    for(let k=0;k<count;k++)h[k]=radial[k]*(.92+.08*cp)+drift[k]*.27*sp+ca*lobes[k]+sa*quadrature[k];
    ctx.clearRect(0,0,W,H);
    ctx.lineJoin='round';
    for(let v=0,k=0;v<=N;v++,k+=M+1){
      const f=v/N, zoom=1+(f-.5)*.22;
      const left=W/2-445*zoom,dx=(W/2-left)*2/M;
      const floor=H*.51+(f-.5)*860*tilt;
      const lift=202*zoom*Math.sqrt(1-tilt*tilt);
      const color=ctx.createLinearGradient(left,0,W-left,0);
      ctx.beginPath();
      for(let u=0;u<=M;u++){
        const j=k+u, x=left+dx*u,y=floor-h[j]*lift+(.5-u/M)*116;
        if(!u)ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
        if(u%4)continue;
        const zx=(h[j+1]||0)-h[j],zy=(h[j+M+1]||0)-h[j];
        const nx=zx*65,ny=zy*32;
        const diffuse=clamp((.43*nx+.64*ny+.68)/sqrt(nx*nx+ny*ny+1));
        const a=fade[j]*clamp(.34+.52*diffuse+.10*h[j]+.10*f);
        const p=clamp(u/M*1.32-.16+h[j]*.29+(f-.5)*.25);
        const spec=clamp(.85*diffuse+h[j]*.52);
        const red=46+p*62+78*spec,green=177-131*p+62*spec,blue=255;
        color.addColorStop(u/M,'rgba('+Math.round(red)+','+Math.round(green)+','+blue+','+a.toFixed(3)+')');
      }
      ctx.globalCompositeOperation='lighter';
      ctx.lineWidth=1.08+f*.38;ctx.strokeStyle=color;
      ctx.stroke();
      ctx.lineTo(W-left,H);ctx.lineTo(left,H);ctx.closePath();
      ctx.globalCompositeOperation='destination-out';
      ctx.fillStyle='rgba(0,0,0,.195)';ctx.fill();
    }
    ctx.globalCompositeOperation='source-over';
  }
  const byId=id=>document.getElementById(id);
  const visual=byId('visual'), play=byId('run'), slider=byId('mix'), toggle=byId('switch');
  if(!visual){resize();return}
  let frame=0, running=false, last=0, visible=true, drag=null;
  visual.dataset.mode="surface";
  visual.querySelector('.tools').hidden=false;
  function invalidate(){
    if(!frame&&visible&&!document.hidden&&visual.dataset.mode==='surface'){
      frame=requestAnimationFrame(draw);
    }
  }
  function draw(now){
    frame=0;
    if (!visible||document.hidden||visual.dataset.mode!=='surface')return;
    const dt=last?Math.min(.1,(now-last)/1000):0;
    if(running && last && dt<1/24){invalidate();return}
    if(running){phase+=dt*.6;angle+=dt*.075;last=now}
    paint();
    if(running)invalidate();
  }
  function animate(on){
    running=on;last=0;
    play.setAttribute('aria-pressed',String(on));
    play.title=on?play.dataset.stop:play.dataset.start;
    play.setAttribute('aria-label',play.title);
    invalidate();
  }
  function update(){
    mix=Number(slider.value)/100;
    slider.style.setProperty('--val',slider.value+'%');
    invalidate();
  }
  function reset(){
    animate(false);angle=-.22;tilt=.40;phase=0;slider.value=87;update();
  }
  play.addEventListener('click',()=>animate(!running));
  slider.addEventListener('input',update);
  toggle.addEventListener('click',()=>{
    if(visual.dataset.mode==='surface'){
      animate(false);visual.dataset.mode='pentagons';
    }else{
      visual.dataset.mode='surface';resize();invalidate();
    }
  });
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    animate(false);
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,angle,tilt,width:canvas.clientWidth};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    angle=drag.angle+(e.clientX-drag.x)*3.25/drag.width;
    tilt=clamp(drag.tilt+(e.clientY-drag.y)/drag.width,.21,.505);
    invalidate();
  });
  canvas.addEventListener('lostpointercapture',()=>drag=null);
  canvas.addEventListener('dblclick',reset);
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home',' '].includes(e.key))return;
    e.preventDefault();
    if(e.key==='Home'){reset();return}
    if(e.key===' '){animate(!running);return}
    animate(false);
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')angle+=e.key==='ArrowLeft'?-.058:.058;
    else tilt=clamp(tilt+(e.key==='ArrowDown'?.025:-.025),.21,.505);
    invalidate();
  });
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;last=0;
    if(visible&&running)invalidate();
  }).observe(visual);
  document.addEventListener('visibilitychange',()=>{last=0;if(running)invalidate()});
  resize();
  if('ResizeObserver' in window)new ResizeObserver(()=>requestAnimationFrame(resize)).observe(visual.querySelector('.stage'));
  else addEventListener('resize',resize);
})();
