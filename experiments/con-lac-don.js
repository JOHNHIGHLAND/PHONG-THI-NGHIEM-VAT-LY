const $ = (id) => document.getElementById(id);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const canvas = $('lab');
const ctx = canvas ? canvas.getContext('2d') : null;
let running = true;
let last = performance.now();
let time = 0;
function fitCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(640, rect.width || 900);
    canvas.width = w * dpr;
    canvas.height = 560 * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
function clear(bg = '#071a43') {
    const w = canvas.getBoundingClientRect().width || 900;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, 560);
}
function text(s, x, y, size = 14, color = '#dce8ff', align = 'left') {
    ctx.fillStyle = color;
    ctx.font = `${size}px Segoe UI, Arial`;
    ctx.textAlign = align;
    ctx.fillText(s, x, y);
}
function stat(id, label, value) {
    const box = document.createElement('div');
    box.className = 'stat';
    box.innerHTML = `<span>${label}</span><b>${value}</b>`;
    $(id).appendChild(box);
}
function setStats(items) {
    const el = $('stats');
    if (!el) return;
    el.innerHTML = '';
    items.forEach(([label, value]) => {
        const box = document.createElement('div');
        box.className = 'stat';
        box.innerHTML = `<span>${label}</span><b>${value}</b>`;
        el.appendChild(box);
    });
}
function bindCommon(runId='run', resetId='reset') {
    $(runId)?.addEventListener('click', () => {
        running = !running;
    });
    $(resetId)?.addEventListener('click', reset);
    canvas?.addEventListener('click', () => {
        running = !running;
    });
    canvas?.addEventListener('dblclick', reset);
    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault(); running = !running;
        }
        if (e.key.toLowerCase() === 'r') reset();
    });
}
let L=170,ang=25,damp=.12,theta=0,omega=0;
function sync() {
    L=+$('L').value;
    ang=+$('ang').value;
    damp=+$('damp').value;
    $('Lo').textContent=`${L} px`;
    $('ango').textContent=`${ang}°`;
    $('dampo').textContent=damp.toFixed(2);
    if(!running) {
        theta=ang*Math.PI/180;
        omega=0
    }
}
function reset() {
    theta=ang*Math.PI/180;
    omega=0;
    time=0;
    running=true;
    sync()
}
['L','ang','damp'].forEach(id=>$(id).addEventListener('input',sync));
canvas.addEventListener('wheel',e=> {
    e.preventDefault();L=clamp(L+(e.deltaY<0?5:-5),80,300);$('L').value=L;sync()
}, {
    passive:false
});
canvas.addEventListener('pointerdown',e=> {
    canvas._drag=true;canvas.setPointerCapture(e.pointerId)
});
canvas.addEventListener('pointermove',e=> {
    if(!canvas._drag)return;const r=canvas.getBoundingClientRect(),cx=r.width/2,cy=90;const x=e.clientX-r.left,y=e.clientY-r.top;theta=Math.atan2(x-cx,y-cy);omega=0;ang=Math.round(Math.abs(theta*180/Math.PI));$('ang').value=clamp(ang,5,45);sync()
});
canvas.addEventListener('pointerup',()=>canvas._drag=false);
function draw() {
    const w=canvas.getBoundingClientRect().width||900;
    clear();
    const cx=w/2,cy=95;
    const bobX=cx+Math.sin(theta)*L,bobY=cy+Math.cos(theta)*L;
    ctx.strokeStyle='#8ba8d8';
    ctx.lineWidth=6;
    ctx.beginPath();
    ctx.moveTo(cx,cy);
    ctx.lineTo(bobX,bobY);
    ctx.stroke();
    ctx.fillStyle='#ffd166';
    ctx.beginPath();
    ctx.arc(bobX,bobY,27,0,Math.PI*2);
    ctx.fill();
    ctx.fillStyle='#17345e';
    ctx.beginPath();
    ctx.arc(cx,cy,8,0,Math.PI*2);
    ctx.fill();
    text('θ',cx+45,cy+70,18,'#ffd166');
    const period=2*Math.PI*Math.sqrt(L/980);
    setStats([['Góc hiện tại',`${(theta*180/Math.PI).toFixed(1)}°`],['Chiều dài',`${L} px`],['Chu kỳ gần đúng',`${period.toFixed(2)} s`],['Ma sát',damp.toFixed(2)] ]);
    $('status').textContent=running?'ĐANG CHẠY':'TẠM DỪNG'
}
bindCommon();
sync();
function animate(now) {
    const dt=Math.min((now-last)/1000,.03);
    last=now;
    if(running) {
        omega+=-(980/L)*Math.sin(theta)*dt;
        omega*=Math.max(0,1-damp*dt);
        theta+=omega*dt
    }
    draw();
    requestAnimationFrame(animate)
}
requestAnimationFrame(animate);
// RMA project navigation: highlight the current experiment.
document.querySelector('.project-tabs a[data-page="' + document.body.dataset.page + '"]')?.classList.add('active');
