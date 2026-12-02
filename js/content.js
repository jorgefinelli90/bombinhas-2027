// Contenido escrito a mano: lugares para el mapa, zonas, plan B y recetas.
// Las coordenadas "aprox" son de respaldo; la app las mejora sola buscando cada lugar en OpenStreetMap
// la primera vez que se abre el mapa (y las guarda en el teléfono).
window.PLACES = {
  casa:      { n: "Casa (R. Moldavina 111)", q: "Rua Moldavina, Bombinhas", aprox: [-27.1905, -48.5030], tipo: "casa" },
  mariscal:  { n: "Praia do Mariscal", q: "Praia do Mariscal, Bombinhas", aprox: [-27.1860, -48.4990], tipo: "playa" },
  quatro:    { n: "Praia de Quatro Ilhas", q: "Praia de Quatro Ilhas, Bombinhas", aprox: [-27.1620, -48.4880], tipo: "playa" },
  atalaia:   { n: "Praia de Atalaia", q: "Praia da Atalaia, Bombinhas", aprox: [-27.1700, -48.4920], tipo: "playa" },
  canto:     { n: "Canto Grande (Mar de Dentro)", q: "Canto Grande, Bombinhas", aprox: [-27.2050, -48.5150], tipo: "playa" },
  macaco:    { n: "Morro do Macaco", q: "Morro do Macaco, Bombinhas", aprox: [-27.2150, -48.4990], tipo: "trilha" },
  sepultura: { n: "Praia da Sepultura", q: "Praia da Sepultura, Bombinhas", aprox: [-27.1370, -48.4870], tipo: "playa" },
  lagoinha:  { n: "Praia da Lagoinha", q: "Praia da Lagoinha, Bombinhas", aprox: [-27.1320, -48.4920], tipo: "playa" },
  bombinhas: { n: "Praia de Bombinhas (centro)", q: "Praia de Bombinhas, Bombinhas", aprox: [-27.1370, -48.5100], tipo: "playa" },
  mestre:    { n: "Mestre das Águas", q: "Praia de Bombinhas, Bombinhas", aprox: [-27.1375, -48.5080], tipo: "comida" },
  bombas:    { n: "Praia de Bombas", q: "Praia de Bombas, Bombinhas", aprox: [-27.1400, -48.5250], tipo: "playa" },
  cafe:      { n: "Café e Arte", q: "Rua Siriri, Bombinhas", aprox: [-27.1420, -48.5260], tipo: "comida" },
  galheta:   { n: "Praia da Galheta", q: "Praia da Galheta, Bombinhas", aprox: [-27.1330, -48.5400], tipo: "playa" },
  tainha:    { n: "Praia da Tainha", q: "Praia da Tainha, Bombinhas", aprox: [-27.1500, -48.4800], tipo: "playa" },
  retiro:    { n: "Retiro dos Padres", q: "Praia Retiro dos Padres, Bombinhas", aprox: [-27.1450, -48.4780], tipo: "playa" },
  mirante:   { n: "Museu Charles Darwin / Mirante 360", q: "Museu Charles Darwin, Bombinhas", aprox: [-27.1470, -48.4860], tipo: "mirador" },
  zimbros:   { n: "Zimbros", q: "Praia de Zimbros, Bombinhas", aprox: [-27.2000, -48.5300], tipo: "playa" },
  berro:     { n: "Berro d'Água", q: "Rua Rio Juquiá, Bombinhas", aprox: [-27.2010, -48.5320], tipo: "comida" },
  tatuira:   { n: "Tatuíra Petisqueira", q: "Avenida Professor João José da Cruz, Bombinhas", aprox: [-27.2030, -48.5120], tipo: "comida" },
  vila:      { n: "Vila Rooftop", q: "Rua Merluza, Bombinhas", aprox: [-27.1385, -48.5120], tipo: "comida" },
  comper:    { n: "Comper Bombinhas", q: "Comper, Bombinhas", aprox: [-27.1400, -48.5150], tipo: "super" },
  brisa:     { n: "Súper Brisa do Mar", q: "Avenida Aroeira da Praia, Bombinhas", aprox: [-27.1980, -48.5080], tipo: "super" },
  rodoviaria:{ n: "Rodoviária de Bombinhas", q: "Rodoviária, Bombinhas", aprox: [-27.1420, -48.5180], tipo: "transporte" },
  portobelo: { n: "Porto Belo (muelle)", q: "Porto Belo, Santa Catarina", aprox: [-27.1578, -48.5531], tipo: "transporte" },
  ilha:      { n: "Ilha de Porto Belo", q: "Ilha de Porto Belo", aprox: [-27.1480, -48.5330], tipo: "playa" },
  ritamaria: { n: "Rodoviária Rita Maria (Floripa)", q: "Terminal Rodoviário Rita Maria, Florianópolis", aprox: [-27.5930, -48.5560], tipo: "transporte", floripa: true },
  lagoa:     { n: "Lagoa da Conceição", q: "Lagoa da Conceição, Florianópolis", aprox: [-27.6030, -48.4690], tipo: "playa", floripa: true },
  costalagoa:{ n: "Costa da Lagoa", q: "Costa da Lagoa, Florianópolis", aprox: [-27.5680, -48.4650], tipo: "trilha", floripa: true },
  joaquina:  { n: "Praia da Joaquina", q: "Praia da Joaquina, Florianópolis", aprox: [-27.6290, -48.4490], tipo: "playa", floripa: true },
};

// Qué lugar corresponde a cada actividad (por texto del campo "lugar")
window.PLACE_MATCH = [
  ["R. Moldavina", "casa"], ["Comper", "comper"], ["Brisa do Mar", "brisa"], ["Mestre das Águas", "mestre"],
  ["Café e Arte", "cafe"], ["Tatuíra", "tatuira"], ["Berro d'Água", "berro"], ["Vila Rooftop", "vila"],
  ["Museu Charles Darwin", "mirante"], ["Morro do Macaco", "macaco"], ["Quatro Ilhas", "quatro"], ["Atalaia", "atalaia"],
  ["Mariscal", "mariscal"], ["Sepultura", "sepultura"], ["Lagoinha", "lagoinha"], ["Bombas", "bombas"], ["Galheta", "galheta"],
  ["Retiro dos Padres", "retiro"], ["Tainha", "tainha"], ["Canto Grande", "canto"], ["Rodoviária de Bombinhas", "rodoviaria"],
  ["Costa da Lagoa", "costalagoa"], ["Lagoa da Conceição", "lagoa"], ["Joaquina", "joaquina"], ["Rita Maria", "ritamaria"],
  ["Ilha de Porto Belo", "ilha"], ["Porto Belo", "portobelo"], ["Zimbros", "zimbros"], ["Bombinhas - SC", "bombinhas"],
];

// Zonas para el mapa: centro = lugar, radio en metros
window.ZONES = [
  { tipo: "caminar", at: "bombinhas", r: 600, n: "Centro de Bombinhas", d: "La zona más movida: orla de Praia de Bombinhas, restaurantes, heladerías, farmacias y feria de artesanías a la noche. Buena para caminar de día y de noche." },
  { tipo: "caminar", at: "mariscal", r: 700, n: "Orla de Mariscal", d: "La playa de la casa. Se camina por la arena o por las calles paralelas; kioscos y almacenes cerca." },
  { tipo: "caminar", at: "canto", r: 500, n: "Vila de Canto Grande", d: "Pueblito de pescadores con restaurantes (Tatuíra) y el Mar de Dentro. Lindo al atardecer." },
  { tipo: "caminar", at: "bombas", r: 500, n: "Orla de Bombas", d: "Playa familiar con restaurantes y el Café e Arte. Tranquila para caminar." },
  { tipo: "caminar", at: "portobelo", r: 500, n: "Centro de Porto Belo", d: "Centro histórico chico, iglesia y muelle de las lanchas a la isla." },
  { tipo: "caminar", at: "lagoa", r: 600, n: "Centrinho da Lagoa (Floripa)", d: "Zona peatonal con bares, buffets por kilo y el muelle de los barcos a Costa da Lagoa." },
  { tipo: "evitar", at: "macaco", r: 350, n: "Trilha del Morro do Macaco", d: "Precaución: piedras resbaladizas si llovió. Subir solo de día o al amanecer con linterna, con agua y calzado cerrado." },
  { tipo: "evitar", at: "retiro", r: 300, n: "Bajada a Retiro dos Padres", d: "Precaución: tramo empinado y con piedras. No ir después de lluvia fuerte." },
  { tipo: "evitar", at: "quatro", r: 400, n: "Mar de Quatro Ilhas", d: "Precaución: olas y corrientes. Bañarse cerca de los guardavidas y no meterse lejos." },
  { tipo: "evitar", at: "galheta", r: 350, n: "Galheta (playa salvaje)", d: "Precaución: sin servicios ni guardavidas. Ir con agua, de día y volver antes del atardecer." },
  { tipo: "evitar", line: ["portobelo", "bombinhas"], n: "Ruta SC-412 (Porto Belo – Bombinhas)", d: "Evitar caminarla o ir en bici de noche: tránsito rápido y banquina angosta. Para estos tramos, Uber o bus." },
];

// Plan B
window.PLANB = {
  lluvia: { t: "¿Llueve?", emo: "🌧️", intro: "En febrero suelen ser chaparrones de tarde. Si es un día entero de lluvia, estas son las mejores opciones.", ops: [
    { n: "Balneário Camboriú: Parque Unipraias", d: "Teleférico que cruza el morro hasta Laranjeiras. Con lluvia fina igual se disfruta la vista. Después, caminar la Av. Atlântica.", t: "~45 min en auto", c: "Entrada aprox. R$ 100-150 p/p (confirmar)", tag: ["salida"] },
    { n: "Shopping en Balneário Camboriú o Itapema", d: "Cine, patio de comidas y aire acondicionado. Balneário Shopping tiene cine.", t: "35-45 min en auto", c: "Cine ~R$ 30-40 p/p", tag: ["salida"] },
    { n: "Centro histórico de Porto Belo", d: "Paseo corto por la iglesia y el centro, café y feria. Ideal si llueve a ratos.", t: "~25 min en auto", c: "Gratis", tag: ["corto"] },
    { n: "Museu Charles Darwin", d: "Museo de ciencias naturales en Bombinhas. Entrada gratis; si para de llover, subir al Mirante 360.", t: "15-20 min en auto", c: "Gratis (mirante R$ 10 p/p)", tag: ["corto"] },
    { n: "Día de cocina en casa", d: "Hacer una moqueca o camarão na moranga (ver Recetas) comprando pescado fresco en la pescadería.", t: "En casa", c: "~R$ 120 de ingredientes", tag: ["casa"] },
    { n: "Playa con lluvia fina", d: "Si es llovizna y no hay tormenta eléctrica, Mar de Dentro en Canto Grande queda quieto y casi vacío.", t: "5-10 min", c: "Gratis", tag: ["corto"] },
  ]},
  cansados: { t: "¿Cansados?", emo: "😴", intro: "Días para recargar sin perder la playa.", ops: [
    { n: "Mañana de reposera en Mariscal", d: "Sombrilla, libro y agua de coco. Cero traslados.", t: "5 min a pie", c: "Gratis", tag: ["casa"] },
    { n: "Mar de Dentro", d: "Agua quieta como pileta para flotar. Ideal para piernas cansadas después de una trilha.", t: "5-10 min en auto", c: "Gratis", tag: ["corto"] },
    { n: "Siesta y atardecer", d: "Siesta larga y salir solo para ver el atardecer en Canto Grande.", t: "5-10 min", c: "Gratis", tag: ["corto"] },
    { n: "Merienda tranquila", d: "Café e Arte en Bombas (lun a sáb, 10 a 19 h).", t: "~10 min en auto", c: "R$ 30-60 p/p", tag: ["corto"] },
    { n: "Estiramiento en la playa al amanecer", d: "20 minutos de elongación en la arena antes del calor.", t: "5 min a pie", c: "Gratis", tag: ["casa"] },
  ]},
  calor: { t: "¿Mucho calor?", emo: "🥵", intro: "En febrero puede pasar los 32 °C. Mejor moverse temprano.", ops: [
    { n: "Trilhas solo antes de las 9", d: "Morro do Macaco o Galheta al amanecer y volver antes del mediodía.", t: "Varía", c: "Gratis", tag: ["temprano"] },
    { n: "Snorkel en Sepultura", d: "El agua fresca y la sombra de las piedras ayudan. Llegar antes de las 10.", t: "~15 min en auto", c: "Gratis", tag: ["agua"] },
    { n: "Açaí y siesta", d: "Mediodía adentro con ventilador, açaí o helado, y playa desde las 16.", t: "En casa", c: "~R$ 20-30", tag: ["casa"] },
    { n: "Kayak en Mar de Dentro", d: "Remar con el agua quieta a última hora de la tarde.", t: "5-10 min", c: "~R$ 80 la hora", tag: ["agua"] },
  ]},
  viento: { t: "¿Mar picado o viento sur?", emo: "🌊", intro: "Cuando entra viento sur, el lado abierto se pone bravo. Conviene ir a las playas del lado de la bahía.", ops: [
    { n: "Zimbros", d: "Mira a la bahía de Porto Belo: casi siempre está calma.", t: "~15 min en auto", c: "Gratis", tag: ["calma"] },
    { n: "Mar de Dentro (Canto Grande)", d: "El lado de adentro de Canto Grande, protegido.", t: "5-10 min", c: "Gratis", tag: ["calma"] },
    { n: "Praia de Bombinhas / Lagoinha", d: "Playas del centro, mansas con viento sur.", t: "~15 min en auto", c: "Gratis", tag: ["calma"] },
    { n: "Evitar", d: "Quatro Ilhas y la punta de Mariscal: olas fuertes y corrientes. Mirar siempre la bandera de los guardavidas.", t: "-", c: "-", tag: ["ojo"] },
  ]},
};

window.RECETAS = [
  { id: "moqueca", n: "Moqueca de pescado", emo: "🍲", t: "40 min", p: "2 porciones", d: "El guiso costero clásico, en leche de coco. Va con arroz blanco y farofa.",
    ing: ["500 g de filet de pescado blanco firme", "1 cebolla en rodajas", "2 tomates en rodajas", "1 morrón en tiras", "200 ml de leche de coco", "1 cda de aceite de dendê (o de oliva con pimentón)", "1 limón", "2 dientes de ajo", "Cilantro o perejil", "Sal y pimienta"],
    pasos: ["Marinar el pescado 15 min con limón, ajo picado y sal.", "En una olla ancha, hacer capas: cebolla, tomate, morrón, pescado y otra capa de verduras.", "Volcar la leche de coco y el dendê por encima. Tapar.", "Cocinar a fuego medio 15-20 min sin revolver, moviendo la olla de vez en cuando.", "Terminar con cilantro y servir con arroz."] },
  { id: "pirao", n: "Pirão de pescado", emo: "🥣", t: "20 min", p: "2 porciones", d: "Crema espesa de harina de mandioca hecha con el caldo del pescado. Acompaña la moqueca.",
    ing: ["500 ml de caldo de pescado (o el jugo de la moqueca)", "1/2 taza de harina de mandioca (farinha de mandioca fina)", "1/2 cebolla picada", "1 tomate picado", "Sal"],
    pasos: ["Rehogar cebolla y tomate.", "Agregar el caldo caliente y llevar a hervor.", "Echar la harina en lluvia revolviendo sin parar para que no haga grumos.", "Cocinar 5 min hasta que quede como un puré suave."] },
  { id: "moranga", n: "Camarão na moranga", emo: "🎃", t: "1 h 10", p: "2-3 porciones", d: "Camarones cremosos servidos dentro de un zapallo. Plato de fiesta catarinense.",
    ing: ["1 zapallo cabutiá chico (moranga)", "500 g de camarón limpio", "1 cebolla", "2 tomates", "200 g de requeijão o queso crema", "200 ml de crema de leche", "Ajo, sal y perejil"],
    pasos: ["Cortar la tapa del zapallo, sacar las semillas, envolver en papel aluminio y hornear 40-50 min a 200 °C hasta que esté tierno.", "Saltear ajo, cebolla y tomate; agregar los camarones 2-3 min.", "Sumar la crema y salpimentar.", "Untar el interior del zapallo con requeijão, llenar con los camarones y hornear 10 min más."] },
  { id: "tapioca", n: "Tapioca rellena", emo: "🫓", t: "10 min", p: "2 unidades", d: "Panqueque de almidón de mandioca. Rápido para el desayuno o la cena liviana.",
    ing: ["6 cdas de goma de tapioca hidratada (viene lista en el súper)", "Queso en fetas o rallado", "Tomate, jamón o pollo desmenuzado", "Para dulce: banana, canela y dulce de leche"],
    pasos: ["Calentar una sartén antiadherente sin aceite.", "Tamizar la goma y cubrir el fondo como un panqueque.", "Cuando se pegue (1 min), dar vuelta y rellenar.", "Doblar al medio y servir."] },
  { id: "farofa", n: "Farofa de banana", emo: "🍌", t: "10 min", p: "4 porciones", d: "El acompañamiento crocante que va con todo: pescado, pollo o porotos.",
    ing: ["1 taza de harina de mandioca", "2 bananas en rodajas", "2 cdas de manteca", "1/2 cebolla picada", "Sal y perejil"],
    pasos: ["Dorar la cebolla en la manteca.", "Sumar la banana y dorar un poco.", "Agregar la harina y revolver 3-4 min hasta que tome color.", "Salar y terminar con perejil."] },
  { id: "acai", n: "Bowl de açaí casero", emo: "🫐", t: "5 min", p: "2 bowls", d: "Con pulpa congelada del súper sale mucho más barato que en el kiosco.",
    ing: ["400 g de pulpa de açaí congelada (sin azúcar o con guaraná)", "2 bananas (una congelada)", "Granola", "Frutas: frutilla, mango", "Miel o leche condensada"],
    pasos: ["Licuar el açaí con la banana congelada y un chorrito de agua, lo justo para que gire.", "Servir espeso en bowls.", "Cubrir con granola, fruta y un hilo de miel."] },
  { id: "brigadeiro", n: "Brigadeiro", emo: "🍫", t: "20 min", p: "~20 bocaditos", d: "El dulce brasileño de cumpleaños. Para el último día.",
    ing: ["1 lata de leche condensada", "2 cdas de cacao amargo", "1 cda de manteca", "Granas de chocolate"],
    pasos: ["Cocinar leche condensada, cacao y manteca a fuego bajo revolviendo.", "Cuando se despegue del fondo (10-12 min), apagar.", "Enfriar, hacer bolitas con las manos untadas en manteca.", "Pasarlas por granas."] },
];
