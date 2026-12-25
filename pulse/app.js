const PRICE_PER_VIEW = 0.14;
      const state = {
        balance: 24850,
        filter: 'all',
        orders: [
          { channel: '@fin_analytics_demo', params: '3 000 / пост · 5 п/д · 14 дн.', progress: '68%', amount: 29400, status: 'active' },
          { channel: '@tech_digest_demo', params: '2 500 / пост · 4 п/д · 7 дн.', progress: '42%', amount: 9800, status: 'active' },
          { channel: '@crypto_brief_demo', params: '5 000 / пост · 3 п/д · 30 дн.', progress: '100%', amount: 63000, status: 'done' },
          { channel: '@design_notes_demo', params: '1 500 / пост · 2 п/д · 14 дн.', progress: '15%', amount: 5880, status: 'active' }
        ]
      };

      const elViews = document.getElementById('inp-views');
      const elLblViews = document.getElementById('lbl-views');
      const elPosts = document.getElementById('inp-posts');
      const elDays = document.getElementById('inp-days');
      const elChannel = document.getElementById('inp-channel');
      const elPrice = document.getElementById('calc-price');
      const elTotalViews = document.getElementById('calc-total-views');
      const elBalance = document.getElementById('balance-val');
      const elTbody = document.getElementById('orders-tbody');
      const elOrdersCount = document.getElementById('orders-count');

      function updateCalc() {
        const views = parseInt(elViews.value, 10) || 500;
        const posts = Math.max(1, Math.min(30,parseInt(elPosts.value, 10) || 1));
        const days = parseInt(elDays.value, 10) || 1;

        elLblViews.textContent = views.toLocaleString('ru-RU');
        const totalViews = views * posts * days;
        const price = Math.round(totalViews * PRICE_PER_VIEW);

        elPrice.textContent = `${price.toLocaleString('ru-RU')} ₽`;
        elTotalViews.textContent = `${totalViews.toLocaleString('ru-RU')} просмотров всего`;
        return { views, posts, days, totalViews, price };
      }

      const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],fmt=n=>n.toLocaleString('ru-RU')
const dialog=$('dialog'),err=$('#error')
let timer
function notice(s){
 const t=$('.status')
 clearTimeout(timer); t.textContent=s; t.classList.add('visible')
 timer=setTimeout(()=>t.classList.remove('visible'),2500)
}
function renderOrders(){
 elBalance.textContent=fmt(state.balance)+' ₽'
 $('#remaining').textContent='На балансе '+elBalance.textContent
 const active=state.orders.filter(o=>o.status==='active')
 const numbers=active.map(o=>o.params.replace(/\s/g,'').match(/\d+/g).map(Number))
 $('#active').textContent=new Set(active.map(o=>o.channel)).size
 const posts=numbers.reduce((a,n)=>a+n[1],0)
 $('#posts').textContent=posts
 $('#reach').textContent=fmt(Math.round(numbers.reduce((a,n)=>a+n[0]*n[1],0)/posts))
 const rows=state.orders.filter(o=>state.filter==='all'||state.filter===o.status)
 elOrdersCount.textContent=rows.length
 all('[data-filter]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.filter===state.filter)))
 elTbody.replaceChildren()
 for(const o of rows){
 const row=elTbody.insertRow(),done=o.status==='done'
 const cell=text=>{const td=row.insertCell();td.textContent=text;return td}
 cell(o.channel)
 cell(o.params)
 const progress=cell(o.progress)
 const meter=document.createElement('meter')
 meter.min=0;meter.max=100;meter.value=parseInt(o.progress);meter.setAttribute('aria-label','Выполнено для '+o.channel)
 progress.prepend(meter)
 cell(fmt(o.amount)+' ₽')
 cell(done?'Завершён':'Активен').className=done?'done':'running'
 }
}
function selectDay(btn){
 all('[data-day]').forEach(b=>b.setAttribute('aria-pressed',b===btn))
 $('#readout').textContent=btn.innerText+' · '+fmt(Number(btn.dataset.value))
}
for(const btn of all('[data-day]')){
 btn.onpointerenter=btn.onclick=btn.onfocus=()=>selectDay(btn)
 btn.onkeydown=e=>{
 if(/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();all('[data-day]')[(Number(btn.dataset.day)+(e.key==='ArrowRight'?1:6))%7].focus()}
 }
}
selectDay($('[data-day="4"]'))
for(const btn of all('[data-filter]'))btn.onclick=()=>{state.filter=btn.dataset.filter;renderOrders()}
$('#new').onclick=()=>{err.textContent='';dialog.showModal();elChannel.focus()}
$('#close').onclick=()=>dialog.close()
$('form').oninput=()=>{err.textContent='';updateCalc()}
$('form').onsubmit=e=>{
 e.preventDefault()
 const {price,views,posts,days}=updateCalc()
 const channel='@'+elChannel.value.trim().replace(/^@/,'')
 if(!/^@[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(channel)){err.textContent='Укажи название канала из 5–32 латинских букв, цифр или знаков подчёркивания. Начни с буквы.';elChannel.focus();return}
 if(state.balance<price){err.textContent='Не хватает '+fmt(price-state.balance)+' ₽. Пополни демобаланс или измени объём.';return}
 state.balance-=price
 state.orders.unshift({channel,params:fmt(views)+' / пост · '+posts+' п/д · '+days+' дн.',progress:'0%',amount:price,status:'active'})
 state.filter='all';renderOrders();dialog.close();notice('Кампания добавлена. Списано '+fmt(price)+' ₽')
}
$('#add').onclick=$('#btn-topup').onclick=()=>{state.balance+=5000;renderOrders();err.textContent='';if(!dialog.open)notice('Демобаланс пополнен на 5 000 ₽')}
updateCalc();renderOrders()
