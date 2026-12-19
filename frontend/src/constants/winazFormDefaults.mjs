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
