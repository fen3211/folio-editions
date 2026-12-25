const projects=[["К–14","Вилла среди сосен","Репино","420","2025","villa","Монолитный бетон, обожжённый кедр, панорамное остекление"],["И–08","Галерея тишины","Крестовский","310","2025","minimal","Светлая древесина и известковая штукатурка. Глубокий проём обрамляет сосны за окном."],["К–10","Дом у озера","Карелия","280","2024","house2","Треугольный фронтон и сплошное остекление. Дом вписан в просвет между стволами сосен."],["П–04","Бетонный павильон","Охта","190","2024","pavilion","Изогнутые бетонные стены направляют верхний свет вглубь павильона."]];
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const slide=$('.window input'),stage=$('.window')
function wipe(){
 stage.style.setProperty('--pos',slide.value+'%')
 slide.setAttribute('aria-valuetext',slide.value+'% фотографии')
 all('[data-pos]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pos===slide.value))
}
slide.oninput=()=>{stage.classList.remove('ease');wipe()}
for(const b of all('[data-pos]'))b.onclick=()=>{stage.classList.add('ease');slide.value=b.dataset.pos;wipe()}
wipe()
for(const b of all('[data-brief]'))b.onclick=()=>$('#brief').showModal()
for(const b of all('.close'))b.onclick=()=>b.closest('dialog').close()
let idx=0
function show(i){
 idx=i
 const [id,name,place,size,year,img,info]=projects[i]
 $('#image').src=img+'.webp';$('#image').alt=name
 $('#name').textContent=name;$('#id').textContent=[id,place,size+' м²',year].join(' · ')
 $('#description').textContent=info
 if(!$('#detail').open)$('#detail').showModal()
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$('#image').animate([{opacity:.3,clipPath:'inset(0 10% 0 0)'},{opacity:1,clipPath:'inset(0)'}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'})
}
for(const btn of all('[data-index]'))btn.onclick=()=>show(+btn.dataset.index)
$('#next').onclick=()=>show((idx+1)%projects.length)
$('#detail').onkeydown=e=>{if(e.key==='ArrowRight')$('#next').click();if(e.key==='ArrowLeft')show((idx+projects.length-1)%projects.length)}
$('#save').onclick=()=>{
 const fields=all('#brief :is(input,textarea,select)')
 if(!fields.every(x=>x.reportValidity()))return
 const text=fields.map((x,i)=>['Объект','Участок','Площадь, м²','Примечания'][i]+' — '+(x.value.trim()||'Уточнить')).join('\n')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['KURO\n'+text],{type:'text/plain;charset=utf-8'}))
 link.download='KURO-brief.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 $('#brief [role=status]').textContent='Бриф подготовлен. В мастерскую ничего не отправлено.'
}
