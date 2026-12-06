(async()=>{const $=i=>document.getElementById(i),N=v=>{const x=parseFloat(v);return Number.isFinite(x)?x:null};
const [st,sv,ag]=await Promise.all([J('eclipse_stones.json'),J('eclipse_servers.json'),J('eclipse_calc_stats.json').catch(()=>({rows:[]}))]);
const has=new Set(st.rows.map(r=>r.server));const servers=[...sv.servers];
$('e_srv').innerHTML=servers.map(v=>`<option value="${esc(v)}">${esc(v)}${has.has(v)?'':' (시세 없음)'}</option>`).join('');$('e_srv').value=servers.find(v=>has.has(v))||servers[0];
// 게임 안에서 확인된 값만 (2026-10-26 강화 창·가이드 캡처): 0~+6 성공 100%, +6→+7 성공 60%/파괴 40%, 방어구 +6→+9 단계당 강화 결정 1개
const VER={rate:{},cnt:{방어구:{6:1,7:1,8:1}}};for(let k=0;k<6;k++)VER.rate[k]=100;VER.rate[6]=60;
const fillStone=()=>{const r=st.rows.find(x=>x.server===$('e_srv').value&&x.part===$('e_part').value);$('e_stone').value=r?.price??'';
$('e_stone_src').textContent=r?`거래소 최저가 ${st.date} 기준 (수정 가능)`:'이 서버 시세 없음 → 직접 입력';
const a=ag.rows.filter(x=>x.server===$('e_srv').value&&x.type==='stone'&&x.key===$('e_part').value)[0];
$('e_stat').textContent=a?`이용자 입력 통계: ${$('e_part').value} 강화석 중앙값 ${fmt(a.median)} 다이아 (표본 ${a.n}건, 기준일 ${a.date})`:`이용자 입력 통계: 표본이 ${ag.min_n||5}건 미만이라 아직 공개 안 함`};
const lv=()=>{const f=Math.max(0,parseInt($('e_from').value)||0),t=Math.min(15,parseInt($('e_to').value)||0),part=$('e_part').value,tb=$('e_lv').tBodies[0],old={};
[...tb.rows].forEach(r=>old[r.dataset.k]=[r.querySelector('.c').value,r.querySelector('.p').value]);let h='';
for(let k=f;k<t;k++){const c=VER.cnt[part]?.[k],p=VER.rate[k],o=old[k];
h+=`<tr data-k="${k}"><td>+${k}→+${k+1}</td><td><input class="c" type="number" min="0" aria-label="+${k} 강화석 개수" value="${o?o[0]:c??''}" placeholder="미확인"></td><td><input class="p" type="number" min="0" max="100" aria-label="+${k} 성공 확률" value="${o?o[1]:p??''}" placeholder="미확인"></td><td>${c!=null||p!=null?'게임 화면 확인':'직접 입력'}</td></tr>`}
tb.innerHTML=h||'<tr><td colspan="4">목표가 시작보다 높아야 해</td></tr>'};
const w=v=>v==null?'—':fmt(Math.round(v*10)/10);
const calc=()=>{const rows=[...$('e_lv').tBodies[0].rows].filter(r=>r.dataset.k),cnt=rows.map(r=>N(r.querySelector('.c').value)),pr=rows.map(r=>N(r.querySelector('.p').value));
const bound=$('e_bound').checked,sp=bound?0:N($('e_stone').value),base=N($('e_base').value),sale=N($('e_sale').value),fee=(N($('e_fee').value)??7)/100;
if(!rows.length||cnt.some(x=>x==null)||sp==null||base==null||sale==null){$('e_out').innerHTML='<p>빈칸(미확인 강화석 개수, 가격)을 채워줘.</p>';return false}
const stones=cnt.reduce((a,b)=>a+b,0),stoneCost=stones*sp,cost=base+stoneCost,after=sale*(1-fee),net=after-cost;
let ex='<p>성공 확률이 빈 단계가 있어 기대값은 생략 (한 번에 성공한다고 가정한 값).</p>';
if(pr.every(x=>x!=null)){let reach=1,es=0;cnt.forEach((c,i)=>{es+=c*reach;reach*=pr[i]/100});if(reach>0){const ec=(base+es*sp)/reach;ex=`<p>성공 확률 반영 (파괴 시 새 템으로 다시): 성공 확률 ${w(reach*100)}% · 성공 1개당 기대 비용 ${w(ec)} · 기대 순익 ${w(after-ec)} 다이아</p>`}}
$('e_out').innerHTML=`<div>순익 (수수료 ${w(fee*100)}% 뒤)</div><div class="big ${net<0?'neg':''}">${w(net)} 다이아</div>
<p>필요 강화석 ${fmt(stones)}개 × ${w(sp)} = ${w(stoneCost)}${bound?' (교환불가 강화석: 0)':''}<br>총비용 ${w(cost)} = 템 ${w(base)} + 강화석 ${w(stoneCost)}<br>판매 ${w(sale)} → 수수료 뒤 ${w(after)}<br>ROI ${cost>0?w(net/cost*100)+'%':'—'} · 강화석 1개당 순익 ${stones>0?w(net/stones):'—'}</p>${ex}`;return true};
const save=()=>fetch('/api/calc',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({server:$('e_srv').value,part:$('e_part').value,stone_price:$('e_bound').checked?null:N($('e_stone').value),item:$('e_item').value,level:parseInt($('e_to').value),item_price:N($('e_base').value),sale_price:N($('e_sale').value),ts:new Date().toISOString()})}).catch(()=>{});
$('e_srv').onchange=$('e_part').onchange=()=>{fillStone();lv()};$('e_from').onchange=$('e_to').onchange=lv;
$('e_go').onclick=()=>{if(calc())save()};fillStone();lv()})().catch(e=>console.error(e));
