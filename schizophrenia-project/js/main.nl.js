// A Schizophrenia Project — site-interacties (Nederlands)
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav border on scroll ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Story demo ---------- */
  // Tekst en stemmen uit het begin van het eerste verhaal.
  const scenes = {
    winterMorning: {
      lines: [
        "Het is tien uur 's ochtends en het is nog donker. In de winter hier komt de zon amper op.",
        "Je bent al uren wakker en luistert.",
        "Er zijn twee soorten stemmen. De Lanterns zijn zacht en vreemd, als bezoekers van ver weg. Ze geven advies. Soms is het zelfs goed advies.",
        "De anderen hebben geen naam. Je noemt ze de donkere. Als ze komen, wordt de kamer kleiner.",
        "Er wordt op de deur geklopt. Elin, je thuiszorgmedewerker, precies op tijd.",
      ],
      voices: [
        { text: 'Goedemorgen. Sta rustig op.', after: 2, tone: 'kind' },
        { text: "Doe niet open.", after: 3, tone: 'cruel' },
        { text: "Ze schrijft alles over je op.", after: 4, tone: 'cruel' },
      ],
      choices: [
        { text: 'Laat Elin binnen', to: 'elinVisit', noise: -10 },
        { text: 'Vraag de Lanterns wat je moet doen', to: 'askLanterns' },
        { text: 'Doe wat de donkere zeggen: verstop je tot ze weg is', to: 'hide', noise: 10, voice: true },
      ],
    },
    elinVisit: {
      lines: [
        "Elin stampt de sneeuw van haar laarzen en doet het lampje aan alsof het de normaalste zaak van de wereld is. Voor haar is het dat ook.",
        'Ze geeft je je pillen en een glas water, en praat over het weer terwijl je ze inneemt.',
        '“Mee naar de winkel? Frisse lucht. Tien minuten.”',
      ],
      voices: [
        { text: "Ze is aardig. Je kunt haar vertrouwen.", after: 1, tone: 'kind' },
        { text: 'Gif.', after: 1, tone: 'cruel' },
      ],
      end: 'Kleine, vaste routines helpen vaak meer dan grote gesprekken. De rest van de winter wacht in de app.',
    },
    askLanterns: {
      lines: [
        '“Wat moet ik doen?” fluister je.',
        'De Lanterns zoemen en flikkeren en overleggen ergens net achter je linkeroor.',
        '“Doe de deur open,” zeggen ze uiteindelijk. “Zij staat aan jouw kant.”',
      ],
      voices: [
        { text: 'Doe de deur open.', after: 2, tone: 'kind' },
        { text: "Ze liegen tegen je. Iedereen liegt.", after: 2, tone: 'cruel' },
      ],
      end: 'Niet elke stem is wreed. Sommige houden je op de been. De rest van de winter wacht in de app.',
    },
    hide: {
      lines: [
        'Je trekt de deken over je hoofd en blijft stil liggen.',
        'Elin klopt nog eens en roept zachtjes je naam. Dan gaan haar voetstappen weer de trap af.',
        'Er komt een bericht binnen: “Ik probeer het na de lunch nog eens. Neem je medicijnen. Je doet ertoe.”',
        "De donkere zijn tevreden. Ze zeggen dat je gewonnen hebt. Het voelt niet als winnen.",
      ],
      voices: [
        { text: 'Goed. Blijf hier.', after: 0, tone: 'cruel' },
        { text: 'Niemand hoeft je te zien.', after: 2, tone: 'cruel' },
      ],
      end: "Elin duwt de deur niet open. Ze komt later terug. Volharding zonder druk houdt het vertrouwen intact. De rest van de winter wacht in de app.",
    },
  };

  const demo = document.getElementById('demo');
  if (!demo) return;

  const stage = document.getElementById('stage');
  const textEl = document.getElementById('demoText');
  const choicesEl = document.getElementById('choices');
  const noiseEl = document.getElementById('noise');
  const noiseBar = document.getElementById('noiseBar');
  const noiseMeter = document.getElementById('noiseMeter');
  const noiseState = document.getElementById('noiseState');
  const breatheBtn = document.getElementById('breatheBtn');
  const overlay = document.getElementById('breatheOverlay');
  const circle = document.getElementById('breatheCircle');
  const word = document.getElementById('breatheWord');

  let noise = 8;
  let timers = [];
  let started = false;
  const later = (fn, ms) => { const t = setTimeout(fn, reduceMotion ? Math.min(ms, 300) : ms); timers.push(t); return t; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function setNoise(v) {
    noise = Math.max(4, Math.min(100, v));
    noiseBar.style.width = noise + '%';
    noiseMeter.setAttribute('aria-valuenow', Math.round(noise));
    const level = noise < 35 ? 'quiet' : noise < 70 ? 'busy' : 'loud';
    noiseEl.dataset.level = level;
    noiseState.textContent = level === 'quiet' ? 'Rustig' : level === 'busy' ? 'Druk' : 'Luid';
    textEl.style.filter = noise > 70 && !reduceMotion ? `blur(${((noise - 70) / 30) * 1.2}px)` : '';
  }

  function spawnVoice(v) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `voice ${v.tone}`;
    el.textContent = `“${v.text}”`;
    el.setAttribute('aria-label', `${v.tone === 'kind' ? 'Vriendelijke' : 'Wrede'} stem: ${v.text} Tik om hem weg te duwen.`);

    // Place it over the text, somewhere new each time.
    const w = stage.clientWidth;
    const h = Math.max(stage.clientHeight, 220);
    stage.appendChild(el);
    const ew = el.offsetWidth, eh = el.offsetHeight;
    el.style.left = Math.round(Math.random() * Math.max(0, w - ew)) + 'px';
    el.style.top = Math.round(20 + Math.random() * Math.max(0, h - eh - 40)) + 'px';

    if (v.tone === 'cruel') setNoise(noise + 16);
    else setNoise(noise - 4);

    const pushAway = () => {
      if (el.classList.contains('away')) return;
      el.classList.add('away');
      if (v.tone === 'cruel') setNoise(noise - 6);
      setTimeout(() => el.remove(), 600);
      // Cruel voices rarely leave completely.
      if (v.tone === 'cruel' && Math.random() < 0.5) {
        later(() => { if (started) spawnVoice({ ...v, text: v.text.split(' ').slice(-2).join(' ') }); }, 4200);
      }
    };
    el.addEventListener('click', pushAway);

    // Kind voices fade on their own after a while.
    if (v.tone === 'kind') later(pushAway, 7000);
  }

  function clearVoices() { stage.querySelectorAll('.voice').forEach((v) => v.remove()); }

  function play(id) {
    clearTimers();
    clearVoices();
    started = true;
    const scene = scenes[id];
    textEl.innerHTML = '';
    choicesEl.innerHTML = '';

    const ps = scene.lines.map((line) => {
      const p = document.createElement('p');
      p.textContent = line;
      textEl.appendChild(p);
      return p;
    });

    const step = 1500;
    ps.forEach((p, i) => {
      later(() => {
        ps.forEach((q) => q.classList.remove('current'));
        p.classList.add('shown', 'current');
      }, 300 + i * step);
    });

    scene.voices.forEach((v) => later(() => spawnVoice(v), 900 + v.after * step));

    const doneAt = 300 + ps.length * step + 400;
    later(() => {
      if (scene.choices) {
        scene.choices.forEach((c) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'choice' + (c.voice ? ' voice-choice' : '');
          b.innerHTML = c.voice
            ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 10v4M7 7v10M11 4v16M15 8v8M19 10v4"/></svg><span></span>'
            : '<span></span>';
          b.querySelector('span').textContent = c.text;
          b.addEventListener('click', () => {
            if (c.noise) setNoise(noise + c.noise);
            play(c.to);
          });
          choicesEl.appendChild(b);
        });
      } else {
        const end = document.createElement('div');
        end.className = 'demo-end on';
        const p = document.createElement('p');
        p.textContent = scene.end;
        const again = document.createElement('button');
        again.type = 'button';
        again.className = 'btn btn-ghost';
        again.textContent = 'Begin de scène opnieuw';
        again.addEventListener('click', () => { setNoise(8); play('winterMorning'); });
        end.append(p, again);
        choicesEl.appendChild(end);
      }
    }, doneAt);
  }

  function breathe() {
    overlay.classList.add('on');
    breatheBtn.disabled = true;
    let cycles = 0;
    const inhale = () => {
      word.textContent = 'Adem in';
      circle.classList.add('in');
      setTimeout(exhale, reduceMotion ? 1200 : 4000);
    };
    const exhale = () => {
      word.textContent = 'Adem uit';
      circle.classList.remove('in');
      setNoise(noise - 22);
      stage.querySelectorAll('.voice.cruel').forEach((v, i) => { if (i % 2 === 0) v.click(); });
      cycles += 1;
      setTimeout(cycles < 2 ? inhale : finish, reduceMotion ? 1200 : 4000);
    };
    const finish = () => {
      overlay.classList.remove('on');
      breatheBtn.disabled = false;
      breatheBtn.focus();
    };
    setTimeout(inhale, 200);
  }

  breatheBtn.addEventListener('click', breathe);

  setNoise(8);

  // Start the scene once the demo scrolls into view.
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); play('winterMorning'); }
    }, { threshold: 0.35 });
    io.observe(demo);
  } else {
    play('winterMorning');
  }
})();
