const buttons=[...document.querySelectorAll('[data-view]')]
const show=view=>{
 for(const b of buttons){
 const selected=b.dataset.view===view
 document.getElementById(b.dataset.view).hidden=!selected
 b.setAttribute('aria-pressed',selected)
 }
}
for(const btn of buttons)btn.onclick=()=>show(btn.dataset.view)
for(const link of document.querySelectorAll('a[href="#desk"]'))link.addEventListener('click',()=>show('all'))
const search=document.querySelector('input'),matches=document.querySelector('#matches')
function filter(){
 const rows=[...document.querySelectorAll('tbody tr')].filter(row=>row.cells[1].textContent.toLowerCase().includes(search.value.trim().toLowerCase()))
 matches.replaceChildren()
 for(const row of rows){
 const p=document.createElement('p'),b=document.createElement('b')
 p.textContent=row.cells[1].textContent
 b.textContent=row.cells[4].textContent
 p.append(b);matches.append(p)
 }
 if(!rows.length)matches.textContent='Совпадений нет. Измени запрос.'
}
search.oninput=filter;filter();show('all')
for(const btn of document.querySelectorAll('[data-series]'))btn.onclick=()=>{
 const series=btn.dataset.series
 document.querySelectorAll('[data-series]').forEach(b=>b.setAttribute('aria-pressed',b===btn))
 document.querySelectorAll('.column').forEach((col,i)=>col.classList.toggle('dim',series==='in'?i%2===1:series==='out'&&i%2===0))
}
