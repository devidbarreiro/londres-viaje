/* Trip data. `ll` is [lat, lng]; `approx` marks a position that is a guess for the area, not the exact door. */
window.LONDRES_DATA = (function () {
  'use strict';

  var DAYS = {
    pre: {
      label: 'Antes', word: true, title: 'Antes de salir', sub: 'Para repasar esta noche',
      note: { warn: true, text: 'Con pasaporte de la UE hace falta la ETA para entrar en Reino Unido. Se pide en la app oficial «UK ETA» o en gov.uk. Suele resolverse en minutos, pero puede tardar hasta 3 días laborables: pedidla hoy.' },
      stops: [
        { id: 'pre-1', t: 'Pasaporte en vigor', n: 'El DNI no vale para entrar en Reino Unido.', map: false },
        { id: 'pre-2', t: 'ETA aprobada', n: 'Autorización electrónica de viaje, una por persona.', tags: ['ojo'], map: false },
        { id: 'pre-3', t: 'Billetes y tarjetas de embarque descargados', map: false },
        { id: 'pre-4', t: 'Pago con tarjeta o móvil', n: 'Bus y metro se pagan sin contacto. Usad siempre la misma tarjeta o dispositivo para que cuente el tope diario.', map: false },
        { id: 'pre-5', t: 'Datos móviles en Reino Unido', n: 'El mapa y las rutas necesitan internet. Revisad el roaming de vuestra tarifa o una eSIM. Abrid el mapa con wifi esta noche: guarda las zonas que hayáis visto.', tags: ['ojo'], map: false },
        { id: 'pre-6', t: 'Mapa de Londres sin conexión', n: 'Como copia de seguridad, descargad también la zona en Google Maps.', map: false },
        { id: 'pre-7', t: 'Adaptador de enchufe tipo G', map: false },
        { id: 'pre-8', t: 'Batería externa y cargadores', n: 'Con el GPS y el mapa activos, el móvil gasta mucha batería.', map: false },
        { id: 'pre-9', t: 'Ropa de agua y calzado cómodo', n: 'En diciembre hay unos 4–9 °C y llueve a menudo.', map: false }
      ]
    },
    d1: {
      label: '21', dow: 'Lun', title: 'Día 1', sub: 'South Kensington, Westminster y Soho',
      note: { text: 'Plan base de Rober. Saltad, reordenad o añadid lo que queráis. Anochece sobre las 16:00, así que del London Eye en adelante iréis de noche con las luces de Navidad. Es mucho recorrido a pie: si vais justos, saltad lo que menos os apetezca.' },
      stops: [
        { id: 'd1-01', t: 'Bus a South Kensington', bus: '74', n: 'Línea que recomienda Rober.', ll: [51.49421, -0.17506], map: 'South Kensington Station, London' },
        { id: 'd1-02', t: 'Comida en Rocca Pronto', time: '13:30', n: '73 Old Brompton Rd, SW7 3JS.', tags: ['comida'], ll: [51.49283, -0.17661], map: 'Rocca Pronto, 73 Old Brompton Rd, London SW7 3JS' },
        { id: 'd1-03', t: 'Paseo por Exhibition Road', n: 'La calle de los museos.', ll: [51.4985, -0.1745], map: 'Exhibition Road, London' },
        { id: 'd1-04', t: 'Natural History Museum', n: 'Entrada gratuita; las exposiciones temporales son de pago.', tags: ['gratis'], ll: [51.49651, -0.176], map: 'Natural History Museum, London' },
        { id: 'd1-05', t: 'Harrods', n: 'Si entráis, lo mejor es la planta de tecnología.', ll: [51.49921, -0.16299], map: 'Harrods, London' },
        { id: 'd1-06', t: 'Buckingham Palace', n: 'Andando desde Harrods.', ll: [51.50083, -0.143], map: 'Buckingham Palace, London' },
        { id: 'd1-07', t: 'St James’s Park', n: 'Cruzadlo hacia Westminster.', ll: [51.50313, -0.13317], map: 'St James\'s Park, London' },
        { id: 'd1-08', t: 'Westminster Abbey y Big Ben', ll: [51.4994, -0.12739], map: 'Westminster Abbey, London' },
        { id: 'd1-09', t: 'Cruzar Westminster Bridge', n: 'Hacia la orilla sur.', ll: [51.50085, -0.12178], map: 'Westminster Bridge, London' },
        { id: 'd1-10', t: 'London Eye', ll: [51.50323, -0.11584], map: 'London Eye, London' },
        { id: 'd1-11', t: 'Paseo junto al río', n: 'Hasta el siguiente puente: Hungerford, con las pasarelas Golden Jubilee.', ll: [51.5061, -0.11999], map: 'Golden Jubilee Bridges, London' },
        { id: 'd1-12', t: 'Cruzar y subir a Trafalgar Square', n: 'Andando.', ll: [51.50742, -0.12836], map: 'Trafalgar Square, London' },
        { id: 'd1-13', t: 'Covent Garden', ll: [51.51198, -0.12274], map: 'Covent Garden, London' },
        { id: 'd1-14', t: 'Leicester Square', ll: [51.51043, -0.13015], map: 'Leicester Square, London' },
        { id: 'd1-15', t: 'Piccadilly Circus', ll: [51.51014, -0.13394], map: 'Piccadilly Circus, London' },
        { id: 'd1-16', t: 'Regent Street', ll: [51.5125, -0.14], map: 'Regent Street, London' },
        { id: 'd1-17', t: 'Liberty', n: 'Grandes almacenes a un paso de Regent Street.', ll: [51.51376, -0.14027], map: 'Liberty London' },
        { id: 'd1-18', t: 'Oxford Street', n: 'Para acabar, con las luces de Navidad.', ll: [51.51544, -0.14196], map: 'Oxford Street, London' }
      ]
    },
    d2: {
      label: '22', dow: 'Mar', title: 'Día 2', sub: 'Camden, Notting Hill y la City',
      note: { text: 'Plan base de Rober. Anochece sobre las 16:00: cuando lleguéis a la City será de noche y Sky Garden y Tower Bridge se ven bien iluminados.' },
      stops: [
        { id: 'd2-01', t: 'Camden', bus: '27', n: 'Metro o bus 27.', ll: [51.5394, -0.14156], map: 'Camden Town, London' },
        { id: 'd2-02', t: 'Ver Camden', n: 'Mercados y puestos de comida.', ll: [51.54238, -0.14719], map: 'Camden Market, London' },
        { id: 'd2-03', t: 'Bus a Notting Hill', bus: '31', ll: [51.51421, -0.20086], map: 'Notting Hill, London' },
        { id: 'd2-04', t: 'Plazita Deli', n: 'Bajad hacia Portobello Road y subid hasta aquí para empezar por este sitio.', tags: ['aprox'], ll: [51.5164, -0.2053], approx: true, map: 'Plazita Deli, Notting Hill, London' },
        { id: 'd2-05', t: 'Portobello Road', n: 'Bajando por la calle del mercado.', ll: [51.51609, -0.20512], map: 'Portobello Road, London' },
        { id: 'd2-06', t: 'Comida en Honest Burgers', tags: ['comida'], ll: [51.51544, -0.20486], map: 'Honest Burgers, Notting Hill, London' },
        { id: 'd2-07', t: 'Galleta en Crème', tags: ['dulce', 'aprox'], ll: [51.515, -0.2047], approx: true, map: 'Crème, Notting Hill, London' },
        { id: 'd2-08', t: 'Caminar a Notting Hill Gate', ll: [51.50893, -0.1962], map: 'Notting Hill Gate Station, London' },
        { id: 'd2-09', t: 'Parque hasta Marble Arch', n: 'Entrad por la parte de arriba y cruzadlo hasta el final.', ll: [51.51318, -0.15891], map: 'Marble Arch, London' },
        { id: 'd2-10', t: 'Oxford Street entera', n: 'De Marble Arch hacia el este, hasta Tottenham Court Road.', ll: [51.51765, -0.13142], map: 'Oxford Street, London' },
        { id: 'd2-11', t: 'St Paul’s Cathedral', n: 'Seguid al este hasta la catedral.', ll: [51.51379, -0.09845], map: 'St Paul\'s Cathedral, London' },
        { id: 'd2-12', t: 'Andar hasta la City', ll: [51.51273, -0.0834], map: 'Leadenhall Market, London' },
        { id: 'd2-13', t: 'Sky Garden', n: 'Mirador gratuito con entradas walk-in, según Rober. Para asegurar, mirad antes su web.', tags: ['gratis'], ll: [51.51127, -0.08354], map: 'Sky Garden, 20 Fenchurch Street, London' },
        { id: 'd2-14', t: 'Classic Football Shirts', n: 'Tienda de camisetas de fútbol, en Spitalfields.', ll: [51.51617, -0.07286], map: 'Classic Football Shirts, London' },
        { id: 'd2-15', t: 'Tower of London', n: 'De pago y cierra pronto en invierno. Si llegáis tarde, vedla por fuera.', tags: ['pago', 'ojo'], ll: [51.50822, -0.07619], map: 'Tower of London' },
        { id: 'd2-16', t: 'Tower Bridge', ll: [51.50552, -0.07537], map: 'Tower Bridge, London' },
        { id: 'd2-17', t: 'Paseo por el río', n: 'Como mínimo hasta el Millennium Bridge.', ll: [51.50989, -0.09851], map: 'Millennium Bridge, London' },
        { id: 'd2-18', t: 'Cenar por ahí', n: 'Si os apetece.', tags: ['comida'], map: false }
      ]
    },
    d3: {
      label: '23', dow: 'Mié', title: 'Día 3', sub: 'Día libre, sin plan de Rober',
      note: { text: 'Último día completo. Elegid de las ideas de abajo o añadid lo vuestro. Las ideas son mías, no de Rober.' },
      stops: []
    },
    d4: {
      label: '24', dow: 'Jue', title: 'Día 4', sub: 'Vuelta por la mañana',
      note: { warn: true, text: 'Es Nochebuena: salid con margen hacia el aeropuerto. Poned la hora del vuelo en la pestaña Info.' },
      stops: [
        { id: 'd4-1', t: 'Desayuno y check-out', map: false },
        { id: 'd4-2', t: 'Repaso de maletas', n: 'Pasaportes, cargadores, billetes y lo que hayáis comprado.', map: false },
        { id: 'd4-3', t: 'Camino al aeropuerto', n: 'Confirmad aeropuerto y trayecto la noche anterior.', map: false }
      ]
    }
  };

  var IDEAS = [
    { id: 'i-bm', t: 'British Museum', n: 'Entrada gratuita. Egipto y la piedra de Rosetta.', tags: ['gratis'], ll: [51.51931, -0.12671], map: 'British Museum, London' },
    { id: 'i-tate', t: 'Tate Modern y South Bank', n: 'Colección permanente gratuita, con el río al lado.', tags: ['gratis'], ll: [51.50743, -0.09934], map: 'Tate Modern, London' },
    { id: 'i-borough', t: 'Borough Market', n: 'Puestos de comida. Mirad el horario del día.', tags: ['comida'], ll: [51.50558, -0.0902], map: 'Borough Market, London' },
    { id: 'i-ww', t: 'Winter Wonderland, Hyde Park', n: 'Mercado y atracciones de Navidad. Comprobad que siguen abiertas el 23.', tags: ['ojo', 'aprox'], ll: [51.50749, -0.16221], approx: true, map: 'Hyde Park Winter Wonderland, London' },
    { id: 'i-greenwich', t: 'Greenwich', n: 'Parque, mercado y vistas de Canary Wharf.', ll: [51.48158, -0.00904], map: 'Greenwich, London' },
    { id: 'i-brick', t: 'Brick Lane y Shoreditch', n: 'Arte callejero y mercadillos.', ll: [51.5218, -0.07171], map: 'Brick Lane, London' },
    { id: 'i-hamleys', t: 'Hamleys', n: 'Juguetería enorme en Regent Street, muy de Navidad.', ll: [51.51289, -0.13995], map: 'Hamleys, Regent Street, London' }
  ];

  return { DAYS: DAYS, IDEAS: IDEAS };
})();
