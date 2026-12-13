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
let m=2,k=30,A=70,x=A,v=0;
function sync() {
    m=+$('m').value;
    k=+$('k').value;
    A=+$('A').value;
    $('mo').textContent=`${m.toFixed(1)} kg`;
    $('ko').textContent=`${k} N/m`;
    $('Ao').textContent=`${A} px`;
    if(Math.abs(x)>A)x=A
}
function reset() {
    x=A;
    v=0;
    time=0;
    running=true;
    sync()
}
['m','k','A'].forEach(id=>$(id).addEventListener('input',sync));
canvas.addEventListener('wheel',e=> {
    e.preventDefault();k=clamp(k+(e.deltaY<0?2:-2),5,80);$('k').value=k;sync()
}, {
    passive:false
});
canvas.addEventListener('pointerdown',e=> {
    canvas._drag=true;canvas.setPointerCapture(e.pointerId)
});
canvas.addEventListener('pointermove',e=> {
    if(!canvas._drag)return;const r=canvas.getBoundingClientRect();x=clamp(e.clientX-r.left-r.width/2,-150,150);v=0
});
canvas.addEventListener('pointerup',()=>canvas._drag=false);
function draw() {
    const w=canvas.getBoundingClientRect().width||900;
    clear();
    const cy=250,cx=w/2,wall=100,boxX=cx+x;
    ctx.strokeStyle='#809bc9';
    ctx.lineWidth=4;
    ctx.beginPath();
    ctx.moveTo(wall,cy-110);
    ctx.lineTo(wall,cy+110);
    ctx.stroke();
    ctx.strokeStyle='#4de1ff';
    ctx.lineWidth=4;
    ctx.beginPath();
    const end=boxX-35;
    for(let i=0;i<=12;i++) {
        const xx=wall+(end-wall)*i/12;
        const yy=cy+(i%2?24:-24);
        i===0?ctx.moveTo(xx,cy):ctx.lineTo(xx,yy)
    }
    ctx.lineTo(end,cy);
    ctx.stroke();
    ctx.fillStyle='#ff4d67';
    ctx.fillRect(boxX-35,cy-35,70,70);
    const w0=Math.sqrt(k/m),period=2*Math.PI/w0;
    setStats([['Li độ',`${x.toFixed(1)} px`],['ω₀',`${w0.toFixed(2)} rad/s`],['T',`${period.toFixed(2)} s`],['Năng lượng tương đối',`${(0.5*k*(x/100)**2).toFixed(3)} J`]]);
    $('status').textContent=running?'ĐANG CHẠY':'TẠM DỪNG'
}
bindCommon();
sync();
function animate(now) {
    const dt=Math.min((now-last)/1000,.03);
    last=now;
    if(running) {
        const a=-(k/m)*(x/100)*100;
        v+=a*dt;
        v*=.998;
        x+=v*dt;
        if(Math.abs(x)>A) {
            x=Math.sign(x)*A;
            v*=-.7
        }
    }
    draw();
    requestAnimationFrame(animate)
}
requestAnimationFrame(animate);
// RMA project navigation: highlight the current experiment.
document.querySelector('.project-tabs a[data-page="' + document.body.dataset.page + '"]')?.classList.add('active');
