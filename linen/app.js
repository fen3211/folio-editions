const PRODUCTS = [
        {
          id: 1,
          cat: 'bedding',
          catLabel: 'Постельное бельё',
          title: 'Комплект «Облачный хлопок»',
          meta: 'Сатин 300 TC · 100% хлопок',
          texture: 'plain',
          colors: [
            { name: 'Тёплый серый', hex: '#A4A29E' },
            { name: 'Слоновая кость', hex: '#EAE4DA' },
            { name: 'Шалфей', hex: '#9BA898' }
          ],
          sizes: [
            { label: '1.5-спальный', price: 5900 },
            { label: '2-спальный', price: 6900 },
            { label: 'Евро', price: 7800 }
          ]
        },
        {
          id: 2,
          cat: 'bedding',
          catLabel: 'Постельное бельё',
          title: 'Комплект «Умягчённый лён»',
          meta: '100% европейский лён · Stonewash',
          texture: 'plain',
          colors: [
            { name: 'Натуральный лён', hex: '#D6CEC2' },
            { name: 'Графит', hex: '#545350' },
            { name: 'Пыльная роза', hex: '#C8B0AC' }
          ],
          sizes: [
            { label: '1.5-спальный', price: 8400 },
            { label: '2-спальный', price: 9600 },
            { label: 'Евро', price: 10900 }
          ]
        },
        {
          id: 3,
          cat: 'bedding',
          catLabel: 'Постельное бельё',
          title: 'Комплект «Тонкая полоска»',
          meta: 'Перкаль · Жаккардовая нить',
          texture: 'stripe',
          colors: [
            { name: 'Молочный', hex: '#ECEAE6' },
            { name: 'Туман', hex: '#C4C9CC' }
          ],
          sizes: [
            { label: '1.5-спальный', price: 6200 },
            { label: '2-спальный', price: 7200 },
            { label: 'Евро', price: 8100 }
          ]
        },
        {
          id: 4,
          cat: 'towels',
          catLabel: 'Полотенца',
          title: 'Набор махровых полотенец',
          meta: 'Плотность 650 г/м² · 3 предмета',
          texture: 'waffle',
          colors: [
            { name: 'Песчаный', hex: '#D8CFC2' },
            { name: 'Камень', hex: '#8F8D88' },
            { name: 'Белый', hex: '#F3F1ED' }
          ],
          sizes: [
            { label: '50×90 см', price: 2400 },
            { label: '70×140 см', price: 3600 }
          ]
        },
        {
          id: 5,
          cat: 'throws',
          catLabel: 'Пледы и покрывала',
          title: 'Плед «Вафельное плетение»',
          meta: 'Органический хлопок · 150×200 см',
          texture: 'waffle',
          colors: [
            { name: 'Оливковый', hex: '#8E9784' },
            { name: 'Овсяный', hex: '#DDD5C7' },
            { name: 'Терракота', hex: '#B97B67' }
          ],
          sizes: [
            { label: '1.5-спальный', price: 4200 },
            { label: 'Евро', price: 5400 }
          ]
        },
        {
          id: 6,
          cat: 'robes',
          catLabel: 'Халаты',
          title: 'Халат «Спа Вафля»',
          meta: 'Лёгкий вафельный хлопок · Унисекс',
          texture: 'waffle',
          colors: [
            { name: 'Светлый лён', hex: '#E5DFD5' },
            { name: 'Угольный', hex: '#4B4A48' }
          ],
          sizes: [
            { label: 'S/M', price: 5200 },
            { label: 'L/XL', price: 5500 }
          ]
        },
        {
          id: 7,
          cat: 'throws',
          catLabel: 'Пледы и покрывала',
          title: 'Покрывало «Стеганый сатин»',
          meta: 'Двустороннее · 220×240 см',
          texture: 'plain',
          colors: [
            { name: 'Тёплый беж', hex: '#CFC6B8' },
            { name: 'Дымчатый', hex: '#9A9B9E' }
          ],
          sizes: [
            { label: '2-спальный', price: 6800 },
            { label: 'Евро', price: 7900 }
          ]
        },
        {
          id: 8,
          cat: 'towels',
          catLabel: 'Полотенца',
          title: 'Коврик для ванной «Плюш»',
          meta: 'Плотная петля 900 г/м² · 60×90 см',
          texture: 'plain',
          colors: [
            { name: 'Белый', hex: '#EFECE7' },
            { name: 'Графит', hex: '#63615E' }
          ],
          sizes: [
            { label: '60×90 см', price: 2100 }
          ]
        }
      ];
const state = {cat:'all',query:'',choices:new Map(PRODUCTS.map(p=>[p.id,{c:0,s:Math.min(1,p.sizes.length-1)}])),cart:new Map([['1-0-1',{id:1,c:0,s:1,qty:1}]])};
const $ = id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const hex=(h,delta)=>'#'+h.slice(1).match(/../g).map(v=>Math.max(0,Math.min(255,parseInt(v,16)+delta)).toString(16).padStart(2,'0')).join('');
let serial=0;
function illustration(p,c,story=false){
 const x=p.colors[c].hex, light=hex(x,28), dark=hex(x,-30), deeper=hex(x,-55), mid=hex(x,5), uid='f'+(++serial), tex=p.texture==='stripe'?'stripe':p.texture==='waffle'?'waffle': 'weave';
 const ref=k=>'url(#'+uid+k+')';
 const path=(d,fill,extra='')=>'<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
 const fabric=(d,shade='top',extra='')=>path(d,ref(shade),extra)+path(d,ref(tex),'opacity=".29" '+extra);
 const seam=(d,op=.48)=>path(d,'none','stroke="'+deeper+'" stroke-opacity="'+op+'" stroke-width=".85" stroke-linecap="round"');
 const shadow=(cx,cy,rx,ry)=>'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#3b3b2b" opacity=".24" filter="'+ref('blur')+'"/>';
 const layer=(dx,dy,s=1)=>{const top='M48 105 Q58 88 113 83 L243 76 Q266 76 278 88 L306 123 Q311 133 297 139 L111 157 Q90 159 76 150 L43 123 Q38 115 48 105Z',side='M43 119 Q54 130 76 146 Q87 155 110 153 L298 133 Q308 130 306 123 L305 150 Q303 159 289 161 L113 181 Q90 184 75 175 L43 146 Q37 137 43 119Z';return '<g transform="translate('+dx+' '+dy+') scale('+s+')">'+shadow(175,164,126,17)+fabric(side,'side')+fabric(top)+seam('M48 127Q72 150 111 158L296 138')+seam('M47 143Q73 170 110 175L296 156')+path('M70 113Q143 93 220 97M101 144Q170 113 257 106','none','stroke="'+light+'" stroke-width="2" opacity=".4" stroke-linecap="round"')+'</g>'};
 let body='';
 if(p.id===1||p.id===2||p.id===3){body=layer(3,115,1)+layer(14,76,.94)+layer(27,39,.88);if(p.id===2)body=layer(12,110,1)+layer(23,69,.94)+layer(28,25,.9);}
 if(p.id===4){body=layer(12,124,.98)+layer(29,79,.89)+layer(42,39,.8)+path('M91 178Q170 190 277 160','none','stroke="'+light+'" stroke-width="5" opacity=".65"');}
 if(p.id===5||p.id===7){const drape='M63 77Q70 63 104 72 L270 65Q289 67 290 98L281 303Q246 287 208 307Q182 321 152 300 Q114 286 79 313 Q65 309 50 291 L66 133Q68 103 63 77Z';body=shadow(177,305,128,26)+fabric(drape,'drape')+seam('M64 91Q112 87 113 133L95 289')+seam('M170 79Q191 145 174 193T161 304')+seam('M239 77Q208 145 228 193T220 303')+path('M72 84Q111 101 97 168T84 284M153 82Q178 150 158 225T150 292M254 79Q231 150 252 251','none','stroke="'+light+'" stroke-width="14" opacity=".32" filter="'+ref('soft')+'"');if(p.id===5){for(let i=0;i<27;i++){const px=68+i*7;body+=path('M'+px+' 298q-3 11 -4 21','none','stroke="'+dark+'" stroke-width="1.6" opacity=".6"')}}else body+=path('M78 104l185 174M68 156l145 141M113 80l160 155M263 101L79 282M223 82L62 236M270 151L136 287','none','stroke="'+deeper+'" stroke-width="1" opacity=".24"');}
 if(p.id===6){const robe='M144 71L117 82L67 105L35 203L77 222L112 146L105 293Q175 317 248 293L241 146L277 222L317 202L284 105L235 82L208 71Q176 90 144 71Z';body=shadow(175,307,123,18)+path('M92 73L175 40L258 73M175 40v-16q-2-11 8-13q13 0 9 11','none','stroke="#574a37" stroke-width="4" stroke-linecap="round"')+fabric(robe,'drape')+fabric('M144 71L130 92L165 164L176 149L159 92Z','side')+fabric('M208 71L224 92L175 162L166 147L195 91Z','top')+seam('M176 161L171 294')+fabric('M110 168Q173 178 243 165L241 180Q172 195 111 183Z','side')+fabric('M181 184L170 245L184 249L196 187Z','top')+fabric('M191 182L222 230L232 225L202 178Z','side')+seam('M115 215L143 215L142 252L116 250Z')+seam('M213 215L239 214L239 251L213 252Z');}
 if(p.id===8){const mat='M61 111 Q53 111 53 124 L44 268 Q44 279 57 280 L289 264 Q307 262 307 248 L300 101 Q299 91 286 92Z';body=shadow(175,270,124,27)+fabric(mat,'side')+fabric('M65 101L286 82Q300 82 300 98L307 248Q307 259 291 260L60 276Q48 276 45 263L54 115Q55 104 65 101Z','top')+path('M76 119L279 102L285 240L67 252Z','none','stroke="'+dark+'" stroke-width="8" opacity=".34"')+path('M89 131L266 117L272 225L80 239Z','none','stroke="'+light+'" stroke-width="3" opacity=".5"');}
 return '<svg viewBox="0 0 352 370" preserveAspectRatio="'+(story?'xMidYMid slice':'xMidYMid meet')+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Иллюстрация: '+p.title+' — '+p.colors[c].name+'"><defs><linearGradient id="'+uid+'bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e5dfd0"/><stop offset="1" stop-color="#b7b3a1"/></linearGradient><linearGradient id="'+uid+'top" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="'+light+'"/><stop offset=".48" stop-color="'+mid+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient><linearGradient id="'+uid+'side" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+dark+'"/><stop offset=".35" stop-color="'+mid+'"/><stop offset="1" stop-color="'+deeper+'"/></linearGradient><linearGradient id="'+uid+'drape" x1="0" y1="0" x2="1" y2="0"><stop stop-color="'+dark+'"/><stop offset=".18" stop-color="'+light+'"/><stop offset=".35" stop-color="'+mid+'"/><stop offset=".51" stop-color="'+dark+'"/><stop offset=".69" stop-color="'+light+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient><pattern id="'+uid+'weave" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 .5H3M.5 0V3" stroke="#fff" stroke-opacity=".55" stroke-width=".6"/><path d="M0 2H3M2 0V3" stroke="#3a362b" stroke-opacity=".5" stroke-width=".5"/></pattern><pattern id="'+uid+'waffle" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="6" height="6" rx="1" fill="none" stroke="#fff" stroke-width=".9" opacity=".8"/><path d="M1 5h4V1" stroke="#3c3a2d" stroke-width="1.3" opacity=".65"/></pattern><pattern id="'+uid+'stripe" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-5)"><path d="M5 0v14M7 0v14" stroke="#5b655a" stroke-width=".8"/></pattern><filter id="'+uid+'blur"><feGaussianBlur stdDeviation="11"/></filter><filter id="'+uid+'soft"><feGaussianBlur stdDeviation="5"/></filter><filter id="'+uid+'grain"><feTurbulence type="fractalNoise" baseFrequency=".69" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs><rect width="352" height="370" fill="'+ref('bg')+'"/><path d="M-35 45L95 -30L352 251V322Z" fill="#fff8e2" opacity=".19"/><path d="M0 310Q130 280 352 320V370H0Z" fill="#beb9a6" opacity=".35"/>'+body+'</svg>';
}
function renderProducts(focus=null){
 const list=PRODUCTS.filter(p=>(state.cat==='all'||p.cat===state.cat)&&(!state.query||[p.title,p.meta,p.catLabel,...p.colors.map(c=>c.name)].join(' ').toLocaleLowerCase('ru').includes(state.query)));
 $('results').textContent='Товаров: '+list.length;
 $('products').innerHTML=list.length?list.map(p=>{
 const o=state.choices.get(p.id);
 return '<article class="product" data-product="'+p.id+'"><div class="product-art">'+illustration(p,o.c)+'<span class="number">'+String(p.id).padStart(2,'0')+'</span><span class="art-label">ИЛЛЮСТРАЦИЯ ФАКТУРЫ</span></div><p class="product-cat">'+p.catLabel+'</p><h3>'+p.title+'</h3><p class="meta">'+p.meta+'</p><div class="price">'+money(p.sizes[o.s].price)+'</div><div class="swatches" role="group" aria-label="Цвет">'+p.colors.map((c,i)=>'<button class="swatch" style="--color:'+c.hex+'" data-color="'+i+'" data-id="'+p.id+'" aria-label="'+c.name+'" aria-pressed="'+(i===o.c)+'"><span></span></button>').join('')+'</div><div class="color-label">'+p.colors[o.c].name+'</div><div class="sizes" role="group" aria-label="Размер">'+p.sizes.map((s,i)=>'<button class="size" data-size="'+i+'" data-id="'+p.id+'" aria-pressed="'+(i===o.s)+'">'+s.label+'</button>').join('')+'</div><button class="buy" data-add="'+p.id+'">В корзину <span aria-hidden="true">+</span></button></article>';
 }).join(''):'<div class="empty"><div><p>Ничего не найдено.</p><button data-reset>Сбросить фильтры и поиск</button></div></div>';
 if(focus) document.querySelector(focus)?.focus({preventScroll:true});
}
function setCat(cat,scroll=false){state.cat=cat;document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===cat)));renderProducts();if(scroll)$('catalog').scrollIntoView();}
const quantity=()=>[...state.cart.values()].reduce((sum,x)=>sum+x.qty,0);
function renderCart(focus=null){
 $('count').textContent=quantity();
 $('open-cart').setAttribute('aria-label','Корзина: '+quantity()+' товаров');
 $('cart-items').innerHTML=state.cart.size?[...state.cart].map(([key,x])=>{const p=PRODUCTS.find(p=>p.id===x.id);return '<div class="cart-item">'+illustration(p,x.c)+'<div><h3>'+p.title+'</h3><p>'+p.colors[x.c].name+' · '+p.sizes[x.s].label+'</p><p>'+money(p.sizes[x.s].price*x.qty)+'</p><div class="cart-actions"><div class="qty"><button data-dec="'+key+'" aria-label="Уменьшить количество '+p.title+'">−</button><span>'+x.qty+'</span><button data-inc="'+key+'" aria-label="Увеличить количество '+p.title+'">+</button></div><button class="remove" data-remove="'+key+'">Удалить</button></div></div></div>'}).join(''):'<p class="empty">Корзина пока пуста.</p>';
 $('total').textContent=money([...state.cart.values()].reduce((sum,x)=>sum+PRODUCTS.find(p=>p.id===x.id).sizes[x.s].price*x.qty,0));$('checkout').disabled=!state.cart.size;
 if(focus)(document.querySelector(focus)||$('close-cart')).focus({preventScroll:true});
}
let toastTimer;function notify(msg){$('toast').textContent=msg;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3000)}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.jump){setCat(d.jump,true);return}
 if(d.filter){setCat(d.filter);return}
 if(d.reset!==undefined){state.query='';$('search').value='';setCat('all');$('search').focus();return}
 if(d.color!==undefined||d.size!==undefined){const o=state.choices.get(Number(d.id));if(d.color!==undefined){o.c=Number(d.color);renderProducts('[data-id="'+d.id+'"][data-color="'+d.color+'"]')}else{o.s=Number(d.size);renderProducts('[data-id="'+d.id+'"][data-size="'+d.size+'"]')}return}
 if(d.add){const id=Number(d.add),o=state.choices.get(id),key=[id,o.c,o.s].join('-');const x=state.cart.get(key);if(x)x.qty++;else state.cart.set(key,{id,c:o.c,s:o.s,qty:1});renderCart();notify('Товар добавлен в корзину');return}
 for(const action of ['inc','dec','remove'])if(d[action]){const key=d[action],x=state.cart.get(key);if(action==='inc')x.qty++;if(action==='dec')x.qty--;if(action==='remove'||x.qty<=0)state.cart.delete(key);renderCart('[data-'+action+'="'+key+'"]');return}
});
$('search').addEventListener('input',e=>{state.query=e.target.value.trim().toLocaleLowerCase('ru');renderProducts()});
$('open-cart').addEventListener('click',()=>{renderCart();$('cart').showModal();$('close-cart').focus()});
$('close-cart').addEventListener('click',()=>$('cart').close());
$('cart').addEventListener('click',e=>{if(e.target===$('cart'))$('cart').close()});
$('checkout').addEventListener('click',()=>{state.cart.clear();renderCart();$('cart').close();notify('Демо-заказ оформлен. Оплата не производилась.')});
$('story-visual').innerHTML=illustration(PRODUCTS.find(p=>p.id===5),0,true);
renderProducts();renderCart();

