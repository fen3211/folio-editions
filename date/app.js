
    (() => {
      const MS_PER_DAY = 86400000;
      const WD_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
      const WD_MON = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
      const MONTHS_NOM = [
        'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
        'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
      ];
      const MONTHS_GEN = [
        'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
        'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
      ];
      const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

      function decl(n, titles) {
        const a = Math.abs(n);
        const cases = [2, 0, 1, 1, 1, 2];
        return titles[(a % 100 > 4 && a % 100 < 20) ? 2 : cases[(a % 10 < 5) ? a % 10 : 5]];
      }

      function toUTC(y, m, d) {
        return new Date(Date.UTC(y, m, d));
      }

      function todayUTC() {
        const n = new Date();
        return toUTC(n.getFullYear(), n.getMonth(), n.getDate());
      }

      function parseISO(str) {
        if (!str) return null;
        const [y, m, d] = str.split('-').map(Number);
        return (y>=1000 && y<=9999 && m && d) ? toUTC(y, m - 1, d) : null;
      }

      function fmtISO(d) {
        return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
      }

      function fmtShort(d) {
        return `${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]}`;
      }

      function fmtFull(d) {
        return `${d.getUTCDate()} ${MONTHS_GEN[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
      }

      function isoWeek(d) {
        const c = new Date(d.getTime());
        c.setUTCDate(c.getUTCDate() + 4 - (c.getUTCDay() || 7));
        const ys = toUTC(c.getUTCFullYear(), 0, 1);
        return Math.ceil((((c - ys) / MS_PER_DAY) + 1) / 7);
      }

      function addDays(d, n) {
        return new Date(d.getTime() + n * MS_PER_DAY);
      }

      function addMonths(d, n) {
        const t = toUTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1);
        const maxD = toUTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0).getUTCDate();
        return toUTC(t.getUTCFullYear(), t.getUTCMonth(), Math.min(d.getUTCDate(), maxD));
      }

      function isRuHoliday(d) {
        const m = d.getUTCMonth() + 1;
        const day = d.getUTCDate();
        if (m === 1 && day >= 1 && day <= 8) return true;
        if (m === 2 && day === 23) return true;
        if (m === 3 && day === 8) return true;
        if (m === 5 && (day === 1 || day === 9)) return true;
        if (m === 6 && day === 12) return true;
        if (m === 11 && day === 4) return true;
        return false;
      }

      function isWeekend(d) {
        const w = d.getUTCDay();
        return w === 0 || w === 6;
      }

      function isWorkday(d, useHol) {
        if (isWeekend(d)) return false;
        if (useHol && isRuHoliday(d)) return false;
        return true;
      }

      function addWorkdays(d, count, useHol) {
        let cur = new Date(d.getTime());
        const step = count >= 0 ? 1 : -1;
        let rem = Math.abs(count);
        while (rem > 0) {
          cur = addDays(cur, step);
          if (isWorkday(cur, useHol)) rem--;
        }
        return cur;
      }

      function diffYMD(d1, d2) {
        const s = d1 <= d2 ? d1 : d2;
        const e = d1 <= d2 ? d2 : d1;
        let months = (e.getUTCFullYear()-s.getUTCFullYear())*12+e.getUTCMonth()-s.getUTCMonth();
        if(addMonths(s,months)>e)months--;
        return {y:Math.floor(months/12),m:months%12,d:Math.round((e-addMonths(s,months))/MS_PER_DAY)};
      }

      // --- State ---
      const today = todayUTC();
      const state = {
        mode: 'diff', // 'diff' | 'add'
        startDate: today,
        endDate: addDays(today, 6),
        pickStep: 0, // 0 = next click sets start, 1 = next click sets end
        viewYear: today.getUTCFullYear(),
        viewMonth: today.getUTCMonth(),
        inclusive: false,
        useHolidays: true,
        baseDate: today,
        addOp: 1,
        addAmount: 14,
        addUnit: 'days'
      };

      const el = {
        tabDiff: document.getElementById('tab-diff'),
        tabAdd: document.getElementById('tab-add'),
        paneDiff: document.getElementById('pane-diff'),
        paneAdd: document.getElementById('pane-add'),
        rowInclusive: document.getElementById('row-inclusive'),
        calPrev: document.getElementById('cal-prev'),
        calNext: document.getElementById('cal-next'),
        calTitle: document.getElementById('cal-month-title'),
        calGrid: document.getElementById('cal-grid'),
        calHint: document.getElementById('cal-selection-hint'),
        startDate: document.getElementById('start-date'),
        endDate: document.getElementById('end-date'),
        startMeta: document.getElementById('start-meta'),
        endMeta: document.getElementById('end-meta'),
        baseDate: document.getElementById('base-date'),
        baseMeta: document.getElementById('base-meta'),
        opPlus: document.getElementById('op-plus'),
        opMinus: document.getElementById('op-minus'),
        addAmount: document.getElementById('add-amount'),
        addUnit: document.getElementById('add-unit'),
        optHolidays: document.getElementById('opt-holidays'),
        optInclusive: document.getElementById('opt-inclusive'),
        resMain: document.getElementById('res-main'),
        resBadge: document.getElementById('res-badge'),
        mWork: document.getElementById('m-work'),
        mWknd: document.getElementById('m-wknd'),
        mHol: document.getElementById('m-hol'),
        mHrs: document.getElementById('m-hrs'),
        footerSummary: document.getElementById('footer-summary'),
        btnReset: document.getElementById('btn-reset'),
        btnCopy: document.getElementById('btn-copy')
      };

      let copyPayload = '';

      function computeRangeStats(dStart, dEnd, inclusive, useHol) {
        const from = dStart <= dEnd ? dStart : dEnd;
        const to = dStart <= dEnd ? dEnd : dStart;
        const raw = Math.round((to - from) / MS_PER_DAY);
        const total = raw + (inclusive ? 1 : 0);

        let work = 0, wknd = 0, hol = 0;
        const endLoop = inclusive ? to : addDays(to, -1);
        {
          for (let c = new Date(from.getTime()); c <= endLoop; c = addDays(c, 1)) {
            const h = isRuHoliday(c);
            const w = isWeekend(c);
            if (useHol && h) hol++;
            if (w) wknd++;
            else if (!useHol || !h) work++;
          }
        
        }

        const ymd = diffYMD(from, inclusive ? addDays(to, 1) : to);
        return { from, to, raw, total, work, wknd, hol, ymd };
      }

      function renderCalendar(rangeFrom, rangeTo) {
        el.calTitle.innerHTML=MONTHS_NOM[state.viewMonth]+' <span>'+state.viewYear+'</span>';
        document.querySelectorAll('#months button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===state.viewMonth)));
        el.calPrev.disabled=state.viewYear<=1000&&state.viewMonth===0;
        el.calNext.disabled=state.viewYear>=9999&&state.viewMonth===11;
        el.calGrid.innerHTML = '';

        WD_MON.forEach(w => {
          const h = document.createElement('div');
          h.className = 'cal-wd';
          h.textContent = w;
          el.calGrid.appendChild(h);
        });

        const firstOfMonth = toUTC(state.viewYear, state.viewMonth, 1);
        const startOffset = (firstOfMonth.getUTCDay() + 6) % 7; // Mon=0 .. Sun=6
        const gridStart = addDays(firstOfMonth, -startOffset);

        const fromMs = rangeFrom.getTime();
        const toMs = rangeTo.getTime();
        const todayMs = today.getTime();

        for (let i = 0; i < 42; i++) {
          const cur = addDays(gridStart, i);
          const curMs = cur.getTime();
          const inCurrentMonth = cur.getUTCMonth() === state.viewMonth;

          const cell = document.createElement('div');
          cell.className = 'cal-cell';

          const isStart = curMs === fromMs;
          const isEnd = curMs === toMs;
          const inRange = curMs > fromMs && curMs < toMs;

          if (isStart) cell.classList.add('range-start');
          if (isEnd) cell.classList.add('range-end');
          if (inRange) cell.classList.add('in-range');

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'cal-day-btn';
          btn.textContent = cur.getUTCDate();
          btn.setAttribute('aria-label',fmtFull(cur));
          btn.setAttribute('aria-pressed',String(isStart||isEnd||inRange));
          btn.disabled=cur.getUTCFullYear()<1000||cur.getUTCFullYear()>9999;
          if(curMs===todayMs)btn.setAttribute('aria-current','date');

          if (!inCurrentMonth) btn.classList.add('other-month');
          if (isWeekend(cur)) btn.classList.add('weekend');
          if (curMs === todayMs) btn.classList.add('is-today');
          if (isStart || isEnd) btn.classList.add('selected');
          if (state.useHolidays && isRuHoliday(cur)) btn.classList.add('holiday-dot');

          btn.addEventListener('click', () => {
            if (state.mode === 'diff') {
              if (state.pickStep === 0) {
                state.startDate = cur;
                state.endDate = cur;
                state.pickStep = 1;
              } else {
                if (cur < state.startDate) {
                  state.endDate = state.startDate;
                  state.startDate = cur;
                } else {
                  state.endDate = cur;
                }
                state.pickStep = 0;
              }
            } else {
              state.baseDate = cur;
            }
            state.viewYear = cur.getUTCFullYear();
            state.viewMonth = cur.getUTCMonth();
            render();
            el.calGrid.querySelector('[aria-label="'+fmtFull(cur)+'"]')?.focus({preventScroll:true});
          });

          cell.appendChild(btn);
          el.calGrid.appendChild(cell);
        }
      }

      function render(){
        document.querySelector('#manual').hidden=true
        el.tabDiff.setAttribute('aria-selected',state.mode==='diff')
        el.tabAdd.setAttribute('aria-selected',state.mode==='add')
        el.opPlus.setAttribute('aria-pressed',state.addOp===1)
        el.opMinus.setAttribute('aria-pressed',state.addOp===-1)
        document.querySelector('.ticket').classList.toggle('date',state.mode==='add')
        const previous=el.resMain.textContent;
        el.tabDiff.classList.toggle('active', state.mode === 'diff');
        el.tabAdd.classList.toggle('active', state.mode === 'add');
        el.paneDiff.classList.toggle('hidden', state.mode !== 'diff');
        el.paneAdd.classList.toggle('hidden', state.mode !== 'add');
        el.rowInclusive.classList.toggle('hidden', state.mode !== 'diff');

        el.optHolidays.checked = state.useHolidays;
        el.optInclusive.checked = state.inclusive;

        let from, to;

        if (state.mode === 'diff') {
          el.startDate.value = fmtISO(state.startDate);
          el.endDate.value = fmtISO(state.endDate);
          el.startMeta.textContent = `${WD_SHORT[state.startDate.getUTCDay()]} · Нед. ${isoWeek(state.startDate)}`;
          el.endMeta.textContent = `${WD_SHORT[state.endDate.getUTCDay()]} · Нед. ${isoWeek(state.endDate)}`;
          el.calHint.textContent = state.pickStep === 1 ? 'Выберите конечную дату' : 'Выберите начало и конец периода';

          const stats = computeRangeStats(state.startDate, state.endDate, state.inclusive, state.useHolidays);
          from = stats.from;
          to = stats.to;

          el.resMain.textContent = `${stats.total.toLocaleString('ru-RU')} ${decl(stats.total, ['день', 'дня', 'дней'])}`;
          const ymdParts = [];
          if (stats.ymd.y) ymdParts.push(`${stats.ymd.y} г.`);
          if (stats.ymd.m) ymdParts.push(`${stats.ymd.m} мес.`);
          ymdParts.push(`${stats.ymd.d} дн.`);
          el.resBadge.textContent = ymdParts.join(' ');

          el.mWork.textContent = stats.work.toLocaleString('ru-RU');
          el.mWknd.textContent = stats.wknd.toLocaleString('ru-RU');
          el.mHol.textContent = stats.hol.toLocaleString('ru-RU');
          el.mHrs.textContent = (stats.total * 24).toLocaleString('ru-RU');

          el.footerSummary.innerHTML = `Интервал: <strong>${fmtShort(from)} — ${fmtFull(to)}</strong> · ${stats.work} раб. / ${stats.wknd} вых.`;
          copyPayload = `${fmtFull(from)} — ${fmtFull(to)}: ${stats.total} ${decl(stats.total, ['день', 'дня', 'дней'])} (рабочих: ${stats.work}, выходных: ${stats.wknd})`;
        } else {
          el.baseDate.value = fmtISO(state.baseDate);
          el.baseMeta.textContent = `${WD_SHORT[state.baseDate.getUTCDay()]} · Нед. ${isoWeek(state.baseDate)}`;
          el.opPlus.classList.toggle('active', state.addOp === 1);
          el.opMinus.classList.toggle('active', state.addOp === -1);
          if(document.activeElement!==el.addAmount)el.addAmount.value=state.addAmount;
          el.addUnit.value = state.addUnit;
          el.calHint.textContent = 'Выберите исходную дату';

          const delta = Math.max(0, Number(state.addAmount) || 0) * state.addOp;
          let target;
          if (state.addUnit === 'days') target = addDays(state.baseDate, delta);
          else if (state.addUnit === 'workdays') target = addWorkdays(state.baseDate, delta, state.useHolidays);
          else if (state.addUnit === 'weeks') target = addDays(state.baseDate, delta * 7);
          else target = addMonths(state.baseDate, delta);

          const stats = computeRangeStats(state.baseDate, target, false, state.useHolidays);
          from = stats.from;
          to = stats.to;

          el.resMain.textContent = fmtFull(target);
          el.resBadge.textContent = `${WD_SHORT[target.getUTCDay()]} · Нед. ${isoWeek(target)}`;

          el.mWork.textContent = stats.work.toLocaleString('ru-RU');
          el.mWknd.textContent = stats.wknd.toLocaleString('ru-RU');
          el.mHol.textContent = stats.hol.toLocaleString('ru-RU');
          el.mHrs.textContent = (stats.total * 24).toLocaleString('ru-RU');

          el.footerSummary.innerHTML = `Результат: <strong>${fmtFull(target)}</strong> (${stats.total} дн. пути)`;
          copyPayload = `${fmtFull(state.baseDate)} ${state.addOp === 1 ? '+' : '−'} ${Math.abs(delta)} → ${fmtFull(target)} (${WD_SHORT[target.getUTCDay()]})`;
        }

        renderCalendar(from,to);
        el.resMain.classList.toggle('long',el.resMain.textContent.length>8);
        if(previous!==el.resMain.textContent&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
          el.resMain.animate([{opacity:.25,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.16,1,.3,1)'});
      }

      document.querySelector('time').textContent=fmtShort(today)
      document.querySelector('#now').onclick=()=>{state.viewYear=today.getUTCFullYear();state.viewMonth=today.getUTCMonth();render()}
      MONTHS_NOM.forEach((name,i)=>{
        const btn=document.createElement('button')
        btn.textContent=String(i+1).padStart(2,'0')
        btn.setAttribute('aria-label',btn.textContent+' '+name)
        btn.onclick=()=>{state.viewMonth=i;render()}
        document.querySelector('#months').append(btn)
      })
            el.calGrid.addEventListener('keydown',e=>{
        const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key]
        if(!offset)return
        e.preventDefault()
        const days=[...el.calGrid.querySelectorAll('button')]
        days[days.indexOf(e.target)+offset]?.focus()
      })
      el.addAmount.onblur=()=>el.addAmount.value=state.addAmount
      document.querySelectorAll('input[type=date]').forEach(x=>{x.min='1000-01-01';x.max='9999-12-31'})
      document.querySelector('.mode-tabs').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){const tab=state.mode==='diff'?el.tabAdd:el.tabDiff;tab.click();tab.focus()}}
      document.addEventListener('click',e=>{if(!e.target.closest('.preset-pill'))document.querySelector('.preset-pill.active')?.classList.remove('active')},true)
      
      el.tabDiff.addEventListener('click', () => { state.mode = 'diff'; render(); });
      el.tabAdd.addEventListener('click', () => { state.mode = 'add'; render(); });

      el.calPrev.addEventListener('click', () => {
        state.viewMonth--;
        if (state.viewMonth < 0) { state.viewMonth = 11; state.viewYear--; }
        render();
      });
      el.calNext.addEventListener('click', () => {
        state.viewMonth++;
        if (state.viewMonth > 11) { state.viewMonth = 0; state.viewYear++; }
        render();
      });

      el.startDate.addEventListener('change', (e) => {
        const d = parseISO(e.target.value);
        if(!d){render();return} if (d) {
          state.startDate = d;
          state.viewYear = d.getUTCFullYear();
          state.viewMonth = d.getUTCMonth();
          render();
        }
      });

      el.endDate.addEventListener('change', (e) => {
        const d = parseISO(e.target.value);
        if(!d){render();return} if (d) {
          state.endDate = d;
          state.viewYear = d.getUTCFullYear();
          state.viewMonth = d.getUTCMonth();
          render();
        }
      });

      el.baseDate.addEventListener('change', (e) => {
        const d = parseISO(e.target.value);
        if(!d){render();return} if (d) {
          state.baseDate = d;
          state.viewYear = d.getUTCFullYear();
          state.viewMonth = d.getUTCMonth();
          render();
        }
      });

      el.opPlus.addEventListener('click', () => { state.addOp = 1; render(); });
      el.opMinus.addEventListener('click', () => { state.addOp = -1; render(); });
      el.addAmount.addEventListener('input', (e) => {
        state.addAmount = Math.min(36500, Math.max(0,Math.trunc(Number(e.target.value)||0)));
        render();
      });
      el.addUnit.addEventListener('change', (e) => { state.addUnit = e.target.value; render(); });

      el.optHolidays.addEventListener('change', (e) => { state.useHolidays = e.target.checked; render(); });
      el.optInclusive.addEventListener('change', (e) => { state.inclusive = e.target.checked; render(); });

      document.querySelectorAll('.preset-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.preset-pill').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          state.pickStep=0; const p = btn.dataset.preset;
          const t = todayUTC();
          if (p === 'workdays-month') {
            state.mode = 'diff';
            state.startDate = toUTC(t.getUTCFullYear(), t.getUTCMonth(), 1);
            state.endDate = toUTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0);
            state.inclusive = true;
            state.viewYear = t.getUTCFullYear();
            state.viewMonth = t.getUTCMonth();
          } else if (p === 'plus-14' || p === 'plus-30' || p === 'plus-90') {
            const days = parseInt(p.split('-')[1], 10);
            state.mode = 'add';
            state.baseDate = t;
            state.addOp = 1;
            state.addAmount = days;
            state.addUnit = 'days';
            state.viewYear = t.getUTCFullYear();
            state.viewMonth = t.getUTCMonth();
          } else if (p === 'new-year') {
            state.mode = 'diff';
            state.startDate = t;
            state.endDate = toUTC(t.getUTCFullYear() + 1, 0, 1);
            state.inclusive = false;
            state.viewYear = t.getUTCFullYear();
            state.viewMonth = t.getUTCMonth();
          }
          render();
        });
      });

      el.btnReset.addEventListener('click', () => {
        const t = todayUTC();
        state.mode = 'diff';
        state.startDate = t;
        state.endDate = addDays(t, 6);
        state.baseDate = t;state.addAmount=14;state.addUnit='days';state.addOp=1;
        state.pickStep = 0;
        state.inclusive = false;
        state.useHolidays = true;
        state.viewYear = t.getUTCFullYear();
        state.viewMonth = t.getUTCMonth();
        document.querySelectorAll('.preset-pill').forEach(b => b.classList.remove('active'));
        render();
      });

      el.btnCopy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(copyPayload);
        } catch {const t=document.querySelector('#manual');t.hidden=false;t.value=copyPayload;t.select();el.btnCopy.textContent='Выделено вручную';setTimeout(()=>el.btnCopy.textContent='Копировать',1800);return}
        el.btnCopy.textContent = 'Скопировано ✓';
        setTimeout(() => { el.btnCopy.textContent = 'Копировать'; }, 1600);
      });

      render();
    })();
  