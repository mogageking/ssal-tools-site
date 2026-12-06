/* 쌀먹지수 차트 (uPlot): [data-chart] 요소마다 같은 id 의 JSON {days, series:[{name,v,c,w}]} 를 그린다.
   값은 market/build_index.py 가 계산한 그대로 표시만 한다(재계산 없음). null = 결측 → 선을 끊는다. */
(()=>{
/* 탭: JS 가 있을 때만 탭을 보이고 나머지 패널을 숨김(없으면 전부 펼쳐 보임). 주소 #price/#index/#news 로 바로 열기 */
const tl=document.querySelector('.tabs[role=tablist]');if(tl){const tabs=[...tl.querySelectorAll('[role=tab]')];tl.hidden=false;
 const show=(id,push)=>{tabs.forEach(t=>{const on=t.getAttribute('aria-controls')===id;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!on});if(push)history.replaceState(null,'','#'+id)};
 const ids=tabs.map(t=>t.getAttribute('aria-controls'));show(ids.includes(location.hash.slice(1))?location.hash.slice(1):ids[0]);
 tabs.forEach((t,i)=>{t.onclick=()=>show(t.getAttribute('aria-controls'),true);t.onkeydown=e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){const n=tabs[(i+k+tabs.length)%tabs.length];n.focus();n.click()}}})}
if(!window.uPlot)return;
const PAL=['#2563eb','#059669','#d97706','#7c3aed','#db2777','#0891b2','#65a30d','#dc2626'];
document.querySelectorAll('[data-chart]').forEach(el=>{const src=document.getElementById(el.dataset.chart);if(!src)return;
const C=JSON.parse(src.textContent),n=C.days.length,X=C.days.map((_,i)=>i),lab=C.days.map(d=>(+d.slice(5,7))+'/'+(+d.slice(8,10)));
const fmt=v=>v==null?'—':v.toFixed(2);let u=null;
function opts(w){return{width:w,height:w<600?240:300,scales:{x:{time:false,range:[0,Math.max(n-1,1)]}},cursor:{points:{size:7},drag:{x:false,y:false}},legend:{live:true},
 axes:[{splits:()=>{const k=Math.min(n,w<600?4:6),o=[];for(let i=0;i<k;i++)o.push(Math.round(i*(n-1)/Math.max(k-1,1)));return o},values:(u,s)=>s.map(i=>lab[i]||''),grid:{stroke:'#eef0f3'},stroke:'#4b5563'},
       {size:52,values:(u,s)=>{const d=s.length>1&&Math.abs(s[1]-s[0])<1?1:0;return s.map(v=>v.toFixed(d))},grid:{stroke:'#eef0f3'},stroke:'#4b5563'}],
 series:[{label:'날짜',value:(u,v)=>v==null?'—':C.days[v]},...C.series.map((s,i)=>({label:s.name,stroke:s.c||PAL[i%PAL.length],width:s.w||2,points:{show:true,size:4},value:(u,v)=>fmt(v),spanGaps:false}))],
 hooks:{setCursor:[u=>{if(u.cursor.idx==null)u.setLegend({idx:n-1})}],drawClear:[u=>{const y=u.valToPos(100,'y',true);if(y<u.bbox.top||y>u.bbox.top+u.bbox.height)return;const c=u.ctx;c.save();c.strokeStyle='#9ca3af';c.setLineDash([2,4]);c.beginPath();c.moveTo(u.bbox.left,y);c.lineTo(u.bbox.left+u.bbox.width,y);c.stroke();c.restore()}]}}}
function draw(){const shown=u?u.series.map(s=>s.show):null;if(u)u.destroy();el.querySelectorAll('noscript').forEach(x=>x.remove());
 u=new uPlot(opts(el.clientWidth||320),[X,...C.series.map(s=>s.v)],el);u.setLegend({idx:n-1});if(shown)shown.forEach((s,i)=>{if(i&&!s)u.setSeries(i,{show:false})})}
draw();let rw=el.clientWidth;new ResizeObserver(()=>{const w=el.clientWidth;if(w&&Math.abs(w-rw)>8){rw=w;draw()}}).observe(el)});
/* 표 정렬 (data-v 숫자 기준, 빈 값은 맨 아래) */
document.querySelectorAll('table.srt').forEach(t=>t.querySelectorAll('thead th').forEach((th,i)=>{th.tabIndex=0;th.title='눌러서 정렬';
 const run=()=>{const asc=th.getAttribute('aria-sort')!=='ascending';t.querySelectorAll('thead th').forEach(o=>o.setAttribute('aria-sort','none'));th.setAttribute('aria-sort',asc?'ascending':'descending');
  const tb=t.tBodies[0],key=r=>{const c=r.cells[i];const v=c.dataset.v;return v===undefined?c.textContent.trim():v===''?null:+v};
  [...tb.rows].sort((a,b)=>{const p=key(a),q=key(b);if(p===null)return 1;if(q===null)return -1;return(typeof p==='number'?p-q:String(p).localeCompare(q,'ko'))*(asc?1:-1)}).forEach(r=>tb.appendChild(r))};
 th.onclick=run;th.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();run()}}}));
})();
