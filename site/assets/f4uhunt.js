/* 판타지포유 사냥터 효율 (data/f4u_fields.json 실측만, 없으면 '측정 중') */
(async()=>{const $=i=>document.getElementById(i);const d=await J('f4u_fields.json');
const md=s=>s?(+s.slice(5,7))+'/'+(+s.slice(8,10)):'';
const tag=(n,date)=>`<small class="ms">실측 ${n?n:'?'}회${date?'·'+md(date):''}</small>`;
const wait='<span class="ms0">—</span>';
const F=d.flask||{};
$('h_meta').innerHTML=`데이터 ${esc(d.exported_at)} 기준 · 수통 ${F.gold!=null?fmt(F.gold)+'골드':'?'}·수분 +${F.water??'?'} ${F.gold!=null?tag(null,F.date):''}`;
function row(f,L){const lv=f.mob_level&&f.mob_level.v,hi=lv?lv[1]:null;
 const diff=L&&lv?(lv[0]===lv[1]?`${lv[0]-L}`:`${lv[0]-L}~${lv[1]-L}`):null;
 const dv=L&&lv?hi-L:null;
 const g=f.gold_h,w=f.water_per_min,x=f.exp_pct_h;
 let net=null,netH=wait;
 if(g&&w&&F.gold!=null&&F.water){net=g.v-(w.v*60/F.water)*F.gold;const n=g.n&&w.n?Math.min(g.n,w.n):null;const dt=[g.date,w.date].sort().pop();netH=`${fmt(Math.round(net))}${tag(n,dt)}`}
 else if(g||w)netH=`<span class="ms0">—</span><small class="ms">${g?'수분':'골드'} 측정 중</small>`;
 const exH=x?`${x.v}%${tag(x.n,x.date)}`:wait;
 const upH=x&&x.v>0?`${(100/x.v).toFixed(1)}시간${tag(x.n,x.date)}`:wait;
 const lvH=lv?`${lv[0]===lv[1]?lv[0]:lv[0]+'~'+lv[1]}${tag(f.mob_level.n,f.mob_level.date)}`:wait;
 const diffH=diff==null?(lv?'<small class="ms">레벨 입력</small>':wait):`<b class="${dv<=-2?'ok':'warn'}">${diff}</b>`;
 return {dv,net,html:`<tr><th scope="row">${esc(f.name)}<small class="ms">${esc(f.region||'')}${f.mob?' · '+esc(f.mob):''}</small></th><td class="n" data-l="몹 Lv">${lvH}</td><td class="n" data-l="레벨 차">${diffH}</td><td class="n" data-l="순골드/h">${netH}</td><td class="n" data-l="경험치 %/h">${exH}</td><td class="n" data-l="레벨업">${upH}</td></tr>`}}
function draw(){const L=parseInt($('h_lv').value)||null;
 const empty=f=>!f.mob_level&&!f.gold_h&&!f.exp_pct_h&&!f.water_per_min;
 const rs=d.fields.filter(f=>!empty(f)).map(f=>row(f,L)),none=d.fields.filter(empty);
 const grp=r=>r.dv==null?2:r.dv<=-2?0:1;
 rs.sort((a,b)=>grp(a)-grp(b)||(b.net??-1e12)-(a.net??-1e12)||(a.dv??0)-(b.dv??0));
 const H=['몹 레벨이 내 레벨 −2 이하','몹 레벨 차 −1 이상 (몹이 강하거나 비슷함)','몹 레벨 미측정'];let last=-1,out='';
 rs.forEach(r=>{if(L){const g=grp(r);if(g!==last){out+=`<tr class="grp"><th colspan="6">${H[g]}</th></tr>`;last=g}}out+=r.html});
 if(none.length)out+=`<tr class="grp"><th colspan="6">아직 측정 전 ${none.length}곳</th></tr><tr class="none"><td colspan="6">${none.map(f=>esc(f.name)).join(' · ')}</td></tr>`;
 $('h_tbl').tBodies[0].innerHTML=out;
 const ok=rs.filter(r=>r.dv!=null&&r.dv<=-2),best=ok.filter(r=>r.net!=null).sort((a,b)=>b.net-a.net)[0];
 $('h_sum').innerHTML=!L?'<p>레벨을 넣으면 몹 레벨이 내 레벨보다 2 이상 낮은 필드를 위에 모아 줘.</p>':
  `<div class="big">${ok.length}곳</div><p>Lv${L} 기준 몹 레벨 −2 이하 필드${best?` · 순골드 실측 최고 ${fmt(Math.round(best.net))}골드/h`:' · 이 중 순골드 실측 필드는 아직 없음'}</p>`}
$('h_lv').addEventListener('input',draw);draw()})().catch(e=>{console.error(e);document.querySelector('#h_tbl tbody').innerHTML='<tr><td colspan="6">데이터를 불러오지 못했어.</td></tr>'});
