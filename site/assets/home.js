/* 홈 게임 검색: 이름·별칭·영문·초성(ㅇㅋㄹㅅ) 자동완성 → /game/<slug>/ */
(()=>{const inp=document.getElementById('gq'),box=document.getElementById('gq-list'),src=document.getElementById('games-index');if(!inp||!src)return;
const G=JSON.parse(src.textContent),CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const cho=c=>{const k=c.charCodeAt(0)-0xAC00;return k>=0&&k<11172?CHO[Math.floor(k/588)]:c};
const norm=s=>String(s).toLowerCase().replace(/[\s:·\-_()]/g,'');
const isCho=c=>CHO.includes(c);
function at(t,q){/* q가 t 안에 있는 위치(초성 글자는 그 초성으로 시작하는 음절과 일치), 없으면 -1 */
for(let i=0;i+q.length<=t.length;i++){let ok=true;for(let j=0;j<q.length;j++){const a=q[j],b=t[i+j];if(a!==b&&!(isCho(a)&&cho(b)===a)){ok=false;break}}if(ok)return i}return -1}
function score(g,q){let best=0;[g.name,g.full,g.slug,...g.aliases].forEach((t,k)=>{const p=at(norm(t),q);if(p<0)return;const s=(p===0?3:2)-(k?0.5:0);if(s>best)best=s});return best}
let cur=-1,res=[];
const go=g=>{location.href='/game/'+g.slug+'/'};
const fmt=v=>v==null?'—':Math.round(v).toLocaleString('ko-KR');
function render(){const q=norm(inp.value);if(!q){box.hidden=true;inp.setAttribute('aria-expanded','false');return}
res=G.map(g=>[score(g,q),g]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);cur=res.length?0:-1;
box.innerHTML=res.length?res.map((g,i)=>`<li role="option" id="gq-o${i}" aria-selected="${i===cur}" data-i="${i}"><span><b>${g.name}</b> <span class="al">${g.aliases.slice(0,2).join(' · ')}</span></span><span class="al">${fmt(g.price)}원 / ${g.unit}</span></li>`).join(''):'<li class="none" role="option" aria-disabled="true">검색 결과 없음 · <a href="/report/">수집 요청</a></li>';
box.hidden=false;inp.setAttribute('aria-expanded','true');sel()}
function sel(){[...box.children].forEach((li,i)=>li.setAttribute('aria-selected',String(i===cur)));if(cur>=0){inp.setAttribute('aria-activedescendant','gq-o'+cur);box.children[cur].scrollIntoView({block:'nearest'})}else inp.removeAttribute('aria-activedescendant')}
inp.addEventListener('input',render);inp.addEventListener('focus',render);
inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&res.length){e.preventDefault();cur=(cur+1)%res.length;sel()}else if(e.key==='ArrowUp'&&res.length){e.preventDefault();cur=(cur-1+res.length)%res.length;sel()}
else if(e.key==='Enter'){e.preventDefault();if(cur>=0)go(res[cur])}else if(e.key==='Escape'){box.hidden=true;inp.setAttribute('aria-expanded','false')}});
box.addEventListener('mousedown',e=>{const li=e.target.closest('li[data-i]');if(li){e.preventDefault();go(res[+li.dataset.i])}});
document.addEventListener('click',e=>{if(!e.target.closest('.gsearch')){box.hidden=true;inp.setAttribute('aria-expanded','false')}});
})();
