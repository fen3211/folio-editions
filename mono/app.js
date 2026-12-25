const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const display=$('#display')
if(window.WebGL2RenderingContext){
 import('./speaker.js').then(({mount})=>mount(display)).catch(()=>display.classList.add('fallback')).finally(()=>{display.dataset.loaded='yes'})
}else display.dataset.loaded='yes'
for(const radio of all('input[name=finish]'))radio.onchange=()=>document.body.classList.toggle('dark',radio.value==='1')
const items=[{name:'S1 / Алюминий',price:148000,n:0},{name:'S1 / Графит',price:148000,n:0},{name:'Модуль SYNTH',price:64000,n:0}]
const fmt=v=>v.toLocaleString('ru-RU')+' ₽'
function cart(){
 const rows=items.map((item,i)=>item.n?'<div class="row"><b>'+item.name+'</b><div><button data-i="'+i+'" data-d="-1" aria-label="Уменьшить количество '+item.name+'">−</button> '+item.n+' <button data-i="'+i+'" data-d="1" aria-label="Увеличить количество '+item.name+'">+</button></div><span>'+fmt(item.n*item.price)+'</span></div>':'').join('')
 $('#items').innerHTML=rows||'<p>Корзина пуста</p>'
 $('#total').textContent=rows?'Итого '+fmt(items.reduce((s,i)=>s+i.price*i.n,0)):''
 $('#download').hidden=!rows
 $('#count').textContent=items.reduce((s,i)=>s+i.n,0)
 for(const btn of all('[data-i]'))btn.onclick=()=>{
 const item=items[btn.dataset.i];item.n+=Number(btn.dataset.d)
 cart();($('.row button[data-i="'+btn.dataset.i+'"][data-d="'+btn.dataset.d+'"]')||$('#cart .close')).focus()
 }
 if(!$('#cart').open)$('#cart').showModal()
}
$('#basket').onclick=cart
for(const btn of all('[data-product]'))btn.onclick=()=>{items[btn.dataset.product==='synth'?2:Number($('input[name=finish]:checked').value)].n++;cart()}
for(const btn of all('.close'))btn.onclick=()=>btn.closest('dialog').close()
for(const btn of all('[data-visit]'))btn.onclick=()=>$('#visit').showModal()
$('#download').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['MONOLITH LAB\n'+items.filter(i=>i.n).map(i=>i.name+' × '+i.n+' — '+fmt(i.n*i.price)).join('\n')+'\n'+$('#total').textContent],{type:'text/plain;charset=utf-8'}))
 link.download='MONOLITH.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)
}
const date=$('input[type=date]'),now=new Date()
now.setDate(now.getDate()+1)
date.min=date.value=now.toLocaleDateString('sv-SE')
$('form').onsubmit=e=>{
 e.preventDefault()
 $('#visit [role=status]').textContent=date.value.split('-').reverse().join('.')+' в '+$('select').value+'. Демо, запись не отправлена.'
}
$('form').oninput=()=>$('#visit [role=status]').textContent=''
