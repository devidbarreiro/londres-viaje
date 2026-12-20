/* Map view and guidance: Leaflet map, live position, walking route to the next stop, compass arrow. */
(function () {
  'use strict';

  var L = window.L;
  var ROUTE_URL = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot/';
  var TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  var LONDON = [51.5074, -0.1278];
  var FAR_M = 60000;        // farther than this from central London: do not follow or route
  var ARRIVE_M = 35;        // closer than this to the stop: "you have arrived"
  var OFFROUTE_M = 60;      // farther than this from the route: ask for a new one
  var REFETCH_MS = 15000;
  var RETRY_MS = 30000;
  var FOLLOW_ZOOM = 17;
  var LOOKAHEAD_M = 30;
  var WALK_MPS = 1.35;
  var COMPASS_FRESH_MS = 3000;

  var api = null;
  var els = {};
  var map = null;
  var layers = {};
  var visible = false;
  var shownDay = null;
  var curDay = null;

  var pos = null;            // { ll: [lat, lng], acc, speed }
  var watchId = null;
  var geoError = null;
  var follow = true;
  var didInitialFollow = false;

  var compassHeading = null;
  var compassAt = 0;
  var gpsHeading = null;
  var gpsHeadingAt = 0;
  var compassOn = false;
  var lastArrowAt = 0;

  var route = null;          // { id, coords, cum, total, duration, steps }
  var routeFor = null;
  var routeAt = 0;
  var routeBusy = false;
  var routeError = false;

  /* ---------- geometry ---------- */

  function rad(d) { return d * Math.PI / 180; }

  function haversine(a, b) {
    var dLat = rad(b[0] - a[0]);
    var dLng = rad(b[1] - a[1]);
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }

  function bearing(a, b) {
    var y = Math.sin(rad(b[1] - a[1])) * Math.cos(rad(b[0]));
    var x = Math.cos(rad(a[0])) * Math.sin(rad(b[0])) - Math.sin(rad(a[0])) * Math.cos(rad(b[0])) * Math.cos(rad(b[1] - a[1]));
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }

  function cumulative(coords) {
    var cum = [0];
    for (var i = 1; i < coords.length; i++) cum.push(cum[i - 1] + haversine(coords[i - 1], coords[i]));
    return cum;
  }

  /* Nearest point of a polyline to p: distance to it and metres travelled along it. */
  function project(p, coords, cum) {
    var kx = 111320 * Math.cos(rad(p[0]));
    var ky = 110574;
    var best = { dist: Infinity, along: 0 };
    for (var i = 0; i < coords.length - 1; i++) {
      var ax = (coords[i][1] - p[1]) * kx, ay = (coords[i][0] - p[0]) * ky;
      var bx = (coords[i + 1][1] - p[1]) * kx, by = (coords[i + 1][0] - p[0]) * ky;
      var dx = bx - ax, dy = by - ay;
      var len2 = dx * dx + dy * dy;
      var t = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
      var d = Math.hypot(ax + t * dx, ay + t * dy);
      if (d < best.dist) best = { dist: d, along: cum[i] + t * Math.sqrt(len2) };
    }
    return best;
  }

  function pointAlong(r, s) {
    if (s <= 0) return r.coords[0];
    if (s >= r.total) return r.coords[r.coords.length - 1];
    for (var i = 0; i < r.cum.length - 1; i++) {
      if (s <= r.cum[i + 1]) {
        var seg = r.cum[i + 1] - r.cum[i] || 1;
        var t = (s - r.cum[i]) / seg;
        return [r.coords[i][0] + (r.coords[i + 1][0] - r.coords[i][0]) * t, r.coords[i][1] + (r.coords[i + 1][1] - r.coords[i][1]) * t];
      }
    }
    return r.coords[r.coords.length - 1];
  }

  function inLondon(ll) { return haversine(ll, LONDON) < FAR_M; }

  function fmtDist(m) {
    if (m >= 1000) return (m / 1000).toFixed(m >= 10000 ? 0 : 1).replace('.', ',') + ' km';
    if (m >= 100) return Math.round(m / 10) * 10 + ' m';
    return Math.round(m / 5) * 5 + ' m';
  }

  function smoothAngle(prev, next, k) {
    if (prev === null) return next;
    var d = ((next - prev + 540) % 360) - 180;
    return (prev + d * k + 360) % 360;
  }

  /* ---------- spanish maneuvers ---------- */

  var MODIFIERS = {
    'left': ['Gira a la izquierda', '↰'],
    'right': ['Gira a la derecha', '↱'],
    'slight left': ['Gira ligeramente a la izquierda', '↖'],
    'slight right': ['Gira ligeramente a la derecha', '↗'],
    'sharp left': ['Gira cerrado a la izquierda', '↰'],
    'sharp right': ['Gira cerrado a la derecha', '↱'],
    'straight': ['Sigue recto', '↑'],
    'uturn': ['Date la vuelta', '↶']
  };

  function describe(step) {
    var toward = step.name ? ' hacia ' + step.name : '';
    var along = step.name ? ' por ' + step.name : '';
    if (step.type === 'arrive') return { text: 'Llegas a tu destino', icon: '●' };
    if (step.type === 'depart') return { text: 'Empieza a andar' + along, icon: '↑' };
    if (step.type === 'roundabout' || step.type === 'rotary') {
      return { text: 'En la rotonda, toma la salida ' + (step.exit || '') + toward, icon: '⟳' };
    }
    var m = MODIFIERS[step.modifier];
    if (m) return { text: m[0] + (step.modifier === 'straight' ? along : toward), icon: m[1] };
    return { text: 'Continúa' + along, icon: '↑' };
  }

  /* ---------- helpers ---------- */

  function state() { return api.state(); }

  /* A leg that is done by bus or metro, not on foot: no walking route is drawn for it. */
  function isTransitLeg(t) { return !!(t.bus || t.transit); }

  function fetchJson(url, ms) {
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, ms) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : undefined).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  function heading() {
    var now = Date.now();
    if (compassHeading !== null && now - compassAt < COMPASS_FRESH_MS) return compassHeading;
    if (gpsHeading !== null && now - gpsHeadingAt < COMPASS_FRESH_MS * 2) return gpsHeading;
    return null;
  }

  /* ---------- map ---------- */

  function ensureMap() {
    if (map) return;
    map = L.map(els.map, { zoomControl: false, attributionControl: true, zoomSnap: 0.5 });
    map.attributionControl.setPrefix(false);
    L.control.zoom({ position: 'bottomleft' }).addTo(map);
    L.tileLayer(TILE_URL, {
      maxZoom: 19,
      crossOrigin: true,
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · rutas FOSSGIS'
    }).addTo(map);
    layers.stops = L.layerGroup().addTo(map);
    layers.overview = L.polyline([], { className: 'overview-line', weight: 3, opacity: 0.55, dashArray: '6 8', interactive: false }).addTo(map);
    layers.routeCase = L.polyline([], { className: 'route-case', weight: 10, opacity: 0.9, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(map);
    layers.route = L.polyline([], { className: 'route-line', weight: 6, opacity: 1, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(map);
    map.setView(LONDON, 13);
    map.on('dragstart', function () { follow = false; updateFab(); });
  }

  function layout() {
    window.scrollTo(0, 0);
    var top = els.viewMap.getBoundingClientRect().top;
    els.viewMap.style.height = Math.max(380, window.innerHeight - top) + 'px';
    if (map) map.invalidateSize();
  }

  function markerIcon(n, s, isTarget) {
    var st = state();
    var cls = 'mk' + (isTarget ? ' target' : '') + (st.done[s.id] ? ' done' : '') + (s.approx ? ' approx' : '');
    return L.divIcon({
      className: '',
      html: '<div class="' + cls + '"><span>' + (st.done[s.id] ? '✓' : n) + '</span></div>',
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });
  }

  function popupFor(s) {
    var box = document.createElement('div');
    box.className = 'popup';
    var photo = api.media(s.m);
    if (photo) {
      var img = document.createElement('img');
      img.src = photo.img;
      img.alt = '';
      box.appendChild(img);
    }
    var h = document.createElement('h5');
    h.textContent = s.t;
    box.appendChild(h);
    var p = document.createElement('p');
    p.textContent = (s.approx ? 'Ubicación aproximada. ' : '') + (s.d || s.n || '');
    box.appendChild(p);
    if (!state().done[s.id]) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = 'Ir aquí';
      b.addEventListener('click', function () {
        map.closePopup();
        follow = true;
        api.setTarget(curDay, s.id);
      });
      box.appendChild(b);
    }
    return box;
  }

  function drawStops() {
    layers.stops.clearLayers();
    var list = api.mappedStops(curDay);
    var target = api.targetFor(curDay);
    layers.overview.setLatLngs(list.map(function (s) { return s.ll; }));
    list.forEach(function (s, i) {
      var isTarget = !!target && target.id === s.id;
      var m = L.marker(s.ll, { icon: markerIcon(i + 1, s, isTarget), zIndexOffset: isTarget ? 500 : 0, keyboard: false });
      m.bindPopup(function () { return popupFor(s); }, { closeButton: false, offset: [0, -6] });
      layers.stops.addLayer(m);
    });
  }

  function drawRoute() {
    var target = api.targetFor(curDay);
    var valid = route && target && route.id === target.id;
    layers.routeCase.setLatLngs(valid ? route.coords : []);
    layers.route.setLatLngs(valid ? route.coords : []);
  }

  function fitDay() {
    var pts = api.mappedStops(curDay).map(function (s) { return s.ll; });
    if (!pts.length) { map.setView(LONDON, 13); return; }
    map.fitBounds(L.latLngBounds(pts), { padding: [34, 34], maxZoom: 16 });
  }

  function updateUserMarker() {
    if (!pos || !map) return;
    if (!layers.me) {
      layers.me = L.marker(pos.ll, {
        icon: L.divIcon({ className: '', html: '<div class="me"><div class="me-wrap"><i></i></div><b></b></div>', iconSize: [22, 22], iconAnchor: [11, 11] }),
        interactive: false, keyboard: false, zIndexOffset: 1000
      }).addTo(map);
      layers.acc = L.circle(pos.ll, { radius: 20, weight: 1, color: '#1A73E8', fillColor: '#1A73E8', fillOpacity: 0.12, interactive: false }).addTo(map);
    }
    layers.me.setLatLng(pos.ll);
    layers.acc.setLatLng(pos.ll);
    layers.acc.setRadius(Math.min(pos.acc || 20, 300));
    rotateUserMarker();
  }

  function rotateUserMarker() {
    if (!layers.me) return;
    var el = layers.me.getElement();
    if (!el) return;
    var me = el.querySelector('.me');
    var wrap = el.querySelector('.me-wrap');
    var h = heading();
    me.classList.toggle('has-heading', h !== null);
    if (h !== null) wrap.style.transform = 'rotate(' + h + 'deg)';
  }

  function updateFab() {
    els.fabLocate.setAttribute('aria-pressed', String(!!pos && follow));
  }

  /* ---------- location and compass ---------- */

  function startTracking() {
    if (watchId !== null) return;
    if (!('geolocation' in navigator)) {
      geoError = 'unsupported';
      updateCard();
      return;
    }
    geoError = null;
    watchId = navigator.geolocation.watchPosition(onFix, onGeoError, { enableHighAccuracy: true, maximumAge: 3000, timeout: 25000 });
    state().tracking = true;
    api.save();
    updateCard();
  }

  function stopWatch() {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }
    stopCompass();
  }

  function onFix(p) {
    var c = p.coords;
    pos = { ll: [c.latitude, c.longitude], acc: c.accuracy, speed: c.speed };
    geoError = null;
    if (typeof c.heading === 'number' && !isNaN(c.heading) && c.speed > 0.7) {
      gpsHeading = c.heading;
      gpsHeadingAt = Date.now();
    }
    updateUserMarker();
    if (map && follow && inLondon(pos.ll)) {
      if (!didInitialFollow) {
        map.setView(pos.ll, Math.max(map.getZoom(), FOLLOW_ZOOM));
        didInitialFollow = true;
      } else {
        map.panTo(pos.ll);
      }
    }
    updateFab();
    maybeFetchRoute();
    updateCard();
  }

  function onGeoError(err) {
    geoError = err && err.code ? err.code : 'unknown';
    if (geoError === 1) {
      stopWatch();
      state().tracking = false;
      api.save();
    }
    updateCard();
  }

  function onOrient(e) {
    var h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (e.absolute && typeof e.alpha === 'number') h = (360 - e.alpha) % 360;
    if (h === null || isNaN(h)) return;
    compassHeading = smoothAngle(compassHeading, h, 0.3);
    compassAt = Date.now();
    if (compassAt - lastArrowAt < 120) return;
    lastArrowAt = compassAt;
    rotateUserMarker();
    updateArrow();
  }

  function startCompass(fromGesture) {
    if (compassOn || typeof DeviceOrientationEvent === 'undefined') return;
    var attach = function () {
      window.addEventListener('deviceorientationabsolute', onOrient, true);
      window.addEventListener('deviceorientation', onOrient, true);
      compassOn = true;
    };
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      if (!fromGesture) return;   // iOS asks only after a tap
      DeviceOrientationEvent.requestPermission().then(function (r) { if (r === 'granted') attach(); }).catch(function () {});
    } else {
      attach();
    }
  }

  function stopCompass() {
    if (!compassOn) return;
    window.removeEventListener('deviceorientationabsolute', onOrient, true);
    window.removeEventListener('deviceorientation', onOrient, true);
    compassOn = false;
  }

  function onEnable() {
    startCompass(true);
    startTracking();
  }

  function resumeTracking() {
    if (watchId !== null || !state().tracking) return;
    if (!navigator.permissions || !navigator.permissions.query) return;
    navigator.permissions.query({ name: 'geolocation' }).then(function (r) {
      if (r.state === 'granted' && visible) {
        startCompass(false);
        startTracking();
      }
    }).catch(function () {});
  }

  /* ---------- route ---------- */

  function maybeFetchRoute() {
    var t = api.targetFor(curDay);
    if (!t || isTransitLeg(t) || !pos || !inLondon(pos.ll) || routeBusy) return;
    var now = Date.now();
    var valid = route && route.id === t.id;
    var proj = valid ? project(pos.ll, route.coords, route.cum) : null;
    var stale = routeFor !== t.id || (routeError && now - routeAt > RETRY_MS);
    var off = !!proj && proj.dist > OFFROUTE_M;
    if (!stale && !off) return;
    if (now - routeAt < (stale ? 1500 : REFETCH_MS)) return;
    fetchRoute(t);
  }

  function fetchRoute(t) {
    routeBusy = true;
    routeAt = Date.now();
    var from = pos.ll;
    var url = ROUTE_URL + from[1] + ',' + from[0] + ';' + t.ll[1] + ',' + t.ll[0] + '?overview=full&geometries=geojson&steps=true';
    fetchJson(url, 9000)
      .then(function (data) {
        var r = data.routes && data.routes[0];
        if (!r) throw new Error('no route');
        var coords = r.geometry.coordinates.map(function (c) { return [c[1], c[0]]; });
        var cum = cumulative(coords);
        var steps = [];
        r.legs.forEach(function (leg) {
          leg.steps.forEach(function (st) {
            var loc = st.maneuver.location;
            steps.push({
              type: st.maneuver.type, modifier: st.maneuver.modifier, exit: st.maneuver.exit, name: st.name || '',
              along: project([loc[1], loc[0]], coords, cum).along
            });
          });
        });
        route = { id: t.id, coords: coords, cum: cum, total: cum[cum.length - 1] || 1, duration: r.duration, steps: steps };
        routeError = false;
      })
      .catch(function () { route = null; routeError = true; })
      .then(function () {
        routeFor = t.id;
        routeBusy = false;
        drawRoute();
        maybeFetchRoute();
        updateCard();
      });
  }

  /* ---------- guidance card ---------- */

  function setStatus(text, warn) {
    els.status.hidden = !text;
    els.status.textContent = text || '';
    els.status.className = 'nav-status' + (warn ? ' warn' : '');
  }

  function updateArrow() {
    if (!pos || !curDay) { els.compass.classList.add('idle'); return; }
    var t = api.targetFor(curDay);
    if (!t || !inLondon(pos.ll)) { els.compass.classList.add('idle'); return; }
    var target = t.ll;
    if (route && route.id === t.id) {
      var proj = project(pos.ll, route.coords, route.cum);
      target = pointAlong(route, Math.min(route.total, proj.along + LOOKAHEAD_M));
    }
    var brg = bearing(pos.ll, target);
    var h = heading();
    var rot = h === null ? brg : (brg - h + 360) % 360;
    els.compass.classList.remove('idle');
    els.compassArrow.style.transform = 'rotate(' + rot + 'deg)';
  }

  function updateCard() {
    if (!visible || !curDay) return;
    var t = api.targetFor(curDay);
    var tracking = watchId !== null;
    els.enable.hidden = tracking;
    updateFab();

    els.instr.hidden = true;
    els.done.classList.remove('hot');
    var lodging = api.lodging();
    els.home.hidden = !lodging;
    if (lodging) els.home.href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(lodging) + '&travelmode=transit';

    if (!t) {
      els.kicker.textContent = 'Día completado';
      els.title.textContent = 'No quedan paradas con mapa';
      els.meta.textContent = '';
      els.done.hidden = true; els.skip.hidden = true; els.walk.hidden = true; els.transit.hidden = true;
      setStatus('');
      els.compass.classList.add('idle');
      return;
    }

    els.done.hidden = false; els.skip.hidden = false; els.walk.hidden = false; els.transit.hidden = false;
    els.kicker.textContent = 'Siguiente parada' + (t.bus ? ' · bus ' + t.bus : t.transit ? ' · en metro o bus' : '') + (t.approx ? ' · ubicación aproximada' : '');
    els.title.textContent = t.t;
    var dest = t.ll[0] + ',' + t.ll[1];
    els.walk.href = 'https://www.google.com/maps/dir/?api=1&destination=' + dest + '&travelmode=walking';
    els.transit.href = 'https://www.google.com/maps/dir/?api=1&destination=' + dest + '&travelmode=transit';
    els.transit.classList.toggle('hot', isTransitLeg(t));

    if (geoError === 1) {
      els.meta.textContent = '';
      setStatus('Permiso de ubicación denegado. Actívalo en los ajustes del navegador y vuelve a pulsar «Activar ubicación».', true);
      els.compass.classList.add('idle');
      return;
    }
    if (geoError === 'unsupported') {
      els.meta.textContent = '';
      setStatus('Este navegador no da la ubicación. Usa los botones de Google Maps.', true);
      return;
    }
    if (!tracking && !pos) {
      els.meta.textContent = 'Activa la ubicación para ver el camino';
      setStatus('');
      els.compass.classList.add('idle');
      return;
    }
    if (!pos) {
      els.meta.textContent = 'Buscando señal…';
      setStatus(geoError === 2 ? 'No hay señal GPS. Sal a un sitio abierto.' : '', geoError === 2);
      els.compass.classList.add('idle');
      return;
    }

    var straight = haversine(pos.ll, t.ll);
    if (!inLondon(pos.ll)) {
      els.meta.textContent = 'A ' + fmtDist(straight) + ' de la parada';
      setStatus('Estás lejos de Londres: el mapa no te sigue y no se calculan rutas. Toca las paradas para ver el plan.', false);
      els.compass.classList.add('idle');
      return;
    }

    var hasRoute = !!route && route.id === t.id;
    var proj = hasRoute ? project(pos.ll, route.coords, route.cum) : null;
    var remaining = hasRoute ? Math.max(0, route.total - proj.along) + proj.dist : straight * 1.25;
    var minutes = hasRoute ? Math.max(1, Math.round(route.duration * (remaining / route.total) / 60)) : Math.max(1, Math.round(remaining / WALK_MPS / 60));
    var arrived = straight < Math.max(ARRIVE_M, Math.min(pos.acc || 0, 60));

    if (arrived) {
      els.meta.textContent = 'Has llegado';
      els.done.classList.add('hot');
      setStatus('Pulsa «Hecha» para pasar a la siguiente parada.');
    } else {
      els.meta.textContent = isTransitLeg(t)
        ? 'A ' + fmtDist(straight) + ' en línea recta'
        : fmtDist(hasRoute ? remaining : straight) + ' · ' + minutes + ' min a pie' + (hasRoute ? '' : ' (en línea recta)');
      showInstruction(t, hasRoute, proj);
    }
    updateArrow();
  }

  function showInstruction(t, hasRoute, proj) {
    var status = '';
    if (isTransitLeg(t)) {
      els.instr.hidden = false;
      els.turn.textContent = t.bus ? 'BUS' : 'TfL';
      els.instrText.textContent = (t.bus ? 'Coge el bus ' + t.bus + '. ' : 'Ve en metro o bus. ') + 'Pulsa «Transporte» para ver paradas y horarios desde donde estás.';
    } else if (hasRoute) {
      var next = null;
      for (var i = 1; i < route.steps.length; i++) {
        if (route.steps[i].along > proj.along + 8) { next = route.steps[i]; break; }
      }
      var d = next ? describe(next) : describe({ type: 'arrive' });
      var dist = next ? next.along - proj.along : route.total - proj.along;
      els.instr.hidden = false;
      els.turn.textContent = d.icon;
      els.instrText.textContent = 'En ' + fmtDist(Math.max(dist, 0)) + ': ' + d.text;
      if (proj.dist > OFFROUTE_M) status = 'Te has salido de la ruta; la recalculo.';
    } else if (routeBusy) {
      status = 'Calculando la ruta a pie…';
    } else if (routeError) {
      status = 'No se pudo calcular la ruta (¿sin internet?). Sigue la flecha o usa «A pie en Maps».';
    }
    if (!status && heading() === null) status = 'La flecha apunta respecto al norte hasta que empieces a andar.';
    setStatus(status, routeError && !hasRoute);
  }

  /* ---------- public ---------- */

  function show(dayId) {
    visible = true;
    var dayChanged = shownDay !== dayId;
    curDay = dayId;
    shownDay = dayId;
    ensureMap();
    var c = 'var(' + api.lineVar(dayId) + ')';
    els.map.style.setProperty('--c', c);
    els.navcard.style.setProperty('--c', c);
    els.seg.style.setProperty('--c', c);
    layout();
    var t = api.targetFor(dayId);
    if (route && (!t || route.id !== t.id)) { route = null; }
    drawStops();
    drawRoute();
    if (dayChanged) {
      route = null;
      routeFor = null;
      drawRoute();
      follow = true;
      didInitialFollow = false;
      fitDay();
    }
    if (pos) updateUserMarker();
    resumeTracking();
    maybeFetchRoute();
    updateCard();
  }

  function hide() {
    visible = false;
    shownDay = null;
    stopWatch();
  }

  function init(appApi) {
    api = appApi;
    els = {
      viewMap: document.getElementById('view-map'),
      map: document.getElementById('map'),
      navcard: document.getElementById('navcard'),
      seg: document.getElementById('panel-day'),
      kicker: document.getElementById('nav-kicker'),
      title: document.getElementById('nav-title'),
      meta: document.getElementById('nav-meta'),
      instr: document.getElementById('nav-instr'),
      turn: document.getElementById('nav-turn'),
      instrText: document.getElementById('nav-instr-text'),
      status: document.getElementById('nav-status'),
      compass: document.getElementById('compass'),
      compassArrow: document.getElementById('compass-arrow'),
      enable: document.getElementById('nav-enable'),
      done: document.getElementById('nav-done'),
      skip: document.getElementById('nav-skip'),
      walk: document.getElementById('nav-walk'),
      transit: document.getElementById('nav-transit'),
      home: document.getElementById('nav-home'),
      fabLocate: document.getElementById('fab-locate'),
      fabFit: document.getElementById('fab-fit')
    };
    els.enable.addEventListener('click', onEnable);
    els.done.addEventListener('click', function () {
      var t = api.targetFor(curDay);
      if (t) api.markDone(t.id);
    });
    els.skip.addEventListener('click', function () {
      var t = api.targetFor(curDay);
      if (t) api.toggleSkip(t.id);
    });
    els.fabLocate.addEventListener('click', function () {
      if (!pos) { onEnable(); return; }
      if (!inLondon(pos.ll)) return;
      follow = true;
      map.setView(pos.ll, Math.max(map.getZoom(), 16));
      updateFab();
    });
    els.fabFit.addEventListener('click', function () {
      follow = false;
      fitDay();
      updateFab();
    });
    window.addEventListener('resize', function () { if (visible) layout(); });
  }

  /* Used to test guidance without GPS: Nav.simulate(51.4985, -0.1745, 90) */
  function simulate(lat, lng, headingDeg) {
    if (headingDeg !== undefined && headingDeg !== null) {
      compassHeading = headingDeg;
      compassAt = Date.now();
    }
    onFix({ coords: { latitude: lat, longitude: lng, accuracy: 12, heading: null, speed: 0 } });
  }

  window.Nav = { init: init, show: show, hide: hide, simulate: simulate };
})();
