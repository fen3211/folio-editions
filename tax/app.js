const state = {
        mode: 'add', // 'add' | 'extract'
        rate: 22,
        amount: 125000,
        activeJournalIdx: 0,
        journal: [
          { label: 'Счёт #404-002', mode: 'add', rate: 22, amount: 125000 },
          { label: 'УСН поставка', mode: 'add', rate: 7, amount: 340000 },
          { label: 'Выделение НДС', mode: 'extract', rate: 22, amount: 500000 }
        ]
      };

      function round2(n) {
        return Math.round((n + Number.EPSILON) * 100) / 100;
      }

      function fmtMoney(n, withCur = true) {
        const parts = round2(n).toFixed(2).split('.');
        const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
        return withCur ? `${intPart},${parts[1]} ₽` : `${intPart},${parts[1]}`;
      }

      function fmtInput(n) {
        if (!n && n !== 0) return '';
        const [i, d] = String(n).split('.');
        const fi = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
        return d !== undefined ? `${fi},${d}` : fi;
      }

      function parseAmount(raw) {
        if (!raw) return 0;
        const cleaned = raw.replace(/\s+/g, '').replace(',', '.').replace(/[^0-9.]/g, '');
        const dot = cleaned.indexOf('.');
        const norm = dot !== -1 ? cleaned.slice(0, dot + 1) + cleaned.slice(dot + 1).replace(/\./g, '') : cleaned;
        const v = parseFloat(norm);
        return Number.isFinite(v) && v >= 0 ? Math.min(v, 999999999999.99) : 0;
      }

      function compute(amount, rate, mode) {
        const cents=Math.round(amount*100);
        const fee=Math.round(cents*rate/(mode==='add'?100:100+rate));
        const base=mode==='add'?cents:cents-fee;
        return {net:base/100,vat:fee/100,total:(base+fee)/100};
      }

      function sumInWords(amount) {
        const val = round2(amount);
        const rubles = Math.floor(val);
        const kopecks = Math.round((val - rubles) * 100);

        function plural(n, forms) {
          const m100 = n % 100, m10 = n % 10;
          if (m100 > 10 && m100 < 20) return forms[2];
          if (m10 > 1 && m10 < 5) return forms[1];
          if (m10 === 1) return forms[0];
          return forms[2];
        }

        const uM = ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'];
        const uF = ['', 'одна', 'две', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'];
        const teens = ['десять', 'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать'];
        const tens = ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто'];
        const hundreds = ['', 'сто', 'двести', 'триста', 'четыреста', 'пятьсот', 'шестьсот', 'семьсот', 'восемьсот', 'девятьсот'];
        const orders = [
          { forms: ['рубль', 'рубля', 'рублей'], fem: false },
          { forms: ['тысяча', 'тысячи', 'тысяч'], fem: true },
          { forms: ['миллион', 'миллиона', 'миллионов'], fem: false },
          { forms: ['миллиард', 'миллиарда', 'миллиардов'], fem: false },{ forms: ['триллион','триллиона','триллионов'], fem:false }
        ];

        function triad(n, fem) {
          const out = [];
          const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), u = n % 10;
          if (h > 0) out.push(hundreds[h]);
          if (t === 1) out.push(teens[u]);
          else {
            if (t > 1) out.push(tens[t]);
            if (u > 0) out.push(fem ? uF[u] : uM[u]);
          }
          return out.join(' ');
        }

        let rubText = '';
        if (rubles === 0) {
          rubText = 'Ноль рублей';
        } else {
          const chunks = [];
          let tmp = rubles, idx = 0;
          while (tmp > 0 && idx < orders.length) {
            const tr = tmp % 1000;
            if (tr > 0) {
              chunks.unshift(`${triad(tr, orders[idx].fem)} ${plural(tr, orders[idx].forms)}`);
            } else if (idx === 0) {
              chunks.unshift('рублей');
            }
            tmp = Math.floor(tmp / 1000);
            idx++;
          }
          rubText = chunks.join(' ').replace(/\s+/g, ' ').trim();
          rubText = rubText.charAt(0).toUpperCase() + rubText.slice(1);
        }

        const kopStr = String(kopecks).padStart(2, '0');
        return `${rubText} ${kopStr} ${plural(kopecks, ['копейка', 'копейки', 'копеек'])}`;
      }

      const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const amount=$('#amountInput'),bad=$('#bad'),list=$('#calcList')
let sequence=state.journal.length,timer
function notify(message){
 const t=$('#toast')
 t.textContent=message;t.classList.add('show');clearTimeout(timer)
 timer=setTimeout(()=>t.classList.remove('show'),2100)
}
let last
function render(sync=false){
 if(sync)amount.value=fmtInput(state.amount)
 const valid=/^\d{0,12}([,.]\d{0,2})?$/.test(amount.value.replace(/\s/g,''))&&!/^[.,]$/.test(amount.value)
 bad.hidden=valid;amount.setAttribute('aria-invalid',!valid)
 const {rate:r,mode}=state,add=mode==='add'
 const {net,vat,total}=last=compute(state.amount,r,mode)
 for(const el of all('[data-copy],.actions button'))el.disabled=!valid
 for(const el of all('[data-mode],[data-rate],[data-amount]')){
 const d=el.dataset;el.setAttribute('aria-pressed',d.mode?d.mode===mode:d.rate?Number(d.rate)===r:valid&&Number(d.amount)===state.amount)
 }
 $('#inputHeading').textContent=add?'Сумма без НДС':'Сумма с НДС'
 amount.classList.toggle('long',amount.value.length>10)
 $('#cardTotal').classList.toggle('long',total>=1e7)
 $('#cardTotal').textContent=valid?fmtMoney(total):'—'
 $('#cardNet').textContent=valid?fmtMoney(net):'—'
 $('#cardVat').textContent=valid?fmtMoney(vat):'—'
 $('#sumWords').textContent=valid?sumInWords(total):'Проверь сумму'
 $('#detailFormula').textContent=add?'База × '+r+' / 100':'Итого × '+r+' / '+(100+r)
 const share=total&&valid?100*vat/total:0
 $('#pctNet').textContent=total&&valid?(100-share).toFixed(2).replace('.',',')+'%':''
 $('#pctVat').textContent=total&&valid?share.toFixed(2).replace('.',',')+'%':''
 $('#share').setAttribute('stroke-dasharray',share+' 100')
 $('#engrave').style.transform='rotate('+(r*1.1*(add?1:-1))+'deg)'
 $('.note').classList.toggle('extract',!add)
 if(sync||!list.children.length)list.innerHTML=state.journal.map((item,idx)=>{
 const result=compute(item.amount,item.rate,item.mode)
 return '<button data-idx="'+idx+'"><span>'+item.label+'</span><span>'+(item.mode==='add'?'Начисление':'Выделение')+' '+item.rate+'%</span><span>НДС '+fmtMoney(result.vat)+'</span><b>'+fmtMoney(result.total)+'</b><span aria-hidden="true">↖</span></button>'
 }).join('')
 all('[data-idx]').forEach((el,i)=>el.setAttribute('aria-pressed',i===state.activeJournalIdx))
}
amount.oninput=()=>{state.amount=parseAmount(amount.value);state.activeJournalIdx=-1;render()}
amount.onblur=()=>{if(bad.hidden&&amount.value){amount.value=fmtInput(state.amount);render()}}
for(const el of all('[data-mode],[data-rate],[data-amount]'))el.onclick=()=>{
 const d=el.dataset
 if(d.mode)state.mode=d.mode
 if(d.rate)state.rate=Number(d.rate)
 if(d.amount)state.amount=Number(d.amount)
 state.activeJournalIdx=-1;render(!!d.amount)
}
$('#clearAmountBtn').onclick=()=>{amount.value='';amount.oninput();amount.focus()}
$('#resetBtn').onclick=()=>{Object.assign(state,{mode:'add',rate:22,amount:125000,activeJournalIdx:-1});render(true);notify('Исходные значения восстановлены')}
$('#saveHistoryBtn').onclick=()=>{
 const {rate,mode,amount}=state
 state.journal.unshift({rate,mode,amount,label:'Расчёт №'+(++sequence)})
 state.journal.length=Math.min(5,state.journal.length)
 state.activeJournalIdx=0;render(true);notify('Расчёт в журнале')
}
list.onclick=e=>{
 const row=e.target.closest('[data-idx]')
 if(!row)return
 const i=Number(row.dataset.idx)
 const {mode,amount,rate}=state.journal[i]
 Object.assign(state,{mode,amount,rate,activeJournalIdx:i});render(true)
 $('#amountInput').focus({preventScroll:true})
 window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
async function copy(s){
 try{await navigator.clipboard.writeText(s);notify('Скопировано')}
 catch{notify('Копирование запрещено браузером')}
}
for(const el of all('[data-copy]'))el.onclick=()=>copy(el.dataset.copy==='words'?sumInWords(last.total):fmtMoney(last[el.dataset.copy],false))
$('#copyAllBtn').onclick=()=>copy(['Без НДС — '+fmtMoney(last.net),'НДС '+state.rate+'% — '+fmtMoney(last.vat),'Итого — '+fmtMoney(last.total),sumInWords(last.total)].join('\n'))
render(true)

