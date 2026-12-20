/* Trip data. `ll` is [lat, lng]; `approx` marks a guess for the area, not the exact door.
   `d` says what the place is, `n` is the practical tip, `m` is the key of its photo in media.js. */
window.LONDRES_DATA = (function () {
  'use strict';

  var DAYS = {
    pre: {
      label: 'Antes', word: true, title: 'Antes de salir', sub: 'Para repasar esta noche',
      note: { warn: true, text: 'Con pasaporte de la UE hace falta la ETA para entrar en Reino Unido. Se pide en la app oficial «UK ETA» o en gov.uk. Suele resolverse en minutos, pero puede tardar hasta 3 días laborables: pedidla hoy.' },
      stops: [
        { id: 'pre-1', t: 'Pasaporte en vigor', n: 'El DNI no vale para entrar en Reino Unido.', map: false },
        { id: 'pre-2', t: 'ETA aprobada', n: 'Autorización electrónica de viaje, una por persona.', tags: ['ojo'], map: false },
        { id: 'pre-3', t: 'Billetes, tarjetas de embarque y check-in', n: 'Haced el check-in online de la vuelta con tiempo: saldréis de madrugada.', map: false },
        { id: 'pre-4', t: 'Pago con tarjeta o móvil', n: 'Bus y metro se pagan sin contacto. Usad siempre la misma tarjeta o dispositivo para que cuente el tope diario.', map: false },
        { id: 'pre-5', t: 'Estado del metro en la app de TfL', n: 'Hubo huelgas de metro anunciadas del 17 al 20 de diciembre, con más en enero y febrero. No he visto ninguna del 21 al 24, pero mirad la app antes de salir cada día.', tags: ['ojo'], map: false },
        { id: 'pre-6', t: 'Datos móviles en Reino Unido', n: 'El mapa y las rutas necesitan internet. Revisad el roaming de vuestra tarifa o una eSIM. Abrid el mapa con wifi esta noche: guarda las zonas que hayáis visto.', tags: ['ojo'], map: false },
        { id: 'pre-7', t: 'Mapa de Londres sin conexión', n: 'Como copia de seguridad, descargad también la zona en Google Maps.', map: false },
        { id: 'pre-8', t: 'Adaptador de enchufe tipo G', map: false },
        { id: 'pre-9', t: 'Batería externa y cargadores', n: 'Con el GPS y el mapa activos, el móvil gasta mucha batería.', map: false },
        { id: 'pre-10', t: 'Ropa de agua y calzado cómodo', n: 'En diciembre hay unos 4–9 °C y llueve a menudo. Anochece sobre las 16:00.', map: false }
      ]
    },
    d1: {
      label: '21', dow: 'Lun', title: 'Lunes', sub: 'Tarde-noche de luces en el centro', cover: 'tbridge', pos: '50% 55%',
      note: { text: 'Llegáis hacia las 19:00, así que esta noche toca paseo, cena y luces de Navidad. Los ángeles de Regent Street y las luces de Covent Garden llevan encendidos desde noviembre. Es un recorrido corto y casi todo en línea: volved pronto, mañana es el día largo.' },
      stops: [
        { id: 'm-01', t: 'Llegada desde Stansted', time: '19:00', d: 'Del aeropuerto al centro en tren y metro.', n: 'Stansted Express hasta Liverpool Street (unos 50 minutos, sale cada 15) y de ahí metro hasta el alojamiento. Se paga con tarjeta sin contacto.', map: false },
        { id: 'm-02', t: 'Covent Garden', m: 'covent', d: 'Antiguo mercado de frutas, hoy con tiendas, artistas callejeros y, en Navidad, un gran árbol y mucha decoración.', n: 'Luces encendidas desde mediados de noviembre.', tags: ['luces'], ll: [51.51198, -0.12274], map: 'Covent Garden, London' },
        { id: 'm-03', t: 'Cena en Chinatown', m: 'chinatown', d: 'El barrio chino de Soho, con farolillos rojos y muchos restaurantes seguidos.', n: 'Está entre Covent Garden y Leicester Square, y lo más cómodo para cenar sin dar vueltas. Cenad pronto.', tags: ['comida', 'luces'], ll: [51.5113, -0.1313], map: 'Chinatown, Gerrard Street, London' },
        { id: 'm-04', t: 'Leicester Square', m: 'leicester', d: 'Plaza peatonal rodeada de cines, tiendas y locales, muy animada de noche.', ll: [51.51043, -0.13015], map: 'Leicester Square, London' },
        { id: 'm-05', t: 'Piccadilly Circus', m: 'piccadilly', d: 'El cruce de las pantallas luminosas gigantes y la fuente con la estatua de Eros.', tags: ['luces'], ll: [51.51014, -0.13394], map: 'Piccadilly Circus, London' },
        { id: 'm-06', t: 'Regent Street', m: 'regent', d: 'Calle curva de tiendas elegantes que en Navidad se cubre de ángeles luminosos.', n: 'Es la decoración más famosa de Londres: mejor de noche.', tags: ['luces'], ll: [51.5125, -0.14], map: 'Regent Street, London' },
        { id: 'm-07', t: 'Carnaby Street', d: 'Calle peatonal de Soho con tiendas independientes y su propia decoración navideña.', n: 'Idea mía: queda a un paso de Regent Street.', tags: ['luces'], ll: [51.5137, -0.1393], map: 'Carnaby Street, London' },
        { id: 'm-08', t: 'Oxford Street', m: 'oxford', d: 'La gran calle comercial de Londres, con más de dos kilómetros de tiendas y luces.', n: 'Las tiendas suelen cerrar sobre las 21:00. Volved andando hacia el este.', tags: ['luces'], ll: [51.51544, -0.14196], map: 'Oxford Street, London' },
        { id: 'm-09', t: 'Vuelta al alojamiento', n: 'Escribid vuestro alojamiento en Info y aquí sale el botón «Al alojamiento».', map: false }
      ]
    },
    d2: {
      label: '22', dow: 'Mar', title: 'Martes', sub: 'South Kensington, Westminster y el río', cover: 'abbey', pos: '50% 40%',
      note: { text: 'Primer día completo, con el plan de Rober. Anochece sobre las 16:00, así que Westminster y el London Eye los veréis ya con luces. El Natural History Museum abre de 10:00 a 17:50 (última entrada 17:30).' },
      stops: [
        { id: 't-01', t: 'Metro a South Kensington', m: 'southken', d: 'Barrio de los museos, con calles de casas victorianas blancas.', n: 'La línea Piccadilly llega directa desde el centro: Covent Garden, Leicester Square y Piccadilly Circus están en ella. Rober proponía el bus 74.', transit: true, ll: [51.49421, -0.17506], map: 'South Kensington Station, London' },
        { id: 't-02', t: 'Comida en Rocca Pronto', time: '13:30', d: 'Sitio para comer que recomienda Rober, a un paso de la estación.', n: '73 Old Brompton Rd, SW7 3JS. Si salís pronto, podéis hacer antes el museo y comer más tarde.', tags: ['comida'], ll: [51.49283, -0.17661], map: 'Rocca Pronto, 73 Old Brompton Rd, London SW7 3JS' },
        { id: 't-03', t: 'Paseo por Exhibition Road', m: 'exhibition', d: 'La calle de los grandes museos de South Kensington: Historia Natural, Ciencia y Victoria and Albert.', ll: [51.4985, -0.1745], map: 'Exhibition Road, London' },
        { id: 't-04', t: 'Natural History Museum', m: 'nhm', d: 'Museo de Historia Natural: el esqueleto de ballena azul del vestíbulo, dinosaurios y minerales.', n: 'Entrada gratuita; las exposiciones temporales son de pago. Abre de 10:00 a 17:50.', tags: ['gratis'], ll: [51.49651, -0.176], map: 'Natural History Museum, London' },
        { id: 't-05', t: 'Harrods', m: 'harrods', d: 'Los grandes almacenes de lujo de Knightsbridge, con salas enormes y mucha decoración navideña.', n: 'Rober recomienda la planta de tecnología.', ll: [51.49921, -0.16299], map: 'Harrods, London' },
        { id: 't-06', t: 'Buckingham Palace', m: 'bp', d: 'La residencia londinense del monarca, con la fuente de la Victoria Memorial delante.', n: 'Se ve por fuera desde las verjas. Andando desde Harrods.', ll: [51.50083, -0.143], map: 'Buckingham Palace, London' },
        { id: 't-07', t: 'St James’s Park', m: 'stjames', d: 'El parque real más antiguo de Londres, con lago, pelícanos y vistas al palacio.', n: 'Cruzadlo hacia Westminster.', ll: [51.50313, -0.13317], map: 'St James\'s Park, London' },
        { id: 't-08', t: 'Westminster Abbey y Big Ben', m: 'abbey', d: 'La abadía donde se corona a los reyes y, junto a ella, el Parlamento con la torre del Big Ben.', n: 'Entrar en la abadía es de pago y cierra a media tarde; por fuera, gratis.', ll: [51.4994, -0.12739], map: 'Westminster Abbey, London' },
        { id: 't-09', t: 'Cruzar Westminster Bridge', m: 'wbridge', d: 'El puente con la mejor vista del Big Ben y del Parlamento.', n: 'Hacia la orilla sur.', ll: [51.50085, -0.12178], map: 'Westminster Bridge, London' },
        { id: 't-10', t: 'London Eye', m: 'eye', d: 'Noria de 135 metros a orillas del Támesis; una vuelta dura unos 30 minutos.', n: 'La entrada es de pago. De noche se ve iluminada desde fuera.', tags: ['pago'], ll: [51.50323, -0.11584], map: 'London Eye, London' },
        { id: 't-11', t: 'Paseo junto al río', m: 'hungerford', d: 'La orilla sur hasta el puente de Hungerford, con dos pasarelas peatonales y vistas a ambos lados.', n: 'Este tramo suele tener el Winter Market y las luces del Southbank Centre.', tags: ['luces'], ll: [51.5061, -0.11999], map: 'Golden Jubilee Bridges, London' },
        { id: 't-12', t: 'Cruzar y subir a Trafalgar Square', m: 'trafalgar', d: 'Plaza con la columna de Nelson y los leones, frente a la National Gallery (gratuita).', n: 'Andando desde las pasarelas.', ll: [51.50742, -0.12836], map: 'Trafalgar Square, London' },
        { id: 't-13', t: 'Cena por la zona', d: 'Soho y Covent Garden quedan a diez minutos andando.', n: 'Si anoche cenasteis en Chinatown, probad alrededor de Seven Dials.', tags: ['comida'], map: false }
      ]
    },
    d3: {
      label: '23', dow: 'Mié', title: 'Miércoles', sub: 'Camden, Notting Hill y la City', cover: 'stpauls', pos: '50% 40%',
      note: { warn: true, text: 'Último día completo y mañana salís de madrugada: cenad pronto, haced las maletas antes de dormir y poned alarma. Anochece sobre las 16:00.' },
      stops: [
        { id: 'w-01', t: 'Camden', m: 'camden', d: 'Barrio alternativo de música, tiendas y puestos callejeros junto al canal.', n: 'Metro o bus. Pulsad «Transporte» para ver la mejor opción desde donde estéis. Rober proponía el bus 27.', transit: true, ll: [51.5394, -0.14156], map: 'Camden Town, London' },
        { id: 'w-02', t: 'Ver Camden', m: 'camdenmkt', d: 'Mercado en antiguos almacenes junto al canal, con comida de todo el mundo.', ll: [51.54238, -0.14719], map: 'Camden Market, London' },
        { id: 'w-03', t: 'Bus a Notting Hill', m: 'nottinghill', d: 'Barrio de casas de colores pastel, famoso por la película de 1999.', n: 'El bus 31 enlaza Camden Town con Notting Hill Gate.', bus: '31', ll: [51.51421, -0.20086], map: 'Notting Hill, London' },
        { id: 'w-04', t: 'Plazita Deli', d: 'Tienda y deli que recomienda Rober.', n: 'Bajad hacia Portobello Road y subid hasta aquí para empezar por este sitio. La ubicación es aproximada: buscad el nombre en Maps.', tags: ['aprox'], ll: [51.5164, -0.2053], approx: true, map: 'Plazita Deli, Notting Hill, London' },
        { id: 'w-05', t: 'Portobello Road', m: 'portobello', d: 'La calle del mercado más famoso de Londres: fruta, ropa y antigüedades.', n: 'El mercado abre de lunes a miércoles de 9:00 a 18:00. Las antigüedades son de viernes y sábado, así que habrá menos puestos.', ll: [51.51609, -0.20512], map: 'Portobello Road, London' },
        { id: 'w-06', t: 'Comida en Honest Burgers', d: 'Cadena londinense de hamburguesas: la comida que propone Rober.', tags: ['comida'], ll: [51.51544, -0.20486], map: 'Honest Burgers, Notting Hill, London' },
        { id: 'w-07', t: 'Galleta en Crème', d: 'Parada de galletas que recomienda Rober.', tags: ['dulce', 'aprox'], ll: [51.515, -0.2047], approx: true, map: 'Crème, Notting Hill, London' },
        { id: 'w-08', t: 'Caminar a Notting Hill Gate', m: 'nhgate', d: 'La calle principal del barrio y entrada a Kensington Gardens.', ll: [51.50893, -0.1962], map: 'Notting Hill Gate Station, London' },
        { id: 'w-09', t: 'Parque hasta Marble Arch', m: 'marble', d: 'Arco de mármol blanco en una esquina de Hyde Park, donde empieza Oxford Street.', n: 'Entrad por la parte de arriba y cruzadlo hasta el final.', ll: [51.51318, -0.15891], map: 'Marble Arch, London' },
        { id: 'w-10', t: 'Oxford Street entera', d: 'Tiendas y luces de Navidad durante más de dos kilómetros.', n: 'De Marble Arch hacia el este, hasta Tottenham Court Road. Si anoche ya la visteis, podéis saltarla.', ll: [51.51765, -0.13142], map: 'Oxford Street, London' },
        { id: 'w-11', t: 'St Paul’s Cathedral', m: 'stpauls', d: 'Catedral de Christopher Wren con una de las cúpulas más grandes del mundo.', n: 'Seguid al este hasta la catedral.', ll: [51.51379, -0.09845], map: 'St Paul\'s Cathedral, London' },
        { id: 'w-12', t: 'Andar hasta la City', m: 'city', d: 'El barrio financiero: rascacielos junto a callejuelas medievales y el Leadenhall Market, una galería victoriana cubierta.', ll: [51.51273, -0.0834], map: 'Leadenhall Market, London' },
        { id: 'w-13', t: 'Sky Garden', m: 'sky', d: 'Jardín y mirador en lo alto del «Walkie Talkie», con vistas panorámicas de toda la ciudad.', n: 'Es gratis pero con reserva en su web. Los walk-in dependen de que haya sitio y en día laborable no se admiten después de las 17:00. Si no hay huecos, saltadlo.', tags: ['gratis', 'ojo'], ll: [51.51127, -0.08354], map: 'Sky Garden, 20 Fenchurch Street, London' },
        { id: 'w-14', t: 'Classic Football Shirts', d: 'Tienda de camisetas de fútbol clásicas, en Spitalfields.', ll: [51.51617, -0.07286], map: 'Classic Football Shirts, London' },
        { id: 'w-15', t: 'Tower of London', m: 'tower', d: 'Fortaleza medieval con las Joyas de la Corona y los guardianes «beefeaters».', n: 'De pago. Las webs no se ponen de acuerdo en la última entrada (entre 15:00 y 16:30): comprobadlo en hrp.org.uk. Si llegáis tarde, vedla por fuera con luces.', tags: ['pago', 'ojo'], ll: [51.50822, -0.07619], map: 'Tower of London' },
        { id: 'w-16', t: 'Tower Bridge', m: 'tbridge', d: 'Puente levadizo victoriano con torres góticas, el símbolo de la ciudad.', ll: [51.50552, -0.07537], map: 'Tower Bridge, London' },
        { id: 'w-17', t: 'Paseo por el río', m: 'mbridge', d: 'Orilla del Támesis hasta el Millennium Bridge, una pasarela peatonal que une St Paul’s con la Tate Modern.', n: 'Como mínimo hasta el Millennium Bridge.', ll: [51.50989, -0.09851], map: 'Millennium Bridge, London' },
        { id: 'w-18', t: 'Cena temprana por ahí', d: 'Mañana salís de madrugada: mejor volver pronto al alojamiento.', tags: ['comida'], map: false }
      ]
    },
    d4: {
      label: '24', dow: 'Jue', title: 'Jueves', sub: 'Madrugada: al aeropuerto', cover: 'eye', pos: '50% 45%',
      note: { warn: true, text: 'Salís sobre las 4:00 y no hay metro a esa hora entre semana (el Night Tube suele funcionar solo viernes y sábados). Decidid y reservad el transporte esta noche o mañana, no a las 4 de la mañana.' },
      stops: [
        { id: 'th-1', t: 'Maletas hechas y alarma puesta', n: 'Dejadlo todo listo el miércoles por la noche.', map: false },
        { id: 'th-2', t: 'Salida del alojamiento', time: '04:00', n: 'Es Nochebuena: el tráfico será mínimo, pero el transporte público, escaso.', map: false },
        { id: 'th-3', t: 'Opción A: taxi o Uber a Luton', d: 'Lo más cómodo a esa hora, entre varias personas sale razonable.', n: 'Reservadlo la noche anterior si podéis. Unos 45–60 minutos sin tráfico.', map: false },
        { id: 'th-4', t: 'Opción B: coach 24 horas', d: 'Green Line 757 y easyBus funcionan las 24 horas hacia Luton desde Victoria.', n: 'La Green Line 757 sale cada hora de madrugada y tarda cerca de 1 h 30 desde Victoria. No he podido confirmar los horarios exactos: miradlos en su web antes.', map: false },
        { id: 'th-5', t: 'Opción C: tren desde St Pancras', d: 'Thameslink hasta Luton Airport Parkway y lanzadera al aeropuerto.', n: 'El horario de madrugada no está claro: una fuente da 04:44 como primer tren. Comprobadlo en National Rail.', map: false },
        { id: 'th-6', t: 'Facturación y seguridad', n: 'Llegad con margen: Londres Luton suele tener colas en seguridad.', map: false }
      ]
    }
  };

  var IDEAS = [
    { id: 'i-ww', t: 'Winter Wonderland, Hyde Park', m: 'ww', d: 'Parque de atracciones y mercadillos navideños en Hyde Park, del 19 de noviembre al 3 de enero.', n: 'Abre hacia las 11:00 y cierra sobre las 22:00 (último acceso 21:30) y no abre el 25. La entrada se reserva por franjas en su web; comprobad el horario del día.', tags: ['luces', 'ojo'], ll: [51.50749, -0.16221], approx: true, map: 'Hyde Park Winter Wonderland, London' },
    { id: 'i-southbank', t: 'Winter Market del Southbank', m: 'southbank', d: 'Casetas de comida y artesanía junto al río, con las instalaciones de luz de Winter Light hasta el 10 de enero.', tags: ['luces'], ll: [51.5055, -0.1169], approx: true, map: 'Southbank Centre, London' },
    { id: 'i-somerset', t: 'Patinaje en Somerset House', m: 'somerset', d: 'Pista de hielo en el patio neoclásico de Somerset House, abierta desde el 11 de noviembre.', n: 'De pago y con franjas horarias.', tags: ['pago'], ll: [51.5107, -0.1174], map: 'Somerset House, London' },
    { id: 'i-bm', t: 'British Museum', m: 'bm', d: 'Uno de los mayores museos del mundo: momias egipcias, la piedra de Rosetta y los mármoles del Partenón.', n: 'Entrada gratuita.', tags: ['gratis'], ll: [51.51931, -0.12671], map: 'British Museum, London' },
    { id: 'i-tate', t: 'Tate Modern', m: 'tate', d: 'Museo de arte moderno en una antigua central eléctrica, con vistas desde su terraza.', n: 'Colección permanente gratuita.', tags: ['gratis'], ll: [51.50743, -0.09934], map: 'Tate Modern, London' },
    { id: 'i-borough', t: 'Borough Market', m: 'borough', d: 'Mercado de comida junto al London Bridge, de los más antiguos de la ciudad.', n: 'Mirad el horario del día.', tags: ['comida'], ll: [51.50558, -0.0902], map: 'Borough Market, London' },
    { id: 'i-hamleys', t: 'Hamleys', m: 'hamleys', d: 'Juguetería enorme en Regent Street, muy de Navidad.', ll: [51.51289, -0.13995], map: 'Hamleys, Regent Street, London' },
    { id: 'i-greenwich', t: 'Greenwich', m: 'greenwich', d: 'Parque, mercado y observatorio, con vistas de Canary Wharf.', n: 'Queda lejos: cuenta casi medio día.', ll: [51.48158, -0.00904], map: 'Greenwich, London' }
  ];

  return { DAYS: DAYS, IDEAS: IDEAS };
})();
