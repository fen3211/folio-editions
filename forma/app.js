{
const one=s=>document.querySelector(s),bag=one('#bag'),cart=new Map()
const money=n=>n.toLocaleString('ru-RU')+' ₽'
function openBag(){
 let sum=0,qty=0
 const list=one('#lines')
 list.replaceChildren()
 for(const [name,item] of cart){
 const row=document.createElement('div'),title=document.createElement('b'),control=document.createElement('div')
 title.textContent=name;row.append(title,control,money(item.n*item.price));list.append(row)
 for(const add of [-1,1]){
 const btn=document.createElement('button')
 btn.textContent=add===1?'+':'−'
 btn.setAttribute('aria-label',(add===1?'Добавить ':'Убрать ')+name)
 btn.onclick=()=>{item.n+=add;if(!item.n)cart.delete(name);openBag();(Array.from(list.querySelectorAll('button')).find(b=>b.ariaLabel===btn.ariaLabel)||one('#dismiss')).focus()}
 control.append(btn)
 if(add===-1)control.append(' '+item.n+' ')
 }
 sum+=item.n*item.price;qty+=item.n
 }
 one('#sum').textContent=qty?'Итого '+money(sum):'Пока пусто'
 one('#qty').textContent=qty;one('#export').hidden=!qty
 if(!bag.open)bag.showModal()
}
one('#cartOpen').onclick=openBag
one('#dismiss').onclick=()=>bag.close()
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-buy]')
 if(!b)return
 const name=b.dataset.buy
 if(!cart.has(name))cart.set(name,{n:0,price:Number(b.dataset.price)})
 cart.get(name).n++;openBag()
})
one('#export').onclick=()=>{
 const a=document.createElement('a')
 const lines=Array.from(cart,([name,x])=>name+' × '+x.n+' — '+money(x.n*x.price))
 a.href=URL.createObjectURL(new Blob([lines.join('\n')+'\n'+one('#sum').textContent],{type:'text/plain;charset=utf-8'}))
 a.download='order.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
}
for(const b of document.querySelectorAll('[data-type]'))b.onclick=()=>{for(const x of document.querySelectorAll('[data-type]'))x.setAttribute('aria-pressed',x===b);for(const a of document.querySelectorAll('article'))a.hidden=b.dataset.type!=='0'&&b.dataset.type!==a.dataset.method}
document.querySelector('[data-type]').click()