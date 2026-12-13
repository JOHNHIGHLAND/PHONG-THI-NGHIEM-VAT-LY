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
let U=12,R=20,closed=false;
function sync() {
    U=+$('U').value;
    R=+$('R').value;
    $('Uo').textContent=`${U} V`;
    $('Ro').textContent=`${R} Ω`
}
function reset() {
    closed=false;
    U=12;
    R=20;
    $('U').value=U;
    $('R').value=R;
    sync()
}
['U','R'].forEach(id=>$(id).addEventListener('input',sync));
$('run').onclick=()=>closed=!closed;
canvas.addEventListener('wheel',e=> {
    e.preventDefault();R=clamp(R+(e.deltaY<0?1:-1),1,100);$('R').value=R;sync()
}, {
    passive:false
});
canvas.addEventListener('click',()=>closed=!closed);
function draw() {
    const w=canvas.getBoundingClientRect().width||900;
    clear('#061b3d');
    const y=270;
    ctx.strokeStyle=closed?'#ffd166':'#6c7d9a';
    ctx.lineWidth=8;
    ctx.beginPath();
    ctx.moveTo(100,y);
    ctx.lineTo(w-100,y);
    ctx.stroke();
    ctx.fillStyle='#2a4d85';
    ctx.fillRect(140,y-45,90,90);
    ctx.fillStyle='#ff4d67';
    ctx.fillRect(w-230,y-50,100,100);
    text('🔋',185,y+12,32,'#fff','center');
    text('R',w-180,y+8,28,'#fff','center');
    if(closed) {
        ctx.fillStyle='#4de1ff';
        for(let i=0;i<12;i++) {
            const x=260+((time*140+i*55)%(w-520));
            ctx.beginPath();
            ctx.arc(x,y,5,0,Math.PI*2);
            ctx.fill()
        }
    }
    const I=closed?U/R:0;
    setStats([['Điện áp U',`${U} V`],['Điện trở R',`${R} Ω`],['Dòng điện I',`${I.toFixed(3)} A`],['Công suất P',`${(U*I).toFixed(2)} W`]]);
    $('status').textContent=closed?'MẠCH ĐÓNG':'MỞ MẠCH'
}
function animate(now) {
    const dt=Math.min((now-last)/1000,.03);
    last=now;
    time+=dt;
    draw();
    requestAnimationFrame(animate)
}
requestAnimationFrame(animate);
sync();
// RMA project navigation: highlight the current experiment.
document.querySelector('.project-tabs a[data-page="' + document.body.dataset.page + '"]')?.classList.add('active');
