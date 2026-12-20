const entries = (items) => items.map((text, index) => ({ id: index + 1, text }));

export const WINAZ_CANVAS = {
  keyPartners: entries(['Especialistas en TEA', 'Proveedores de materiales', 'Empresas de logística y plataformas de venta']),
  keyActivities: entries(['Diseño y producción de juguetes', 'Marketing y ventas digitales', 'Atención, webinars y conversatorios', 'Inventario y distribución']),
  keyResources: entries(['Equipo y especialistas', 'Materiales y maquinaria', 'Sitio de comercio electrónico y herramientas de gestión']),
  valueProposition: entries(['Juguetes educativos adaptados que apoyen la autonomía', 'Orientación y espacios de apoyo para familias', 'Calidad, inclusión e innovación']),
  customerRelationships: entries(['Atención personalizada', 'Comunidad, webinars y conversatorios', 'Programas de fidelización']),
  channels: entries(['Tienda online', 'Redes sociales y marketplaces', 'Envíos mediante operadores logísticos']),
  customerSegments: entries(['Familias de niños y jóvenes con TEA en Viña del Mar, Concón y Santiago']),
  costStructure: entries(['Producción y materias primas', 'Personal, marketing, logística e investigación']),
  revenueStreams: entries(['Tarjetas, juegos de mesa, puzzles y kits sensoriales', 'Webinars y conversatorios o suscripciones'])
};

export const WINAZ_MISSION = {
  companyName: 'Winaz',
  whatWeDo: 'Diseñar y producir juguetes educativos adaptados que apoyen la autonomía y la comunicación.',
  howWeDo: 'Colaborando con especialistas en TEA para desarrollar productos inclusivos y funcionales.',
  forWhom: 'Niños y jóvenes con TEA y sus familias.',
  vision: 'Liderar la industria de juguetes educativos adaptados, con atención especializada, innovación, calidad e inclusión.',
  values: ['Inclusión', 'Empatía', 'Innovación', '', '']
};

export const WINAZ_SEGMENTATION = {
  geographic: { pais: 'Chile', ciudad: 'Viña del Mar, Concón y Santiago', comuna: '', clima: '' },
  demographic: { edad: 'Niños y jóvenes de 4 a 18 años y sus familias', profesion: '', trabajo: '' },
  psychographic: {
    estiloVida: '',
    valoresCreencias: 'Inclusión y apoyo al aprendizaje y la autonomía',
    interesesPasatiempos: 'Juguetes educativos adaptados y apoyo familiar'
  },
  behavioral: { tasaUso: '' }
};

export const WINAZ_FINANCIAL_OBJECTIVES = {
  generalObjective: {
    company: 'Winaz',
    financialGoal: 'aumentar los ingresos un 10% anual',
    timeframe: 'los cinco años proyectados',
    description: ''
  },
  specificObjectives: [{
    id: 1,
    especifico: 'Aumentar los ingresos de Winaz.',
    medible: 'Crecimiento de ingresos del 10% anual.',
    alcanzable: 'Mediante la venta de productos educativos y servicios de apoyo.',
    relevante: 'Contribuir al crecimiento financiero proyectado.',
    temporal: 'Anualmente durante los cinco años del estudio.'
  }]
};

export const WINAZ_OPERATIONS_OBJECTIVES = {
  general: 'Generar un plan de operaciones que permita a Winaz liderar las ventas de juguetes educativos para familias de niños con TEA en Viña del Mar, Santiago y Concón al finalizar el quinto año.',
  specific: [
    'Analizar las necesidades de los niños con TEA con un equipo interdisciplinario y proyectar un aumento anual del 20% de participación de mercado.',
    'Desarrollar una cadena de suministro que asegure disponibilidad y entrega oportuna del 85% de los productos.',
    'Facilitar la autonomía del trabajo mediante videotutoriales, indicadores, retroalimentación y capacitación, con una meta del 85%.'
  ]
};

const position = (id, title, department, years, level = 1) => ({
  id, title, department, level, parent: level ? 1 : null,
  year1: years[0], year2: years[1], year3: years[2], year4: years[3], year5: years[4]
});

export const WINAZ_ORGANIZATIONAL_STRUCTURE = {
  structureType: 'hierarchical',
  positions: [
    position(1, 'Gerente General', 'Dirección', [1, 1, 1, 1, 1], 0),
    position(2, 'Jefe de Operaciones y encargado de Bodega', 'Operaciones', [1, 1, 1, 0, 0]),
    position(3, 'Gerente de Operaciones', 'Operaciones', [0, 0, 0, 1, 1]),
    position(4, 'Jefe de Ventas', 'Ventas', [0, 0, 0, 1, 1]),
    position(5, 'Especialista TEA', 'Operaciones', [1, 1, 1, 1, 1]),
    position(6, 'Operarios', 'Operaciones', [1, 1, 1, 1, 2]),
    position(7, 'Asistente de Calidad', 'Calidad', [1, 1, 1, 1, 1]),
    position(8, 'Community Manager', 'Marketing', [1, 1, 1, 1, 1]),
    position(9, 'Asistente de Ventas', 'Ventas', [1, 1, 1, 1, 1])
  ]
};
