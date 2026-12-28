// Slides de Playas y lugares: cada slide lleva una foto y un dato concreto del lugar.
// k elige la foto (ver js/fotos.js), t es el título, x el texto y l la lista.
window.SLIDES = {
  barra: [
    {
      k: 'es',
      t: 'Cómo es',
      x: 'La playa de un pueblo de pescadores, al lado de la boca del canal. Arena blanca y fina, con bajada suave al agua. Hacia el norte sigue de largo y se convierte en Moçambique.',
    },
    {
      k: 'mar',
      t: 'El mar',
      l: [
        'Más calmo a la derecha, cerca del canal',
        'Olas suaves en el medio: por eso está lleno de escuelas de surf',
        'Más al norte las olas crecen y el fondo cae más rápido',
        'Es mar abierto y el agua es fresca',
      ],
    },
    {
      k: 'hacer',
      t: 'Qué hacer',
      l: [
        'Primera clase de surf: es de las mejores playas para empezar',
        'SUP o kayak en el agua quieta del canal',
        'Trotar hacia Moçambique bien temprano',
      ],
    },
    {
      k: 'llegar',
      t: 'Cómo llegar',
      x: 'Está a 90 metros de la casa, así que se va descalzo. En verano la ruta de acceso se llena: conviene dejar el auto quieto los días de playa acá.',
    },
    {
      k: 'tarde',
      t: 'El mejor momento',
      l: ['A la mañana, para nadar con poca gente', 'Al atardecer, para ver volver los barcos por el canal'],
    },
  ],
  piscinas: [
    {
      k: 'es',
      t: 'Cómo son',
      x: 'Piletas de agua verde y transparente que el mar deja entre las rocas. No hay arena: se apoya la lona en la piedra y se entra desde ahí.',
    },
    {
      k: 'llegar',
      t: 'Cómo llegar',
      l: [
        'Cruzar el puente colgante del canal',
        'Doblar a la izquierda por la Servidão da Prainha hasta el final',
        'Seguir la trilha señalizada: 600 m, unos 15 minutos',
      ],
    },
    {
      k: 'prainha',
      t: 'La Prainha, de paso',
      x: 'Queda justo antes de las rocas. Es una playa chica de agua clara, buena para quedarse si las piletas están con mucha gente.',
    },
    {
      k: 'mar',
      t: 'El agua',
      l: [
        'Con mar calmo se ven peces: llevar máscara',
        'A dos pasos de la roca ya hay unos 3 metros de profundidad',
        'Si no nadan bien, quedarse agarrados cerca de la piedra',
      ],
    },
    {
      k: 'ojo',
      t: 'Cuidado con esto',
      l: [
        'Con viento nordeste el mar se pica en menos de una hora',
        'No hay guardavidas ni sombra',
        'La piedra mojada resbala: calzado que agarre',
        'Preguntar a un pescador cómo está el mar antes de ir',
      ],
    },
  ],
  mocambique: [
    {
      k: 'es',
      t: 'Cómo es',
      x: 'La playa más larga de Florianópolis, de unos 12 km. Está dentro de un parque, sin un solo edificio: arena blanca, restinga y pinos.',
    },
    {
      k: 'mar',
      t: 'El mar',
      l: [
        'Mar abierto, con olas medianas a grandes',
        'El fondo cae de golpe cerca de la orilla',
        'Agua fría',
        'Para nadar tranquilos es mejor la Barra',
      ],
    },
    {
      k: 'hacer',
      t: 'Qué hacer',
      l: [
        'Trotar o caminar al amanecer sobre arena firme',
        'Mirar surf: la playa fue declarada Reserva Nacional de Surf',
        'Buscar un tramo vacío, que siempre hay',
      ],
    },
    {
      k: 'llegar',
      t: 'Cómo llegar',
      x: 'Caminando por la arena desde la Barra, hacia el norte. No hay una separación: la playa cambia de nombre y se va vaciando.',
    },
    {
      k: 'ojo',
      t: 'Qué llevar',
      l: [
        'Agua y comida: no hay kioscos ni baños',
        'Gorra y protector, porque no hay sombra',
        'Calcular la vuelta: se camina lo mismo que a la ida',
      ],
    },
  ],
  mole: [
    {
      k: 'es',
      t: 'Cómo es',
      x: 'Cerca de 1 km de arena gruesa entre dos morros verdes. Es una de las playas con más ambiente de la isla.',
    },
    {
      k: 'mar',
      t: 'El mar',
      l: [
        'Olas fuertes que rompen cerca de la orilla',
        'Se hace hondo muy rápido',
        'Entrar solo frente al puesto de guardavidas',
      ],
    },
    {
      k: 'galheta',
      t: 'La Galheta',
      x: 'Desde la punta izquierda de Mole, mirando al mar, sale una trilha marcada de unos 15 minutos. La Galheta es más tranquila, sin construcciones, y es playa naturista.',
    },
    {
      k: 'hacer',
      t: 'Servicios',
      l: [
        'Bares de playa, baños y alquiler de sillas en Mole',
        'En la Galheta no hay nada: llevar agua y picnic',
        'Estacionamiento pago, caro y peleado en verano',
      ],
    },
    {
      k: 'llegar',
      t: 'Cómo llegar',
      x: 'Está a 15 minutos en bus desde la Barra, y a 10 en auto. En bus se evitan el tránsito y el estacionamiento.',
    },
  ],
  boavista: [
    {
      k: 'es',
      t: 'Cómo es',
      x: 'Una trilha que sube el morro desde el canal y termina en la playa de la Galheta. El premio es la piedra de arriba, con vista a los dos lados.',
    },
    {
      k: 'vista',
      t: 'Qué se ve',
      l: [
        'El canal y el pueblo de la Barra',
        'Los 12 km de Moçambique',
        'La Lagoa da Conceição',
        'La Galheta, del otro lado',
      ],
    },
    {
      k: 'llegar',
      t: 'El camino',
      l: [
        'Cruzar el puente del canal y doblar a la derecha',
        'Seguir los carteles pintados por los pasajes hasta la última casa',
        'El primer tramo es el más empinado',
        'Hasta la Galheta son alrededor de 1 h 30',
      ],
    },
    {
      k: 'ojo',
      t: 'Cuidado con esto',
      l: [
        'Casi todo el camino es al sol',
        'Hay tramos tapados por el monte: ir de día y con mapa bajado',
        'En la bifurcación, el camino de la derecha sube y el otro va a las piscinas',
        'No ir después de lluvia fuerte',
      ],
    },
  ],
  tamar: [
    {
      k: 'es',
      t: 'Qué es',
      x: 'La sede local del proyecto que protege a las tortugas marinas en Brasil. Es chico: se recorre en menos de una hora.',
    },
    {
      k: 'hacer',
      t: 'Qué se ve',
      l: [
        'Varios tanques con tortugas',
        'Una muestra sobre cómo viven y cómo vuelven al mar',
        'Visitas guiadas: preguntar el horario en la entrada',
      ],
    },
    {
      k: 'llegar',
      t: 'Antes de ir',
      l: [
        'Está sobre la misma calle de la casa',
        'Abre de jueves a lunes por la tarde (confirmar)',
        'Una guía publica la entrada a R$ 16, sin fecha: confirmar el precio',
      ],
    },
  ],
  costalagoa: [
    {
      k: 'es',
      t: 'Cómo es',
      x: 'Un pueblo de pescadores en la orilla de la laguna, sin calles para autos. Se llega caminando o en barco.',
    },
    {
      k: 'trilha',
      t: 'La trilha',
      l: [
        'Sale del Canto dos Araçás y lleva unas 2 h 30',
        'Bien marcada y casi toda a la sombra',
        'Pocas subidas fuertes',
        'Se pasa por un camino de piedra antiguo y un caserón colonial',
      ],
    },
    {
      k: 'cachoeira',
      t: 'La cachoeira',
      x: 'Está cerca de los restaurantes. La referencia es el punto 16 del barco. Sirve para refrescarse al terminar la caminata.',
    },
    {
      k: 'comer',
      t: 'Dónde comer',
      l: [
        'Los restaurantes están sobre el agua, con muelle propio',
        'Cabral, en el punto 19: camarón y tainha a la parrilla',
        'Sabor da Costa y Lagoa Azul, en el punto 17',
      ],
    },
    {
      k: 'barco',
      t: 'La vuelta en barco',
      l: [
        'Línea colectiva: R$ 4,25, solo si queda lugar después de los vecinos',
        'Línea turística: R$ 15 por persona',
        'Se paga con Pix, débito o efectivo',
        'Preguntar si para en el muelle que necesitan antes de subir',
      ],
    },
  ],
  lagoa: [
    {
      k: 'es',
      t: 'Cómo es',
      x: 'La laguna grande del medio de la isla, unida al mar por el canal de la Barra. De un lado tiene morros y del otro, dunas.',
    },
    {
      k: 'agua',
      t: 'El agua',
      l: [
        'Mansa y poco profunda en buena parte de la orilla',
        'Muy buena para SUP y kayak, sobre todo temprano',
        'A la tarde suele haber viento, y salen el windsurf y el kitesurf',
      ],
    },
    {
      k: 'hacer',
      t: 'El centrinho',
      l: [
        'Bares, heladerías y buffets por kilo',
        'De acá salen los barcos a la Costa da Lagoa',
        'Es donde conviene hacer la compra grande de súper',
      ],
    },
    {
      k: 'llegar',
      t: 'Cómo llegar',
      x: 'Son 25 minutos en bus desde la Barra, o 20 en auto. En las tardes de playa la ruta se llena: ir temprano o volver de noche.',
    },
  ],
  joaquina: [
    {
      k: 'es',
      t: 'Las dunas',
      x: 'Un campo de dunas claras que va desde la Lagoa hasta la playa. Entrar es gratis y se camina libremente.',
    },
    {
      k: 'sandboard',
      t: 'Sandboard',
      l: [
        'La tabla se alquila al pie de las dunas, sobre la avenida',
        'Entre R$ 35 y R$ 50 la hora (enero de 2026)',
        'Se puede bajar parado o sentado',
        'Con clase: R$ 130 a R$ 150 por persona',
      ],
    },
    {
      k: 'mar',
      t: 'La playa',
      l: [
        'Mar abierto, con olas fuertes y tubulares',
        'Playa de campeonatos de surf',
        'Para bañarse, frente a los guardavidas',
      ],
    },
    {
      k: 'llegar',
      t: 'Cómo llegar',
      x: 'Son 20 minutos en Uber o en auto. El estacionamiento es pago en temporada y los fines de semana de sol se llena: llegar antes de las 9:30.',
    },
    {
      k: 'ojo',
      t: 'El mejor momento',
      l: [
        'Temprano, porque al mediodía la arena quema',
        'A última hora, con luz baja sobre las dunas',
        'Llevar agua, gorra y algo para taparse la cara si hay viento',
      ],
    },
  ],
  centro: [
    {
      k: 'es',
      t: 'Ponte Hercílio Luz',
      x: 'El puente colgante de 1926, símbolo de la ciudad. Se puede cruzar a pie y tiene la mejor vista de las dos bahías.',
    },
    {
      k: 'mercado',
      t: 'Mercado Público',
      x: 'Edificio de 1899 con puestos de pescado, bares y productos de la zona. Lo típico es el pastel de camarón.',
    },
    {
      k: 'plaza',
      t: 'Praça XV y Catedral',
      x: 'La plaza vieja, con una higuera de más de cien años sostenida por puntales. Enfrente están la Catedral y el Palácio Cruz e Sousa.',
    },
    {
      k: 'llegar',
      t: 'Cómo llegar',
      l: [
        'Alrededor de 1 h en bus, con cambio en la terminal de la Lagoa',
        '35 minutos en auto',
        'Ir de día: de noche la zona de la terminal queda vacía',
      ],
    },
  ],
  lagoinha: [
    {
      k: 'es',
      t: 'Cómo es',
      x: 'Poco más de 1 km de arena entre morros, sin calles ni casas. Detrás de la playa hay una laguna de agua dulce.',
    },
    {
      k: 'trilha',
      t: 'La trilha',
      l: [
        'Desde Pântano do Sul: 2,2 km y cerca de 1 hora, casi toda a la sombra',
        'Desde Armação y Matadeiro: casi 6 km por la costa, 2 horas o más',
        'La primera es la más corta y la que conviene',
      ],
    },
    {
      k: 'coroa',
      t: 'Morro da Coroa',
      x: 'Es la foto clásica, con la playa entera abajo. Son unos 30 minutos más de subida empinada desde la arena. La bajada tiene arena suelta y resbala.',
    },
    {
      k: 'mar',
      t: 'El agua',
      l: ['Mar abierto con olas fuertes y corrientes', 'La laguna es la opción tranquila para refrescarse'],
    },
    {
      k: 'ojo',
      t: 'Qué llevar',
      l: [
        '2 litros de agua por persona y comida',
        'Calzado con buen agarre',
        'Mapa bajado: casi no hay señal',
        'En temporada hay barcos desde Pântano do Sul, si el mar deja',
      ],
    },
  ],
  guarda: [
    {
      k: 'es',
      t: 'Cómo es',
      x: 'Un pueblito separado de la playa por el Rio da Madre. El río baja verde y tranquilo en paralelo al mar, con una lengua de arena en el medio.',
    },
    {
      k: 'rio',
      t: 'Cruzar el río',
      l: [
        'Los pescadores cruzan en bote: unos R$ 5 por persona según las guías',
        'Con marea baja hay partes poco profundas; con alta el canal es hondo',
        'Preguntar por la corriente antes de cruzar a pie o nadando',
        'Teléfonos y ropa, mejor en el bote',
      ],
    },
    {
      k: 'urubu',
      t: 'Pedra do Urubu',
      x: 'El mirador, a 130 metros de altura. Son unos 500 metros desde el centro, media hora de subida por el monte. El final es empinado y hay que ayudarse con las manos.',
    },
    {
      k: 'mar',
      t: 'El mar',
      l: ['Olas muy buenas para surf', 'Para bañarse, seguir a los guardavidas', 'Para flotar tranquilos, el río'],
    },
    {
      k: 'mas',
      t: 'Si sobra tiempo',
      l: [
        'Prainha: 1 km por el morro, chica y sin construcciones',
        'Vale da Utopia: 4 km de ida, con subidas y bajadas',
      ],
    },
  ],
  naufragados: [
    {
      k: 'es',
      t: 'Cómo es',
      x: 'La punta sur de la isla: unos 750 metros de arena en una bahía sin autos ni calles, con apenas algunos bares de pescadores.',
    },
    {
      k: 'trilha',
      t: 'La trilha',
      l: [
        'Sale del final de la Caieira da Barra do Sul',
        'Unos 3 km, entre 45 minutos y 1 hora',
        'Fácil, bien marcada y con arroyos en el camino',
      ],
    },
    {
      k: 'faro',
      t: 'El faro',
      x: 'Está en la punta derecha de la playa y es de 1861. Cerca quedan cañones antiguos que miran a la entrada de la bahía.',
    },
    {
      k: 'mar',
      t: 'El mar',
      l: [
        'El lado izquierdo es más calmo y el derecho, de surf',
        'Con viento sur entran olas grandes',
        'No contar con guardavidas: bañarse con cuidado',
      ],
    },
    {
      k: 'ribeirao',
      t: 'Ribeirão da Ilha',
      x: 'A la vuelta, un pueblo de casas azorianas de colores frente a la bahía. Es la zona de los criaderos de ostras.',
    },
  ],
  peri: [
    {
      k: 'es',
      t: 'Cómo es',
      x: 'La laguna de agua dulce más grande de la costa catarinense, de unos 5 km², rodeada de morros con selva.',
    },
    {
      k: 'agua',
      t: 'El agua',
      l: [
        'Dulce, sin olas',
        'Buena para sacarse la sal después de la Lagoinha do Leste',
        'Bañarse en la zona habilitada del parque',
      ],
    },
    {
      k: 'hacer',
      t: 'Las trilhas',
      x: 'El parque tiene tres, que pasan por arroyos y cascadas. Piden hacerlas con guía, así que para este viaje conviene ir solo a bañarse.',
    },
    {
      k: 'llegar',
      t: 'Cómo llegar',
      x: 'Está sobre la ruta del sur, a unos 45 minutos en auto. Queda de paso cuando vuelven de Pântano do Sul.',
    },
  ],
  campeche: [
    {
      k: 'es',
      t: 'Cómo es',
      x: 'Una isla chica frente a la costa este, con arena clara y agua turquesa. Está protegida como patrimonio arqueológico.',
    },
    {
      k: 'agua',
      t: 'El agua',
      l: ['Calma y transparente los días sin viento', 'Muy buena para snorkel cerca de las piedras'],
    },
    {
      k: 'trilha',
      t: 'Trilhas y grabados',
      x: 'Las trilhas se hacen con guía y llegan a grabados hechos en la piedra hace miles de años.',
    },
    {
      k: 'llegar',
      t: 'Reservar',
      l: [
        'Entran 800 personas por día y la reserva es obligatoria',
        'Se paga una tasa de R$ 35 más R$ 6,70 por persona: preguntar si el barco ya la incluye',
        'Los barcos salen entre R$ 200 y R$ 370 por persona',
        'Se puede estar entre las 9 y las 17',
      ],
    },
    {
      k: 'ojo',
      t: 'Antes de ir',
      l: [
        'Se suspende con viento o mar picado: dejar un día de repuesto',
        'Hay dónde comer, pero llevar agua y algo propio',
        'Volver con toda la basura',
      ],
    },
  ],
};
