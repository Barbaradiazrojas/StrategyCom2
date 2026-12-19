export const WINAZ_SAMPLE_PLAN = {
  templateId: 'winaz-sample',
  name: 'Winaz — Ejemplo de plan de negocio',
  companyName: 'Winaz',
  businessType: 'Comercio electrónico de juguetes educativos y servicios de apoyo familiar',
  description: 'Caso de ejemplo basado en el documento Winaz.docx.pdf.',
  status: 'draft',
  strategic: {
    businessModel: {
      valueProposition: [
        'Juguetes educativos orientados a apoyar el aprendizaje y la regulación sensorial.',
        'Espacios de apoyo e intercambio para madres, padres y familias.'
      ],
      customerSegments: [
        'Familias vinculadas al autismo que buscan recursos educativos y apoyo.',
        'Familias con niñas, niños y jóvenes de 4 a 18 años.'
      ],
      channels: ['Comercio electrónico']
    },
    sourceNote: 'Propuesta resumida a partir de la descripción del negocio en el documento.'
  },
  marketing: {
    offer: [
      'Tarjetas educativas, juegos de mesa, kits de regulación sensorial y rompecabezas.',
      'Webinars y sesiones de conversación para madres y padres.'
    ],
    targetLocations: ['Viña del Mar', 'Concón', 'Santiago'],
    ageGroups: ['4–8 años', '9–13 años', '14–18 años']
  },
  operations: {
    documentedOfferings: [
      'Venta online de juguetes y recursos educativos.',
      'Realización de webinars y sesiones de conversación para familias.'
    ],
    processes: 'Producción bajo orden, revisión de materiales, control de calidad, empaquetado y almacenamiento.',
    sourceNote: 'El documento describe procesos, distribución y un cronograma de implementación proyectado.'
  },
  financial: {
    financingMix: { debtPercent: 60, equityPercent: 40 },
    waccPercent: 16.78,
    vanCLP: 26566324,
    tirPercent: 38,
    paybackYears: 3.4,
    sourceNote: 'El documento contiene diferencias entre la narrativa y algunas tablas para VAN/TIR de escenarios. Estas cifras se muestran como referencias reportadas y deben validarse contra el modelo financiero original.'
  },
  hr: {
    staffingByYear: [7, 7, 7, 8, 9],
    firstYearBudgetCLP: 75120000,
    sourceNote: 'El documento presenta una estructura organizacional, cargos y un presupuesto proyectado para cinco años.'
  },
  metadata: {
    sourceDocument: 'Winaz.docx.pdf',
    isSample: true,
    dataLimitations: [
      'Algunos valores y etiquetas de productos no coinciden entre secciones del documento.',
      'Las cifras de mercado y algunos escenarios financieros presentan inconsistencias internas.'
    ]
  }
};
