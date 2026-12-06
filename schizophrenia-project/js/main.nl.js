// Between Voices — site-interacties (Nederlands)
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
    "winterMorning": {
      "lines": [
        "Het is tien uur ’s ochtends en nog steeds donker. Zo ver in het noorden, in december, doet de zon nauwelijks moeite om op te komen.",
        "Je bent al uren wakker en luistert.",
        "Je hoort twee soorten stemmen. De aardige noem je de vriendelijke aliens, want zo klinken ze: beleefde bezoekers van heel ver weg. Als je de weg kwijt bent, geven ze advies. Soms is het zelfs goed advies.",
        "De andere zijn de duivels. Ze komen niet elke dag. Maar als ze komen, weet je dat ze je ziek gaan maken. Deze week zijn ze elke dag gekomen.",
        "Er wordt geklopt. Elin, je woonbegeleider, precies op tijd."
      ],
      "voices": [
        {
          "text": "Goedemorgen. Sta rustig op.",
          "after": 2,
          "tone": "kind"
        },
        {
          "text": "Blijf in bed. Blijf in het donker.",
          "after": 3,
          "tone": "cruel"
        },
        {
          "text": "Doe de deur niet open.",
          "after": 4,
          "tone": "cruel"
        }
      ],
      "choices": [
        {
          "text": "Laat Elin binnen",
          "to": "elinVisit",
          "noise": -10
        },
        {
          "text": "Vraag de vriendelijke aliens wat je moet doen",
          "to": "askAliens"
        },
        {
          "text": "Blijf onder de dekens tot ze weg is",
          "to": "hide",
          "noise": 10
        }
      ]
    },
    "elinVisit": {
      "lines": [
        "Elin stampt de sneeuw van haar laarzen en doet het lampje aan alsof het de normaalste zaak van de wereld is. Voor haar is het dat ook.",
        "Ze geeft je je tabletten en een glas water, en praat over het weer terwijl je ze inneemt. Over het weer valt hier altijd iets te zeggen.",
        "‘Ga je mee naar de winkel? Frisse lucht. Tien minuten.’",
        "Eigenlijk wil je niet. Maar je trekt toch je jas aan, over je pyjama."
      ],
      "voices": [
        {
          "text": "Zij is aardig. Je kunt haar vertrouwen.",
          "after": 1,
          "tone": "kind"
        }
      ],
      "end": "Hier eindigt het voorproefje."
    },
    "askAliens": {
      "lines": [
        "“Wat moet ik doen?” fluister je.",
        "De vriendelijke aliens overleggen ergens net achter je linkeroor. Ze nemen altijd de tijd. Ze doen er heel plechtig over.",
        "Elin klopt nog een keer. Je staat op."
      ],
      "voices": [
        {
          "text": "Doe de deur open. Zij staat aan jouw kant.",
          "after": 1,
          "tone": "kind"
        },
        {
          "text": "Doe de deur niet open.",
          "after": 2,
          "tone": "cruel"
        }
      ],
      "choices": [
        {
          "text": "Laat Elin binnen",
          "to": "elinVisit"
        }
      ]
    },
    "hide": {
      "lines": [
        "Je trekt het dekbed over je hoofd en houdt je stil.",
        "Elin klopt nog een keer en roept zacht je naam. Dan gaan haar voetstappen de trap weer af.",
        "Er komt een berichtje binnen: ‘Ik probeer het na de lunch nog eens. Neem je tabletten. Je doet ertoe.’",
        "De duivels zijn tevreden. Ze zeggen dat je gewonnen hebt. Zo voelt het niet."
      ],
      "voices": [
        {
          "text": "Goed zo. Blijf hier.",
          "after": 0,
          "tone": "cruel"
        }
      ],
      "end": "Hier eindigt het voorproefje."
    }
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
