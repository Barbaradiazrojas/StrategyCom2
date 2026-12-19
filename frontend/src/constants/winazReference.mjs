const strategic = {
  title: 'Modelo y estrategia',
  source: 'pp. 16–19, 61–62',
  items: [
    'Propuesta: juguetes educativos adaptados y apoyo a familias mediante webinars y conversatorios.',
    'Clientes: familias de niños y jóvenes autistas; mercado objetivo en Viña del Mar, Concón y Santiago.',
    'Canales previstos: comercio electrónico, redes sociales, marketplaces y entregas mediante operadores logísticos.',
    'Recursos y socios previstos: especialistas, equipo de producción y ventas, proveedores de materiales y servicios logísticos.'
  ]
};

const canvas = {
  title: 'Business Model Canvas',
  source: 'pp. 16–19',
  items: [
    ...strategic.items,
    'Actividades clave: diseño y fabricación, marketing, atención posventa, gestión de inventario y distribución.',
    'Costos: producción, marketing, logística, personal e investigación. Ingresos: cuatro líneas de productos y dos servicios.'
  ]
};

const swot = {
  title: 'FODA',
  source: 'pp. 55–57',
  items: [
    'Fortalezas identificadas: especialización, colaboración con especialistas, atención personalizada y control de calidad.',
    'Oportunidades: interés por productos especializados, comercio electrónico e inclusión.',
    'Debilidades: dependencia de proveedores y transporte, costos de producción y tamaño del mercado.',
    'Amenazas: incertidumbre económica, inflación, cambios demográficos y costos laborales y ambientales.'
  ]
};

const direction = {
  title: 'Misión, visión y objetivos',
  source: 'pp. 61–62',
  items: [
    'Misión: diseñar y producir juguetes educativos adaptados que apoyen la autonomía y comunicación, en colaboración con especialistas.',
    'Visión: liderar la industria de juguetes educativos adaptados, con atención especializada, innovación e inclusión.',
    'Valores: inclusión, empatía e innovación.',
    'Metas propuestas a cinco años: aumentar ingresos 10% y clientes 15% por año; alcanzar satisfacción de al menos 90%; introducir cuatro productos o mejoras y reducir costos 5% anualmente.'
  ]
};

const marketing = {
  title: 'Marketing y mercado',
  source: 'pp. 66–69, 97',
  items: [
    'Segmento propuesto: familias en Viña del Mar, Concón y Santiago. La encuesta incluye rangos de 4–8, 9–13 y 14–18 años, entre otros.',
    'Oferta: tarjetas, juegos de mesa, puzzles y kits sensoriales; webinars y conversatorios.',
    'Objetivos proyectados: 5.000 seguidores al final del primer año y 77% de fidelización desde el segundo.',
    'Presupuesto reportado: inversión inicial de $3.099.171 y presupuesto del primer año de $7.944.912 CLP.'
  ]
};

const hr = {
  title: 'Recursos humanos',
  source: 'pp. 98–112',
  items: [
    'Dotación proyectada para los cinco años: 7, 7, 7, 8 y 9 personas.',
    'Cargos contemplados incluyen gerencia, operaciones, especialistas, operarios, calidad, marketing y ventas.',
    'Políticas propuestas: reclutamiento, inclusión, capacitación, incentivos y evaluación del ambiente de trabajo.',
    'Presupuesto anual de personal del primer año: $75.120.000 CLP.'
  ]
};

const operations = {
  title: 'Operaciones',
  source: 'pp. 113–124',
  items: [
    'Proceso propuesto: revisar orden y materiales, producir, verificar calidad, empaquetar y almacenar.',
    'Desarrollo de productos: recopilar comentarios y conocimiento especializado, crear prototipos y realizar pruebas.',
    'La planificación contempla fábrica, oficina y bodega, junto con distribución a través de operadores logísticos.',
    'El cronograma original corresponde a 2025 y el presupuesto operativo del primer año reporta $36.930.332 CLP.'
  ]
};

const finance = {
  title: 'Finanzas',
  source: 'pp. 125–167',
  items: [
    'Escenario de financiamiento mixto reportado: 60% deuda y 40% capital propio.',
    'Indicadores reportados: VAN $26.566.324 CLP, TIR 38%, WACC 16,78% y recuperación de 3,4 años.',
    'Son proyecciones históricas del documento, no resultados reales. Existen discrepancias entre tablas y narrativas que requieren validación.'
  ]
};

const routes = {
  '/problem-analysis': strategic, '/canvas-method': canvas,
  '/pestel-analysis': { title: 'PESTEL', source: 'pp. 20–30', items: [
    'El análisis considera factores políticos, económicos, sociales, tecnológicos, ambientales y legales en Chile.',
    'El documento identifica como oportunidades la inclusión y la ley TEA, y como amenaza para los costos la jornada de 40 horas.',
    'Las condiciones y cifras del entorno pertenecen al estudio original y deben actualizarse antes de usarlas.'
  ] },
  '/porter-forces': { title: 'Cinco fuerzas de Porter', source: 'pp. 31–37', items: [
    'El documento reporta atractivo de mercado 4,7 y fuerza 4,3 en su escala de evaluación.',
    'Destaca el poder de proveedores especializados y la rivalidad como factores relevantes; son apreciaciones del estudio original.'
  ] },
  '/swot-analysis': swot,
  '/benchmarking': strategic, '/critical-factors': swot, '/competitive-advantage': swot, '/value-chain': operations,
  '/mission-vision': direction, '/strategic-objectives': direction, '/generic-strategy': direction, '/balanced-scorecard': direction,
  '/marketing-objectives': marketing, '/segmentation': marketing, '/market-research': marketing,
  '/ansoff-matrix': marketing, '/positioning': marketing, '/marketing-mix': marketing,
  '/demand-forecast': marketing, '/marketing-budget': marketing,
  '/hr-objectives': hr, '/organizational-structure': hr, '/hr-policies': hr, '/job-descriptions': hr,
  '/training-plan': hr, '/performance-evaluation': hr, '/hr-budget': hr,
  '/operations-objectives': operations, '/flow-diagram': operations, '/operational-processes': operations,
  '/gantt-chart': operations, '/capacity-resources': operations, '/operations-budget': operations,
  '/quality-control': operations, '/logistics-distribution': operations,
  '/financial-objectives': finance, '/revenue-estimation': finance, '/cash-flow': finance,
  '/risk-analysis': finance, '/initial-investment': finance, '/working-capital': finance,
  '/credit-analysis': finance, '/financed-flow': finance, '/depreciation': finance,
  '/scenario-analysis': finance, '/sensitivity-analysis': finance
};

export function getWinazReference(path, isDemo, plan) {
  if (!isDemo || plan?.templateId !== 'winaz-sample') return null;
  return getWinazReferenceForPath(path);
}

export function getWinazReferenceForPath(path) {
  return routes[path.toLowerCase()] || null;
}
