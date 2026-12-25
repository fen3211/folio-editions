const $=s=>document.querySelector(s)
const dlg=$('dialog'),date=$('input'),result=$('[role=status]'),defaults=result.textContent
const next=new Date();next.setDate(next.getDate()+1)
date.min=next.toLocaleDateString('sv-SE')
if(next.getDay()===1)next.setDate(next.getDate()+1)
date.value=next.toLocaleDateString('sv-SE')
for(const btn of document.querySelectorAll('[data-book]'))btn.onclick=()=>dlg.showModal()
$('.close').onclick=()=>dlg.close()
$('form').oninput=()=>result.textContent=defaults
$('form').onsubmit=e=>{
 e.preventDefault()
 if(date.valueAsDate.getUTCDay()===1){result.textContent='По понедельникам бистро закрыто. Выбери другой день.';date.focus();return}
 const [time,guests,seat]=[...document.querySelectorAll('select')].map(el=>el.value)
 result.textContent=date.value.split('-').reverse().join('.')+' в '+time+' · '+guests+' · '+seat.toLowerCase()+'. '+defaults
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const image=$('.still img')
let frame
function shift(){
 frame=0
 image.style.transform=reduce.matches?'none':'translateY('+Math.min(innerHeight,Math.max(0,scrollY))*.075+'px)'
}
window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(shift)},{passive:true})
reduce.addEventListener('change',shift)
shift()
