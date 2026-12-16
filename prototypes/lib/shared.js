// Shared by the three prototypes: data lookups, search, and the switcher between them.
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)];
const D=window.DATA, job=(slug)=>D.jobs.find((j)=>j.slug===slug);
const esc=(s)=>String(s).replace(/[&<>"]/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LOGO='<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M8 32h11a3 3 0 0 1 3 3v25H8a3 3 0 0 1-3-3V35a3 3 0 0 1 3-3zM28 21h8a3 3 0 0 1 3 3v36H25V24a3 3 0 0 1 3-3zM45 41h11a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H42V44a3 3 0 0 1 3-3z"/><circle cx="32" cy="10.5" r="7" fill="#f03a2e"/></svg>';
const FIND='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>';
const answerPic=(a)=>a.image||(a.flag?`https://flagcdn.com/w640/${a.flag.toLowerCase()}.png`:'');
const ENTRIES=[
  ...D.jobs.map((j)=>({kind:'Best tools',label:j.title,hint:j.tools.slice(0,3).map((t)=>t.name).join(', '),href:'/best/'+j.slug,pic:j.tools[0].logo,words:j.title})),
  ...[...new Map(D.jobs.flatMap((j)=>j.tools.map((t)=>[t.name,{kind:'Tools',label:t.name,hint:j.title+', scores '+t.score,href:t.path,pic:t.logo,words:t.name+' '+j.title}]))).values()],
  ...D.asked.map((a)=>({kind:'World',label:a.question,hint:a.name+', '+a.display,href:'/'+a.slug,pic:answerPic(a),words:a.question+' '+a.name})),
];
function find(q){const w=q.toLowerCase().split(/\s+/).filter((x)=>x&&!['best','top','a','the','i','to','for','my','is','app','apps'].includes(x));if(!w.length)return[];
  return ENTRIES.map((e)=>{const t=e.words.toLowerCase(),l=e.label.toLowerCase();return{e,s:w.every((x)=>t.includes(x))?(l.startsWith(w[0])?3:0)+(w.every((x)=>l.includes(x))?2:0)+(e.kind==='Best tools'?1:0):-1}}).filter((x)=>x.s>=0).sort((a,b)=>b.s-a.s).slice(0,7).map((x)=>x.e);}
/** Live results under a search field. The page supplies the looks. */
function wireSearch(box){const input=$('input',box),list=$('.results',box);let at=0,hits=[];
  const draw=()=>{list.innerHTML=hits.map((h,i)=>`<a href="${h.href}" data-on="${i===at}"><img src="${h.pic}" alt="" referrerpolicy="no-referrer"><span><b>${esc(h.label)}</b><small>${esc(h.hint)}</small></span></a>`).join('')||(input.value.trim()?'<p>Nothing found. Try “video” or “notes”.</p>':'');box.dataset.open=!!input.value.trim();};
  input.addEventListener('input',()=>{hits=find(input.value);at=0;draw();});
  input.addEventListener('keydown',(e)=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(hits.length){at=(at+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;draw();}}if(e.key==='Enter'&&hits[at])location.href=hits[at].href;if(e.key==='Escape'){input.value='';hits=[];draw();input.blur();}});
  addEventListener('pointerdown',(e)=>{if(!box.contains(e.target))box.dataset.open=false;});input.addEventListener('focus',()=>{if(input.value.trim())box.dataset.open=true;});}
addEventListener('keydown',(e)=>{if(e.key==='/'&&!/INPUT|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('.search input')?.focus();}});
// Things appear as they are reached
const seen=new IntersectionObserver((es)=>es.forEach((e)=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target);}}),{threshold:.12});
const reveal=()=>$$('[data-in]').forEach((el)=>seen.observe(el));
// Which prototype am I looking at?
{const nav=document.createElement('nav');nav.className='switch';nav.setAttribute('aria-label','Prototypes');const here=location.pathname.split('/').pop();
 nav.innerHTML=['summit','gallery','sentence'].map((n,i)=>`<a href="/prototypes/${n}.html"${here===n+'.html'?' aria-current="page"':''}>${i+1}</a>`).join('');
 const st=document.createElement('style');st.textContent='.switch{position:fixed;right:18px;bottom:18px;z-index:99;display:flex;gap:2px;padding:4px;border-radius:26px;background:rgb(12 14 22/.82);font:600 14px/1 system-ui,sans-serif}.switch a{display:grid;place-items:center;width:44px;height:44px;border-radius:22px;color:#fff;text-decoration:none}.switch a[aria-current]{background:#fff;color:#111}';
 document.head.append(st);document.body.append(nav);}
