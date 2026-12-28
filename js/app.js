/* Floripa 2027 — webapp del viaje. Todo se guarda en el teléfono (localStorage). */
(function () {
  'use strict';
  /** @type {(s: string, el?: any) => any} */
  const $ = (s, el = document) => el.querySelector(s);
  /** @type {(s: string, el?: any) => any[]} */
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const fmt = (n, d = 0) =>
    Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const R = (n) => 'R$ ' + fmt(n);
  const R2 = (n) => 'R$ ' + fmt(n, 2);
  // ícono de una actividad; los planes guardados antes no lo traen y se busca por título
  const ICO = {};
  Object.values(D.variants).forEach((v) =>
    v.days.forEach((d) =>
      d.acts.forEach((a) => {
        ICO[a.tit] = a.ico;
      }),
    ),
  );
  const aIco = (a) => ic(a.ico || ICO[a.tit] || 'estrella');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem('flori.' + k);
        return v == null ? d : JSON.parse(v);
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem('flori.' + k, JSON.stringify(v));
      } catch {}
    },
    del(k) {
      try {
        localStorage.removeItem('flori.' + k);
      } catch {}
    },
  };
  let toastTimer;
  const toast = (msg) => {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
  };
  const CC = ['var(--c0)', 'var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];
  const catColor = (c) => CC[D.cats.indexOf(c)] || 'var(--muted)';
  const gmaps = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const TRIP0 = '2027-02-12',
    TRIP1 = '2027-02-20';
  const todayISO = () => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  const dLabel = (iso) => {
    const d = new Date(iso + 'T12:00:00');
    const s = d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
    return s[0].toUpperCase() + s.slice(1);
  };
  const WD = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  /* ---------------- estado ---------------- */
  const S = {
    settings: Object.assign(
      { showBudget: false, names: ['Shorsh', 'Pareja'], theme: 'auto', auto: false },
      store.get('settings', {}),
    ),
    plan: null,
    gastos: store.get('gastos', []),
    rates: store.get('rates', {
      brlUsd: 1 / D.usd_brl,
      arsUsd: { oficial: 1100, tarjeta: 1430, mep: 1250, blue: 1280 },
      at: null,
      manual: false,
    }),
    compras: store.get('compras', {}),
    extraCompras: store.get('extraCompras', []),
    geo: store.get('geo', {}),
  };
  // Variante del plan: sin auto o con auto del 12 al 17
  const VAR = S.settings.auto ? 'auto' : 'sin';
  D.days = D.variants[VAR].days;
  D.totals = D.variants[VAR].totals;
  S.plan = store.get('plan_' + VAR, null);
  const setVariant = (auto) => {
    S.settings.auto = auto;
    store.set('settings', S.settings);
    location.hash = '#inicio';
    location.reload();
  };
  function basePlan() {
    return D.days.map((d) => ({
      fecha: d.fecha,
      label: d.label,
      titulo: d.titulo,
      acts: d.acts.map((a) => Object.assign({}, a, { from: d.fecha })),
    }));
  }
  if (!S.plan || S.plan.length !== D.days.length) S.plan = basePlan();
  const save = (k) => store.set(k === 'plan' ? 'plan_' + VAR : k, S[k]);
  const sortActs = (day) => day.acts.sort((a, b) => a.ini.localeCompare(b.ini));
  const dayIdx = (iso) => S.plan.findIndex((d) => d.fecha === iso);
  const actCost = (a) => a.items.reduce((s, x) => s + x.m, 0);
  const dayCost = (d) => d.acts.reduce((s, a) => s + actCost(a), 0);
  function applyTheme() {
    const t = S.settings.theme;
    if (t === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.dataset.theme = t;
  }
  applyTheme();

  /* ---------------- tabs ---------------- */
  const TABS = [
    ['inicio', 'Inicio'],
    ['calendario', 'Calendario'],
    ['mapa', 'Mapa'],
    ['lugares', 'Playas y lugares'],
    ['comer', 'Restaurantes'],
    ['super', 'Súper'],
    ['planb', 'Plan B'],
    ['gastos', 'Gastos'],
    ['conversor', 'Conversor'],
    ['ajustes', 'Ajustes'],
  ];
  $('#tabs').innerHTML = TABS.map(([id, l]) => `<a href="#${id}" data-t="${id}">${l}</a>`).join('');
  const renderers = {};
  let current = null;
  function route() {
    const raw = (location.hash || '#inicio').slice(1);
    if (raw.startsWith('import=')) {
      importFromHash(raw.slice(7));
      return;
    }
    const id = TABS.some((t) => t[0] === raw) ? raw : 'inicio';
    current = id;
    $$('section.tab').forEach((s) => s.classList.toggle('on', s.id === 't-' + id));
    $$('nav.tabs a').forEach((a) => {
      if (a.dataset.t === id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    const cur = $('nav.tabs a[aria-current]');
    if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (renderers[id]) renderers[id]();
  }
  addEventListener('hashchange', () => {
    route();
    const n = $('nav.tabs');
    if (scrollY > n.offsetTop) scrollTo({ top: n.offsetTop });
  });
  const go = (tab) => {
    if (location.hash === '#' + tab) route();
    else location.hash = tab;
  };

  /* ---------------- ilustraciones (respaldo de fotos) ---------------- */
  function scene(sc, u) {
    const W = 320,
      H = 200,
      sea = sc.sea || '#2b8fb3',
      hz = 112;
    const sky = { day: ['#7cc6e6', '#cdeaf3'], dawn: ['#f2a37a', '#fde3b8'], evening: ['#5b7fb8', '#f3b68a'] }[
      sc.sky || 'day'
    ];
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="s${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><linearGradient id="w${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sea}"/><stop offset="1" stop-color="#0d4f64"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#s${u})"/>`;
    const day = sc.sky === 'day';
    s += `<circle cx="${day ? 255 : 200}" cy="${day ? 36 : 92}" r="${day ? 14 : 22}" fill="${day ? '#fff4c2' : '#ffd27a'}"/>`;
    (sc.hills || []).forEach(([cx, h], k) => {
      const x = cx * W,
        hh = h * H,
        w = W * 0.42;
      s += `<path d="M${x - w} ${hz + 2} C${x - w * 0.45} ${hz - hh * 0.7} ${x - w * 0.15} ${hz - hh} ${x} ${hz - hh} C${x + w * 0.2} ${hz - hh} ${x + w * 0.5} ${hz - hh * 0.6} ${x + w} ${hz + 2}Z" fill="${k % 2 ? '#4f8a5e' : '#2f6b4f'}"/>`;
      if (sc.trail && !k)
        s += `<path d="M${x - w * 0.55} ${hz} Q${x - w * 0.2} ${hz - hh * 0.5} ${x} ${hz - hh + 4}" stroke="#f4e3c0" stroke-width="2" stroke-dasharray="4 4" fill="none"/>`;
    });
    if (sc.bigisland) s += `<path d="M70 ${hz + 2} C110 ${hz - 38} 200 ${hz - 44} 250 ${hz + 2}Z" fill="#2f6b4f"/>`;
    for (let k = 0; k < (sc.islands && !sc.bigisland ? sc.islands : 0); k++) {
      const x = 150 + k * 38;
      s += `<path d="M${x - 16} ${hz + 1} Q${x} ${hz - 14} ${x + 16} ${hz + 1}Z" fill="#3c7a62"/>`;
    }
    s += `<rect y="${hz}" width="${W}" height="${H - hz}" fill="url(#w${u})"/>`;
    for (let k = 0; k < (sc.wave ?? 2) + 1; k++) {
      const y = hz + 14 + k * 14;
      s += `<path d="M0 ${y} q20 -5 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#fff" stroke-opacity="${0.45 - k * 0.08}" stroke-width="1.6" fill="none"/>`;
    }
    if (sc.boats)
      /** @type {[number, number, string][]} */ ([
        [90, 128, '#e24d3a'],
        [230, 134, '#f2c14e'],
      ]).forEach(([x, y, c]) => {
        s += `<path d="M${x} ${y} h28 l-5 7 h-18z" fill="${c}"/><line x1="${x + 14}" y1="${y}" x2="${x + 14}" y2="${y - 16}" stroke="#444"/><path d="M${x + 15} ${y - 15} l10 13 h-10z" fill="#fff"/>`;
      });
    if (sc.dunes)
      s += `<path d="M0 ${hz + 2} C60 ${hz - 40} 130 ${hz - 52} 190 ${hz - 18} C230 ${hz - 34} 280 ${hz - 30} ${W} ${hz - 6} V${hz + 2}Z" fill="#f1dfb4"/><path d="M60 ${hz - 30} q40 10 70 -8" stroke="#d9c08a" stroke-width="2" fill="none"/>`;
    if (sc.bridge) {
      s += `<path d="M30 ${hz - 6} H290" stroke="#c9d3d8" stroke-width="4"/><rect x="108" y="${hz - 62}" width="6" height="58" fill="#c9d3d8"/><rect x="206" y="${hz - 62}" width="6" height="58" fill="#c9d3d8"/><path d="M30 ${hz - 8} Q70 ${hz - 20} 111 ${hz - 62} Q160 ${hz - 14} 209 ${hz - 62} Q250 ${hz - 20} 290 ${hz - 8}" stroke="#e8eef0" stroke-width="2.5" fill="none"/>`;
      for (let x = 125; x < 200; x += 12)
        s += `<line x1="${x}" y1="${hz - 6}" x2="${x}" y2="${hz - 6 - Math.max(4, 48 - Math.abs(x - 160) * 0.9)}" stroke="#e8eef0" stroke-width="1"/>`;
    }
    if (sc.lighthouse)
      s += `<rect x="62" y="${hz - 58}" width="12" height="40" fill="#fff"/><rect x="62" y="${hz - 46}" width="12" height="8" fill="#d4573b"/><path d="M59 ${hz - 58} h18 l-9 -9z" fill="#d4573b"/>`;
    if (sc.kayak) s += `<path d="M120 140 q30 8 60 0 q-30 -4 -60 0z" fill="#e24d3a"/>`;
    s += `<path d="M0 ${H - 18} C90 ${H - 30} 220 ${H - 28} ${W} ${H - 16} V${H} H0Z" fill="#ecd6a6"/>`;
    return s + '</svg>';
  }

  /* ---------------- fotos reales (Wikimedia Commons, en el navegador) ---------------- */
  const photoCache = store.get('photos', {});
  async function loadPhotos(q) {
    if (photoCache[q] && photoCache[q].length) return photoCache[q];
    const url =
      'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch=' +
      encodeURIComponent(q + ' filetype:bitmap') +
      '&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=720';
    const r = await fetch(url);
    const j = await r.json();
    const pages = Object.values((j.query && j.query.pages) || {}).sort((a, b) => a.index - b.index);
    const out = pages
      .map((p) => {
        const ii = (p.imageinfo || [])[0] || {};
        const md = ii.extmetadata || {};
        const artist = ((md.Artist && md.Artist.value) || '').replace(/<[^>]+>/g, '').trim();
        return {
          src: ii.thumburl,
          page: ii.descriptionurl,
          mime: ii.mime,
          cred:
            (artist ? artist + ', ' : '') + ((md.LicenseShortName && md.LicenseShortName.value) || 'Wikimedia Commons'),
        };
      })
      .filter((x) => x.src && /jpe?g|png|webp/.test(x.mime || ''))
      .slice(0, 6);
    if (out.length) {
      photoCache[q] = out;
      store.set('photos', photoCache);
    }
    return out;
  }
  const credHtml = (p) => ic('foto') + ' ' + esc(p.cred.replace(' · ', ', '));
  // Las elegidas a mano (js/fotos.js) van primero; si un lugar no tiene, se buscan en Commons.
  const photosOf = (p) =>
    window.FOTOS && FOTOS[p.id] ? Promise.resolve(FOTOS[p.id]) : loadPhotos(p.fq).catch(() => []);
  function mountPhotos(el, p) {
    photosOf(p).then((ph) => {
      if (!ph.length) return;
      el.innerHTML = `<div class="strip">${ph.map((f, i) => `<img src="${esc(f.src)}" alt="${esc(f.alt || `${p.nombre}, foto ${i + 1}`)}" loading="lazy" referrerpolicy="no-referrer">`).join('')}</div><span class="cnt">1/${ph.length}</span><a class="cred" href="${esc(ph[0].page)}" target="_blank" rel="noopener">${credHtml(ph[0])}</a>`;
      const strip = $('.strip', el),
        cnt = $('.cnt', el),
        cred = $('.cred', el);
      const sync = () => {
        const imgs = $$('img', strip);
        const i = Math.min(imgs.length - 1, Math.round(strip.scrollLeft / strip.clientWidth));
        if (i < 0) return;
        cnt.textContent = `${i + 1}/${imgs.length}`;
        const f = ph.find((x) => x.src === imgs[i].getAttribute('src'));
        if (f) {
          cred.href = f.page;
          cred.innerHTML = credHtml(f);
        }
      };
      $$('img', strip).forEach((img) =>
        img.addEventListener('error', () => {
          img.remove();
          sync();
        }),
      );
      strip.addEventListener('scroll', sync, { passive: true });
    });
  }

  /* ---------------- slides de un lugar, a pantalla completa ---------------- */
  function buildSlides(p, ph) {
    const free = ph.slice();
    const take = (k) => {
      let i = free.findIndex((f) => f.k === k);
      if (i < 0) i = free.findIndex((f) => !f.k);
      return i < 0 ? null : free.splice(i, 1)[0];
    };
    const out = (SLIDES[p.id] || []).map((s) => ({ s, f: take(s.k) }));
    out.push({ s: { t: 'En el viaje', trip: 1 }, f: take('viaje') });
    // si faltan fotos se repite alguna antes que dejar un hueco
    out.forEach((o, i) => {
      if (!o.f && ph.length) o.f = ph[i % ph.length];
    });
    return out.concat(free.map((f) => ({ s: null, f })));
  }
  function openSlides(idx) {
    const p = D.playas[idx],
      next = D.playas[(idx + 1) % D.playas.length];
    photosOf(p).then((ph) => {
      const sl = buildSlides(p, ph);
      const dlg = document.createElement('dialog');
      dlg.className = 'sl';
      dlg.setAttribute('aria-label', p.nombre);
      const text = (s) =>
        s.trip
          ? `<dl><dt>Cuándo</dt><dd>${esc(p['dias_' + VAR])}</dd><dt>Desde la casa</dt><dd>${esc(p.tiempo)}</dd><dt>Costo</dt><dd>${esc(p.costo)}</dd><dt>Dificultad</dt><dd>${esc(p.dif)}</dd></dl><div class="btns"><button class="btn" data-slmap>${ic('mapa')} Ver en el mapa</button><a class="btn" href="${gmaps(PLACES[p.pid].q)}" target="_blank" rel="noopener">Google Maps ${ic('externo')}</a></div>`
          : `${s.x ? `<p>${esc(s.x)}</p>` : ''}${s.l ? `<ul>${s.l.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}`;
      dlg.innerHTML = `<div class="slhead"><h2>${esc(p.nombre)}</h2><span class="slcnt" aria-live="polite"></span><button class="slx" aria-label="Cerrar" data-slx>${ic('cerrar')}</button><i class="slbar"></i></div>
      <div class="sltrack" tabindex="0">${sl.map(({ s, f }, i) => `<section class="slide ${s ? '' : 'solo'}" aria-label="${i + 1} de ${sl.length}"><figure>${scene(p.scene, 'sl' + i)}${f ? `<img src="${esc(f.src)}" alt="${esc(f.alt || p.nombre)}" ${i > 1 ? 'loading="lazy"' : ''} referrerpolicy="no-referrer"><a class="cred" href="${esc(f.page)}" target="_blank" rel="noopener">${credHtml(f)}</a>` : ''}</figure>${s ? `<div class="sltxt"><h3>${esc(s.t)}</h3>${text(s)}</div>` : f.alt ? `<div class="sltxt"><p>${esc(f.alt)}</p></div>` : ''}</section>`).join('')}</div>
      <div class="slnav"><button class="btn" data-slprev>Anterior</button><button class="btn pri" data-slnext></button></div>`;
      document.body.appendChild(dlg);
      dlg.showModal();
      document.documentElement.classList.add('noscroll');
      history.pushState({ sl: 1 }, '');
      const tr = $('.sltrack', dlg),
        nx = $('[data-slnext]', dlg),
        pv = $('[data-slprev]', dlg);
      let cur = 0;
      $$('img', tr).forEach((img) =>
        img.addEventListener('error', () => {
          const c = $('.cred', img.parentNode);
          if (c) c.remove();
          img.remove();
        }),
      );
      const paint = () => {
        $('.slcnt', dlg).textContent = `${cur + 1} de ${sl.length}`;
        $('.slbar', dlg).style.width = ((cur + 1) / sl.length) * 100 + '%';
        pv.disabled = !cur;
        nx.textContent = cur === sl.length - 1 ? 'Ir a ' + next.nombre.replace(' (opcional)', '') : 'Siguiente';
      };
      const to = (i) => {
        tr.scrollTo({
          left: i * tr.clientWidth,
          behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
        });
      };
      let after = null;
      const shut = (fn) => {
        after = fn || null;
        history.back();
      }; // el botón Atrás del teléfono hace lo mismo
      const onPop = () => {
        removeEventListener('popstate', onPop);
        document.documentElement.classList.remove('noscroll');
        dlg.close();
        dlg.remove();
        if (after) after();
      };
      addEventListener('popstate', onPop);
      tr.addEventListener(
        'scroll',
        () => {
          const i = Math.round(tr.scrollLeft / tr.clientWidth);
          if (i !== cur) {
            cur = i;
            paint();
          }
        },
        { passive: true },
      );
      dlg.addEventListener('cancel', (e) => {
        e.preventDefault();
        shut();
      });
      dlg.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' && cur < sl.length - 1) {
          e.preventDefault();
          to(cur + 1);
        }
        if (e.key === 'ArrowLeft' && cur) {
          e.preventDefault();
          to(cur - 1);
        }
      });
      dlg.addEventListener('click', (e) => {
        const t = /** @type {Element} */ (e.target);
        if (t.closest('[data-slx]')) shut();
        else if (t.closest('[data-slprev]')) to(cur - 1);
        else if (t.closest('[data-slnext]')) {
          if (cur < sl.length - 1) to(cur + 1);
          else shut(() => openSlides((idx + 1) % D.playas.length));
        } else if (t.closest('[data-slmap]')) shut(() => showOnMap(p.pid));
      });
      paint();
      tr.focus({ preventScroll: true });
    });
  }

  /* ---------------- geolocalización de lugares (OpenStreetMap, en el navegador) ---------------- */
  const BOX = '-48.75,-27.40,-48.35,-27.95';
  const coord = (pid) => {
    const g = S.geo[pid];
    if (g) return g;
    const p = PLACES[pid];
    return p ? p.aprox : null;
  };
  let geoRunning = false;
  async function geocodeAll(onEach) {
    if (geoRunning) return;
    geoRunning = true;
    const todo = Object.keys(PLACES).filter((k) => !S.geo[k] && !S.geo['_no_' + k]);
    for (const k of todo) {
      const p = PLACES[k];
      try {
        const u =
          'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&bounded=1&accept-language=es&viewbox=' +
          BOX +
          '&q=' +
          encodeURIComponent(p.q);
        const r = await fetch(u, { headers: { Accept: 'application/json' } });
        const j = await r.json();
        if (j[0]) {
          S.geo[k] = [+(+j[0].lat).toFixed(5), +(+j[0].lon).toFixed(5)];
        } else S.geo['_no_' + k] = 1;
        save('geo');
        onEach && onEach(k);
      } catch {
        break;
      }
      await new Promise((r) => setTimeout(r, 1100));
    }
    geoRunning = false;
  }

  /* =============== CLIMA (Open-Meteo, sin clave) =============== */
  const WX_LL = [-27.574, -48.423];
  const WMO = {
    0: ['sol', 'Despejado'],
    1: ['solnube', 'Mayormente despejado'],
    2: ['solnube', 'Parcialmente nublado'],
    3: ['nube', 'Nublado'],
    45: ['niebla', 'Niebla'],
    48: ['niebla', 'Niebla'],
    51: ['llovizna', 'Llovizna débil'],
    53: ['llovizna', 'Llovizna'],
    55: ['lluvia', 'Llovizna intensa'],
    56: ['lluvia', 'Llovizna helada'],
    57: ['lluvia', 'Llovizna helada'],
    61: ['llovizna', 'Lluvia débil'],
    63: ['lluvia', 'Lluvia'],
    65: ['lluvia', 'Lluvia fuerte'],
    66: ['lluvia', 'Lluvia helada'],
    67: ['lluvia', 'Lluvia helada'],
    80: ['llovizna', 'Chaparrones'],
    81: ['lluvia', 'Chaparrones'],
    82: ['tormenta', 'Chaparrones fuertes'],
    95: ['tormenta', 'Tormenta'],
    96: ['tormenta', 'Tormenta con granizo'],
    99: ['tormenta', 'Tormenta con granizo'],
  };
  const wmo = (c) => WMO[c] || ['termometro', '—'];
  let WX = store.get('wx', null);
  async function fetchWeather(force) {
    if (!force && WX && Date.now() - WX.at < 3600e3) return WX;
    const q = `latitude=${WX_LL[0]}&longitude=${WX_LL[1]}&timezone=America%2FSao_Paulo&forecast_days=16`;
    const u =
      'https://api.open-meteo.com/v1/forecast?' +
      q +
      '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,uv_index_max,wind_speed_10m_max,sunrise,sunset' +
      '&hourly=precipitation_probability,precipitation,weather_code';
    try {
      const j = await fetch(u).then((r) => r.json());
      if (!j.daily) throw new Error('wx');
      let waves = null;
      try {
        const m = await fetch(
          'https://marine-api.open-meteo.com/v1/marine?latitude=-27.57&longitude=-48.40&timezone=America%2FSao_Paulo&forecast_days=8&daily=wave_height_max',
        ).then((r) => r.json());
        if (m.daily) waves = m.daily;
      } catch {}
      const days = {};
      j.daily.time.forEach((t, i) => {
        days[t] = {
          code: j.daily.weather_code[i],
          max: j.daily.temperature_2m_max[i],
          min: j.daily.temperature_2m_min[i],
          prob: j.daily.precipitation_probability_max[i] ?? 0,
          mm: j.daily.precipitation_sum[i] ?? 0,
          uv: j.daily.uv_index_max[i],
          wind: j.daily.wind_speed_10m_max[i],
          sunrise: (j.daily.sunrise[i] || '').slice(11),
          sunset: (j.daily.sunset[i] || '').slice(11),
          hours: [],
        };
      });
      j.hourly.time.forEach((t, i) => {
        const d = days[t.slice(0, 10)];
        if (d)
          d.hours.push([+t.slice(11, 13), j.hourly.precipitation_probability[i] ?? 0, j.hourly.precipitation[i] ?? 0]);
      });
      if (waves)
        waves.time.forEach((t, i) => {
          if (days[t]) days[t].wave = waves.wave_height_max[i];
        });
      WX = { at: Date.now(), cur: j.current, days };
      store.set('wx', WX);
      onWeather();
      return WX;
    } catch {
      return WX;
    }
  }
  // lluvia: 'si' (probable), 'quizas' (posible) o null, con la franja horaria
  function rainOf(d) {
    if (!d) return null;
    const wet = d.hours.filter((h) => h[1] >= 50 && h[0] >= 7 && h[0] <= 22);
    const level =
      (d.prob >= 60 && d.mm >= 1) || d.mm >= 5 || [65, 82, 95, 96, 99].includes(d.code)
        ? 'si'
        : d.prob >= 35
          ? 'quizas'
          : null;
    if (!level) return null;
    let when = '';
    if (wet.length) {
      const a = wet[0][0],
        b = wet[wet.length - 1][0] + 1;
      when = wet.length >= 12 ? 'casi todo el día' : `entre las ${a} y las ${b} h`;
    }
    return { level, when, storm: [95, 96, 99].includes(d.code) };
  }
  const wxDay = (iso) => WX && WX.days[iso];
  const addDays = (iso, n) => {
    const d = new Date(iso + 'T12:00:00');
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const hourRain = (iso, ini, fin) => {
    const d = wxDay(iso);
    if (!d) return 0;
    const a = +ini.slice(0, 2),
      b = +fin.slice(0, 2);
    return Math.max(0, ...d.hours.filter((h) => h[0] >= a && h[0] <= b).map((h) => h[1]));
  };
  const OUTDOOR = new Set(['casa', 'imperatriz', 'merx', 'ticen', 'aeropuerto']);
  function wxColumn(iso, label) {
    const d = wxDay(iso);
    if (!d) return `<div class="wxd"><div class="sub">${label}</div><p class="sub">Sin pronóstico todavía</p></div>`;
    const [e, txt] = wmo(d.code);
    const r = rainOf(d);
    return `<div class="wxd"><div class="sub">${label}</div><div class="wxmain"><span class="wxemo">${ic(e)}</span><span><b>${Math.round(d.max)}°</b> <span class="sub">/ ${Math.round(d.min)}°</span></span></div>
    <div style="font-size:14px">${txt}</div>
    <div class="chips" style="margin-top:6px"><span class="chip ${r && r.level === 'si' ? 'coral' : 'plain'}">${ic('gota')} ${d.prob}%${d.mm >= 0.5 ? ', ' + fmt(d.mm, 0) + ' mm' : ''}</span>${d.uv != null ? `<span class="chip plain">UV ${Math.round(d.uv)}</span>` : ''}${d.wave != null ? `<span class="chip plain">${ic('ola')} ${fmt(d.wave, 1)} m</span>` : ''}</div></div>`;
  }
  function weatherCard() {
    const t = todayISO();
    if (!WX)
      return `<div class="card wx"><div class="sub">Clima en Barra da Lagoa</div><p class="sub" style="margin:6px 0 0">Cargando pronóstico…</p></div>`;
    const tm = addDays(t, 1);
    const c = WX.cur || {};
    /** @type {any[][]} */
    const alerts = [
      [t, 'Hoy'],
      [tm, 'Mañana'],
    ]
      .map(([iso, l]) => [iso, l, rainOf(wxDay(iso))])
      .filter((x) => x[2]);
    const k = dayIdx(alerts[0] ? alerts[0][0] : '');
    const alert = alerts.length
      ? `<div class="wxalert ${alerts.some((a) => a[2].level === 'si') ? 'si' : ''}"><span>${alerts.some((a) => a[2].storm) ? ic('tormenta') : ic('lluvia')}</span><span>${alerts.map(([, l, r]) => `<b>${l}:</b> ${r.level === 'si' ? 'lluvia probable' : 'puede llover'}${r.when ? ' ' + r.when : ''}`).join('. ')}.
     <span class="btns" style="margin-top:6px"><a class="btn sm" href="#planb" data-pbrain>Ideas para lluvia</a>${k >= 0 ? `<button class="btn sm" data-goday="${k}">Reacomodar el día</button>` : ''}</span></span></div>`
      : '';
    const ago = Math.round((Date.now() - WX.at) / 60000);
    return `<div class="card wx"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap"><h3 style="margin:0">Clima en Barra da Lagoa</h3>
     <span class="sub">${c.temperature_2m != null ? `Ahora ${ic(wmo(c.weather_code)[0])} ${Math.round(c.temperature_2m)}° (sensación ${Math.round(c.apparent_temperature)}°), ` : ''}${ago < 2 ? 'recién actualizado' : 'hace ' + (ago < 60 ? ago + ' min' : Math.round(ago / 60) + ' h')}</span></div>
     <div class="wxgrid">${wxColumn(t, 'Hoy')}${wxColumn(tm, 'Mañana')}</div>${alert}
     ${wxDay(t) && wxDay(t).sunset ? `<p class="sub" style="margin:10px 0 0">${ic('atardecer')} El sol sale a las ${wxDay(t).sunrise} y se pone a las ${wxDay(t).sunset}</p>` : ''}</div>`;
  }
  function heroPill() {
    const el = $('#wxpill');
    if (!el) return;
    const t = todayISO();
    const d = wxDay(t);
    if (!d) {
      el.hidden = true;
      return;
    }
    const r = rainOf(d),
      rt = rainOf(wxDay(addDays(t, 1)));
    const dismissed = store.get('wxDismiss', '') === t;
    let txt = `${ic(wmo(d.code)[0])} Hoy ${Math.round(d.max)}°`;
    if (!dismissed && r)
      txt += `, ${r.level === 'si' ? 'lluvia' : 'puede llover'}${r.when ? ' ' + r.when.replace('entre las ', '').replace(' y las ', '-') : ''}`;
    else if (!dismissed && rt) txt += `, mañana ${rt.level === 'si' ? 'lluvia' : 'puede llover'}`;
    el.innerHTML = `<a href="#inicio">${txt}</a>${!dismissed && (r || rt) ? `<button aria-label="Ocultar aviso" data-wxx>${ic('cerrar')}</button>` : ''}`;
    el.hidden = false;
  }
  function onWeather() {
    heroPill();
    if (current === 'inicio') renderers.inicio();
    if (current === 'calendario' && calState.view === 'dia') renderers.calendario();
  }

  /* =============== INICIO =============== */
  renderers.inicio = function () {
    const t = todayISO();
    const i = dayIdx(t);
    let top;
    if (t < TRIP0) {
      const days = Math.ceil((new Date(TRIP0 + 'T00:00:00').getTime() - new Date(t + 'T00:00:00').getTime()) / 864e5);
      top = `<div class="card"><h3>Faltan</h3><div class="count"><div><b>${days}</b><span class="sub">días</span></div><div><b>${Math.floor(days / 7)}</b><span class="sub">semanas</span></div></div><p class="sub" style="margin:10px 0 0">Llegamos el viernes 12 de febrero de 2027 a las 21 h. Mientras tanto, podés mover actividades en el Calendario y ver el recorrido de cada día en el Mapa.</p></div>`;
    } else if (i >= 0) {
      const d = S.plan[i];
      const now = new Date().toTimeString().slice(0, 5);
      const nx = d.acts.find((a) => a.fin > now);
      top = `<div class="card next"><div class="sub">Hoy, ${esc(dLabel(d.fecha))}</div><h3 style="margin:4px 0 8px">${esc(d.titulo)}</h3>
      ${nx ? `<p style="margin:0 0 8px"><b>Ahora o lo próximo:</b> ${aIco(nx)} ${esc(nx.tit)}, de ${nx.ini} a ${nx.fin}<br><span class="sub">${ic('ruta')} ${esc(nx.viaje)}</span></p>` : '<p class="sub" style="margin:0 0 8px">No queda nada más por hoy. ¡A descansar!</p>'}
      <div class="btns"><button class="btn pri" data-goday="${i}">Ver el día</button><button class="btn" data-gomap="${i}">Ver en el mapa</button></div></div>`;
    } else {
      top = `<div class="card"><h3>¡Qué buen viaje!</h3><p class="sub" style="margin:0">El viaje terminó el 20 de febrero. Todo lo que cargaron sigue guardado acá.</p></div>`;
    }
    const spent = S.gastos.reduce((s, g) => s + g.brl, 0);
    const varCard = `<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><div><h3 style="margin:0">Versión del plan</h3><p class="sub" style="margin:2px 0 0">${VAR === 'auto' ? 'Con auto de Movida del vie 12 al mié 17: Lagoinha do Leste, Guarda do Embaú y Naufragados.' : 'Sin auto: bus, barco y Uber. Si confirman el alquiler, cambien acá.'}</p></div>
      <div class="seg" style="margin:0;max-width:300px"><button data-var="sin" aria-pressed="${VAR === 'sin'}">${ic('bus')} Sin auto</button><button data-var="auto" aria-pressed="${VAR === 'auto'}">${ic('auto')} Con auto</button></div></div></div>`;
    $('#t-inicio').innerHTML = `<div class="stack">${top}${varCard}${weatherCard()}
    <div class="card tiles">
      <a class="tile" href="#calendario">${ic('calendario')}<b>Calendario</b><small>${S.plan.length} días, ${S.plan.reduce((s, d) => s + d.acts.length, 0)} actividades</small></a>
      <a class="tile" href="#mapa">${ic('mapa')}<b>Mapa del día</b><small>Recorrido desde la casa</small></a>
      <a class="tile" href="#lugares">${ic('sombrilla')}<b>Playas y lugares</b><small>Fotos, tips y tiempos</small></a>
      <a class="tile" href="#planb">${ic('lluvia')}<b>Plan B</b><small>Lluvia, cansancio, recetas</small></a>
      <a class="tile" href="#gastos">${ic('billetes')}<b>Gastos</b><small>${spent ? 'Llevamos ' + R(spent) : 'Anotá lo que gastan'}</small></a>
      <a class="tile" href="#conversor">${ic('cambio')}<b>Conversor</b><small>Reales, pesos y dólares</small></a>
      <a class="tile" href="#comer">${ic('plato')}<b>Restaurantes</b><small>${D.barra.length} en la Barra, con críticas</small></a>
      <a class="tile" href="#super">${ic('carrito')}<b>Súper</b><small>Dónde comprar y lista</small></a>
    </div>
    <div class="card"><h3>Datos útiles</h3><div style="display:grid;gap:8px;font-size:14px">
      <div>${ic('casa')} Casa: Rua Prof. Ademir Francisco 168, Barra da Lagoa. A 90 m de la playa.</div>
      <div>${ic('avion')} Ida: vie 12, Aerolíneas AEP 19:00 → FLN 21:00. Vuelta: sáb 20, GOL FLN 15:30 → AEP 17:40.</div>
      ${VAR === 'auto' ? `<div>${ic('auto')} Auto: Movida en el aeropuerto, retiro vie 12 y devolución mié 17. Si no diste el número de vuelo: +55 11 2377-8686 (bus de cortesía).</div>` : ''}
      <div>${ic('bus')} Bus: R$ 7,70 por persona, con Pix en el molinete (no aceptan efectivo). Uber o 99: ~R$ 20-35 por tramo dentro del este de la isla.</div>
      <div>${ic('alerta')} Emergencias en Brasil: <a href="tel:192">192</a> ambulancia (SAMU), <a href="tel:193">193</a> bomberos y guardavidas, <a href="tel:190">190</a> policía.</div>
      <div>${ic('solnube')} Pronóstico: <a href="https://www.windguru.cz/" target="_blank" rel="noopener">Windguru</a> y <a href="https://www.climatempo.com.br/previsao-do-tempo/cidade/377/florianopolis-sc" target="_blank" rel="noopener">Climatempo Florianópolis</a>.</div>
    </div></div></div>`;
  };
  $('#t-inicio').addEventListener('click', (e) => {
    const vb = e.target.closest('[data-var]');
    if (vb) {
      if (vb.dataset.var !== VAR) setVariant(vb.dataset.var === 'auto');
      return;
    }
    if (e.target.closest('[data-pbrain]')) pbState.k = 'lluvia';
    const a = e.target.closest('[data-goday]');
    if (a) {
      calState.day = +a.dataset.goday;
      calState.view = 'dia';
      go('calendario');
    }
    const m = e.target.closest('[data-gomap]');
    if (m) {
      mapState.day = +m.dataset.gomap;
      go('mapa');
    }
  });

  /* =============== CALENDARIO =============== */
  const calState = { view: store.get('calView', 'dia'), day: Math.max(0, dayIdx(todayISO())), bring: false };
  if (calState.day < 0) calState.day = 0;
  function moveAct(id, toIdx) {
    for (const d of S.plan) {
      const k = d.acts.findIndex((a) => a.id === id);
      if (k >= 0) {
        const [a] = d.acts.splice(k, 1);
        S.plan[toIdx].acts.push(a);
        sortActs(S.plan[toIdx]);
        save('plan');
        return a;
      }
    }
  }
  const costChip = (a) =>
    S.settings.showBudget ? (actCost(a) ? `<span class="chip coral">${R(actCost(a))}</span>` : '') : '';
  function actCard(a, i) {
    const casa = a.pid === 'casa';
    const opts = S.plan
      .map((d, k) => (k === i ? '' : `<option value="${k}">${esc(d.label)}, ${esc(d.titulo)}</option>`))
      .join('');
    const items =
      S.settings.showBudget && a.items.length
        ? `<div class="items">${a.items.map((x) => `<div><span>${esc(x.c)}</span><span class="money" style="color:${catColor(x.cat)}">${R(x.m)}</span></div>`).join('')}</div>`
        : '';
    const moved = a.from !== S.plan[i].fecha;
    return `<div class="act ${moved ? 'moved' : ''}"><div class="time">${a.ini}<small>${a.fin}</small></div><span class="dot"></span>
    <div class="card"><h4>${aIco(a)}<span>${esc(a.tit)}</span></h4>
    <div class="lugar">${casa ? `${ic('casa')} En casa` : `${ic('pin')} <a href="${gmaps(a.lugar)}" target="_blank" rel="noopener">${esc(a.lugar.replace(/, (Florianópolis|Palhoça) - SC$/, ''))}</a>`}</div>
    <div class="meta"><span class="chip">${ic('ruta')} ${esc(a.viaje)}</span>${(() => {
      const p = OUTDOOR.has(a.pid) ? 0 : hourRain(S.plan[i].fecha, a.ini, a.fin);
      return p >= 50 ? `<span class="chip coral">${ic('lluvia')} ${p}% de lluvia a esa hora</span>` : '';
    })()}${costChip(a)}${moved ? `<span class="chip plain">Movida desde el ${esc(S.plan[dayIdx(a.from)]?.label || '')}</span>` : ''}</div>
    <p>${esc(a.det)}</p>${items}
    <div class="tools"><select data-move="${a.id}" aria-label="Pasar a otro día" style="width:auto;max-width:100%;padding:5px 8px;font-size:13px"><option value="">Pasar a otro día…</option>${opts}</select>
    ${a.custom ? `<button class="btn sm danger" data-del="${a.id}">Borrar</button>` : ''}</div></div></div>`;
  }
  function dayWxChip(iso) {
    const w = wxDay(iso);
    if (!w) return '';
    const r = rainOf(w);
    return `<div class="chips" style="margin-top:6px"><span class="chip ${r && r.level === 'si' ? 'coral' : 'plain'}">${ic(wmo(w.code)[0])} ${Math.round(w.max)}° / ${Math.round(w.min)}°, ${w.prob}% de lluvia${r && r.when ? ' ' + r.when : ''}</span></div>`;
  }
  function calDay() {
    const i = calState.day,
      d = S.plan[i];
    const pick = S.plan
      .map((x, k) => {
        const [w, n] = x.label.split(' ');
        return `<button data-i="${k}" aria-pressed="${k === i}" class="${x.fecha === todayISO() ? 'today' : ''}">${n}<small>${w}</small></button>`;
      })
      .join('');
    const others = calState.bring
      ? `<div class="card bring"><h3>Traer actividades de otro día</h3>
     <select id="bringFrom">${S.plan.map((x, k) => (k === i ? '' : `<option value="${k}" ${k === calState.bringFrom ? 'selected' : ''}>${esc(x.label)}, ${esc(x.titulo)}</option>`)).join('')}</select>
     <div id="bringList">${bringList(calState.bringFrom ?? (i ? 0 : 1))}</div></div>`
      : '';
    return `<div class="pick" role="group" aria-label="Elegir día">${pick}</div>
    <div class="dayhead"><div><div class="sub">${esc(dLabel(d.fecha))}, día ${i + 1} de ${S.plan.length}</div><h3>${esc(d.titulo)}</h3>${dayWxChip(d.fecha)}</div>
    <div class="nav2"><button data-step="-1" aria-label="Día anterior">←</button><button data-step="1" aria-label="Día siguiente">→</button></div></div>
    <div class="btns" style="margin-bottom:14px"><button class="btn sm" data-bring>${calState.bring ? 'Cerrar' : ic('traer') + ' Traer de otro día'}</button><button class="btn sm" data-add>${ic('mas')} Agregar actividad</button><button class="btn sm" data-gomap="${i}">${ic('mapa')} Ver recorrido</button></div>
    ${others}
    <div class="tl">${d.acts.length ? d.acts.map((a) => actCard(a, i)).join('') : '<p class="sub">Día libre. Podés traer actividades de otro día.</p>'}</div>
    ${S.settings.showBudget ? `<div class="card" style="margin-top:14px;display:flex;justify-content:space-between;align-items:center"><span>Estimado del día</span><b class="big" style="font-size:22px">${R(dayCost(d))}</b></div>` : ''}`;
  }
  function bringList(k) {
    calState.bringFrom = +k;
    const d = S.plan[k];
    if (!d || !d.acts.length) return '<p class="sub">Ese día no tiene actividades.</p>';
    return d.acts
      .map(
        (a) =>
          `<div class="row"><span>${a.ini} ${aIco(a)} ${esc(a.tit)}</span><button class="btn sm pri" data-bringact="${a.id}">Traer</button></div>`,
      )
      .join('');
  }
  function calWeek() {
    const weeks = [
      ['2027-02-12', '2027-02-15'],
      ['2027-02-16', '2027-02-20'],
    ];
    const w = calState.week ?? Math.min(1, Math.floor(calState.day / 4));
    calState.week = w;
    const [a, b] = weeks[w];
    const cols = S.plan.map((d, k) => [d, k]).filter(([d]) => d.fecha >= a && d.fecha <= b);
    return `<div class="seg" style="max-width:420px">${['Vie 12 al lun 15', 'Mar 16 al sáb 20'].map((l, k) => `<button data-week="${k}" aria-pressed="${k === w}">${l}</button>`).join('')}</div>
   <p class="sub" style="margin-top:-6px">En la compu podés arrastrar una actividad a otra columna. En el celu, tocala y usá “Pasar a otro día”.</p>
   <div class="week">${cols
     .map(
       ([
         d,
         k,
       ]) => `<div class="wcol" data-drop="${k}"><h5><span>${esc(d.label)}</span><button data-open="${k}">Abrir</button></h5>
     ${d.acts.map((x) => `<div class="wact" draggable="true" data-drag="${x.id}" data-open="${k}"><b>${x.ini}</b>${aIco(x)} ${esc(x.tit)}</div>`).join('')}</div>`,
     )
     .join('')}</div>`;
  }
  function calList() {
    return `<div class="card agenda">${S.plan.map((d, k) => `<div class="d" data-open="${k}"><div class="sub">${esc(dLabel(d.fecha))}</div><h4>${esc(d.titulo)}</h4><ul>${d.acts.map((a) => `<li>${a.ini} ${aIco(a)} ${esc(a.tit)}</li>`).join('')}</ul></div>`).join('')}</div>`;
  }
  function calMonth() {
    const first = new Date('2027-02-01T12:00:00');
    const lead = first.getDay();
    const cells = [];
    for (let k = 0; k < lead; k++) cells.push('<div class="c out"></div>');
    for (let n = 1; n <= 28; n++) {
      const iso = '2027-02-' + String(n).padStart(2, '0');
      const k = dayIdx(iso);
      if (k < 0) cells.push(`<div class="c out"><b>${n}</b></div>`);
      else
        cells.push(
          `<div class="c trip ${iso === todayISO() ? 'today' : ''}" data-open="${k}"><b>${n}</b>${esc(S.plan[k].titulo)}</div>`,
        );
    }
    return `<h3 style="margin-bottom:10px">Febrero 2027</h3><div class="month">${WD.map((x) => `<div class="h">${x}</div>`).join('')}${cells.join('')}</div>`;
  }
  renderers.calendario = function () {
    const v = calState.view;
    const body = v === 'dia' ? calDay() : v === 'semana' ? calWeek() : v === 'lista' ? calList() : calMonth();
    $('#t-calendario').innerHTML =
      `<div class="sec-h"><h2>Calendario</h2><span class="sub">Horarios estimados y tiempos desde la casa</span></div>
    <div class="seg" style="max-width:460px">${[
      ['dia', 'Día'],
      ['semana', 'Semana'],
      ['lista', 'Lista'],
      ['mes', 'Mes'],
    ]
      .map(([k, l]) => `<button data-view="${k}" aria-pressed="${k === v}">${l}</button>`)
      .join('')}</div>${body}`;
    if (v === 'dia') {
      const pb = $('#t-calendario .pick [aria-pressed="true"]');
      if (pb) pb.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  };
  const calEl = $('#t-calendario');
  calEl.addEventListener('click', (e) => {
    const t = e.target;
    const v = t.closest('[data-view]');
    if (v) {
      calState.view = v.dataset.view;
      store.set('calView', calState.view);
      return renderers.calendario();
    }
    const i = t.closest('[data-i]');
    if (i) {
      calState.day = +i.dataset.i;
      return renderers.calendario();
    }
    const s = t.closest('[data-step]');
    if (s) {
      calState.day = Math.max(0, Math.min(S.plan.length - 1, calState.day + +s.dataset.step));
      return renderers.calendario();
    }
    const w = t.closest('[data-week]');
    if (w) {
      calState.week = +w.dataset.week;
      return renderers.calendario();
    }
    const o = t.closest('[data-open]');
    if (o) {
      calState.day = +o.dataset.open;
      calState.view = 'dia';
      store.set('calView', 'dia');
      renderers.calendario();
      return scrollTo({ top: $('nav.tabs').offsetTop });
    }
    if (t.closest('[data-bring]')) {
      calState.bring = !calState.bring;
      return renderers.calendario();
    }
    const ba = t.closest('[data-bringact]');
    if (ba) {
      const a = moveAct(ba.dataset.bringact, calState.day);
      toast(`“${a.tit}” pasó al ${S.plan[calState.day].label}`);
      return renderers.calendario();
    }
    const gm = t.closest('[data-gomap]');
    if (gm) {
      mapState.day = +gm.dataset.gomap;
      return go('mapa');
    }
    if (t.closest('[data-add]')) return addActDialog();
    const del = t.closest('[data-del]');
    if (del) {
      const d = S.plan[calState.day];
      d.acts = d.acts.filter((a) => a.id !== del.dataset.del);
      save('plan');
      return renderers.calendario();
    }
  });
  calEl.addEventListener('change', (e) => {
    const m = e.target.closest('[data-move]');
    if (m && m.value !== '') {
      const a = moveAct(m.dataset.move, +m.value);
      toast(`“${a.tit}” pasó al ${S.plan[+m.value].label}`);
      renderers.calendario();
    }
    if (e.target.id === 'bringFrom') $('#bringList').innerHTML = bringList(e.target.value);
  });
  let dragId = null;
  calEl.addEventListener('dragstart', (e) => {
    const d = e.target.closest('[data-drag]');
    if (d) {
      dragId = d.dataset.drag;
      d.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', dragId);
    }
  });
  calEl.addEventListener('dragover', (e) => {
    const c = e.target.closest('[data-drop]');
    if (c && dragId) {
      e.preventDefault();
      $$('.wcol.over').forEach((x) => x.classList.remove('over'));
      c.classList.add('over');
    }
  });
  calEl.addEventListener('drop', (e) => {
    const c = e.target.closest('[data-drop]');
    if (c && dragId) {
      e.preventDefault();
      const a = moveAct(dragId, +c.dataset.drop);
      dragId = null;
      toast(`“${a.tit}” pasó al ${S.plan[+c.dataset.drop].label}`);
      renderers.calendario();
    }
  });
  calEl.addEventListener('dragend', () => {
    dragId = null;
    $$('.dragging,.over').forEach((x) => x.classList.remove('dragging', 'over'));
  });
  function addActDialog() {
    const dlg = document.createElement('dialog');
    dlg.innerHTML = `<form method="dialog" class="form"><h3 class="full">Nueva actividad para el ${esc(S.plan[calState.day].label)}</h3>
    <label class="f full">Qué<input name="tit" required placeholder="Ej.: Helado en el centro"></label>
    <label class="f">Desde<input name="ini" type="time" value="16:00" required></label><label class="f">Hasta<input name="fin" type="time" value="17:00" required></label>
    <label class="f full">Dónde<select name="pid">${Object.entries(PLACES)
      .map(([k, p]) => `<option value="${k}">${esc(p.n)}</option>`)
      .join('')}</select></label>
    <label class="f full">Notas<input name="det" placeholder="Opcional"></label>
    <div class="btns full"><button class="btn pri" value="ok">Agregar</button><button class="btn" value="cancel" formnovalidate>Cancelar</button></div></form>`;
    document.body.appendChild(dlg);
    dlg.showModal();
    dlg.addEventListener('close', () => {
      if (dlg.returnValue === 'ok') {
        const f = new FormData($('form', dlg));
        const pid = f.get('pid');
        const P = PLACES[String(pid)];
        const d = S.plan[calState.day];
        d.acts.push({
          id: 'c' + uid(),
          ini: f.get('ini'),
          fin: f.get('fin'),
          ico: 'estrella',
          tit: f.get('tit'),
          lugar: P.n + ', Florianópolis - SC',
          pid,
          viaje: 'Ver Tiempos de viaje',
          det: f.get('det') || '',
          items: [],
          from: d.fecha,
          custom: true,
        });
        sortActs(d);
        save('plan');
        renderers.calendario();
        toast('Actividad agregada');
      }
      dlg.remove();
    });
  }

  /* =============== MAPA =============== */
  const mapState = {
    day: Math.max(0, dayIdx(todayISO())),
    all: false,
    layers: { ruta: true, caminar: true, evitar: true },
  };
  let map,
    lyr = {};
  const icon = (cls, txt) =>
    L.divIcon({
      className: '',
      html: `<div class="mk ${cls}">${txt}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14],
    });
  function stopsOf(d) {
    const out = [];
    let last = 'casa';
    d.acts.forEach((a) => {
      if (a.pid === last && out.length) {
        out[out.length - 1].acts.push(a);
        return;
      }
      if (a.pid === 'casa' && !out.length) return;
      out.push({ pid: a.pid, acts: [a] });
      last = a.pid;
    });
    if (!out.length || out[out.length - 1].pid !== 'casa') out.push({ pid: 'casa', acts: [], back: true });
    return out;
  }
  async function roadRoute(pts) {
    const key = 'r:' + pts.map((p) => p.join(',')).join(';');
    const c = store.get('routes', {});
    if (c[key]) return c[key];
    const u =
      'https://router.project-osrm.org/route/v1/driving/' +
      pts.map((p) => p[1] + ',' + p[0]).join(';') +
      '?overview=full&geometries=geojson';
    const r = await fetch(u);
    const j = await r.json();
    if (!j.routes || !j.routes[0]) throw new Error('no route');
    const out = {
      line: j.routes[0].geometry.coordinates.map(([x, y]) => [+y.toFixed(5), +x.toFixed(5)]),
      km: j.routes[0].distance / 1000,
      min: j.routes[0].duration / 60,
      legs: j.routes[0].legs.map((l) => l.duration / 60),
    };
    c[key] = out;
    store.set('routes', c);
    return out;
  }
  function drawMap() {
    if (!window.L) {
      $('#map').innerHTML =
        '<p class="sub" style="padding:16px">El mapa necesita conexión a internet para cargarse.</p>';
      return;
    }
    Object.values(lyr).forEach((l) => l && map.removeLayer(l));
    lyr = {};
    // zonas
    lyr.caminar = L.layerGroup();
    lyr.evitar = L.layerGroup();
    ZONES.forEach((z) => {
      const col = z.tipo === 'caminar' ? '#2f8a4f' : '#c8321f';
      const pop = `<b>${esc(z.n)}</b><br>${esc(z.d)}`;
      if (z.line)
        L.polyline(z.line.map(coord), { color: col, weight: 6, opacity: 0.55, dashArray: '2 8' })
          .bindPopup(pop)
          .addTo(lyr[z.tipo]);
      else
        L.circle(coord(z.at), {
          radius: z.r,
          color: col,
          weight: 1.5,
          fillColor: col,
          fillOpacity: z.tipo === 'caminar' ? 0.14 : 0.12,
          dashArray: z.tipo === 'evitar' ? '5 5' : null,
        })
          .bindPopup(pop)
          .addTo(lyr[z.tipo]);
    });
    // casa
    lyr.base = L.layerGroup().addTo(map);
    L.marker(coord('casa'), { icon: icon('home', ic('casa')), zIndexOffset: 1000 })
      .bindPopup('<b>Casa</b><br>Rua Prof. Ademir Francisco 168, Barra da Lagoa. Punto de partida.')
      .addTo(lyr.base);
    const bounds = [coord('casa')];
    if (mapState.all) {
      const seen = new Set();
      S.plan.forEach((d) =>
        d.acts.forEach((a) => {
          if (a.pid === 'casa' || seen.has(a.pid)) return;
          seen.add(a.pid);
          const c = coord(a.pid);
          bounds.push(c);
          L.marker(c, { icon: icon('p', '') })
            .bindPopup(
              `<b>${esc(PLACES[a.pid].n)}</b><br>${S.plan
                .filter((x) => x.acts.some((y) => y.pid === a.pid))
                .map((x) => esc(x.label))
                .join(', ')}`,
            )
            .addTo(lyr.base);
        }),
      );
      $('#stops').innerHTML = '<p class="sub">Elegí un día para ver el recorrido paso a paso.</p>';
    } else {
      const d = S.plan[mapState.day];
      const st = stopsOf(d);
      const pts = [coord('casa')].concat(st.map((s) => coord(s.pid)));
      st.forEach((s, k) => {
        if (s.pid === 'casa') return;
        const c = coord(s.pid);
        bounds.push(c);
        L.marker(c, { icon: icon('n', k + 1) })
          .bindPopup(
            `<b>${k + 1}. ${esc(PLACES[s.pid].n)}</b><br>${s.acts.map((a) => `${a.ini} ${aIco(a)} ${esc(a.tit)}`).join('<br>')}`,
          )
          .addTo(lyr.base);
      });
      lyr.ruta = L.layerGroup();
      const fallback = L.polyline(pts, { color: '#14539a', weight: 4, opacity: 0.75, dashArray: '6 8' }).addTo(
        lyr.ruta,
      );
      if (mapState.layers.ruta) lyr.ruta.addTo(map);
      const dedup = pts.filter((p, k) => !k || p.join() !== pts[k - 1].join());
      if (dedup.length > 1)
        roadRoute(dedup)
          .then((r) => {
            if (!lyr.ruta) return;
            lyr.ruta.removeLayer(fallback);
            L.polyline(r.line, { color: '#14539a', weight: 5, opacity: 0.85 }).addTo(lyr.ruta);
            $('#routeinfo').textContent = `Recorrido en auto: ~${fmt(r.km, 1)} km en total (ida y vuelta).`;
          })
          .catch(() => {});
      $('#stops').innerHTML =
        `<div class="stop"><span class="num home">${ic('casa')}</span><span><b>Salida desde la casa</b></span><span></span></div>` +
        st
          .map(
            (s, k) =>
              `<div class="stop"><span class="num ${s.pid === 'casa' ? 'home' : ''}">${s.pid === 'casa' ? ic('casa') : k + 1}</span><span><b>${s.pid === 'casa' ? 'Vuelta a casa' : esc(PLACES[s.pid].n)}</b><br><span class="sub">${s.acts.map((a) => `${a.ini} ${esc(a.tit)}`).join(', ')}${s.acts[0] ? `<br>${ic('ruta')} ${esc(s.acts[0].viaje)}` : ''}</span></span><span>${s.pid !== 'casa' ? `<a href="${gmaps(PLACES[s.pid].q)}" target="_blank" rel="noopener" class="btn sm">Ir ${ic('externo')}</a>` : ''}</span></div>`,
          )
          .join('') +
        `<p class="sub" id="routeinfo" style="margin:10px 0 0"></p><p style="margin:8px 0 0"><a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/${pts.map((p) => p.join(',')).join('/')}">Abrir el recorrido completo en Google Maps ${ic('externo')}</a></p>`;
    }
    ['caminar', 'evitar'].forEach((k) => {
      if (mapState.layers[k]) lyr[k].addTo(map);
    });
    map.fitBounds(L.latLngBounds(bounds).pad(0.25), { maxZoom: 15 });
  }
  renderers.mapa = function () {
    if (!map) {
      const pick =
        `<button data-all aria-pressed="false">Todo<small>viaje</small></button>` +
        S.plan
          .map((x, k) => {
            const [w, n] = x.label.split(' ');
            return `<button data-md="${k}" aria-pressed="false" class="${x.fecha === todayISO() ? 'today' : ''}">${n}<small>${w}</small></button>`;
          })
          .join('');
      $('#t-mapa').innerHTML = `<div class="sec-h"><h2>Mapa</h2><span class="sub" id="mapday"></span></div>
      <div class="pick" id="mappick">${pick}</div>
      <div id="map" role="region" aria-label="Mapa"></div>
      <div class="maplegend">
        <label><input type="checkbox" data-layer="ruta" checked><span class="sw" style="background:#14539a"></span>Recorrido del día</label>
        <label><input type="checkbox" data-layer="caminar" checked><span class="sw" style="background:#2f8a4f"></span>Zonas lindas para caminar</label>
        <label><input type="checkbox" data-layer="evitar" checked><span class="sw" style="background:#c8321f"></span>Precaución / evitar</label>
      </div>
      <div class="card"><h3>Paradas del día</h3><div class="stops" id="stops"></div></div>
      <p class="note" style="margin-top:14px" id="geonote">La primera vez, la app ubica cada lugar en OpenStreetMap (tarda ~30 segundos y queda guardado). Mientras tanto, algunos puntos pueden estar corridos.</p>`;
      if (window.L) {
        map = L.map('map', { zoomControl: true, scrollWheelZoom: false }).setView(coord('casa'), 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '© OpenStreetMap',
        }).addTo(map);
        let pend = null;
        geocodeAll(() => {
          clearTimeout(pend);
          pend = setTimeout(() => current === 'mapa' && drawMap(), 400);
        }).then(() => {
          const n = $('#geonote');
          if (n && Object.keys(PLACES).every((k) => S.geo[k] || S.geo['_no_' + k])) n.remove();
        });
      }
      $('#mappick').addEventListener('click', (e) => {
        const b = e.target.closest('[data-md]');
        if (b) {
          mapState.all = false;
          mapState.day = +b.dataset.md;
          renderers.mapa();
        }
        if (e.target.closest('[data-all]')) {
          mapState.all = true;
          renderers.mapa();
        }
      });
      $('#t-mapa .maplegend').addEventListener('change', (e) => {
        const k = e.target.dataset.layer;
        mapState.layers[k] = e.target.checked;
        if (lyr[k]) {
          if (e.target.checked) lyr[k].addTo(map);
          else map.removeLayer(lyr[k]);
        }
      });
    }
    $$('#mappick button').forEach((b) =>
      b.setAttribute('aria-pressed', mapState.all ? b.hasAttribute('data-all') : +b.dataset.md === mapState.day),
    );
    const pb = $('#mappick [aria-pressed="true"]');
    if (pb) pb.scrollIntoView({ block: 'nearest', inline: 'center' });
    $('#mapday').textContent = mapState.all
      ? 'Todos los lugares del viaje'
      : dLabel(S.plan[mapState.day].fecha) + ': ' + S.plan[mapState.day].titulo;
    if (map) {
      setTimeout(() => {
        map.invalidateSize();
        drawMap();
      }, 30);
    } else drawMap();
  };

  /* =============== LUGARES =============== */
  renderers.lugares = function () {
    if ($('#t-lugares').dataset.done) return;
    $('#t-lugares').dataset.done = 1;
    const mins = (s) => {
      const m = s.match(/(\d+)\s*h(?:\s*(\d+))?/);
      if (m) return +m[1] * 60 + +(m[2] || 0);
      const n = s.match(/(\d+)(?:-(\d+))?\s*min/);
      return n ? +(n[2] || n[1]) : 30;
    };
    const rows = D.tiempos.map(([d, how, t]) => {
      const hs = how.split(' / '),
        ts = t.split(' / ');
      return { d, how: hs.map((h, k) => `${h}: ${ts[k] || ts[0]}`).join('; '), m: mins(ts[0]), first: ts[0] };
    });
    const max = Math.max(...rows.map((r) => r.m));
    $('#t-lugares').innerHTML =
      `<div class="sec-h"><h2>Playas, trilhas y excursiones</h2><span class="sub">De la más cercana a la más lejana</span></div>
    <p class="note">Deslizá la foto para ver más, o tocala para abrir las slides con los detalles de cada lugar. Las fotos vienen de Wikimedia Commons.</p>
    <div class="grid">${D.playas
      .map(
        (p, i) => `<article class="card place"><div class="ph" data-pi="${i}">${scene(p.scene, i)}</div>
      <div class="body"><h3>${esc(p.nombre)}</h3>
      <div class="chips"><span class="chip">${ic('ruta')} ${esc(p.tiempo)}</span><span class="chip plain">${esc(p.tipo)}</span><span class="chip ${p.dif === 'Media' ? 'coral' : 'plain'}">Dificultad: ${esc(p.dif)}</span></div>
      <p>${esc(p.desc)}</p><ul>${p.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <div class="sub"><b>Costo:</b> ${esc(p.costo)}<br><b>En el plan:</b> ${esc(p['dias_' + VAR])}</div>
      <button class="btn pri slopen" data-slides="${i}">${ic('foto')} Ver fotos y detalles</button>
      <div class="links"><button data-showmap="${esc(p.pid)}">Ver en el mapa</button><a href="${gmaps(PLACES[p.pid].q)}" target="_blank" rel="noopener">Google Maps ${ic('externo')}</a><a href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(p.nombre + ' Florianópolis')}" target="_blank" rel="noopener">Más fotos ${ic('externo')}</a></div></div></article>`,
      )
      .join('')}</div>
    <div class="sec-h" style="margin-top:28px"><h2>Tiempos de viaje desde la casa</h2><span class="sub">Aproximados, sin tráfico. En febrero sumá 10-20 min en horas pico.</span></div>
    <div class="card">${rows.map((r) => `<div class="trow"><div class="top"><b>${esc(r.d)}</b><span class="money">${esc(r.first)}</span></div><div class="tb"><i style="width:${Math.max(4, (r.m / max) * 100)}%"></i></div><div class="how">${esc(r.how)}</div></div>`).join('')}</div>`;
    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (es) =>
              es.forEach((e) => {
                if (e.isIntersecting) {
                  io.unobserve(e.target);
                  const el = /** @type {HTMLElement} */ (e.target);
                  mountPhotos(el, D.playas[el.dataset.pi]);
                }
              }),
            { rootMargin: '200px' },
          )
        : null;
    $$('#t-lugares .ph').forEach((el) => (io ? io.observe(el) : mountPhotos(el, D.playas[el.dataset.pi])));
    $('#t-lugares').addEventListener('click', (e) => {
      const b = e.target.closest('[data-showmap]');
      if (b) return showOnMap(b.dataset.showmap);
      const o = e.target.closest('[data-slides]') || (!e.target.closest('a') && e.target.closest('.ph'));
      if (o) openSlides(+(o.dataset.slides || o.dataset.pi));
    });
  };
  function showOnMap(pid) {
    const k = S.plan.findIndex((d) => d.acts.some((a) => a.pid === pid));
    mapState.all = k < 0;
    if (k >= 0) mapState.day = k;
    go('mapa');
  }

  /* =============== RESTAURANTES =============== */
  let curRest = store.get('rest', 0);
  const comerState = { v: 'barra', tipo: '', orden: 'nota', c26: false };
  const NIVEL = ['', 'Económico', 'Medio', 'Caro'];
  const num1 = (n) => n.toFixed(1).replace('.', ',');
  const buscar = (q) => 'https://www.google.com/search?q=' + encodeURIComponent(q);
  const tel = (t) => (t ? `<a href="tel:${t.replace(/[^+\d]/g, '')}">${esc(t)}</a>` : 'Sin teléfono publicado');
  const segs = (attr, sel, ops) =>
    `<div class="seg">${ops.map(([k, l]) => `<button data-${attr}="${k}" aria-pressed="${k === sel}">${l}</button>`).join('')}</div>`;
  function restBarra(r) {
    const [nota, votos, fuente] = r.nota;
    return `<details class="rb"><summary><b>${esc(r.n)}</b><span class="nota">${num1(nota)}</span><small>${esc(r.tipo)}, ${NIVEL[r.niv].toLowerCase()}. Última crítica: ${esc(r.ult)}</small><small class="res">${esc(r.res)}</small>${r.ojo ? `<span class="chip coral">${esc(r.ojo)}</span>` : ''}</summary>
    <dl><dt>A favor</dt><dd>${esc(r.bien)}</dd><dt>En contra</dt><dd>${esc(r.mal)}</dd><dt>Precio</dt><dd>${esc(r.precio)}</dd><dt>Consejo</dt><dd>${esc(r.tips)}</dd><dt>Horario</dt><dd>${esc(r.hor)}</dd><dt>Dónde</dt><dd>${esc(r.dir)}. ${esc(r.lejos)}</dd><dt>Teléfono</dt><dd>${tel(r.tel)}</dd><dt>Nota</dt><dd>${num1(nota)} en ${fuente || 'TripAdvisor'}, ${votos === 1 ? '1 voto' : fmt(votos) + ' votos'}. Última crítica con texto: ${esc(r.ult)}</dd></dl>
    <p class="btns"><a class="btn sm" href="${gmaps(`${r.n} ${r.dir} Barra da Lagoa Florianópolis`)}" target="_blank" rel="noopener">Google Maps ${ic('externo')}</a><a class="btn sm" href="${r.url ? esc(r.url) : buscar(`${r.n} Barra da Lagoa críticas`)}" target="_blank" rel="noopener">${r.url ? 'Ver ficha' : 'Buscar críticas'} ${ic('externo')}</a></p></details>`;
  }
  function comerBarra() {
    const f = comerState,
      tipos = [...new Set(D.barra.map((r) => r.tipo))];
    const l = D.barra.filter((r) => (!f.tipo || r.tipo === f.tipo) && (!f.c26 || r.c26));
    // con muy pocos votos la nota dice poco: esos van después
    const pocos = (r) => (r.nota[1] < 20 ? 1 : 0);
    l.sort(
      (a, b) =>
        Number(!!a.ojo) - Number(!!b.ojo) ||
        (f.orden === 'precio' ? a.niv - b.niv : 0) ||
        pocos(a) - pocos(b) ||
        b.nota[0] - a.nota[0],
    );
    return `<p class="note">${D.barra.length} lugares de Barra da Lagoa, ${D.barra.filter((r) => r.c26).length} de ellos con críticas de 2026. En cada uno figura la fecha de la última crítica que pude leer. Casi no hay cartas publicadas, así que los precios llevan su fecha o son una referencia. Confirmen horarios antes de ir.</p>
    <div class="two rbw"><div>
    <div class="rfil"><label class="f">Tipo<select data-f="tipo"><option value="">Todos</option>${tipos.map((t) => `<option ${t === f.tipo ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
    <label class="f">Ordenar por<select data-f="orden"><option value="nota">Mejor nota</option><option value="precio" ${f.orden === 'precio' ? 'selected' : ''}>Más barato</option></select></label>
    <label class="solo"><input type="checkbox" data-f="c26" ${f.c26 ? 'checked' : ''}> Solo con críticas de 2026</label></div>
    ${l.map(restBarra).join('') || '<p class="sub">No hay lugares con ese filtro.</p>'}<p class="sub">${esc(D.barra_evitar)}</p></div>
    <div class="card elec"><h3>Qué elegir según el momento</h3><dl>${D.barra_eleccion.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div></div>`;
  }
  function comerPlan() {
    const r = D.rests[curRest] || D.rests[0];
    const body = r.blocks
      .map((b) =>
        b.t === 'h'
          ? `<h4>${esc(b.x.replace(/:$/, ''))}</h4>`
          : b.t === 'p'
            ? `<p>${esc(b.x)}</p>`
            : `<div>${b.cols !== 'Precio' ? `<div class="sub" style="text-align:right">${esc(b.cols)}</div>` : ''}${b.rows.map(([n, p, d]) => `<div class="dish"><b>${esc(n)}</b><span class="p">${esc(p)}</span>${d ? `<small>${esc(d)}</small>` : ''}</div>`).join('')}</div>`,
      )
      .join('');
    return `<p class="note">${esc(D.notas_rest[1])}</p>
    <div class="rpick">${D.rests.map((x, i) => `<button data-r="${i}" aria-pressed="${x === r}">${esc(x.nombre)}</button>`).join('')}</div>
    <div class="card menu"><h3>${esc(r.nombre)}</h3><div class="chips" style="margin-bottom:6px"><span class="chip">${ic('ruta')} ${esc(r.tiempo)}</span><span class="chip plain">${esc(r.para)}</span><span class="chip coral">En el plan: ${esc(r['dia_' + VAR])}</span></div>
    ${body}<p class="btns" style="margin-top:14px"><a class="btn sm" href="${gmaps(r.mapa)}" target="_blank" rel="noopener">Google Maps ${ic('externo')}</a><button class="btn sm" data-showmap="${r.pid}">Ver en el mapa</button><button class="btn sm" data-conv>${ic('cambio')} Convertir precios</button></p></div>`;
  }
  renderers.comer = function () {
    const v = comerState.v;
    $('#t-comer').innerHTML =
      `<div class="sec-h"><h2>Dónde comer</h2><span class="sub">Precios en R$. Casi todos cobran 10% de servicio</span></div>
    ${segs('cv', v, [
      ['barra', 'Barra da Lagoa'],
      ['plan', 'Los del plan'],
      ['glosario', 'Glosario'],
    ])}
    ${v === 'barra' ? comerBarra() : v === 'plan' ? comerPlan() : `<div class="card"><h3>Glosario rápido</h3><div class="gloss">${D.glosario.map(([a, b]) => `<div><b>${esc(a)}:</b> ${esc(b || '')}</div>`).join('')}</div></div>`}`;
  };
  $('#t-comer').addEventListener('change', (e) => {
    const f = e.target.closest('[data-f]');
    if (f) {
      comerState[f.dataset.f] = f.type === 'checkbox' ? f.checked : f.value;
      renderers.comer();
    }
  });
  $('#t-comer').addEventListener('click', (e) => {
    const s = e.target.closest('[data-cv]');
    if (s) {
      comerState.v = s.dataset.cv;
      return renderers.comer();
    }
    const b = e.target.closest('[data-r]');
    if (b) {
      curRest = +b.dataset.r;
      store.set('rest', curRest);
      renderers.comer();
    }
    const m = e.target.closest('[data-showmap]');
    if (m) {
      const k = S.plan.findIndex((d) => d.acts.some((a) => a.pid === m.dataset.showmap));
      if (k >= 0) {
        mapState.all = false;
        mapState.day = k;
      }
      go('mapa');
    }
    if (e.target.closest('[data-conv]')) go('conversor');
  });

  /* =============== SÚPER =============== */
  let supVista = 'lista';
  function superLista() {
    const all = D.compras
      .map((c, i) => ({ k: 'b' + i, p: c.p, sub: `${c.q} × ${c.u}, a unos ${R(c.pu)} c/u`, m: c.q * c.pu }))
      .concat(
        S.extraCompras.map((x) => ({
          k: x.k,
          p: x.p,
          sub: x.from ? 'Para: ' + x.from : 'Agregado',
          m: 0,
          extra: true,
        })),
      );
    const left = all.filter((x) => !S.compras[x.k]).length;
    return `<div class="card"><h3>Lista de compras</h3>
      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:6px"><span class="sub">Tildá lo que ya tienen. Queda guardado en este teléfono. Los precios son estimados.</span><span class="chip">Faltan ${left} de ${all.length}</span></div>
      <form id="addItem" style="display:flex;gap:8px;margin:8px 0"><input name="p" placeholder="Agregar algo a la lista…" aria-label="Producto"><button class="btn pri sm">Agregar</button></form>
      ${all.map((x) => `<label class="check ${S.compras[x.k] ? 'done' : ''}"><input type="checkbox" data-c="${x.k}" ${S.compras[x.k] ? 'checked' : ''}><span>${esc(x.p)}<small>${esc(x.sub)}</small></span>${x.extra ? `<button class="btn sm" data-rmx="${x.k}" aria-label="Quitar">${ic('cerrar')}</button>` : `<span class="sub">${R(x.m)}</span>`}</label>`).join('')}
      <div class="btns" style="margin-top:10px"><button class="btn sm" data-clear>Destildar todo</button></div></div>`;
  }
  function superDonde() {
    const lista = (g) =>
      D.supers
        .filter((s) => s.g === g)
        .map(
          (
            s,
          ) => `<details class="rb"><summary><b>${esc(s.n)}</b><small>${esc(s.tipo)}. ${esc(s.tiempo)}</small><small class="res">${esc(s.tips)}</small></summary>
    <dl>${s.bien ? `<dt>A favor</dt><dd>${esc(s.bien)}</dd>` : ''}<dt>En contra</dt><dd>${esc(s.mal)}</dd><dt>Horario</dt><dd>${esc(s.hor)}</dd><dt>Dónde</dt><dd>${esc(s.dir)}, ${esc(s.barrio)}</dd><dt>Teléfono</dt><dd>${tel(s.tel)}</dd></dl>
    <p class="btns"><a class="btn sm" href="${gmaps(`${s.n} ${s.dir} ${s.barrio} Florianópolis`)}" target="_blank" rel="noopener">Google Maps ${ic('externo')}</a></p></details>`,
        )
        .join('');
    return `<p class="note">Lo del día, en la Barra. Para la compra grande sin auto, Imperatriz en la Lagoa. Con auto, conviene Fort. Las reseñas de los súper no muestran fecha y los tiempos de viaje son estimados.</p>
    <div class="two"><div><h3 class="gh">Cerca de la casa</h3>${lista('cerca')}</div><div><h3 class="gh">Grandes</h3>${lista('grande')}</div></div>`;
  }
  function superPrecios() {
    const { cols, rows, canasta } = D.procon,
      min = Math.min(...canasta);
    const p2 = (n) => (n == null ? 'n/d' : n.toFixed(2).replace('.', ','));
    return `<p class="note">Precios en R$ que relevó Procon Florianópolis el 4 y 5 de febrero de 2026, siempre de la marca más barata. Pasó casi un año: sirven para comparar cadenas, no como precio exacto. Los súper chicos de la Barra no están en el relevamiento.</p>
    <div class="card"><h3>La misma compra en cada cadena</h3><div class="bars">${cols.map((c, i) => `<div class="row"><span>${esc(c)}</span><b class="money">${R(canasta[i])}</b><span class="bar"><i style="width:${(canasta[i] / Math.max(...canasta)) * 100}%;background:var(${canasta[i] === min ? '--c3' : '--c0'})"></i></span></div>`).join('')}</div>
    <p class="sub">Café, 4 litros de leche, arroz, 2 fideos, 2 salsas de tomate y 1,5 kg de pechuga, con las cantidades de la lista. Entre Imperatriz y Fort hay ${R(canasta[3] - canasta[0])} de diferencia: sin auto, difícilmente pague el Uber de ida y vuelta a Rio Tavares.</p></div>
    <div class="card" style="margin-top:14px"><h3>Producto por producto</h3><div class="ptab"><table><thead><tr><th>Producto</th>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows
      .map(([n, ...v]) => {
        const m = Math.min(...v.filter((x) => x != null));
        return `<tr><th>${esc(n)}</th>${v.map((x) => `<td${x === m ? ' class="min"' : ''}>${p2(x)}</td>`).join('')}</tr>`;
      })
      .join(
        '',
      )}</tbody></table></div><p class="sub">Brasil es Brasil Atacadista. En verde, el más barato. n/d: Procon no lo encontró.</p></div>`;
  }
  renderers.super = function () {
    $('#t-super').innerHTML = `<div class="sec-h"><h2>Súper y lista de compras</h2></div>
    ${segs('sv', supVista, [
      ['lista', 'Lista'],
      ['donde', 'Dónde comprar'],
      ['precios', 'Precios'],
    ])}
    ${supVista === 'lista' ? superLista() : supVista === 'donde' ? superDonde() : superPrecios()}`;
  };
  $('#t-super').addEventListener('change', (e) => {
    const c = e.target.closest('[data-c]');
    if (c) {
      S.compras[c.dataset.c] = c.checked;
      save('compras');
      renderers.super();
    }
  });
  $('#t-super').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = e.target.p.value.trim();
    if (v) {
      S.extraCompras.push({ k: 'x' + uid(), p: v });
      save('extraCompras');
      renderers.super();
    }
  });
  $('#t-super').addEventListener('click', (e) => {
    const v = e.target.closest('[data-sv]');
    if (v) {
      supVista = v.dataset.sv;
      return renderers.super();
    }
    const r = e.target.closest('[data-rmx]');
    if (r) {
      e.preventDefault();
      S.extraCompras = S.extraCompras.filter((x) => x.k !== r.dataset.rmx);
      save('extraCompras');
      renderers.super();
    }
    if (e.target.closest('[data-clear]')) {
      S.compras = {};
      save('compras');
      renderers.super();
    }
  });

  /* =============== PLAN B =============== */
  const pbState = { k: 'lluvia', open: null };
  renderers.planb = function () {
    const segs = Object.entries(PLANB)
      .map(([k, v]) => [k, ic(v.ico) + ' ' + v.t])
      .concat([['recetas', ic('olla') + ' Recetas']]);
    let body;
    if (pbState.k === 'recetas') {
      body = `<p class="note">Recetas típicas para la comida en casa. Tocá una para ver ingredientes y pasos, y mandá los ingredientes a la lista del súper.</p><div class="grid">${RECETAS.map(
        (
          r,
        ) => `<article class="card rec" data-rec="${r.id}"><div class="top">${ic(r.ico)}<div><h3 style="margin:0">${esc(r.n)}</h3><div class="sub">${esc(r.t)}, ${esc(r.p)}</div></div></div>
      <p style="margin:8px 0 0;font-size:14px">${esc(r.d)}</p>
      ${pbState.open === r.id ? `<h4 style="margin:12px 0 4px;font-size:15px">Ingredientes</h4><ul style="margin:0;padding-left:18px;font-size:14px">${r.ing.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><h4 style="margin:12px 0 4px;font-size:15px">Pasos</h4><ol>${r.pasos.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><div class="btns" style="margin-top:10px"><button class="btn sm pri" data-toshop="${r.id}">${ic('carrito')} Ingredientes a la lista</button></div>` : '<p class="sub" style="margin:8px 0 0">Tocá para ver la receta</p>'}</article>`,
      ).join('')}</div>`;
    } else {
      const v = PLANB[pbState.k];
      body = `<p class="note">${esc(v.intro)}</p><div class="btns" style="margin-bottom:12px"><button class="btn sm pri" data-rand>${ic('dado')} Elegí por nosotros</button></div><div class="grid">${v.ops.map((o, i) => `<article class="card opt ${pbState.pick === i ? 'pickd' : ''}"><h4>${esc(o.n)}</h4><p>${esc(o.d)}</p><div class="chips"><span class="chip">${ic('ruta')} ${esc(o.t)}</span><span class="chip plain">${esc(o.c)}</span></div></article>`).join('')}</div>`;
    }
    $('#t-planb').innerHTML =
      `<div class="sec-h"><h2>Plan B</h2><span class="sub">Para cuando el día no sale como estaba previsto</span></div>
    <div class="seg">${segs.map(([k, l]) => `<button data-pb="${k}" aria-pressed="${k === pbState.k}">${l}</button>`).join('')}</div>${body}`;
  };
  $('#t-planb').addEventListener('click', (e) => {
    const s = e.target.closest('[data-pb]');
    if (s) {
      pbState.k = s.dataset.pb;
      pbState.pick = null;
      return renderers.planb();
    }
    if (e.target.closest('[data-rand]')) {
      const n = PLANB[pbState.k].ops.filter((o) => !o.tag.includes('ojo')).length;
      pbState.pick = Math.floor(Math.random() * n);
      renderers.planb();
      const el = $$('#t-planb .opt')[pbState.pick];
      el && el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const ts = e.target.closest('[data-toshop]');
    if (ts) {
      const r = RECETAS.find((x) => x.id === ts.dataset.toshop);
      r.ing.forEach((p) => S.extraCompras.push({ k: 'x' + uid(), p, from: r.n }));
      save('extraCompras');
      return toast(`${r.ing.length} ingredientes agregados a la lista del súper`);
    }
    const rc = e.target.closest('[data-rec]');
    if (rc) {
      pbState.open = pbState.open === rc.dataset.rec ? null : rc.dataset.rec;
      renderers.planb();
    }
  });

  /* =============== CONVERSOR =============== */
  const RATE_SRC = { oficial: 'Dólar oficial', tarjeta: 'Dólar tarjeta', mep: 'Dólar MEP', blue: 'Dólar blue' };
  async function fetchRates(force) {
    if (S.rates.manual && !force) return;
    if (!force && S.rates.at && Date.now() - S.rates.at < 3 * 3600e3) return;
    try {
      const [a, b] = await Promise.all([
        fetch('https://open.er-api.com/v6/latest/USD').then((r) => r.json()),
        fetch('https://dolarapi.com/v1/dolares').then((r) => r.json()),
      ]);
      if (a && a.rates && a.rates.BRL) S.rates.brlUsd = 1 / a.rates.BRL;
      if (Array.isArray(b))
        b.forEach((x) => {
          const k = { oficial: 'oficial', tarjeta: 'tarjeta', bolsa: 'mep', blue: 'blue' }[x.casa];
          if (k && x.venta) S.rates.arsUsd[k] = x.venta;
        });
      S.rates.at = Date.now();
      S.rates.manual = false;
      save('rates');
      if (current === 'conversor') renderers.conversor();
    } catch {
      if (force) toast('Sin conexión: uso las últimas cotizaciones guardadas');
    }
  }
  const conv = { amt: store.get('convAmt', 100), from: 'BRL', ars: store.get('convArs', 'tarjeta') };
  function toBRL(v, cur) {
    const usd = cur === 'USD' ? v : cur === 'BRL' ? v * S.rates.brlUsd : v / S.rates.arsUsd[conv.ars];
    return usd / S.rates.brlUsd;
  }
  const brlToArs = (brl, k) => brl * S.rates.brlUsd * S.rates.arsUsd[k || conv.ars];
  renderers.conversor = function () {
    const brl = toBRL(+conv.amt || 0, conv.from);
    const usd = brl * S.rates.brlUsd;
    const when = S.rates.at
      ? new Date(S.rates.at).toLocaleString('es-AR', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'sin actualizar';
    const pesoReal = brlToArs(1);
    $('#t-conversor').innerHTML =
      `<div class="sec-h"><h2>Conversor de monedas</h2><span class="sub">Cotizaciones: ${esc(when)}${S.rates.manual ? ' (manual)' : ''}</span></div>
   <div class="two"><div class="card conv">
     <div class="amt"><input id="cvAmt" type="number" inputmode="decimal" min="0" step="any" value="${esc(conv.amt)}" aria-label="Monto"><select id="cvFrom" aria-label="Moneda">${['BRL', 'ARS', 'USD'].map((c) => `<option ${c === conv.from ? 'selected' : ''} value="${c}">${c === 'BRL' ? 'R$ reales' : c === 'ARS' ? '$ pesos' : 'US$ dólares'}</option>`).join('')}</select></div>
     <div class="quick">${[10, 20, 50, 100, 220, 500].map((n) => `<button class="btn sm" data-q="${n}">${conv.from === 'BRL' ? 'R$' : conv.from === 'USD' ? 'US$' : '$'} ${n}</button>`).join('')}</div>
     <div class="res">
       ${conv.from !== 'BRL' ? `<div class="r"><span>Reales<small>Brasil</small></span><b>${R2(brl)}</b></div>` : ''}
       ${
         conv.from !== 'ARS'
           ? Object.keys(RATE_SRC)
               .map(
                 (k) =>
                   `<div class="r" style="${k === conv.ars ? '' : 'opacity:.7'}"><span>Pesos, ${RATE_SRC[k].replace('D', 'd')}<small>US$ 1 = $ ${fmt(S.rates.arsUsd[k])}</small></span><b>$ ${fmt(brlToArs(brl, k))}</b></div>`,
               )
               .join('')
           : ''
       }
       ${conv.from !== 'USD' ? `<div class="r"><span>Dólares</span><b>US$ ${fmt(usd, 2)}</b></div>` : ''}
       <div class="r"><span>Con 10% de servicio<small>Lo que suman casi todos los restaurantes</small></span><b>${R2(brl * 1.1)}</b></div>
     </div>
     <label class="f">Para pagar con tarjeta argentina mirá el dólar tarjeta; si llevan reales comprados, el que usaron para comprarlos.<select id="cvArs">${Object.entries(
       RATE_SRC,
     )
       .map(([k, l]) => `<option value="${k}" ${k === conv.ars ? 'selected' : ''}>Usar ${l} como principal</option>`)
       .join('')}</select></label>
   </div>
   <div class="card"><h3>Referencia rápida</h3><p class="sub" style="margin:0 0 10px">R$ 1 ≈ $ ${fmt(pesoReal)} (${RATE_SRC[conv.ars].toLowerCase()})</p>
     <div class="res">${[5, 10, 20, 50, 100, 150, 220, 350].map((n) => `<div class="r"><span>R$ ${n}</span><span class="money">$ ${fmt(brlToArs(n))} o US$ ${fmt(n * S.rates.brlUsd, 0)}</span></div>`).join('')}</div>
     <div class="btns" style="margin-top:12px"><button class="btn sm" data-refresh>${ic('refrescar')} Actualizar cotizaciones</button><a class="btn sm" href="#ajustes">Cargar a mano</a></div></div></div>`;
  };
  $('#t-conversor').addEventListener('input', (e) => {
    if (e.target.id === 'cvAmt') {
      conv.amt = e.target.value;
      store.set('convAmt', conv.amt);
      const pos = e.target.selectionStart;
      renderers.conversor();
      const i = $('#cvAmt');
      i.focus();
      try {
        i.setSelectionRange(pos, pos);
      } catch {}
    }
  });
  $('#t-conversor').addEventListener('change', (e) => {
    if (e.target.id === 'cvFrom') {
      conv.from = e.target.value;
      renderers.conversor();
    }
    if (e.target.id === 'cvArs') {
      conv.ars = e.target.value;
      store.set('convArs', conv.ars);
      renderers.conversor();
    }
  });
  $('#t-conversor').addEventListener('click', (e) => {
    const q = e.target.closest('[data-q]');
    if (q) {
      conv.amt = q.dataset.q;
      renderers.conversor();
    }
    if (e.target.closest('[data-refresh]')) {
      S.rates.manual = false;
      fetchRates(true);
    }
  });

  /* =============== GASTOS =============== */
  const GCATS = D.cats;
  const gState = { edit: null };
  renderers.gastos = function () {
    const tot = S.gastos.reduce((s, g) => s + g.brl, 0);
    const B = D.budget;
    const left = B - tot;
    const t = todayISO();
    const remDays = t < TRIP0 ? S.plan.length : t > TRIP1 ? 0 : S.plan.length - Math.max(0, dayIdx(t));
    const byCat = GCATS.map((c) => [c, S.gastos.filter((g) => g.cat === c).reduce((s, g) => s + g.brl, 0)]);
    const byWho = S.settings.names.map((n) => [
      n,
      S.gastos.filter((g) => g.quien === n).reduce((s, g) => s + g.brl, 0),
    ]);
    const maxC = Math.max(1, ...byCat.map((x) => x[1]));
    const groups = {};
    S.gastos
      .slice()
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.ts - a.ts)
      .forEach((g) => (groups[g.fecha] = groups[g.fecha] || []).push(g));
    const defDate = t < TRIP0 || t > TRIP1 ? TRIP0 : t;
    $('#t-gastos').innerHTML =
      `<div class="sec-h"><h2>Control de gastos</h2><span class="sub">Presupuesto ${R(B)} (US$ ${D.budget_usd}) para los dos</span></div>
   <div class="two"><div class="stack">
     <div class="card"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px;flex-wrap:wrap;margin-bottom:10px"><div><div class="sub">Gastado</div><div class="big">${R(tot)}</div></div><div style="text-align:right"><div class="sub">Queda</div><div class="big" style="font-size:26px;color:${left < 0 ? 'var(--coral)' : 'var(--green)'}">${R(left)}</div></div></div>
       <div class="meter">${byCat.map(([c, v]) => `<i style="width:${(v / B) * 100}%;background:${catColor(c)}"></i>`).join('')}</div>
       <p class="sub" style="margin:10px 0 0">${remDays ? `Para ${remDays} día${remDays > 1 ? 's' : ''} que quedan: <b>${R(Math.max(0, left) / remDays)} por día</b>.` : 'Viaje terminado.'}</p></div>
     <div class="card"><h3>${gState.edit ? 'Editar gasto' : 'Anotar un gasto'}</h3><form id="gForm" class="form">
       <label class="f full">Concepto<input name="concepto" required placeholder="Ej.: Almuerzo en la Costa da Lagoa"></label>
       <label class="f">Monto<input name="monto" type="number" inputmode="decimal" step="any" min="0" required></label>
       <label class="f">Moneda<select name="moneda"><option value="BRL">R$ reales</option><option value="ARS">$ pesos</option><option value="USD">US$ dólares</option></select></label>
       <label class="f">Categoría<select name="cat">${GCATS.map((c) => `<option>${c}</option>`).join('')}</select></label>
       <label class="f">Fecha<input name="fecha" type="date" value="${defDate}" required></label>
       <label class="f">Pagó<select name="quien">${S.settings.names.map((n) => `<option>${esc(n)}</option>`).join('')}<option>Los dos</option></select></label>
       <label class="f">Medio<select name="medio"><option>Efectivo</option><option>Tarjeta</option><option>Pix</option></select></label>
       <div class="btns full"><button class="btn pri">${gState.edit ? 'Guardar cambios' : 'Agregar gasto'}</button>${gState.edit ? '<button type="button" class="btn" data-cancel>Cancelar</button>' : ''}</div></form></div>
   </div><div class="stack">
     <div class="card"><h3>Por categoría</h3><div class="bars">${byCat.map(([c, v]) => `<div class="row"><span>${c}</span><span class="money">${R(v)}</span><div class="bar"><i style="width:${(v / maxC) * 100}%;background:${catColor(c)}"></i></div></div>`).join('')}</div>
       <h3 style="margin-top:16px">Quién pagó</h3><div class="bars">${byWho
         .concat([['Los dos', S.gastos.filter((g) => g.quien === 'Los dos').reduce((s, g) => s + g.brl, 0)]])
         .map(([n, v]) => `<div class="row"><span>${esc(n)}</span><span class="money">${R(v)}</span></div>`)
         .join('')}</div></div>
     <div class="card gl"><h3>Movimientos</h3>${
       S.gastos.length
         ? Object.entries(groups)
             .map(
               ([f, gs]) =>
                 `<h5><span>${esc(dLabel(f))}</span><span>${R(gs.reduce((s, g) => s + g.brl, 0))}</span></h5>${gs.map((g) => `<div class="g"><span>${esc(g.concepto)}<small>${esc(g.cat)}. ${g.quien === 'Los dos' ? 'Pagaron los dos' : 'Pagó ' + esc(g.quien)} con ${esc(g.medio === 'Pix' ? 'Pix' : g.medio.toLowerCase())}${g.moneda !== 'BRL' ? ` (${g.moneda} ${fmt(g.monto, 2)})` : ''}</small></span><span class="money">${R2(g.brl)}</span><span><button data-ged="${g.id}" aria-label="Editar">${ic('editar')}</button><button data-gdel="${g.id}" aria-label="Borrar">${ic('borrar')}</button></span></div>`).join('')}`,
             )
             .join('')
         : '<p class="sub">Todavía no anotaron gastos.</p>'
     }
       <div class="btns" style="margin-top:12px"><button class="btn sm" data-csv>${ic('bajar')} Bajar en CSV (Excel)</button><a class="btn sm" href="#ajustes">Compartir con mi pareja</a></div></div>
   </div></div>`;
    if (gState.edit) {
      const g = S.gastos.find((x) => x.id === gState.edit);
      const f = $('#gForm');
      ['concepto', 'monto', 'moneda', 'cat', 'fecha', 'quien', 'medio'].forEach((k) => (f[k].value = g[k]));
    }
  };
  $('#t-gastos').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const monto = +f.get('monto');
    const moneda = f.get('moneda');
    const g = {
      concepto: String(f.get('concepto')).trim(),
      monto,
      moneda,
      brl: Math.round(toBRL(monto, moneda) * 100) / 100,
      cat: f.get('cat'),
      fecha: f.get('fecha'),
      quien: f.get('quien'),
      medio: f.get('medio'),
    };
    if (gState.edit) {
      Object.assign(
        S.gastos.find((x) => x.id === gState.edit),
        g,
      );
      gState.edit = null;
      toast('Gasto actualizado');
    } else {
      S.gastos.push(Object.assign(g, { id: uid(), ts: Date.now() }));
      toast('Gasto anotado: ' + R2(g.brl));
    }
    save('gastos');
    renderers.gastos();
  });
  $('#t-gastos').addEventListener('click', (e) => {
    const d = e.target.closest('[data-gdel]');
    if (d && confirmInline(d)) {
      S.gastos = S.gastos.filter((g) => g.id !== d.dataset.gdel);
      save('gastos');
      renderers.gastos();
    }
    const ed = e.target.closest('[data-ged]');
    if (ed) {
      gState.edit = ed.dataset.ged;
      renderers.gastos();
      $('#gForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (e.target.closest('[data-cancel]')) {
      gState.edit = null;
      renderers.gastos();
    }
    if (e.target.closest('[data-csv]')) {
      const rows = [['Fecha', 'Concepto', 'Categoría', 'Pagó', 'Medio', 'Moneda', 'Monto', 'Monto R$']].concat(
        S.gastos.map((g) => [g.fecha, g.concepto, g.cat, g.quien, g.medio, g.moneda, g.monto, g.brl]),
      );
      const csv = rows.map((r) => r.map((x) => '"' + String(x).replace(/"/g, '""') + '"').join(';')).join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }));
      a.download = 'gastos-floripa.csv';
      a.click();
    }
  });
  function confirmInline(btn) {
    if (btn.dataset.sure) return true;
    btn.dataset.sure = 1;
    btn.textContent = '¿Seguro?';
    setTimeout(() => {
      if (btn.isConnected) {
        delete btn.dataset.sure;
        btn.innerHTML = ic('borrar');
      }
    }, 2500);
    return false;
  }

  /* =============== AJUSTES =============== */
  function exportCode() {
    const data = {
      v: 1,
      plan: S.plan.map((d) => ({ f: d.fecha, a: d.acts })),
      gastos: S.gastos,
      extraCompras: S.extraCompras,
    };
    return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
  }
  function importCode(code, mode) {
    const data = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    if (mode !== 'gastos' && data.plan)
      data.plan.forEach((p) => {
        const k = dayIdx(p.f);
        if (k >= 0) S.plan[k].acts = p.a;
      });
    if (data.gastos) {
      const ids = new Set(S.gastos.map((g) => g.id));
      data.gastos.forEach((g) => {
        if (!ids.has(g.id)) S.gastos.push(g);
      });
    }
    if (data.extraCompras) {
      const ks = new Set(S.extraCompras.map((x) => x.k));
      data.extraCompras.forEach((x) => {
        if (!ks.has(x.k)) S.extraCompras.push(x);
      });
    }
    save('plan');
    save('gastos');
    save('extraCompras');
  }
  function importFromHash(code) {
    try {
      importCode(code);
      history.replaceState(null, '', location.pathname + '#inicio');
      toast('Datos de tu pareja importados');
    } catch {
      toast('El link de importación no es válido');
      history.replaceState(null, '', location.pathname + '#inicio');
    }
    route();
  }
  renderers.ajustes = function () {
    const st = S.settings;
    const tot = Object.values(D.totals).reduce((a, b) => a + b, 0);
    const maxd = Math.max(...S.plan.map(dayCost));
    $('#t-ajustes').innerHTML = `<div class="sec-h"><h2>Ajustes</h2></div><div class="stack">
   <div class="card">
     <div class="setting"><span><b>Plan con auto (12 al 17)</b><small>Cambia el calendario, el mapa y el presupuesto a la versión con el alquiler de Movida.</small></span><label class="switch"><input type="checkbox" id="setAuto" ${st.auto ? 'checked' : ''}><i></i></label></div>
     <div class="setting"><span><b>Mostrar el gasto estimado</b><small>Agrega los montos estimados en el calendario y el presupuesto de abajo.</small></span><label class="switch"><input type="checkbox" id="setBudget" ${st.showBudget ? 'checked' : ''}><i></i></label></div>
     <div class="setting"><span><b>Nombres</b><small>Para anotar quién pagó cada gasto.</small></span><span style="display:flex;gap:6px;max-width:260px"><input id="n0" value="${esc(st.names[0])}" aria-label="Nombre 1"><input id="n1" value="${esc(st.names[1])}" aria-label="Nombre 2"></span></div>
     <div class="setting"><span><b>Tema</b></span><select id="setTheme" style="width:auto">${[
       ['auto', 'Automático'],
       ['light', 'Claro'],
       ['dark', 'Oscuro'],
     ]
       .map(([k, l]) => `<option value="${k}" ${st.theme === k ? 'selected' : ''}>${l}</option>`)
       .join('')}</select></div>
   </div>
   ${
     st.showBudget
       ? `<div class="card"><h3>Presupuesto estimado</h3><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px;flex-wrap:wrap;margin-bottom:12px"><div><div class="sub">Gasto estimado del plan</div><div class="big">${R(tot)}</div></div><span class="chip">Margen ${R(D.budget - tot)}</span></div>
     <div class="meter">${D.cats.map((c) => `<i style="width:${(D.totals[c] / D.budget) * 100}%;background:${catColor(c)}"></i>`).join('')}</div>
     <div class="legend">${D.cats.map((c) => `<div class="row"><span class="sw" style="background:${catColor(c)}"></span><span>${esc(c)}</span><span class="money">${R(D.totals[c])}</span></div>`).join('')}</div>
     <h3 style="margin-top:18px">Por día (con los cambios que hicieron)</h3><div class="daylist">${S.plan.map((d) => `<div class="row"><b>${esc(d.label)}</b><span>${esc(d.titulo)}<div style="height:6px;background:var(--accent);opacity:.7;margin-top:4px;width:${Math.max(3, (dayCost(d) / maxd) * 100)}%"></div></span><span class="money">${R(dayCost(d))}</span></div>`).join('')}</div>
     <p class="sub" style="margin:12px 0 0">Presupuesto US$ ${D.budget_usd} a R$ ${fmt(D.usd_brl, 2)} por dólar. Incluye protector solar (R$ 70) y R$ 350 de imprevistos. Precios de súper estimados (±15%).${VAR === 'auto' ? ' El alquiler del auto es estimado: reemplazalo por tu cotización.' : ''}</p></div>`
       : ''
   }
   <div class="card"><h3>Compartir con tu pareja</h3><p class="sub" style="margin:0 0 10px">Todo se guarda en cada teléfono. Para pasar los cambios del calendario, los gastos y la lista, mandale este link: al abrirlo se suman en su teléfono.</p>
     <div class="btns"><button class="btn pri sm" data-share>${ic('compartir')} Compartir mis datos</button><button class="btn sm" data-copy>Copiar código</button></div>
     <label class="f" style="margin-top:12px">Pegar un código recibido<textarea id="impCode" placeholder="Pegá acá el código"></textarea></label>
     <div class="btns" style="margin-top:8px"><button class="btn sm" data-imp="all">Importar todo</button><button class="btn sm" data-imp="gastos">Importar solo gastos</button></div></div>
   <div class="card"><h3>Cotizaciones a mano</h3><p class="sub" style="margin:0 0 10px">Si no hay internet o querés usar la cotización con la que compraron los reales.</p>
     <div class="form"><label class="f">US$ 1 = R$<input id="rBrl" type="number" step="any" value="${fmt(
       1 / S.rates.brlUsd,
       2,
     )
       .replace(/\./g, '')
       .replace(',', '.')}"></label>${Object.entries(RATE_SRC)
       .map(
         ([k, l]) =>
           `<label class="f">${l} ($ por US$)<input data-rk="${k}" type="number" step="any" value="${S.rates.arsUsd[k]}"></label>`,
       )
       .join('')}
     <div class="btns full"><button class="btn sm pri" data-saverates>Guardar</button><button class="btn sm" data-autorates>Volver a automáticas</button></div></div></div>
   <div class="card"><h3>Restaurar</h3><div class="btns"><button class="btn sm danger" data-reset="plan">Volver al plan original</button><button class="btn sm danger" data-reset="gastos">Borrar todos los gastos</button></div></div>
   <div class="card"><h3>Fuentes</h3><ul style="margin:0;padding-left:18px;display:grid;gap:6px;font-size:14px">${D.fuentes
     .filter((f) => !/claude\.ai/.test(f[1]))
     .map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`)
     .join(
       '',
     )}<li>Mapas: © OpenStreetMap. Rutas: OSRM. Fotos: Wikimedia Commons. Cotizaciones: ExchangeRate-API y DolarApi.</li></ul></div>
  </div>`;
  };
  $('#t-ajustes').addEventListener('change', (e) => {
    const st = S.settings;
    if (e.target.id === 'setAuto') {
      setVariant(e.target.checked);
      return;
    }
    if (e.target.id === 'setBudget') {
      st.showBudget = e.target.checked;
      save('settings');
      renderers.ajustes();
    }
    if (e.target.id === 'setTheme') {
      st.theme = e.target.value;
      save('settings');
      applyTheme();
    }
    if (e.target.id === 'n0' || e.target.id === 'n1') {
      st.names = [$('#n0').value.trim() || 'Persona 1', $('#n1').value.trim() || 'Persona 2'];
      save('settings');
      toast('Nombres guardados');
    }
  });
  $('#t-ajustes').addEventListener('click', async (e) => {
    const t = e.target;
    if (t.closest('[data-share]')) {
      const url = location.origin + location.pathname + '#import=' + exportCode();
      if (navigator.share) {
        try {
          await navigator.share({ title: 'Floripa 2027', text: 'Mis cambios del viaje', url });
        } catch {}
      } else {
        try {
          await navigator.clipboard.writeText(url);
          toast('Link copiado');
        } catch {
          prompt('Copiá este link', url);
        }
      }
    }
    if (t.closest('[data-copy]')) {
      try {
        await navigator.clipboard.writeText(exportCode());
        toast('Código copiado');
      } catch {
        $('#impCode').value = exportCode();
        toast('Código en el cuadro de abajo');
      }
    }
    const im = t.closest('[data-imp]');
    if (im) {
      try {
        importCode($('#impCode').value, im.dataset.imp);
        toast('Importado');
        renderers.ajustes();
      } catch {
        toast('Código inválido');
      }
    }
    if (t.closest('[data-saverates]')) {
      const b = +$('#rBrl').value;
      if (b > 0) S.rates.brlUsd = 1 / b;
      $$('[data-rk]').forEach((i) => {
        if (+i.value > 0) S.rates.arsUsd[i.dataset.rk] = +i.value;
      });
      S.rates.manual = true;
      S.rates.at = Date.now();
      save('rates');
      toast('Cotizaciones guardadas');
    }
    if (t.closest('[data-autorates]')) {
      S.rates.manual = false;
      fetchRates(true).then(() => toast('Cotizaciones actualizadas'));
    }
    const rs = t.closest('[data-reset]');
    if (rs) {
      if (!rs.dataset.sure) {
        rs.dataset.sure = 1;
        rs.textContent = 'Tocá de nuevo para confirmar';
        return;
      }
      if (rs.dataset.reset === 'plan') {
        S.plan = basePlan();
        save('plan');
        toast('Plan original restaurado');
      } else {
        S.gastos = [];
        save('gastos');
        toast('Gastos borrados');
      }
      renderers.ajustes();
    }
  });

  /* ---------------- arranque ---------------- */
  document.addEventListener('click', (e) => {
    if (/** @type {Element} */ (e.target).closest('[data-wxx]')) {
      store.set('wxDismiss', todayISO());
      heroPill();
    }
  });
  route();
  heroPill();
  fetchWeather();
  setInterval(() => {
    if (document.visibilityState === 'visible') fetchWeather();
  }, 15 * 60e3);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') fetchWeather();
  });
  fetchRates();
  if ('serviceWorker' in navigator && location.protocol === 'https:')
    navigator.serviceWorker.register('sw.js').catch(() => {});
})();
