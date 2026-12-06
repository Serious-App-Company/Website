// Between Voices — site interactions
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
  // Text and voices taken from the opening of the first story.
  const scenes = {
    "winterMorning": {
      "lines": [
        "It’s ten in the morning, and it’s still dark. This far north, in December, the sun barely bothers to rise.",
        "You’ve been awake for hours, listening.",
        "You hear two kinds of voices. You call the kind ones the friendly aliens, because that’s what they sound like: polite visitors from somewhere very far away. When you’re lost, they give advice. Sometimes it’s even good advice.",
        "The others are the devils. They don’t come every day. But when they do, you know they’re going to make you ill. This week, they’ve come every day.",
        "A knock at the door. Elin, your home support worker, right on time."
      ],
      "voices": [
        {
          "text": "Good morning. Get up slowly.",
          "after": 2,
          "tone": "kind"
        },
        {
          "text": "Stay in bed. Stay in the dark.",
          "after": 3,
          "tone": "cruel"
        },
        {
          "text": "Don’t open the door.",
          "after": 4,
          "tone": "cruel"
        }
      ],
      "choices": [
        {
          "text": "Let Elin in",
          "to": "elinVisit",
          "noise": -10
        },
        {
          "text": "Ask the friendly aliens what to do",
          "to": "askAliens"
        },
        {
          "text": "Stay under the covers until she leaves",
          "to": "hide",
          "noise": 10
        }
      ]
    },
    "elinVisit": {
      "lines": [
        "Elin stamps the snow off her boots and switches on the lamp as if it’s the most normal thing in the world. For her, it is.",
        "She hands you your tablets and a glass of water, and talks about the weather while you take them. The weather here is always worth talking about.",
        "“Come to the shop with me? Fresh air. Ten minutes.”",
        "You don’t want to, really. But you put your coat on anyway, over your pyjamas."
      ],
      "voices": [
        {
          "text": "She is kind. You can trust her.",
          "after": 1,
          "tone": "kind"
        }
      ],
      "end": "The preview ends here."
    },
    "askAliens": {
      "lines": [
        "“What should I do?” you whisper.",
        "The friendly aliens confer somewhere just behind your left ear. They always take their time. They’re very formal about it.",
        "Elin knocks again. You get up."
      ],
      "voices": [
        {
          "text": "Open the door. She is on your side.",
          "after": 1,
          "tone": "kind"
        },
        {
          "text": "Don’t open the door.",
          "after": 2,
          "tone": "cruel"
        }
      ],
      "choices": [
        {
          "text": "Let Elin in",
          "to": "elinVisit"
        }
      ]
    },
    "hide": {
      "lines": [
        "You pull the duvet over your head and hold still.",
        "Elin knocks again and calls your name, gently. Then her footsteps go back down the stairs.",
        "A text arrives: “I’ll try again after lunch. Take your tablets. You matter.”",
        "The devils are pleased. They say you’ve won. It doesn’t feel like winning."
      ],
      "voices": [
        {
          "text": "Good. Stay here.",
          "after": 0,
          "tone": "cruel"
        }
      ],
      "end": "The preview ends here."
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
    noiseState.textContent = level === 'quiet' ? 'Quiet' : level === 'busy' ? 'Busy' : 'Loud';
    textEl.style.filter = noise > 70 && !reduceMotion ? `blur(${((noise - 70) / 30) * 1.2}px)` : '';
  }

  function spawnVoice(v) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `voice ${v.tone}`;
    el.textContent = `“${v.text}”`;
    el.setAttribute('aria-label', `${v.tone === 'kind' ? 'Kind' : 'Cruel'} voice: ${v.text} Tap to push it away.`);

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
        again.textContent = 'Start the scene again';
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
      word.textContent = 'Breathe in';
      circle.classList.add('in');
      setTimeout(exhale, reduceMotion ? 1200 : 4000);
    };
    const exhale = () => {
      word.textContent = 'Breathe out';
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
