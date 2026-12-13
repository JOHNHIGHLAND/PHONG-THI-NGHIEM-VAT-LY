const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=(v,n=2)=>Number(v).toFixed(n);
const state= {
    m:1.5,k:160,c:8,Y:.012,f:2,time:0,z:0,v:0,running:true,impulse:0,drag:null,last:performance.now()
};
const presets= {
    foam: {
        m:1.5,k:90,c:14,Y:.012,f:2
    },
    rubber: {
        m:1.5,k:160,c:8,Y:.012,f:2
    },
    damper: {
        m:1.5,k:240,c:28,Y:.012,f:2
    }
};
function f0() {
    return Math.sqrt(state.k/state.m)/(2*Math.PI)
}
function zeta() {
    return state.c/(2*Math.sqrt(state.m*state.k))
}
function ratio() {
    return state.f/f0()
}
function T() {
    const r=ratio(),z=zeta();
    const den=Math.sqrt((1-r*r)**2+(2*z*r)**2);
    return den?Math.sqrt(1+(2*z*r)**2)/den:1
}
function baseY(t) {
    return state.Y*Math.sin(2*Math.PI*state.f*t)
}
function baseA(t) {
    const w=2*Math.PI*state.f;
    return -state.Y*w*w*Math.sin(w*t)
}
function sync() {
    state.m=+$('mass').value;
    state.k=+$('stiffness').value;
    state.c=+$('damping').value;
    state.Y=+$('baseAmp').value/1000;
    state.f=+$('frequency').value;
    $('mOut').textContent=fmt(state.m)+' kg';
    $('kOut').textContent=fmt(state.k,0)+' N/m';
    $('cOut').textContent=fmt(state.c,1)+' Ns/m';
    $('yOut').textContent=fmt(state.Y*1000,0)+' mm';
    $('fOut').textContent=fmt(state.f)+' Hz';
    updateMetrics();
    drawChart();
    draw();
}
['mass','stiffness','damping','baseAmp','frequency'].forEach(id=>$(id).addEventListener('input',()=> {
    sync();
}));
function updateMetrics() {
    const fn=f0(),r=ratio(),tr=T();
    $('naturalFreq').textContent=fmt(fn)+' Hz';
    $('ratio').textContent=fmt(r);
    $('transmissibility').textContent=fmt(tr,2)+'×';
    const reduction=(1-tr)*100;
    let p='Tốt',cls='';
    if(tr>1.5) {
        p='Nguy hiểm';
        cls='danger'
    }
    else if(tr>1) {
        p='Cộng hưởng';
        cls='warn'
    }
    else if(tr>.7) {
        p='Trung bình';
        cls='warn'
    }
    $('protection').textContent=p;
    $('rFn').textContent=fmt(fn)+' Hz';
    $('rRatio').textContent=fmt(r);
    $('rT').textContent=fmt(tr,3)+'×';
    $('rReduction').textContent=fmt(reduction,1)+'%';
    const box=$('riskBox');
    box.className='risk '+cls;
    if(tr>1.5) {
        box.textContent='⚠ Biên độ truyền rung đang lớn hơn kích thích nền. Hệ có nguy cơ cộng hưởng.';
        $('advice').textContent='Tăng giảm chấn hoặc thay đổi k/m để dịch tần số riêng ra xa tần số kích thích.'
    }
    else if(tr>1) {
        box.textContent='◐ Đang ở vùng gần cộng hưởng.';
        $('advice').textContent='Giảm chấn giúp hạ đỉnh cộng hưởng; tránh vận hành lâu quanh r ≈ 1.'
    }
    else {
        box.textContent='✓ Đang ở vùng cách ly rung.';
        $('advice').textContent='Tần số kích thích đã đủ xa tần số riêng để giảm truyền rung. Có thể tối ưu thêm khối lượng, độ cứng và giảm chấn.'
    }
}
function drawSpring(ctx,x1,y1,x2,y2,coils=12) {
    const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,px=-uy,py=ux;
    ctx.beginPath();
    ctx.moveTo(x1,y1);
    for(let i=1;i<=coils*2;i++) {
        const t=i/(coils*2),off=(i%2?10:-10);
        ctx.lineTo(x1+dx*t+px*off,y1+dy*t+py*off)
    }
    ctx.lineTo(x2,y2);
    ctx.stroke();
}
function draw() {
    const c=$('labCanvas'),ctx=c.getContext('2d'),W=c.width,H=c.height;
    ctx.clearRect(0,0,W,H);
    const ground=H-85, center=W/2;
    ctx.fillStyle='#0e2b61';
    ctx.fillRect(0,ground,W,H-ground);
    ctx.fillStyle='#ffb74d';
    ctx.fillRect(0,ground-8,W,8);
    // vibration waves
    ctx.strokeStyle='#ffb74d55';
    ctx.lineWidth=2;
    for(let i=0;i<7;i++) {
        ctx.beginPath();
        for(let x=0;x<W;x+=4) {
            const y=ground-25-i*7+Math.sin(x*.045+state.time*7)*6;
            if(x===0)ctx.moveTo(x,y);
            else ctx.lineTo(x,y)
        }
        ctx.stroke()
    }
    const scale=1900;
    const by=ground-55+baseY(state.time)*scale;
    const objectY=by-170-state.z*scale;
    // supports
    ctx.strokeStyle='#7f9ed8';
    ctx.lineWidth=5;
    drawSpring(ctx,center-95,by-8,center-95,objectY+60,11);
    drawSpring(ctx,center+95,by-8,center+95,objectY+60,11);
    // damper
    ctx.strokeStyle='#a78bfa';
    ctx.lineWidth=7;
    ctx.beginPath();
    ctx.moveTo(center,by-8);
    ctx.lineTo(center,objectY+60);
    ctx.stroke();
    ctx.strokeStyle='#d9ccff';
    ctx.lineWidth=4;
    ctx.beginPath();
    ctx.moveTo(center-13,by-8);
    ctx.lineTo(center+13,by-8);
    ctx.stroke();
    // sample
    ctx.save();
    ctx.shadowColor='#67e8f9';
    ctx.shadowBlur=22;
    ctx.fillStyle='#67e8f9';
    ctx.fillRect(center-82,objectY,164,76);
    ctx.restore();
    ctx.fillStyle='#06214f';
    ctx.font='bold 22px Segoe UI';
    ctx.textAlign='center';
    ctx.fillText('VẬT MẪU',center,objectY+34);
    ctx.font='13px Segoe UI';
    ctx.fillText('Kéo vật mẫu ↕',center,objectY+55);
    // base handle
    ctx.fillStyle='#ffb74d';
    ctx.fillRect(center-115,by-17,230,12);
    ctx.fillStyle='#fff';
    ctx.font='bold 13px Segoe UI';
    ctx.fillText('NỀN RUNG • Kéo ↕',center,by+18);
    // force arrows
    ctx.strokeStyle='#fff';
    ctx.lineWidth=3;
    const ar=clamp(Math.abs(baseA(state.time))*0.0008,5,45);
    ctx.beginPath();
    ctx.moveTo(120,ground-30);
    ctx.lineTo(120,ground-30-ar);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(120,ground-30-ar);
    ctx.lineTo(113,ground-20-ar);
    ctx.moveTo(120,ground-30-ar);
    ctx.lineTo(127,ground-20-ar);
    ctx.stroke();
    ctx.fillStyle='#d9e7ff';
    ctx.textAlign='left';
    ctx.fillText('Kích thích nền',140,ground-35);
    // status
    ctx.textAlign='right';
    ctx.fillStyle='#9fb6e4';
    ctx.fillText(state.running?'● ĐANG CHẠY':'Ⅱ TẠM DỪNG',W-20,28);
}
function drawChart() {
    const c=$('chartCanvas'),ctx=c.getContext('2d'),W=c.width,H=c.height;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle='#071a43';
    ctx.fillRect(0,0,W,H);
    const maxF=8, left=55,bottom=35,top=20,right=20;
    ctx.strokeStyle='#31517f';
    ctx.lineWidth=1;
    for(let i=0;i<8;i++) {
        const y=top+i*(H-top-bottom)/7;
        ctx.beginPath();
        ctx.moveTo(left,y);
        ctx.lineTo(W-right,y);
        ctx.stroke()
    }
    for(let i=0;i<=8;i++) {
        const x=left+i*(W-left-right)/8;
        ctx.beginPath();
        ctx.moveTo(x,top);
        ctx.lineTo(x,H-bottom);
        ctx.stroke()
    }
    const vals=[];
    for(let i=0;i<=500;i++) {
        const f=i/500*maxF;
        const r=f/f0(),z=zeta(),den=Math.sqrt((1-r*r)**2+(2*z*r)**2);
        const tr=den?Math.sqrt(1+(2*z*r)**2)/den:1;
        vals.push( {
            f,tr
        })
    }
    const maxT=Math.max(4,...vals.map(v=>v.tr));
    ctx.strokeStyle='#67e8f9';
    ctx.lineWidth=3;
    ctx.beginPath();
    vals.forEach((p,i)=> {
        const x=left+p.f/maxF*(W-left-right),y=H-bottom-clamp(p.tr/maxT,0,1)*(H-top-bottom);i?ctx.lineTo(x,y):ctx.moveTo(x,y)
    });
    ctx.stroke();
    const xf=left+state.f/maxF*(W-left-right);
    ctx.strokeStyle='#ffb74d';
    ctx.setLineDash([6,6]);
    ctx.beginPath();
    ctx.moveTo(xf,top);
    ctx.lineTo(xf,H-bottom);
    ctx.stroke();
    ctx.setLineDash([]);
    const xn=left+f0()/maxF*(W-left-right);
    ctx.strokeStyle='#f04455';
    ctx.setLineDash([3,5]);
    ctx.beginPath();
    ctx.moveTo(xn,top);
    ctx.lineTo(xn,H-bottom);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle='#d7e5ff';
    ctx.font='12px Segoe UI';
    ctx.fillText('Hệ số truyền T',8,18);
    ctx.fillText('Tần số nền (Hz)',W-120,H-10);
    ctx.fillText('f₀',xn+4,34);
    ctx.fillText('f',xf+4,50);
}
function reset() {
    state.time=0;
    state.z=0;
    state.v=0;
    state.running=true;
    state.impulse=0;
    draw();
    drawChart();
    updateMetrics()
}
function step(dt) {
    const w=2*Math.PI*state.f;
    // relative displacement z = x-y; m z'' + c z' + k z = -m y''
    const a=-baseA(state.time)-state.c/state.m*state.v-state.k/state.m*state.z;
    state.v+=a*dt;
    state.z+=state.v*dt;
    state.time+=dt;
    if(state.impulse) {
        state.v*=Math.pow(.15,dt/.25);
        state.impulse-=dt;
        if(state.impulse<=0)state.impulse=0
    }
}
function animate(now) {
    const dt=Math.min((now-state.last)/1000,.035);
    state.last=now;
    if(state.running) {
        step(dt);
        draw()
    }
    requestAnimationFrame(animate)
}
requestAnimationFrame(animate);
$('runBtn').onclick=()=>state.running=true;
$('pauseBtn').onclick=()=>state.running=false;
$('resetBtn').onclick=reset;
$('impulseBtn').onclick=()=> {
    state.v+=1.8;
    state.impulse=.25;
    state.running=true
};
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=> {
    Object.assign(state,presets[b.dataset.preset]);$('mass').value=state.m;$('stiffness').value=state.k;$('damping').value=state.c;$('baseAmp').value=state.Y*1000;$('frequency').value=state.f;sync()
});
const canvas=$('labCanvas');
canvas.addEventListener('click',e=> {
    if(e.detail===1)state.running=!state.running
});
canvas.addEventListener('dblclick',reset);
canvas.addEventListener('wheel',e=> {
    e.preventDefault();state.f=clamp(state.f+(e.deltaY<0?.1:-.1),.1,10);$('frequency').value=state.f;sync()
}, {
    passive:false
});
function pointerPos(e) {
    const r=canvas.getBoundingClientRect();
    return {
        x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height
    }
}
canvas.addEventListener('pointerdown',e=> {
    const p=pointerPos(e),ground=canvas.height-85,by=ground-55+baseY(state.time)*1900,objectY=by-170-state.z*1900;if(Math.abs(p.x-canvas.width/2)<100&&p.y>objectY-15&&p.y<objectY+95)state.drag='object';else if(p.y>by-35&&p.y<by+35)state.drag='base';canvas.setPointerCapture(e.pointerId)
});
canvas.addEventListener('pointermove',e=> {
    if(!state.drag)return;const p=pointerPos(e),ground=canvas.height-85,by0=ground-55;if(state.drag==='object') {
        const by=by0+baseY(state.time)*1900;state.z=clamp((by-170-p.y)/1900,-.08,.08);state.v=0
    }
    else {
        state.Y=clamp((p.y-by0)/1900,-.04,.04);state.Y=Math.abs(state.Y);$('baseAmp').value=state.Y*1000
    }
    sync()
});
canvas.addEventListener('pointerup',()=>state.drag=null);
canvas.addEventListener('pointercancel',()=>state.drag=null);
sync();
// RMA project navigation: highlight the current experiment.
document.querySelector('.project-tabs a[data-page="' + document.body.dataset.page + '"]')?.classList.add('active');
