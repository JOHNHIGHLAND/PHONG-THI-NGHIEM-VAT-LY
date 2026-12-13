const links=[...document.querySelectorAll('.project-tabs a')];
const cards=[...document.querySelectorAll('.card')];
const search=document.getElementById('search');
const count=document.getElementById('count');
const empty=document.getElementById('empty');
function filter(){const q=(search.value||'').trim().toLowerCase();let n=0;cards.forEach(c=>{const ok=!q||c.dataset.title.includes(q);c.hidden=!ok;if(ok)n++});count.textContent=`${n} / ${cards.length}`;empty.hidden=n!==0}
search?.addEventListener('input',filter);
links.forEach((a,i)=>{a.addEventListener('click',()=>{links.forEach(x=>x.classList.remove('active'));a.classList.add('active')});setTimeout(()=>a.animate([{opacity:0,transform:'translateY(-4px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,delay:i*18,fill:'both'}),0)});
cards.forEach((card,i)=>card.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,delay:i*35,fill:'both',easing:'ease-out'}));
const themeBtn=document.getElementById('themeBtn');
const saved=localStorage.getItem('rma-theme');if(saved==='dark')document.body.classList.add('dark');
function theme(){document.body.classList.toggle('dark');localStorage.setItem('rma-theme',document.body.classList.contains('dark')?'dark':'light');}
themeBtn?.addEventListener('click',theme);
