// frontend/src/pages/app/hr/JobDescriptions.jsx
import React, { useState } from 'react';
import {
  Briefcase,
  Plus,
  Edit2,
  Trash2,
  Copy,
  Download,
  Search,
  Filter,
  Star,
  TrendingUp,
  DollarSign,
  MapPin,
  Clock,
  Users,
  Award,
  Target,
  BookOpen,
  Lightbulb,
  CheckCircle,
  AlertCircle,
  Eye,
  FileText,
  Zap,
  Globe,
  Building
} from 'lucide-react';
import './JobDescriptions.css';

const JobDescriptions = () => {
  const [activeView, setActiveView] = useState('library'); // library, create, templates
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterLevel, setFilterLevel] = useState('all');
  const [showPreview, setShowPreview] = useState(null);
  
  const [jobDescriptions, setJobDescriptions] = useState([
    {
      id: 1,
      title: 'Senior Product Manager',
      department: 'Producto',
      level: 'Senior',
      location: 'Remoto',
      type: 'Tiempo Completo',
      salary: '$80,000 - $120,000',
      status: 'Activa',
      createdAt: '2025-01-15',
      applicants: 24
    },
    {
      id: 2,
      title: 'Full Stack Developer',
      department: 'Tecnología',
      level: 'Mid-Level',
      location: 'Híbrido',
      type: 'Tiempo Completo',
      salary: '$60,000 - $90,000',
      status: 'Activa',
      createdAt: '2025-01-10',
      applicants: 47
    }
  ]);

  const [currentJob, setCurrentJob] = useState({
    // Basic Info
    title: '',
    department: '',
    reportsTo: '',
    level: 'Mid-Level',
    location: 'Remoto',
    type: 'Tiempo Completo',
    
    // Compensation
    salaryMin: '',
    salaryMax: '',
    currency: 'USD',
    benefits: [],
    
    // Job Overview
    overview: '',
    mission: '',
    
    // Key Responsibilities (outcome-based)
    responsibilities: [],
    
    // Requirements
    requiredSkills: [],
    niceToHaveSkills: [],
    experience: '',
    education: '',
    
    // Success Metrics (OKRs)
    successMetrics: [],
    
    // Competencies
    technicalCompetencies: [],
    behavioralCompetencies: [],
    
    // Career Growth
    careerPath: '',
    developmentOpportunities: [],
    
    // Culture & Values
    teamCulture: '',
    companyValues: [],
    
    // Working Conditions
    schedule: '',
    travelRequired: '',
    physicalRequirements: ''
  });

  // Templates pre-configurados
  const jobTemplates = [
    {
      id: 'pm',
      title: 'Product Manager',
      category: 'Producto',
      icon: Target,
      description: 'Lidera el ciclo de vida del producto desde la concepción hasta el lanzamiento',
      level: 'Mid-Senior',
      popularSkills: ['Product Strategy', 'Roadmapping', 'Agile', 'Data Analytics', 'Stakeholder Management']
    },
    {
      id: 'dev',
      title: 'Software Engineer',
      category: 'Tecnología',
      icon: Zap,
      description: 'Diseña, desarrolla y mantiene soluciones de software de alta calidad',
      level: 'Junior-Senior',
      popularSkills: ['JavaScript', 'React', 'Node.js', 'APIs', 'Git', 'Testing']
    },
    {
      id: 'designer',
      title: 'UX/UI Designer',
      category: 'Diseño',
      icon: Star,
      description: 'Crea experiencias digitales intuitivas y visualmente atractivas',
      level: 'Mid-Level',
      popularSkills: ['Figma', 'User Research', 'Prototyping', 'Design Systems', 'Usability Testing']
    },
    {
      id: 'marketing',
      title: 'Marketing Manager',
      category: 'Marketing',
      icon: TrendingUp,
      description: 'Desarrolla y ejecuta estrategias de marketing para impulsar el crecimiento',
      level: 'Mid-Senior',
      popularSkills: ['Digital Marketing', 'SEO/SEM', 'Content Strategy', 'Analytics', 'Campaign Management']
    },
    {
      id: 'sales',
      title: 'Sales Executive',
      category: 'Ventas',
      icon: DollarSign,
      description: 'Genera y cierra oportunidades de negocio con clientes potenciales',
      level: 'Mid-Level',
      popularSkills: ['Prospecting', 'Negotiation', 'CRM', 'Pipeline Management', 'Closing']
    },
    {
      id: 'hr',
      title: 'HR Business Partner',
      category: 'RRHH',
      icon: Users,
      description: 'Socio estratégico de líderes en iniciativas de talento y cultura',
      level: 'Senior',
      popularSkills: ['Talent Management', 'Change Management', 'Performance Management', 'Employee Relations', 'Coaching']
    }
  ];

  // Niveles de seniority
  const seniorityLevels = [
    { value: 'Intern', label: 'Intern/Practicante', yearsExp: '0', description: 'Aprendiendo fundamentos' },
    { value: 'Junior', label: 'Junior', yearsExp: '0-2', description: 'Ejecuta tareas con supervisión' },
    { value: 'Mid-Level', label: 'Mid-Level', yearsExp: '2-5', description: 'Trabaja independientemente' },
    { value: 'Senior', label: 'Senior', yearsExp: '5-8', description: 'Experto y mentor' },
    { value: 'Lead', label: 'Lead/Principal', yearsExp: '8-12', description: 'Lidera iniciativas técnicas' },
    { value: 'Manager', label: 'Manager', yearsExp: '5+', description: 'Gestiona personas y resultados' },
    { value: 'Director', label: 'Director', yearsExp: '10+', description: 'Estrategia departamental' },
    { value: 'VP', label: 'VP/Executive', yearsExp: '15+', description: 'Liderazgo organizacional' }
  ];

  // Framework de competencias (modelo iceberg)
  const competencyFramework = {
    technical: [
      'Expertise en tecnologías específicas',
      'Metodologías y frameworks',
      'Herramientas y sistemas',
      'Certificaciones profesionales',
      'Conocimiento de industria'
    ],
    behavioral: [
      'Comunicación efectiva',
      'Colaboración y trabajo en equipo',
      'Adaptabilidad y aprendizaje continuo',
      'Resolución de problemas',
      'Orientación a resultados',
      'Liderazgo (si aplica)',
      'Inteligencia emocional',
      'Pensamiento crítico'
    ]
  };

  // Best practices tips
  const bestPractices = [
    {
      title: 'Usa lenguaje inclusivo',
      description: 'Evita sesgos de género, edad o background. Usa "ellos/ellas" en lugar de asumir género.',
      icon: Users,
      color: '#3b82f6'
    },
    {
      title: 'Enfócate en resultados (outcomes)',
      description: 'No solo listes tareas. Describe el impacto esperado: "Aumentar retención en 20%" vs "Gestionar clientes".',
      icon: Target,
      color: '#8b5cf6'
    },
    {
      title: 'Sé realista con requisitos',
      description: 'Estudios muestran que mujeres aplican solo si cumplen 100% vs hombres con 60%. No pongas wish lists.',
      icon: AlertCircle,
      color: '#f59e0b'
    },
    {
      title: 'Transparencia salarial',
      description: 'Incluye rango salarial. Aumenta aplicaciones en 30% y mejora diversidad.',
      icon: DollarSign,
      color: '#10b981'
    },
    {
      title: 'Define el éxito',
      description: 'Incluye OKRs o KPIs claros. ¿Cómo medirás si esta persona tiene éxito en 3, 6, 12 meses?',
      icon: Award,
      color: '#ec4899'
    },
    {
      title: 'Vende tu cultura',
      description: 'Los candidatos top evalúan ofertas. Destaca tu EVP (Employee Value Proposition).',
      icon: Star,
      color: '#06b6d4'
    }
  ];

  // Cargar template
  const loadTemplate = (templateId) => {
    const templates = {
      pm: {
        title: 'Product Manager',
        department: 'Producto',
        level: 'Mid-Level',
        overview: 'Buscamos un Product Manager apasionado para liderar el desarrollo de nuestros productos digitales, trabajando estrechamente con equipos de ingeniería, diseño y negocio.',
        mission: 'Definir y ejecutar la visión del producto, asegurando que entregamos valor excepcional a nuestros usuarios mientras alcanzamos objetivos de negocio.',
        responsibilities: [
          'Definir roadmap del producto basado en insights de usuarios, data y estrategia de negocio',
          'Priorizar features usando frameworks como RICE o ICE',
          'Liderar rituales ágiles (planning, retrospectives, demos)',
          'Analizar métricas clave (engagement, retention, NPS) y tomar decisiones data-driven',
          'Comunicar visión del producto a stakeholders ejecutivos'
        ],
        requiredSkills: ['Product Strategy', 'Agile/Scrum', 'SQL', 'A/B Testing', 'Stakeholder Management'],
        niceToHaveSkills: ['Figma', 'Python', 'Product Analytics Tools (Mixpanel, Amplitude)'],
        successMetrics: [
          'Aumentar engagement de usuarios activos en 25% en Q1',
          'Reducir time-to-market de features en 30%',
          'Lograr NPS > 50 en 6 meses',
          'Lanzar exitosamente 2 features major por quarter'
        ]
      },
      dev: {
        title: 'Full Stack Developer',
        department: 'Tecnología',
        level: 'Mid-Level',
        overview: 'Únete a nuestro equipo de ingeniería para construir productos escalables y de alto impacto usando tecnologías modernas.',
        mission: 'Escribir código limpio, testeable y mantenible que resuelva problemas reales de usuarios mientras contribuyes a una cultura de excelencia técnica.',
        responsibilities: [
          'Desarrollar features end-to-end desde backend hasta frontend',
          'Escribir código limpio siguiendo best practices (SOLID, DRY, testing)',
          'Participar en code reviews y mentoría de developers junior',
          'Optimizar performance de aplicaciones (queries, caching, CDN)',
          'Contribuir a decisiones de arquitectura técnica'
        ],
        requiredSkills: ['JavaScript/TypeScript', 'React', 'Node.js', 'PostgreSQL/MongoDB', 'Git', 'REST APIs'],
        niceToHaveSkills: ['Next.js', 'GraphQL', 'Docker', 'AWS/GCP', 'CI/CD'],
        successMetrics: [
          'Entregar features on-time con <5% de bugs post-lanzamiento',
          'Reducir tiempo de carga de páginas en 40%',
          'Completar onboarding técnico en primeros 30 días',
          'Contribuir a 2+ mejoras de arquitectura por quarter'
        ]
      }
    };

    if (templates[templateId]) {
      setCurrentJob({ ...currentJob, ...templates[templateId] });
      setActiveView('create');
    }
  };

  // Generar descripción con AI assistance (simulado)
  const generateWithAI = () => {
    alert('🤖 AI Assistant: Esta funcionalidad generaría automáticamente secciones usando GPT-4, sugiriendo competencias, responsabilidades y requisitos basados en el título del puesto y mejores prácticas del mercado.');
  };

  // Filtrar jobs
  const filteredJobs = jobDescriptions.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = filterDepartment === 'all' || job.department === filterDepartment;
    const matchesLevel = filterLevel === 'all' || job.level === filterLevel;
    return matchesSearch && matchesDepartment && matchesLevel;
  });

  return (
    <div className="job-descriptions">
      {/* Header */}
      <div className="jd-header">
        <div className="header-content">
          <div className="header-icon">
            <Briefcase size={32} />
          </div>
          <div>
            <h1>Descripciones de Puestos</h1>
            <p>Crea job descriptions profesionales que atraigan top talent</p>
          </div>
        </div>
        <div className="header-actions">
          <button 
            className={`view-toggle ${activeView === 'library' ? 'active' : ''}`}
            onClick={() => setActiveView('library')}
          >
            <BookOpen size={18} />
            Biblioteca
          </button>
          <button 
            className={`view-toggle ${activeView === 'templates' ? 'active' : ''}`}
            onClick={() => setActiveView('templates')}
          >
            <FileText size={18} />
            Templates
          </button>
          <button 
            className="action-button primary"
            onClick={() => setActiveView('create')}
          >
            <Plus size={20} />
            Crear Nueva
          </button>
        </div>
      </div>

      {/* Best Practices Banner */}
      <div className="best-practices-banner">
        <div className="banner-icon">
          <Lightbulb size={24} />
        </div>
        <div className="banner-content">
          <h3>💡 Tips para Job Descriptions Efectivas (2025)</h3>
          <div className="tips-grid">
            {bestPractices.map((tip, index) => (
              <div key={index} className="tip-item">
                <tip.icon size={16} style={{ color: tip.color }} />
                <div>
                  <strong>{tip.title}</strong>
                  <p>{tip.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* View: Library */}
      {activeView === 'library' && (
        <div className="library-view">
          {/* Filters */}
          <div className="filters-bar">
            <div className="search-box">
              <Search size={20} />
              <input
                type="text"
                placeholder="Buscar por título o departamento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <Filter size={18} />
              <select value={filterDepartment} onChange={(e) => setFilterDepartment(e.target.value)}>
                <option value="all">Todos los departamentos</option>
                <option value="Producto">Producto</option>
                <option value="Tecnología">Tecnología</option>
                <option value="Diseño">Diseño</option>
                <option value="Marketing">Marketing</option>
                <option value="Ventas">Ventas</option>
                <option value="RRHH">RRHH</option>
              </select>
              <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)}>
                <option value="all">Todos los niveles</option>
                {seniorityLevels.map(level => (
                  <option key={level.value} value={level.value}>{level.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Jobs Grid */}
          <div className="jobs-grid">
            {filteredJobs.map(job => (
              <div key={job.id} className="job-card">
                <div className="job-card-header">
                  <div className="job-title-section">
                    <h3>{job.title}</h3>
                    <div className="job-meta">
                      <span className="meta-badge">{job.department}</span>
                      <span className="meta-badge level">{job.level}</span>
                      <span className="meta-badge status">{job.status}</span>
                    </div>
                  </div>
                  <div className="job-actions">
                    <button className="icon-btn" title="Ver">
                      <Eye size={18} />
                    </button>
                    <button className="icon-btn" title="Editar">
                      <Edit2 size={18} />
                    </button>
                    <button className="icon-btn" title="Duplicar">
                      <Copy size={18} />
                    </button>
                    <button className="icon-btn" title="Descargar PDF">
                      <Download size={18} />
                    </button>
                  </div>
                </div>
                <div className="job-card-body">
                  <div className="job-info-row">
                    <div className="info-item">
                      <MapPin size={16} />
                      <span>{job.location}</span>
                    </div>
                    <div className="info-item">
                      <Clock size={16} />
                      <span>{job.type}</span>
                    </div>
                    <div className="info-item">
                      <DollarSign size={16} />
                      <span>{job.salary}</span>
                    </div>
                  </div>
                  <div className="job-stats">
                    <div className="stat">
                      <Users size={16} />
                      <span>{job.applicants} aplicantes</span>
                    </div>
                    <div className="stat">
                      <Clock size={16} />
                      <span>Creada {new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* View: Templates */}
      {activeView === 'templates' && (
        <div className="templates-view">
          <div className="templates-header">
            <h2>Templates Pre-Configurados</h2>
            <p>Comienza con templates basados en mejores prácticas de empresas líderes</p>
          </div>
          <div className="templates-grid">
            {jobTemplates.map(template => (
              <div key={template.id} className="template-card">
                <div className="template-icon">
                  <template.icon size={32} />
                </div>
                <div className="template-content">
                  <div className="template-header">
                    <h3>{template.title}</h3>
                    <span className="template-category">{template.category}</span>
                  </div>
                  <p className="template-description">{template.description}</p>
                  <div className="template-meta">
                    <span className="level-badge">{template.level}</span>
                    <span className="skills-count">{template.popularSkills.length} skills clave</span>
                  </div>
                  <div className="template-skills">
                    {template.popularSkills.slice(0, 3).map((skill, i) => (
                      <span key={i} className="skill-tag">{skill}</span>
                    ))}
                    {template.popularSkills.length > 3 && (
                      <span className="skill-tag more">+{template.popularSkills.length - 3}</span>
                    )}
                  </div>
                  <button 
                    className="use-template-btn"
                    onClick={() => loadTemplate(template.id)}
                  >
                    <Plus size={18} />
                    Usar Template
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* View: Create/Edit */}
      {activeView === 'create' && (
        <div className="create-view">
          <div className="create-header">
            <h2>{currentJob.title || 'Nueva Descripción de Puesto'}</h2>
            <div className="create-actions">
              <button className="action-button secondary" onClick={generateWithAI}>
                <Zap size={18} />
                AI Assistant
              </button>
              <button className="action-button secondary">
                <Eye size={18} />
                Preview
              </button>
              <button className="action-button primary">
                <Save size={18} />
                Guardar
              </button>
            </div>
          </div>

          <div className="create-form">
            {/* Section 1: Basic Info */}
            <div className="form-section">
              <div className="section-header">
                <div className="section-number">1</div>
                <div>
                  <h3>Información Básica</h3>
                  <p>Define los detalles fundamentales del puesto</p>
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Título del Puesto *</label>
                  <input
                    type="text"
                    value={currentJob.title}
                    onChange={(e) => setCurrentJob({...currentJob, title: e.target.value})}
                    placeholder="Ej: Senior Product Manager"
                  />
                  <span className="field-hint">Usa títulos estándar de la industria para mejor SEO</span>
                </div>
                <div className="form-group">
                  <label>Departamento *</label>
                  <select
                    value={currentJob.department}
                    onChange={(e) => setCurrentJob({...currentJob, department: e.target.value})}
                  >
                    <option value="">Selecciona...</option>
                    <option value="Producto">Producto</option>
                    <option value="Tecnología">Tecnología</option>
                    <option value="Diseño">Diseño</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Ventas">Ventas</option>
                    <option value="RRHH">Recursos Humanos</option>
                    <option value="Finanzas">Finanzas</option>
                    <option value="Operaciones">Operaciones</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Reporta a</label>
                  <input
                    type="text"
                    value={currentJob.reportsTo}
                    onChange={(e) => setCurrentJob({...currentJob, reportsTo: e.target.value})}
                    placeholder="Ej: Director de Producto"
                  />
                </div>
                <div className="form-group">
                  <label>Nivel de Seniority *</label>
                  <select
                    value={currentJob.level}
                    onChange={(e) => setCurrentJob({...currentJob, level: e.target.value})}
                  >
                    {seniorityLevels.map(level => (
                      <option key={level.value} value={level.value}>
                        {level.label} ({level.yearsExp} años)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Ubicación *</label>
                  <select
                    value={currentJob.location}
                    onChange={(e) => setCurrentJob({...currentJob, location: e.target.value})}
                  >
                    <option value="Remoto">100% Remoto</option>
                    <option value="Híbrido">Híbrido</option>
                    <option value="Presencial">Presencial</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Tipo de Contrato *</label>
                  <select
                    value={currentJob.type}
                    onChange={(e) => setCurrentJob({...currentJob, type: e.target.value})}
                  >
                    <option value="Tiempo Completo">Tiempo Completo</option>
                    <option value="Tiempo Parcial">Tiempo Parcial</option>
                    <option value="Contrato">Contrato</option>
                    <option value="Freelance">Freelance</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Compensation */}
            <div className="form-section">
              <div className="section-header">
                <div className="section-number">2</div>
                <div>
                  <h3>Compensación y Beneficios</h3>
                  <p>Transparencia salarial aumenta aplicaciones en 30%</p>
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Salario Mínimo *</label>
                  <input
                    type="number"
                    value={currentJob.salaryMin}
                    onChange={(e) => setCurrentJob({...currentJob, salaryMin: e.target.value})}
                    placeholder="60000"
                  />
                </div>
                <div className="form-group">
                  <label>Salario Máximo *</label>
                  <input
                    type="number"
                    value={currentJob.salaryMax}
                    onChange={(e) => setCurrentJob({...currentJob, salaryMax: e.target.value})}
                    placeholder="90000"
                  />
                </div>
                <div className="form-group">
                  <label>Moneda</label>
                  <select
                    value={currentJob.currency}
                    onChange={(e) => setCurrentJob({...currentJob, currency: e.target.value})}
                  >
                    <option value="USD">USD - Dólar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="CLP">CLP - Peso Chileno</option>
                    <option value="MXN">MXN - Peso Mexicano</option>
                  </select>
                </div>
              </div>
              <div className="benefits-section">
                <label>Beneficios Destacados</label>
                <div className="benefits-grid">
                  {['Seguro Médico', 'Stock Options', 'Trabajo Remoto', '30+ Días Vacaciones', 
                    'Budget de Capacitación', 'Gimnasio', 'Meal Allowance', 'Laptop de Elección'].map(benefit => (
                    <label key={benefit} className="checkbox-label">
                      <input type="checkbox" />
                      <span>{benefit}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Section 3: Overview & Mission */}
            <div className="form-section">
              <div className="section-header">
                <div className="section-number">3</div>
                <div>
                  <h3>Descripción General y Misión</h3>
                  <p>Vende el puesto y tu empresa</p>
                </div>
              </div>
              <div className="form-group full-width">
                <label>Overview del Puesto</label>
                <textarea
                  value={currentJob.overview}
                  onChange={(e) => setCurrentJob({...currentJob, overview: e.target.value})}
                  placeholder="Resumen atractivo de 2-3 líneas que enganche al candidato..."
                  rows={3}
                />
              </div>
              <div className="form-group full-width">
                <label>Misión del Rol (El "Por Qué")</label>
                <textarea
                  value={currentJob.mission}
                  onChange={(e) => setCurrentJob({...currentJob, mission: e.target.value})}
                  placeholder="¿Qué impacto tendrá esta persona? ¿Por qué existe este rol?"
                  rows={3}
                />
              </div>
            </div>

            {/* Section 4: Responsibilities (Outcome-Based) */}
            <div className="form-section">
              <div className="section-header">
                <div className="section-number">4</div>
                <div>
                  <h3>Responsabilidades Clave</h3>
                  <p>Enfócate en resultados, no solo tareas</p>
                </div>
              </div>
              <div className="dynamic-list">
                {currentJob.responsibilities.map((resp, index) => (
                  <div key={index} className="list-item">
                    <input
                      type="text"
                      value={resp}
                      onChange={(e) => {
                        const newResp = [...currentJob.responsibilities];
                        newResp[index] = e.target.value;
                        setCurrentJob({...currentJob, responsibilities: newResp});
                      }}
                      placeholder="Ej: Aumentar retención de usuarios en 25% mediante mejoras de UX"
                    />
                    <button
                      className="icon-btn delete"
                      onClick={() => {
                        const newResp = currentJob.responsibilities.filter((_, i) => i !== index);
                        setCurrentJob({...currentJob, responsibilities: newResp});
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                <button
                  className="add-item-btn"
                  onClick={() => setCurrentJob({
                    ...currentJob,
                    responsibilities: [...currentJob.responsibilities, '']
                  })}
                >
                  <Plus size={18} />
                  Agregar Responsabilidad
                </button>
              </div>
            </div>

            {/* Section 5: Requirements */}
            <div className="form-section">
              <div className="section-header">
                <div className="section-number">5</div>
                <div>
                  <h3>Requisitos y Competencias</h3>
                  <p>Separa "must-have" de "nice-to-have"</p>
                </div>
              </div>
              <div className="requirements-grid">
                <div className="req-column">
                  <h4>✅ Requisitos Esenciales</h4>
                  <div className="skills-input">
                    <input 
                      type="text" 
                      placeholder="Ej: React, Product Strategy..." 
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && e.target.value) {
                          setCurrentJob({
                            ...currentJob,
                            requiredSkills: [...currentJob.requiredSkills, e.target.value]
                          });
                          e.target.value = '';
                        }
                      }}
                    />
                    <div className="skills-tags">
                      {currentJob.requiredSkills.map((skill, i) => (
                        <span key={i} className="skill-tag">
                          {skill}
                          <button onClick={() => {
                            setCurrentJob({
                              ...currentJob,
                              requiredSkills: currentJob.requiredSkills.filter((_, idx) => idx !== i)
                            });
                          }}>×</button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="req-column">
                  <h4>💡 Deseable (Nice-to-Have)</h4>
                  <div className="skills-input">
                    <input 
                      type="text" 
                      placeholder="Ej: Figma, Python..." 
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && e.target.value) {
                          setCurrentJob({
                            ...currentJob,
                            niceToHaveSkills: [...currentJob.niceToHaveSkills, e.target.value]
                          });
                          e.target.value = '';
                        }
                      }}
                    />
                    <div className="skills-tags">
                      {currentJob.niceToHaveSkills.map((skill, i) => (
                        <span key={i} className="skill-tag secondary">
                          {skill}
                          <button onClick={() => {
                            setCurrentJob({
                              ...currentJob,
                              niceToHaveSkills: currentJob.niceToHaveSkills.filter((_, idx) => idx !== i)
                            });
                          }}>×</button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 6: Success Metrics (OKRs) */}
            <div className="form-section">
              <div className="section-header">
                <div className="section-number">6</div>
                <div>
                  <h3>Métricas de Éxito (OKRs)</h3>
                  <p>¿Cómo medirás el éxito en este rol?</p>
                </div>
              </div>
              <div className="dynamic-list">
                {currentJob.successMetrics.map((metric, index) => (
                  <div key={index} className="list-item">
                    <Target size={18} className="item-icon" />
                    <input
                      type="text"
                      value={metric}
                      onChange={(e) => {
                        const newMetrics = [...currentJob.successMetrics];
                        newMetrics[index] = e.target.value;
                        setCurrentJob({...currentJob, successMetrics: newMetrics});
                      }}
                      placeholder="Ej: Aumentar NPS de 45 a 60 en primeros 6 meses"
                    />
                    <button
                      className="icon-btn delete"
                      onClick={() => {
                        const newMetrics = currentJob.successMetrics.filter((_, i) => i !== index);
                        setCurrentJob({...currentJob, successMetrics: newMetrics});
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                <button
                  className="add-item-btn"
                  onClick={() => setCurrentJob({
                    ...currentJob,
                    successMetrics: [...currentJob.successMetrics, '']
                  })}
                >
                  <Plus size={18} />
                  Agregar Métrica
                </button>
              </div>
            </div>

            {/* Save Actions */}
            <div className="form-actions">
              <button className="action-button secondary large" onClick={() => setActiveView('library')}>
                Cancelar
              </button>
              <button className="action-button secondary large">
                <Eye size={20} />
                Vista Previa
              </button>
              <button className="action-button primary large">
                <CheckCircle size={20} />
                Publicar Descripción
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Competency Framework Reference */}
      <div className="competency-reference">
        <div className="reference-header">
          <Award size={24} />
          <h3>Framework de Competencias (Modelo Iceberg)</h3>
        </div>
        <div className="competency-columns">
          <div className="comp-column">
            <h4>🔧 Competencias Técnicas (Visible)</h4>
            <ul>
              {competencyFramework.technical.map((comp, i) => (
                <li key={i}>{comp}</li>
              ))}
            </ul>
          </div>
          <div className="comp-column">
            <h4>💡 Competencias Conductuales (Subyacente)</h4>
            <ul>
              {competencyFramework.behavioral.map((comp, i) => (
                <li key={i}>{comp}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDescriptions;