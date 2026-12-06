(()=>{const g=i=>+document.getElementById(i).value||0,w=n=>Math.round(n).toLocaleString('ko-KR')+' 다이아';
function run(){const d=g('c_days'),day=g('c_dia');
document.getElementById('c_out').innerHTML=`<div>월 획득 다이아</div><div class="big">${w(day*d)}</div><p>하루 ${w(day)} × ${d}일 · 주간 ${w(day*7)}</p>`}
document.querySelectorAll('#calc input').forEach(i=>i.oninput=run);run()})();
