/* App shell: tabs, stop list, checklist state, info form. The map and guidance live in nav.js. */
(function () {
  'use strict';

  var DAYS = window.LONDRES_DATA.DAYS;
  var IDEAS = window.LONDRES_DATA.IDEAS;
  var MEDIA = window.LONDRES_MEDIA || {};
  var STORAGE_KEY = 'londres-2026-v3';
  var OLD_STORAGE_KEY = 'londres-2026-v2';
  var TRIP_START = new Date(2026, 11, 21);
  var DAY_MS = 86400000;
  var MAPS_SEARCH = 'https://www.google.com/maps/search/?api=1&query=';
  var NOMINATIM = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&bounded=1&viewbox=-0.51,51.69,0.33,51.28&q=';
  var LINE_COLOR = { pre: '--l0', d1: '--l1', d2: '--l2', d3: '--l3', d4: '--l4' };
  var TAB_ORDER = ['pre', 'd1', 'd2', 'd3', 'd4', 'info'];
  var INFO_FIELDS = ['info-lodging', 'info-out', 'info-back', 'info-notes'];

  var state = load();
  var els = {};
  var resetTimer = null;
  var animateNext = true;   // the day's line draws itself when a day opens, not on every tick

  function defaults() {
    return { done: {}, skip: {}, custom: {}, order: {}, info: {}, target: {}, tab: null, view: 'list', edit: false, tracking: false };
  }

  function load() {
    var base = defaults();
    try {
      var raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(OLD_STORAGE_KEY);
      if (!raw) return base;
      var saved = JSON.parse(raw);
      Object.keys(base).forEach(function (k) { if (saved[k] !== undefined) base[k] = saved[k]; });
    } catch (err) { /* storage unavailable: start clean */ }
    return base;
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) { /* ignore */ }
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- stop queries ---------- */

  function stopsOf(dayId) {
    var list = DAYS[dayId].stops.concat(state.custom[dayId] || []);
    var order = state.order[dayId];
    if (!order) return list;
    var pos = {};
    order.forEach(function (id, i) { pos[id] = i; });
    return list
      .map(function (s, i) { return { s: s, k: pos[s.id] !== undefined ? pos[s.id] : 1000 + i }; })
      .sort(function (a, b) { return a.k - b.k; })
      .map(function (x) { return x.s; });
  }

  function mappedStops(dayId) {
    return stopsOf(dayId).filter(function (s) { return s.ll && !state.skip[s.id]; });
  }

  function dayHasMap(dayId) {
    return stopsOf(dayId).some(function (s) { return s.ll; });
  }

  function targetFor(dayId) {
    var pending = mappedStops(dayId).filter(function (s) { return !state.done[s.id]; });
    var manual = state.target[dayId];
    var chosen = pending.filter(function (s) { return s.id === manual; })[0];
    return chosen || pending[0] || null;
  }

  function dayCounts(dayId) {
    var live = stopsOf(dayId).filter(function (s) { return !state.skip[s.id]; });
    var done = live.filter(function (s) { return state.done[s.id]; });
    return { done: done.length, total: live.length };
  }

  function mapQuery(s) {
    if (s.map === false) return null;
    if (s.ll) return s.ll[0] + ',' + s.ll[1];
    return s.map || (s.t + ', London');
  }

  /* ---------- state changes shared with nav.js ---------- */

  function toggleDone(id) {
    state.done = Object.assign({}, state.done);
    if (state.done[id]) delete state.done[id]; else state.done[id] = true;
    clearTargetIfDone(id);
    save();
    render();
  }

  function markDone(id) {
    state.done = Object.assign({}, state.done);
    state.done[id] = true;
    clearTargetIfDone(id);
    save();
    render();
  }

  function clearTargetIfDone(id) {
    Object.keys(state.target).forEach(function (d) { if (state.target[d] === id) delete state.target[d]; });
  }

  function toggleSkip(id) {
    state.skip = Object.assign({}, state.skip);
    if (state.skip[id]) {
      delete state.skip[id];
    } else {
      state.skip[id] = true;
      delete state.done[id];
      clearTargetIfDone(id);
    }
    save();
    render();
  }

  function setTarget(dayId, stopId) {
    state.target = Object.assign({}, state.target);
    state.target[dayId] = stopId;
    save();
    render();
  }

  /* ---------- date helpers ---------- */

  function tripDayIndex() {
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((today - TRIP_START) / DAY_MS);
  }

  function defaultTab() {
    var i = tripDayIndex();
    if (i >= 0 && i <= 3) return 'd' + (i + 1);
    return i < 0 ? 'pre' : 'd1';
  }

  function currentTab() {
    if (state.tab && TAB_ORDER.indexOf(state.tab) !== -1) return state.tab;
    return defaultTab();
  }

  /* ---------- rendering ---------- */

  var TAG_ICON = { comida: 'i-food', luces: 'i-spark', pago: 'i-ticket' };

  function tagsHTML(tags) {
    if (!tags || !tags.length) return '';
    return '<div class="tags">' + tags.map(function (t) {
      var icon = TAG_ICON[t] ? '<span class="i ' + TAG_ICON[t] + '"></span>' : '';
      return '<span class="tag ' + esc(t) + '">' + icon + esc(t) + '</span>';
    }).join('') + '</div>';
  }

  function photoHTML(photo) {
    return '<div class="photo"><img src="' + esc(photo.img) + '" alt="" width="108" height="82" loading="lazy" decoding="async"></div>';
  }

  function mapsLink(q) {
    return '<a class="link" href="' + MAPS_SEARCH + encodeURIComponent(q) + '" target="_blank" rel="noopener"><img class="gmaps" src="ui-icons/google-maps.svg" alt="">Google Maps</a>';
  }

  function stopHTML(s, index, total, targetId) {
    var isDone = !!state.done[s.id];
    var isSkip = !!state.skip[s.id];
    var isMeal = (s.tags || []).indexOf('comida') !== -1;
    var q = mapQuery(s);
    var cls = 'stop' + (isMeal ? ' meal' : '') + (isDone ? ' done' : '') + (isSkip ? ' skipped' : '') + (s.id === targetId ? ' is-target' : '');
    var tags = s.tags || [];
    if (s.custom && !s.ll && s.geoFailed) tags = tags.concat(['sin ubicación']);
    var photo = s.m && MEDIA[s.m];
    var h = '<li class="' + cls + '" data-id="' + esc(s.id) + '" style="--i:' + Math.min(index, 14) + '">';
    h += '<button type="button" class="dot" data-act="done" aria-pressed="' + isDone + '" aria-label="Marcar «' + esc(s.t) + '» como hecha"' + (isSkip ? ' disabled' : '') + '></button>';
    h += '<div class="stop-body"><div class="stop-row"><div class="stop-text"><h3>';
    if (s.bus) h += '<span class="bus"><i>BUS</i>' + esc(s.bus) + '</span>';
    else if (s.transit) h += '<span class="bus metro"><span class="i i-train"></span></span>';
    h += '<span>' + esc(s.t) + '</span>';
    if (s.time) h += '<span class="time">' + esc(s.time) + '</span>';
    h += '</h3>';
    if (s.d) h += '<p class="desc">' + esc(s.d) + '</p>';
    if (s.n) h += '<p class="tip">' + esc(s.n) + '</p>';
    h += tagsHTML(tags);
    h += '</div>';
    if (photo) h += photoHTML(photo);
    h += '</div><div class="actions">';
    if (s.ll && !isSkip) h += '<button type="button" class="link go" data-act="go"><span class="i i-nav"></span>Guiarme</button>';
    if (q) h += mapsLink(q);
    h += '<button type="button" class="link" data-act="skip">' + (isSkip ? 'Recuperar' : 'Saltar') + '</button>';
    if (state.edit) {
      h += '<span class="edit-tools">';
      h += '<button type="button" class="mini" data-act="up" aria-label="Subir «' + esc(s.t) + '»"' + (index === 0 ? ' disabled' : '') + '>↑</button>';
      h += '<button type="button" class="mini" data-act="down" aria-label="Bajar «' + esc(s.t) + '»"' + (index === total - 1 ? ' disabled' : '') + '>↓</button>';
      if (s.custom) h += '<button type="button" class="mini" data-act="del" aria-label="Borrar «' + esc(s.t) + '»">×</button>';
      h += '</span>';
    }
    h += '</div></div></li>';
    return h;
  }

  function renderCountdown() {
    var i = tripDayIndex();
    var text;
    if (i < -1) text = 'Faltan ' + (-i) + ' días';
    else if (i === -1) text = 'Salís mañana';
    else if (i === 3) text = 'Último día';
    else if (i >= 0 && i < 3) text = 'Hoy: día ' + (i + 1) + ' de 4';
    else text = 'Viaje terminado';
    els.countdown.textContent = text;
  }

  function renderProgress() {
    var done = 0, total = 0;
    Object.keys(DAYS).forEach(function (id) {
      var c = dayCounts(id);
      done += c.done;
      total += c.total;
    });
    var pct = total ? Math.round((done / total) * 100) : 0;
    els.progressText.textContent = done + ' de ' + total;
    els.progressFill.style.width = pct + '%';
    els.progressBar.setAttribute('aria-valuenow', String(pct));
  }

  function renderTabs(active) {
    els.tabs.innerHTML = TAB_ORDER.map(function (id) {
      var color = id === 'info' ? '--l0' : LINE_COLOR[id];
      var d = DAYS[id];
      var inner;
      if (id === 'info') inner = '<b>Info</b>';
      else if (d.word) inner = '<b>' + esc(d.label) + '</b>';
      else inner = '<b>' + esc(d.label) + '</b><small>' + esc(d.dow) + '</small>';
      var cls = 'tab' + (id === 'info' || d.word ? ' word' : '');
      return '<button type="button" role="tab" class="' + cls + '" data-tab="' + id + '" aria-selected="' + (id === active) + '" style="--c: var(' + color + ')">' + inner + '</button>';
    }).join('');
  }

  function usedIdeas() {
    var used = [];
    Object.keys(state.custom).forEach(function (d) {
      (state.custom[d] || []).forEach(function (c) { if (c.ideaId) used.push(c.ideaId); });
    });
    return used;
  }

  function renderIdeas(dayId) {
    var allowed = dayId === 'd1' || dayId === 'd2' || dayId === 'd3';
    var used = usedIdeas();
    var open = IDEAS.filter(function (i) { return used.indexOf(i.id) === -1; });
    els.ideas.hidden = !allowed || open.length === 0;
    if (els.ideas.hidden) return;
    els.ideasList.innerHTML = open.map(function (i) {
      var photo = i.m && MEDIA[i.m];
      var link = i.map ? mapsLink(i.ll ? i.ll[0] + ',' + i.ll[1] : i.map) : '';
      return '<div class="idea">' +
        (photo ? photoHTML(photo) : '') +
        '<div class="idea-text"><h5>' + esc(i.t) + '</h5><p>' + esc(i.d) + '</p>' + (i.n ? '<p class="tip">' + esc(i.n) + '</p>' : '') + tagsHTML(i.tags) + link + '</div>' +
        '<button type="button" class="primary" data-idea="' + esc(i.id) + '">Añadir</button></div>';
    }).join('');
  }

  function renderList(tab) {
    var day = DAYS[tab];
    els.dayTitle.textContent = day.title + (day.dow ? ' ' + day.label : '');
    var cover = day.cover && MEDIA[day.cover] && MEDIA[day.cover].big;
    els.banner.classList.toggle('no-img', !cover);
    els.bannerImg.hidden = !cover;
    if (cover) {
      if (els.bannerImg.getAttribute('src') !== cover) els.bannerImg.src = cover;
      els.bannerImg.style.objectPosition = day.pos || '50% 50%';
    }
    els.daySub.textContent = day.sub;
    var counts = dayCounts(tab);
    els.dayCount.textContent = counts.done + '/' + counts.total;
    if (day.note) {
      els.dayNote.hidden = false;
      els.dayNote.textContent = day.note.text;
      els.dayNote.className = 'note' + (day.note.warn ? ' warn' : '');
    } else {
      els.dayNote.hidden = true;
    }
    els.editToggle.setAttribute('aria-pressed', String(!!state.edit));
    els.editToggle.textContent = state.edit ? 'Hecho' : 'Ordenar';

    var target = targetFor(tab);
    var list = stopsOf(tab);
    if (!list.length) {
      els.stops.innerHTML = '<li class="empty">Todavía no hay paradas. Añadid una abajo' + (tab === 'd3' ? ' o elegid de las ideas.' : '.') + '</li>';
    } else {
      els.stops.innerHTML = list.map(function (s, i) { return stopHTML(s, i, list.length, target && target.id); }).join('');
    }
    els.stops.classList.toggle('draw', animateNext);
    animateNext = false;
    els.addHeading.textContent = 'Añadir parada al ' + day.title.toLowerCase();
    renderIdeas(tab);
  }

  function render() {
    var tab = currentTab();
    renderTabs(tab);
    renderCountdown();
    renderProgress();

    var isInfo = tab === 'info';
    els.panelDay.hidden = isInfo;
    els.panelInfo.hidden = !isInfo;

    var hasMap = !isInfo && dayHasMap(tab);
    var showMap = hasMap && state.view === 'map';
    document.body.classList.toggle('map-mode', showMap);

    if (isInfo) {
      window.Nav.hide();
      return;
    }

    els.panelDay.style.setProperty('--c', 'var(' + LINE_COLOR[tab] + ')');
    els.seg.hidden = !hasMap;
    els.seg.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String((b.getAttribute('data-view') === 'map') === showMap));
    });
    els.viewList.hidden = showMap;
    els.viewMap.hidden = !showMap;

    if (showMap) {
      window.Nav.show(tab);
    } else {
      window.Nav.hide();
      renderList(tab);
    }
  }

  function setTab(id) {
    animateNext = true;
    state.tab = id;
    save();
    render();
    window.scrollTo(0, 0);
  }

  /* ---------- list interactions ---------- */

  function move(dayId, stopId, delta) {
    var ids = stopsOf(dayId).map(function (s) { return s.id; });
    var from = ids.indexOf(stopId);
    var to = from + delta;
    if (from < 0 || to < 0 || to >= ids.length) return;
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    state.order[dayId] = ids;
  }

  function addCustom(dayId, data) {
    var item = {
      id: 'c-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      custom: true,
      t: data.t,
      time: data.time || '',
      n: data.n || '',
      tags: data.tags || [],
      d: data.d || '',
      m: data.m,
      map: data.map,
      ll: data.ll,
      approx: data.approx,
      ideaId: data.ideaId
    };
    var next = state.custom[dayId] || [];
    state.custom = Object.assign({}, state.custom);
    state.custom[dayId] = next.concat([item]);
    return item;
  }

  function fetchJson(url, ms) {
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, ms) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (res) {
        if (timer) clearTimeout(timer);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      });
  }

  function geocodeCustom(dayId, item) {
    fetchJson(NOMINATIM + encodeURIComponent(item.t), 9000)
      .then(function (r) { return r && r[0] ? [parseFloat(r[0].lat), parseFloat(r[0].lon)] : null; })
      .catch(function () { return null; })
      .then(function (ll) {
        var list = state.custom[dayId] || [];
        var target = list.filter(function (c) { return c.id === item.id; })[0];
        if (!target) return;
        if (ll) target.ll = ll; else target.geoFailed = true;
        save();
        render();
      });
  }

  function onStopClick(e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var li = btn.closest('.stop');
    var id = li.getAttribute('data-id');
    var dayId = currentTab();
    var act = btn.getAttribute('data-act');

    if (act === 'done') { toggleDone(id); return; }
    if (act === 'skip') { toggleSkip(id); return; }
    if (act === 'go') {
      state.view = 'map';
      setTarget(dayId, id);
      window.scrollTo(0, 0);
      return;
    }
    if (act === 'up') move(dayId, id, -1);
    if (act === 'down') move(dayId, id, 1);
    if (act === 'del') {
      state.custom[dayId] = (state.custom[dayId] || []).filter(function (c) { return c.id !== id; });
      delete state.done[id];
      delete state.skip[id];
      clearTargetIfDone(id);
      if (state.order[dayId]) state.order[dayId] = state.order[dayId].filter(function (x) { return x !== id; });
    }
    save();
    render();
  }

  function onAdd(e) {
    e.preventDefault();
    var title = els.addTitle.value.trim();
    if (!title) {
      els.addError.hidden = false;
      els.addTitle.focus();
      return;
    }
    els.addError.hidden = true;
    var dayId = currentTab();
    var item = addCustom(dayId, { t: title, time: els.addTime.value });
    els.addTitle.value = '';
    els.addTime.value = '';
    save();
    render();
    geocodeCustom(dayId, item);
  }

  function onIdea(e) {
    var btn = e.target.closest('[data-idea]');
    if (!btn) return;
    var idea = IDEAS.filter(function (i) { return i.id === btn.getAttribute('data-idea'); })[0];
    if (!idea) return;
    addCustom(currentTab(), { t: idea.t, d: idea.d, n: idea.n, tags: idea.tags, m: idea.m, map: idea.map, ll: idea.ll, approx: idea.approx, ideaId: idea.id });
    save();
    render();
  }

  /* ---------- info panel ---------- */

  function setupInfo() {
    INFO_FIELDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (state.info[id]) el.value = state.info[id];
      el.addEventListener('input', function () {
        state.info[id] = el.value;
        save();
        if (id === 'info-lodging') updateLodgingLink();
      });
    });
    updateLodgingLink();
  }

  function updateLodgingLink() {
    var value = document.getElementById('info-lodging').value.trim();
    els.lodgingMap.hidden = !value;
    if (value) els.lodgingMap.href = MAPS_SEARCH + encodeURIComponent(value);
  }

  function onReset() {
    if (!els.reset.dataset.armed) {
      els.reset.dataset.armed = '1';
      els.reset.textContent = 'Pulsa otra vez para borrar';
      resetTimer = setTimeout(function () {
        delete els.reset.dataset.armed;
        els.reset.textContent = 'Borrar todo';
      }, 4000);
      return;
    }
    clearTimeout(resetTimer);
    delete els.reset.dataset.armed;
    els.reset.textContent = 'Borrar todo';
    state = defaults();
    save();
    INFO_FIELDS.forEach(function (id) { document.getElementById(id).value = ''; });
    updateLodgingLink();
    render();
  }

  /* ---------- start ---------- */

  function start() {
    els = {
      countdown: document.getElementById('countdown'),
      progressText: document.getElementById('progress-text'),
      progressFill: document.getElementById('progress-fill'),
      progressBar: document.getElementById('progress-bar'),
      tabs: document.getElementById('tabs'),
      panelDay: document.getElementById('panel-day'),
      panelInfo: document.getElementById('panel-info'),
      seg: document.getElementById('seg'),
      viewList: document.getElementById('view-list'),
      viewMap: document.getElementById('view-map'),
      banner: document.getElementById('banner'),
      bannerImg: document.getElementById('banner-img'),
      dayTitle: document.getElementById('day-title'),
      daySub: document.getElementById('day-sub'),
      dayCount: document.getElementById('day-count'),
      dayNote: document.getElementById('day-note'),
      editToggle: document.getElementById('edit-toggle'),
      stops: document.getElementById('stops'),
      addForm: document.getElementById('add-form'),
      addHeading: document.getElementById('add-heading'),
      addTitle: document.getElementById('add-title'),
      addTime: document.getElementById('add-time'),
      addError: document.getElementById('add-error'),
      ideas: document.getElementById('ideas'),
      ideasList: document.getElementById('ideas-list'),
      lodgingMap: document.getElementById('lodging-map'),
      credits: document.getElementById('credits'),
      reset: document.getElementById('reset')
    };

    els.tabs.addEventListener('click', function (e) {
      var t = e.target.closest('[data-tab]');
      if (t) setTab(t.getAttribute('data-tab'));
    });
    els.seg.addEventListener('click', function (e) {
      var b = e.target.closest('[data-view]');
      if (!b) return;
      state.view = b.getAttribute('data-view');
      animateNext = true;
      save();
      render();
      window.scrollTo(0, 0);
    });
    els.stops.addEventListener('click', onStopClick);
    els.addForm.addEventListener('submit', onAdd);
    els.ideasList.addEventListener('click', onIdea);
    els.editToggle.addEventListener('click', function () {
      state.edit = !state.edit;
      save();
      render();
    });
    els.reset.addEventListener('click', onReset);
    document.getElementById('foot-credits').addEventListener('click', function () {
      setTab('info');
      document.getElementById('credits-card').scrollIntoView();
    });

    window.Nav.init(api);
    setupInfo();
    renderCredits();
    render();

    try {
      if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
    } catch (err) { /* no service worker available */ }
  }

  var api = {
    DAYS: DAYS,
    lineVar: function (dayId) { return LINE_COLOR[dayId]; },
    state: function () { return state; },
    save: save,
    mappedStops: mappedStops,
    targetFor: targetFor,
    setTarget: setTarget,
    markDone: markDone,
    toggleSkip: toggleSkip,
    rerender: render,
    mapsSearch: MAPS_SEARCH,
    media: function (key) { return key ? MEDIA[key] : undefined; },
    lodging: function () { return (state.info['info-lodging'] || '').trim(); }
  };

  function renderCredits() {
    var short = function (s) { return s.length > 70 ? s.slice(0, 67) + '…' : s; };
    els.credits.innerHTML = Object.keys(MEDIA).map(function (k) {
      var m = MEDIA[k];
      return '<li><a href="' + esc(m.page) + '" target="_blank" rel="noopener">' + esc(m.wikiTitle) + '</a> · ' + esc(short(m.author)) +
        ' · <a href="' + esc(m.file) + '" target="_blank" rel="noopener">' + esc(m.license || 'licencia') + '</a></li>';
    }).join('');
  }

  window.Londres = { start: start, api: api };
})();
