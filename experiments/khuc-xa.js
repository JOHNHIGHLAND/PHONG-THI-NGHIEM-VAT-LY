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
let ang=35,n1=1,n2=1.5;
function sync() {
    ang=+$('ang').value;
    n1=+$('n1').value;
    n2=+$('n2').value;
    $('ango').textContent=`${ang}°`;
    $('n1o').textContent=n1.toFixed(2);
    $('n2o').textContent=n2.toFixed(2)
}
function reset() {
    ang=35;
    n1=1;
    n2=1.5;
    $('ang').value=ang;
    $('n1').value=n1;
    $('n2').value=n2;
    sync()
}
['ang','n1','n2'].forEach(id=>$(id).addEventListener('input',sync));
canvas.addEventListener('wheel',e=> {
    e.preventDefault();n2=clamp(n2+(e.deltaY<0?.05:-.05),1,2.5);$('n2').value=n2;sync()
}, {
    passive:false
});
canvas.addEventListener('click',e=> {
    const r=canvas.getBoundingClientRect();ang=clamp(Math.abs(Math.atan2((e.clientX-r.left)-r.width/2,(e.clientY-r.top)-280))*180/Math.PI,0,80);$('ang').value=ang;sync()
});
function draw() {
    const w=canvas.getBoundingClientRect().width||900;
    clear();
    const cy=280,cx=w/2;
    ctx.fillStyle='#102e63';
    ctx.fillRect(0,cy,w,280);
    ctx.fillStyle='#dceeff';
    ctx.fillRect(0,0,w,cy);
    const i=ang*Math.PI/180;
    const s=n1/n2*Math.sin(i);
    const tir=s>1;
    const r=tir?i:Math.asin(s);
    const len=230;
    const ix=cx,iy=cy;
    const ax=cx-len*Math.sin(i),ay=cy-len*Math.cos(i);
    const bx=cx+len*Math.sin(r),by=cy+len*Math.cos(r);
    ctx.strokeStyle='#ff4d67';
    ctx.lineWidth=5;
    ctx.beginPath();
    ctx.moveTo(ax,ay);
    ctx.lineTo(ix,iy);
    ctx.stroke();
    ctx.strokeStyle='#4de1ff';
    ctx.beginPath();
    if(tir) {
        ctx.lineTo(ix,iy);
        ctx.lineTo(ix+len*Math.sin(i),cy-len*Math.cos(i))
    }
    else {
        ctx.moveTo(ix,iy);
        ctx.lineTo(bx,by)
    }
    ctx.stroke();
    ctx.strokeStyle='#5d76a5';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(cx,60);
    ctx.lineTo(cx,500);
    ctx.stroke();
    const deg=tir?null:r*180/Math.PI;
    setStats([['Góc tới i',`${ang.toFixed(1)}°`],['n₁',n1.toFixed(2)],['n₂',n2.toFixed(2)],['Góc khúc xạ r',tir?'Phản xạ toàn phần':`${deg.toFixed(1)}°`]]);
    $('status').textContent=tir?'PHẢN XẠ TOÀN PHẦN':'ĐANG MÔ PHỎNG'
}
sync();
function animate() {
    draw();
    requestAnimationFrame(animate)
}
requestAnimationFrame(animate);
// RMA project navigation: highlight the current experiment.
document.querySelector('.project-tabs a[data-page="' + document.body.dataset.page + '"]')?.classList.add('active');
