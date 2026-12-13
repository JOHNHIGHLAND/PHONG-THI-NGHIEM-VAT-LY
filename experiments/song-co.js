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
let A=40,f=2,lam=120;
function sync() {
    A=+$('A').value;
    f=+$('f').value;
    lam=+$('lam').value;
    $('Ao').textContent=`${A} px`;
    $('fo').textContent=`${f.toFixed(1)} Hz`;
    $('lamo').textContent=`${lam} px`
}
function reset() {
    time=0;
    running=true;
    sync()
}
['A','f','lam'].forEach(id=>$(id).addEventListener('input',sync));
canvas.addEventListener('wheel',e=> {
    e.preventDefault();lam=clamp(lam+(e.deltaY<0?5:-5),40,250);$('lam').value=lam;sync()
}, {
    passive:false
});
canvas.addEventListener('pointerdown',e=> {
    canvas._drag=true;canvas.setPointerCapture(e.pointerId)
});
canvas.addEventListener('pointermove',e=> {
    if(!canvas._drag)return;const r=canvas.getBoundingClientRect();A=clamp(Math.abs((e.clientY-r.top)-280),10,70);$('A').value=A;sync()
});
canvas.addEventListener('pointerup',()=>canvas._drag=false);
function draw() {
    const w=canvas.getBoundingClientRect().width||900;
    clear();
    const mid=280;
    ctx.strokeStyle='#3a5887';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(30,mid);
    ctx.lineTo(w-30,mid);
    ctx.stroke();
    ctx.strokeStyle='#4de1ff';
    ctx.lineWidth=4;
    ctx.beginPath();
    for(let x=30;x<w-30;x+=3) {
        const y=mid+A*Math.sin(2*Math.PI*(x/lam-f*time));
        x===30?ctx.moveTo(x,y):ctx.lineTo(x,y)
    }
    ctx.stroke();
    const marker=200;
    ctx.fillStyle='#ff4d67';
    ctx.beginPath();
    ctx.arc(marker,mid+A*Math.sin(2*Math.PI*(marker/lam-f*time)),10,0,Math.PI*2);
    ctx.fill();
    setStats([['Biên độ',`${A} px`],['Tần số',`${f.toFixed(1)} Hz`],['Bước sóng',`${lam} px`],['v = fλ',`${(f*lam).toFixed(1)} px/s`]]);
    $('status').textContent=running?'ĐANG CHẠY':'TẠM DỪNG'
}
bindCommon();
sync();
function animate(now) {
    const dt=Math.min((now-last)/1000,.03);
    last=now;
    if(running)time+=dt;
    draw();
    requestAnimationFrame(animate)
}
requestAnimationFrame(animate);
// RMA project navigation: highlight the current experiment.
document.querySelector('.project-tabs a[data-page="' + document.body.dataset.page + '"]')?.classList.add('active');
