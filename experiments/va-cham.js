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
let m1=2,v1=5,m2=4,v2=-2,x1=250,x2=700,collided=false;
function sync() {
    m1=+$('m1').value;
    v1=+$('v1').value;
    m2=+$('m2').value;
    v2=+$('v2').value;
    $('m1o').textContent=`${m1} kg`;
    $('v1o').textContent=`${v1} m/s`;
    $('m2o').textContent=`${v2*0+ m2} kg`;
    $('v2o').textContent=`${v2} m/s`
}
function reset() {
    x1=250;
    x2=700;
    collided=false;
    running=false;
    sync()
}
['m1','v1','m2','v2'].forEach(id=>$(id).addEventListener('input',sync));
canvas.addEventListener('wheel',e=> {
    e.preventDefault();v1=clamp(v1+(e.deltaY<0?1:-1),1,8);$('v1').value=v1;sync()
}, {
    passive:false
});
$('run').onclick=()=> {
    collided=false;
    running=true;
    x1=250;
    x2=700
};
canvas.addEventListener('pointerdown',e=> {
    const r=canvas.getBoundingClientRect(),x=e.clientX-r.left;if(Math.abs(x-x1)<60)x1=x;if(Math.abs(x-x2)<60)x2=x
});
function draw() {
    const w=canvas.getBoundingClientRect().width||900;
    clear();
    const y=280;
    ctx.strokeStyle='#718bb7';
    ctx.lineWidth=5;
    ctx.beginPath();
    ctx.moveTo(40,y+50);
    ctx.lineTo(w-40,y+50);
    ctx.stroke();
    ctx.fillStyle='#ff4d67';
    ctx.fillRect(x1-35,y-35,70,70);
    ctx.fillStyle='#4de1ff';
    ctx.fillRect(x2-45,y-45,90,90);
    text(`m₁=${m1} kg`,x1,y+5,13,'#fff','center');
    text(`m₂=${m2} kg`,x2,y+5,13,'#06214f','center');
    const p0=m1*v1+m2*v2;
    const e0=.5*m1*v1*v1+.5*m2*v2*v2;
    const vf1=((m1-m2)*v1+2*m2*v2)/(m1+m2);
    const vf2=((m2-m1)*v2+2*m1*v1)/(m1+m2);
    setStats([['Động lượng trước',`${p0.toFixed(2)} kg·m/s`],['v₁ sau',`${vf1.toFixed(2)} m/s`],['v₂ sau',`${vf2.toFixed(2)} m/s`],['Động năng trước',`${e0.toFixed(2)} J`]]);
    $('status').textContent=collided?'ĐÃ VA CHẠM':'SẴN SÀNG'
}
function animate(now) {
    const dt=Math.min((now-last)/1000,.03);
    last=now;
    if(running&&!collided) {
        x1+=v1*dt*28;
        x2+=v2*dt*28;
        if(x1+35>=x2-45) {
            const vf1=((m1-m2)*v1+2*m2*v2)/(m1+m2);
            const vf2=((m2-m1)*v2+2*m1*v1)/(m1+m2);
            v1=vf1;
            v2=vf2;
            collided=true;
            sync()
        }
    }
    draw();
    requestAnimationFrame(animate)
}
requestAnimationFrame(animate);
sync();
// RMA project navigation: highlight the current experiment.
document.querySelector('.project-tabs a[data-page="' + document.body.dataset.page + '"]')?.classList.add('active');
