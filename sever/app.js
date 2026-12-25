const plans=[["Базовый чекап","38","Ключевой профиль крови, ферритин, щитовидная железа, витамин D, УЗИ органов брюшной полости и приём терапевта.","24 000 ₽"],["Кардио и сосуды","54","Липидный спектр с ApoB, ЭКГ с нагрузкой, эхокардиография, УЗИ брахиоцефальных артерий и консультация кардиолога.","39 500 ₽"],["Метаболизм 360°","68","Инсулинорезистентность, гормональный профиль, биоимпедансометрия, оценка сна и план сопровождения на полгода.","48 000 ₽"]]
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const dlg=$('dialog')
function choose(i){
const [name,n,desc,price]=plans[i]
for(const b of all('[data-i]'))b.setAttribute('aria-pressed',+b.dataset.i===i)
$('#name').textContent=name;$('#desc').textContent=desc;$('#number').textContent=n;$('#price').textContent=price
$('#summary').textContent=name+' · '+price
$('.ring svg').innerHTML=Array.from({length:n},(_,j)=>'<path d="M0 -100v'+(14+13*Math.cos(j*6*Math.PI/n))+'" transform="rotate('+360*j/n+')" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>').join('')
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$('.ring svg').animate([{transform:'rotate(-40deg)',opacity:.2},{transform:'none',opacity:1}],{duration:550,easing:'cubic-bezier(.16,1,.3,1)'})
}
choose(0)
for(const b of all('[data-i]'))b.onclick=()=>choose(+b.dataset.i)
for(let i=1;i<=7;i++){const date=new Date();date.setDate(date.getDate()+i);const b=document.createElement('button');b.textContent=date.toLocaleDateString('ru',{weekday:'short',day:'numeric',month:'short'});b.onclick=()=>{for(const x of all('#days button'))x.setAttribute('aria-pressed',b===x);clear()};$('#days').append(b)}
function clear(){$('[role=status]').textContent='Демо. Данные не передаются.'}
$('#days button').click()
$('select').onchange=clear
for(const b of all('[data-book]'))b.onclick=()=>{clear();dlg.showModal()}
$('#close').onclick=()=>dlg.close()
$('#confirm').onclick=()=>$('[role=status]').textContent=$('#days [aria-pressed=true]').textContent+' в '+$('select').value+'. Это пример, запись не создана.'