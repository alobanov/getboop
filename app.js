// What moves on the page: parts coming into view as they are scrolled to, the year's
// dots filling in, and a habit counting up to done. The inhabitants walking the line are CSS
// alone (see .walker), and say something when tapped.

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colours = ['#FF6B5E', '#FFA23A', '#E7B92F', '#8DBF3F', '#3FB27F', '#2FB5B0', '#4AA8F0', '#8B6CF0', '#F06FB3', '#B07A4F'];
  // 365 in most years, 366 when Feb rolls over to the 29th instead of spilling into March.
  const yearLength = (year) => (new Date(year, 1, 29).getDate() === 29 ? 366 : 365);
  // How many days into [date]'s year we are, Jan 1st being day 0.
  const dayOfYear = (date) => Math.floor((date - new Date(date.getFullYear(), 0, 1)) / 864e5);
  // A tiny, seeded, repeatable "random": the same seed always draws the same days.
  const lcg = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const now = new Date();
  const today = dayOfYear(now);
  const length = yearLength(now.getFullYear());

  // Calls [then] once [el] is well in view, or at once without an observer.
  const whenSeen = (el, then) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) return then();
    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        watch.disconnect();
        then();
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    watch.observe(el);
  };

  document.querySelectorAll('.reveal').forEach((el) => whenSeen(el, () => el.classList.add('in')));

  // The pen's notes: each arrow waits undrawn, then writes itself with its words once seen.
  if (!reduced) {
    document.querySelectorAll('.scribble').forEach((note) => {
      note.querySelectorAll('svg path').forEach((path) => path.setAttribute('pathLength', '1'));
      note.classList.add('ink-wait');
      whenSeen(note, () => setTimeout(() => note.classList.remove('ink-wait'), 250));
    });
  }

  // An inhabitant tapped stops where it is and says one of its lines from the app, the
  // bubble hung on the walkway above it so it reads the right way round on the way back.
  const walkway = document.getElementById('walkway');
  if (walkway) {
    walkway.querySelectorAll('.walker').forEach((walker) => {
      const lines = (walker.dataset.says || '').split('|');
      let next = 0, timer = 0, bubble = null;
      walker.addEventListener('click', () => {
        clearTimeout(timer);
        bubble?.remove();
        walker.classList.add('talking');
        const box = walker.getBoundingClientRect();
        const way = walkway.getBoundingClientRect();
        bubble = document.createElement('span');
        bubble.className = 'say';
        bubble.textContent = lines[next++ % lines.length];
        bubble.style.left = `${box.left - way.left + box.width / 2}px`;
        bubble.style.top = `${box.top - way.top + 6}px`;
        walkway.append(bubble);
        timer = setTimeout(() => { bubble.remove(); bubble = null; walker.classList.remove('talking'); }, 2600);
      });
    });
  }

  // The year in dots: today's date, the days so far filling in one after another.
  const dots = document.getElementById('dots');
  if (dots) {
    document.getElementById('year-now').textContent = `in ${now.getFullYear()}`;
    document.getElementById('left').textContent = `${length - today}`;
    const random = lcg(11);
    const cells = [];
    for (let i = 0; i < length; i++) {
      const dot = document.createElement('i');
      if (i === today) dot.className = 'today';
      dots.appendChild(dot);
      if (i <= today && random() > 0.12) cells.push([dot, colours[Math.floor(random() * colours.length)]]);
    }
    const fill = () => cells.forEach(([dot, colour]) => { dot.style.background = colour; dot.classList.add('on'); });
    whenSeen(dots, () => {
      if (reduced) return fill();
      cells.forEach(([dot, colour], n) => setTimeout(() => { dot.style.background = colour; dot.classList.add('on'); }, n * 6));
    });
  }

  // The year widget's dots: the days so far in their colors, the rest faint.
  const wyear = document.getElementById('wyear');
  if (wyear) {
    const random = lcg(5);
    const html = [];
    for (let i = 0; i < length; i++) {
      const colour = i <= today && random() > 0.15 ? colours[Math.floor(random() * colours.length)] : '';
      html.push(colour ? `<i style="background:${colour}"></i>` : '<i></i>');
    }
    wyear.innerHTML = html.join('');
    // The widget's own foot, kept in step with the dots above it instead of staying fixed.
    document.getElementById('wyear-label').textContent = `${now.getFullYear()}`;
    document.getElementById('wyear-left').textContent = `${length - today} days left`;
  }

  // A habit three times a month, counted up to done.
  const clean = document.getElementById('clean');
  if (clean) {
    const count = clean.querySelector('.count');
    whenSeen(clean, () => {
      let n = 0;
      const step = () => {
        n += 1;
        count.textContent = n < 3 ? `${n}/3` : 'Done';
        if (n >= 3) return clean.classList.add('done');
        setTimeout(step, 700);
      };
      setTimeout(step, reduced ? 0 : 500);
    });
  }
})();

// The top bar gets an edge once the page has scrolled under it.
(() => {
  const bar = document.getElementById('topbar');
  if (!bar) return;
  const mark = () => bar.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', mark, { passive: true });
  mark();
})();

// A tilted phone's body: thin slabs stacked behind its screen, each a step further back,
// drawn in as a rounded titanium edge would be (narrower and darker at the faces, lit
// across the middle), with its side buttons standing out on the edge turned to us.
document.querySelectorAll('.phone.tilt').forEach((phone) => {
  const depth = 26;
  for (let i = 1; i <= depth; i++) {
    const t = (i - 0.5) / depth;
    const bulge = Math.sqrt(1 - (2 * t - 1) ** 2);
    const slab = document.createElement('i');
    slab.className = 'edge';
    slab.style.transform = `translateZ(${-i}px)`;
    slab.style.inset = `${(1 - bulge) * 4}px`;
    const dark = 12 + bulge * 10;
    const light = 30 + bulge * 42;
    slab.style.background = `linear-gradient(105deg, hsl(230 5% ${dark}%) 0%, hsl(230 5% ${dark + 8}%) 55%, hsl(230 6% ${light}%) 82%, hsl(230 7% ${light + 14}%) 92%, hsl(230 5% ${light - 6}%) 100%)`;
    phone.prepend(slab);
  }
  for (const [top, height] of [['24%', '11%'], ['58%', '7%']]) {
    for (let z = 8; z <= 18; z++) {
      const button = document.createElement('i');
      button.className = 'button';
      Object.assign(button.style, { top, height, transform: `translateZ(${-z}px)` });
      phone.prepend(button);
    }
  }
  const glass = document.createElement('i');
  glass.className = 'glass';
  phone.append(glass);
});

// The tour: one row at a time, the next coming in after a while on its own, unless the
// page is hidden or the tour is out of sight; a pick by hand starts the wait again. Tabs and arrows pick a row, a
// swipe turns it on a phone, the arrow keys too once it has the focus.
(() => {
  const tour = document.querySelector('.tour');
  if (!tour) return;
  const tabs = [...tour.querySelectorAll('.tour-tab')];
  const slides = [...tour.querySelectorAll('.slide')];
  const ms = 7000;
  tour.style.setProperty('--tour-ms', `${ms}ms`);
  let at = 0, timer = null, seen = false;

  const show = (next, dir = 1) => {
    next = (next + slides.length) % slides.length;
    if (next === at) return;
    slides[next].style.setProperty('--from', `${dir * 40}px`);
    slides[at].style.setProperty('--from', `${-dir * 40}px`);
    slides[at].classList.remove('active');
    tabs[at].classList.remove('active');
    tabs[at].setAttribute('aria-selected', 'false');
    at = next;
    slides[at].classList.add('active');
    tabs[at].classList.add('active');
    tabs[at].setAttribute('aria-selected', 'true');
    // The bar starts again from empty.
    const bar = tabs[at].querySelector('.bar');
    bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    schedule();
  };
  // Reduced motion still turns, only without the slide: the swap is a plain fade.
  const running = () => seen && !document.hidden;
  const schedule = () => {
    clearTimeout(timer);
    tour.classList.toggle('paused', !running());
    if (running()) timer = setTimeout(() => show(at + 1), ms);
  };

  tabs.forEach((tab, i) => tab.addEventListener('click', () => show(i, i > at ? 1 : -1)));
  // A link elsewhere on the page to one of the slides turns to it on its way down.
  document.querySelectorAll('[data-tour]').forEach((link) => link.addEventListener('click', () => show(+link.dataset.tour)));
  tour.querySelector('.tour-arrow.prev').addEventListener('click', () => show(at - 1, -1));
  tour.querySelector('.tour-arrow.next').addEventListener('click', () => show(at + 1, 1));
  tour.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(at - 1, -1);
    if (e.key === 'ArrowRight') show(at + 1, 1);
  });
  document.addEventListener('visibilitychange', schedule);
  // Seen once a good part of it is on screen: a fifth of it, or half the window, whichever
  // comes first, since on a phone the tour is taller than the window.
  new IntersectionObserver(([entry]) => {
    seen = entry.intersectionRatio > 0.2 || entry.intersectionRect.height > innerHeight * 0.5;
    schedule();
  }, { threshold: [0, 0.1, 0.2, 0.3, 0.5] }).observe(tour);

  // A swipe across the stage on a touch screen.
  const stage = tour.querySelector('.tour-track');
  let x0 = null, y0 = null;
  stage.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) show(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    x0 = null;
  }, { passive: true });
})();

// Pick today's doodle: a sample year of doodles on one canvas, the last square left for the
// visitor. The doodle they tap on the tray flies into it, in the colour of the habit they
// ticked, and is kept in this browser alone, so a visitor who comes back finds their days.
(() => {
  const page = document.getElementById('year-page');
  if (!page) return;
  const $ = (id) => document.getElementById(id);
  const canvas = $('year-canvas'), ring = $('year-today'), peek = $('year-peek'), tray = $('tray');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg', KEY = 'boop-year', DAYS = 365, last = DAYS - 1;
  const PLAIN = '#3A3B42'; // a day with no habit ticked keeps the plain ink
  const habits = { Read: '#8B6CF0', Run: '#3FB27F', Water: '#4AA8F0', Draw: '#FF6B5E' };
  const colours = [...Object.values(habits), '#FFA23A', '#E7B92F', '#2FB5B0', '#F06FB3', PLAIN];

  const now = new Date();
  const dateOf = (i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - (last - i));
  const keyOf = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-');
  const long = (d) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  let kept = {};
  try { kept = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch {} };

  // A day is a colour and the number of its doodle: { c, n }.
  const days = new Array(DAYS).fill(null);
  let library = [], cols = 31, cell = 0, offset = 0, shown = 0, started = false;
  let colour = habits.Read, flight = 0;

  const drawInto = (svg, day) => {
    svg.style.setProperty('--c', day.c);
    svg.replaceChildren(...library[day.n].map((d) => {
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', d);
      return path;
    }));
  };
  const place = (i) => [((i + offset) % cols) * cell, Math.floor((i + offset) / cols) * cell];

  const inks = new Map();
  const paint = (i) => {
    const [x, y] = place(i), day = days[i], scale = (cell * 0.94) / 40;
    if (i === last) ctx.clearRect(x, y, cell, cell);
    if (!day) return;
    if (!inks.has(day.n)) inks.set(day.n, library[day.n].map((d) => new Path2D(d)));
    ctx.save();
    ctx.translate(x + cell * 0.03, y + cell * 0.03);
    ctx.scale(scale, scale);
    ctx.lineWidth = 2.1; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = day.c;
    inks.get(day.n).forEach((line) => ctx.stroke(line));
    ctx.restore();
  };

  const layout = () => {
    const width = page.clientWidth, dpr = Math.min(devicePixelRatio || 1, 2);
    if (!width) return;
    cols = width >= 1000 ? 31 : width >= 600 ? 24 : 19;
    cell = width / cols;
    const rows = Math.ceil(DAYS / cols);
    offset = rows * cols - DAYS; // today always closes the last row
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(rows * cell * dpr);
    canvas.style.height = `${rows * cell}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let i = 0; i < shown; i++) paint(i);
    const [x, y] = place(last);
    Object.assign(ring.style, { left: `${x - cell * 0.12}px`, top: `${y - cell * 0.12}px`, width: `${cell * 1.24}px`, height: `${cell * 1.24}px` });
    peek.classList.remove('on');
  };

  // The year fills in, first day to last, once it is in view.
  let near = false;
  const start = () => {
    if (started || !near || !library.length) return;
    started = true;
    if (reduced) { shown = DAYS; return layout(); }
    const t0 = performance.now(), ms = 1800;
    const step = (t) => {
      const to = Math.min(DAYS, Math.ceil(((t - t0) / ms) * DAYS));
      while (shown < to) paint(shown++);
      if (shown < DAYS) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const said = () => {
    ring.classList.add('filled');
    $('year-said').textContent = `${long(now)} is in. Tomorrow gets a square of its own.`;
    $('year-done').hidden = false;
  };

  const pick = async (n, button) => {
    const day = { c: colour, n }, mine = ++flight;
    tray.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === button));
    kept[keyOf(now)] = day;
    keep();
    if (!reduced) {
      const from = button.firstElementChild.getBoundingClientRect(), target = ring.getBoundingClientRect();
      // On a phone the square may lie below the window: the page goes there with the doodle.
      const over = Math.max(0, target.bottom + 90 - innerHeight);
      if (over) scrollBy({ top: over, behavior: 'smooth' });
      const fly = document.createElementNS(NS, 'svg');
      fly.setAttribute('viewBox', '0 0 40 40');
      fly.setAttribute('class', 'year-fly');
      fly.style.width = fly.style.height = '120px';
      drawInto(fly, day);
      document.body.append(fly);
      const s0 = from.width / 120, s1 = target.width / 120;
      await fly.animate([
        { transform: `translate(${from.left}px, ${from.top}px) scale(${s0})` },
        { transform: `translate(${(from.left + target.left) / 2 - 40}px, ${from.top - 50}px) scale(1) rotate(-14deg)`, offset: 0.35 },
        { transform: `translate(${target.left}px, ${target.top - over}px) scale(${s1})` },
      ], { duration: 900, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' }).finished;
      fly.remove();
      if (mine !== flight) return; // another one was picked while this one flew
      ring.animate([{ transform: 'scale(1)' }, { transform: 'scale(2.1) rotate(20deg)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(0.3, 1.6, 0.5, 1)' });
    }
    days[last] = { c: colour, n };
    if (shown === DAYS) paint(last);
    said();
  };

  let deck = [];
  const deal = () => {
    if (deck.length < 15) deck = library.map((_, n) => n).sort(() => Math.random() - 0.5);
    tray.replaceChildren(...deck.splice(0, 15).map((n) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', `Doodle ${n + 1}`);
      button.setAttribute('aria-pressed', 'false');
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 40 40');
      button.append(svg);
      drawInto(svg, { c: 'var(--c)', n });
      svg.style.removeProperty('--c');
      button.addEventListener('click', () => pick(n, button));
      return button;
    }));
  };
  $('tray-more').addEventListener('click', () => { if (library.length) deal(); });

  // One habit at a time gives the colour; tapped again it is unticked, and the ink is plain.
  const tick = (to) => {
    colour = to;
    tray.style.setProperty('--c', colour);
    $('habits').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === colour));
    const today = days[last];
    if (!today) return;
    days[last] = { ...today, c: colour };
    kept[keyOf(now)] = days[last];
    keep();
    if (shown === DAYS) paint(last);
  };
  for (const [name, c] of Object.entries(habits)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.c = c;
    button.style.setProperty('--c', c);
    button.append(document.createElement('i'), name);
    button.addEventListener('click', () => tick(colour === c ? PLAIN : c));
    $('habits').append(button);
  }
  tick(colour);

  const load = async () => {
    const text = await (await fetch('img/doodles.svg')).text();
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    library = [...doc.querySelectorAll('symbol')].filter((s) => /^d\d+$/.test(s.id))
      .map((s) => [...s.querySelectorAll('path')].map((p) => p.getAttribute('d')));
    let seed = 23, pack = [];
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < DAYS; i++) {
      if (!pack.length) pack = library.map((_, n) => n).sort(() => random() - 0.5);
      const sample = { c: colours[Math.floor(random() * colours.length)], n: pack.pop() };
      const own = kept[keyOf(dateOf(i))];
      days[i] = own && library[own.n] ? { c: own.c, n: own.n } : i === last ? null : sample;
    }
    deal();
    if (days[last]) { tick(days[last].c); said(); }
    start();
  };
  // Fetched only as the visitor comes near, so the hero's film has the network to itself.
  new IntersectionObserver(([entry], watch) => {
    if (!entry.isIntersecting) return;
    watch.disconnect();
    load().catch(() => { page.closest('section').hidden = true; });
  }, { rootMargin: '900px 0px' }).observe(page);
  new IntersectionObserver(([entry], watch) => {
    if (!entry.isIntersecting) return;
    watch.disconnect();
    near = true;
    start();
  }, { threshold: 0.15 }).observe(page);
  new ResizeObserver(layout).observe(page);

  // A day under the pointer comes up large with its date.
  const look = (e) => {
    const box = canvas.getBoundingClientRect();
    const col = Math.floor((e.clientX - box.left) / cell), row = Math.floor((e.clientY - box.top) / cell);
    const i = row * cols + col - offset;
    if (col < 0 || col >= cols || i < 0 || i >= shown || !days[i]) return peek.classList.remove('on');
    peek.classList.add('on');
    if (peek.dataset.i === String(i) && i !== last) return;
    peek.dataset.i = i;
    drawInto(peek.firstElementChild, days[i]);
    peek.lastElementChild.textContent = i === last ? 'Today' : long(dateOf(i));
    peek.style.setProperty('--r', `${(i % 3) * 5 - 5}deg`);
    const [x, y] = place(i);
    peek.style.transform = `translate(${Math.min(Math.max(x + cell / 2, 46), page.clientWidth - 46)}px, ${y + cell / 2}px)`;
  };
  canvas.addEventListener('pointermove', look);
  canvas.addEventListener('pointerdown', look);
  canvas.addEventListener('pointerleave', () => peek.classList.remove('on'));
})();
