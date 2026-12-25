(function () {
      const hubs = {
        downtown: 'Downtown Central',
        westgate: 'Westgate Hub',
        techpark: 'Tech Park North',
        harbor: 'Harbor Terminal',
        airport: 'Intl. Airport (T2)',
        financial: 'Financial District',
        university: 'University Campus',
        eastside: 'Eastside Station'
      };

      const routes = {
        'downtown-airport': { km: 24.8, min: 28, solo: 46.0, curve: 'M 28 66 C 145 14, 305 78, 432 24' },
        'downtown-financial': { km: 9.4, min: 14, solo: 21.0, curve: 'M 28 66 C 150 84, 295 36, 432 54' },
        'downtown-university': { km: 16.2, min: 21, solo: 31.5, curve: 'M 28 66 C 160 12, 290 42, 432 22' },
        'downtown-eastside': { km: 19.0, min: 23, solo: 36.0, curve: 'M 28 66 C 165 48, 295 82, 432 68' },
        'westgate-airport': { km: 27.2, min: 31, solo: 51.0, curve: 'M 28 32 C 160 76, 300 12, 432 24' },
        'westgate-financial': { km: 15.8, min: 20, solo: 30.0, curve: 'M 28 32 C 170 20, 295 72, 432 54' },
        'westgate-university': { km: 14.6, min: 19, solo: 28.5, curve: 'M 28 32 C 170 10, 295 44, 432 22' },
        'westgate-eastside': { km: 22.5, min: 26, solo: 42.5, curve: 'M 28 32 C 180 68, 305 42, 432 68' },
        'techpark-airport': { km: 22.0, min: 24, solo: 41.5, curve: 'M 28 22 C 185 66, 310 12, 432 24' },
        'techpark-financial': { km: 18.2, min: 22, solo: 34.0, curve: 'M 28 22 C 180 70, 305 34, 432 54' },
        'techpark-university': { km: 11.5, min: 15, solo: 23.0, curve: 'M 28 22 C 185 46, 295 12, 432 22' },
        'techpark-eastside': { km: 25.4, min: 29, solo: 47.0, curve: 'M 28 22 C 190 78, 310 36, 432 68' },
        'harbor-airport': { km: 28.6, min: 33, solo: 53.5, curve: 'M 28 74 C 175 24, 305 72, 432 24' },
        'harbor-financial': { km: 13.4, min: 17, solo: 26.5, curve: 'M 28 74 C 170 38, 295 76, 432 54' },
        'harbor-university': { km: 20.1, min: 24, solo: 38.0, curve: 'M 28 74 C 170 22, 295 54, 432 22' },
        'harbor-eastside': { km: 21.4, min: 25, solo: 41.0, curve: 'M 28 74 C 175 48, 305 80, 432 68' }
      };

      const originSelect = document.getElementById('originSelect');
      const destSelect = document.getElementById('destSelect');
      const swapBtn = document.getElementById('swapBtn');
      const seatBtns = document.querySelectorAll('.seat-btn');
      const routeLabel = document.getElementById('routeLabel');
      const routeStats = document.getElementById('routeStats');
      const svgPathBg = document.getElementById('svgPathBg');
      const svgPathActive = document.getElementById('svgPathActive');
      const fareTitle = document.getElementById('fareTitle');
      const sharedFare = document.getElementById('sharedFare');
      const fareUnit = document.getElementById('fareUnit');
      const saveBadge = document.getElementById('saveBadge');
      const soloFare = document.getElementById('soloFare');
      const saveDollars = document.getElementById('saveDollars');
      const co2Saved = document.getElementById('co2Saved');
      const luggageSpec = document.getElementById('luggageSpec');
      const reserveBtn = document.getElementById('reserveBtn');
      const bookingToast = document.getElementById('bookingToast');
      const bookingText = document.getElementById('bookingText');
      const clearToast = document.getElementById('clearToast');

      let seats = 1;
      let swapped = false;

      function updateSim() {
        const o = originSelect.value;
        const d = destSelect.value;
        const r = routes[`${o}-${d}`] || { km: 20, min: 24, solo: 38, curve: 'M 28 66 C 145 14, 305 78, 432 24' };
        const oName = swapped ? hubs[d] : hubs[o];
        const dName = swapped ? hubs[o] : hubs[d];

        const perSeat = +(4.5 + r.km * 0.4).toFixed(2);
        const total = +(perSeat * seats * (seats === 4 ? 0.92 : 1)).toFixed(2);
        const saved = Math.max(0, +(r.solo - total).toFixed(2));
        const pct = Math.max(0, Math.round((saved / r.solo) * 100));
        const co2 = +(r.km * 0.14 * (seats < 4 ? 1 : 0.4)).toFixed(1);

        routeLabel.textContent = `${oName} → ${dName}`;
        routeStats.textContent = `${r.km.toFixed(1)} km · ${r.min} min`;
        svgPathBg.setAttribute('d', r.curve);
        svgPathActive.setAttribute('d', r.curve);

        fareTitle.textContent = seats === 4 ? 'Private cabin (all 4 seats)' : `Your shared fare (${seats} ${seats === 1 ? 'seat' : 'seats'})`;
        sharedFare.textContent = `$${total.toFixed(2)}`;
        fareUnit.textContent = seats === 1 ? `per rider · $${r.solo.toFixed(2)} solo taxi` : `$${perSeat.toFixed(2)} / seat · $${r.solo.toFixed(2)} solo taxi`;
        saveBadge.textContent = pct ? `Save ${pct}%` : 'No savings vs. solo';
        soloFare.textContent = `$${r.solo.toFixed(2)}`;
        saveDollars.textContent = `$${saved.toFixed(2)}`;
        co2Saved.textContent = `${co2} kg`;
        luggageSpec.textContent = seats === 1 ? '1 carry-on + 1 bag' : `${seats} carry-ons + full trunk`;
        reserveBtn.textContent = `Simulate reservation: ${seats} ${seats === 1 ? 'Seat' : 'Seats'} — $${total.toFixed(2)}`;
        bookingToast.classList.remove('show');
        seatBtns.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.seats)===seats))); document.querySelectorAll('[data-cabin]').forEach(i=>i.classList.toggle('chosen',Number(i.dataset.cabin)<=seats)); swapBtn.setAttribute('aria-pressed',String(swapped)); document.querySelector('label[for=originSelect]').textContent=swapped?'TO':'FROM'; document.querySelector('label[for=destSelect]').textContent=swapped?'FROM':'TO'; if(seats===4)fareUnit.textContent='8% private cabin discount included';
      }

      originSelect.addEventListener('change', () => { swapped = false; updateSim(); });
      destSelect.addEventListener('change', () => { swapped = false; updateSim(); });
      swapBtn.addEventListener('click', () => { swapped = !swapped; updateSim(); });

      seatBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          seatBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          seats = parseInt(btn.dataset.seats, 10);
          updateSim();
        });
      });

      reserveBtn.addEventListener('click', () => {
        const code = Math.floor(1000 + Math.random() * 9000);
        bookingText.textContent = `Demo reservation #CR-${code}. No actual booking or payment.`;
        bookingToast.classList.add('show');
      });

      clearToast.addEventListener('click', () => bookingToast.classList.remove('show'));

      const protocols = {
        bio: {
          title: 'Biometric & Commercial License Check',
          desc: 'Every driver completes commercial background screening plus live shift-start facial verification before accepting a corridor.',
          cadence: 'Audit: Every Shift',
          sla: 'Response: < 18 sec'
        },
        fleet: {
          title: '50-Point Sedan Inspection',
          desc: 'Partner vehicles undergo quarterly mechanical, tire, and cabin-air inspections at certified hubs.',
          cadence: 'Audit: Every 90 Days',
          sla: 'Standard: 100% Pass'
        },
        telemetry: {
          title: 'Live Corridor Telemetry & SOS',
          desc: 'GPS monitoring flags unexpected detours or unscheduled stops and opens a direct dispatch channel.',
          cadence: 'Audit: Continuous',
          sla: 'Response: < 12 sec'
        },
        escrow: {
          title: 'Cashless Escrow & Fare Lock',
          desc: 'Quoted seat fares are held in escrow and settled only upon geofenced arrival at the destination hub.',
          cadence: 'Audit: Per Trip',
          sla: 'Dispute: Zero Cash'
        }
      };

      document.querySelectorAll('.safety-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('.safety-tab').forEach((t) => (t.classList.remove('active'),t.setAttribute('aria-pressed','false')));
          tab.classList.add('active');tab.setAttribute('aria-pressed','true');
          const p = protocols[tab.dataset.protocol];
          document.getElementById('safetyTitle').textContent = p.title;
          document.getElementById('safetyDesc').textContent = p.desc;
          document.getElementById('safetyCadence').textContent = p.cadence;
          document.getElementById('safetySla').textContent = p.sla;
        });
      });

      document.querySelectorAll('.corridor-item').forEach((item) => {
        item.addEventListener('click', () => {
          originSelect.value = item.dataset.origin;
          destSelect.value = item.dataset.dest;
          swapped = false;
          updateSim();
          document.getElementById('simulator').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        });
      });

      document.querySelector('.safety-tab.active').click();
      updateSim();
    })();
  
