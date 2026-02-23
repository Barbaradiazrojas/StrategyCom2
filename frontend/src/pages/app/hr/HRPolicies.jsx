// frontend/src/pages/app/hr/HRPolicies.jsx
import React, { useState } from 'react';
import {
  FileText,
  Users,
  GraduationCap,
  UserPlus,
  CheckCircle,
  Circle,
  Edit2,
  Save,
  Download,
  Plus,
  Info,
  Lightbulb,
  TrendingUp,
  Award,
  Target,
  Clock,
  Mail,
  Search,
  ChevronDown,
  ChevronUp,
  Star,
  BookOpen
} from 'lucide-react';
import './HRPolicies.css';

const HRPolicies = () => {
  const [activeCategory, setActiveCategory] = useState('recruitment');
  const [expandedPolicy, setExpandedPolicy] = useState(null);
  const [editingStep, setEditingStep] = useState(null);
  const [policies, setPolicies] = useState({
    recruitment: {
      name: 'Reclutamiento y Selección',
      icon: UserPlus,
      color: '#3b82f6',
      description: 'Proceso estructurado para atraer, evaluar y seleccionar el mejor talento',
      steps: [
        {
          id: 'r1',
          title: 'Identificación de Necesidades de Personal',
          description: 'Análisis de requerimientos y planificación de contratación',
          details: 'Evaluar las necesidades actuales y futuras de personal basándose en: estrategia empresarial, rotación histórica, expansión planificada y análisis de brechas de competencias.',
          completed: false,
          bestPractices: [
            'Realizar análisis de workforce planning trimestral',
            'Usar data analytics para predecir necesidades futuras',
            'Involucrar a managers en la planificación',
            'Considerar alternativas (reubicación interna, outsourcing)'
          ],
          timeline: '1-2 semanas',
          responsible: 'RRHH + Gerencia de área',
          notes: ''
        },
        {
          id: 'r2',
          title: 'Elaboración de Descripciones de Puestos',
          description: 'Creación de perfiles detallados con competencias requeridas',
          details: 'Definir: responsabilidades, competencias técnicas y blandas, experiencia requerida, KPIs del puesto, estructura de reporte y condiciones laborales.',
          completed: false,
          bestPractices: [
            'Usar framework de competencias (ej: modelo iceberg)',
            'Incluir OKRs específicos del puesto',
            'Definir "deal breakers" vs "nice to have"',
            'Validar con incumbentes actuales si aplica'
          ],
          timeline: '3-5 días',
          responsible: 'RRHH + Manager del área',
          notes: ''
        },
        {
          id: 'r3',
          title: 'Definición de Oferta de Empleo',
          description: 'Estructurar propuesta de valor competitiva (EVP)',
          details: 'Incluir: salario competitivo (benchmarking), beneficios (flexibilidad, desarrollo, wellness), oportunidades de crecimiento y cultura organizacional.',
          completed: false,
          bestPractices: [
            'Realizar benchmarking salarial con plataformas como Glassdoor',
            'Destacar EVP (Employee Value Proposition) único',
            'Ser transparente con rango salarial (trend 2025)',
            'Incluir políticas de trabajo flexible/remoto'
          ],
          timeline: '2-3 días',
          responsible: 'RRHH + Compensaciones',
          notes: ''
        },
        {
          id: 'r4',
          title: 'Difusión de la Oferta Laboral',
          description: 'Publicación estratégica multicanal',
          details: 'Canales: LinkedIn, portales especializados, redes sociales, programa de referidos, job fairs, universidades y headhunters para posiciones senior.',
          completed: false,
          bestPractices: [
            'Usar employer branding en redes sociales',
            'Implementar programa de referidos con incentivos',
            'Optimizar para ATS (Applicant Tracking System)',
            'Usar video marketing para atraer talento joven'
          ],
          timeline: '1 semana de publicación activa',
          responsible: 'RRHH + Marketing',
          notes: ''
        },
        {
          id: 'r5',
          title: 'Recepción y Filtrado de CVs',
          description: 'Análisis inicial y screening de candidatos',
          details: 'Revisar CVs contra requisitos mínimos, usar ATS para filtrado automático, identificar red flags y crear shortlist preliminar.',
          completed: false,
          bestPractices: [
            'Implementar ATS con IA (ej: Workday, Greenhouse)',
            'Responder a TODOS los candidatos (candidate experience)',
            'Usar pruebas técnicas online como primer filtro',
            'Blind screening para reducir sesgos'
          ],
          timeline: '1-2 semanas',
          responsible: 'RRHH',
          notes: ''
        },
        {
          id: 'r6',
          title: 'Selección para Entrevistas',
          description: 'Curación de candidatos finalistas',
          details: 'Aplicar matriz de selección ponderada, validar fit cultural preliminar, verificar disponibilidad y expectativas salariales.',
          completed: false,
          bestPractices: [
            'Mantener shortlist de 3-5 candidatos por posición',
            'Usar scorecard de evaluación estandarizado',
            'Realizar pre-screening telefónico (15-20 min)',
            'Coordinar calendarios eficientemente'
          ],
          timeline: '3-5 días',
          responsible: 'RRHH',
          notes: ''
        },
        {
          id: 'r7',
          title: 'Entrevistas Estructuradas',
          description: 'Evaluación profunda en múltiples etapas',
          details: 'Etapa 1: Entrevista RRHH (fit cultural). Etapa 2: Entrevista técnica (manager). Etapa 3: Entrevista con equipo. Etapa 4: Entrevista final (dirección).',
          completed: false,
          bestPractices: [
            'Usar entrevistas por competencias (STAR method)',
            'Incluir casos prácticos/ejercicios reales',
            'Panel de entrevistadores diversos',
            'Grabar entrevistas (con consentimiento) para análisis'
          ],
          timeline: '1-2 semanas',
          responsible: 'RRHH + Managers + Equipo',
          notes: ''
        },
        {
          id: 'r8',
          title: 'Evaluación Integral de Candidatos',
          description: 'Análisis 360° de finalistas',
          details: 'Consolidar feedback de entrevistas, revisar pruebas técnicas/psicométricas, evaluar fit cultural y potencial de desarrollo.',
          completed: false,
          bestPractices: [
            'Usar matriz de decisión con criterios ponderados',
            'Aplicar pruebas psicométricas validadas (DISC, Big Five)',
            'Realizar assessment center para posiciones clave',
            'Incluir evaluación de soft skills (trabajo en equipo, liderazgo)'
          ],
          timeline: '2-3 días',
          responsible: 'RRHH + Manager',
          notes: ''
        },
        {
          id: 'r9',
          title: 'Verificación de Antecedentes',
          description: 'Due diligence pre-contratación',
          details: 'Verificar: referencias laborales (2-3), títulos académicos, antecedentes penales/crediticios si aplica, y licencias profesionales.',
          completed: false,
          bestPractices: [
            'Usar plataformas especializadas (ej: Certn, Checkr)',
            'Verificar en LinkedIn conexiones y recomendaciones',
            'Llamar a referencias con preguntas estructuradas',
            'Compliance con regulaciones de privacidad (GDPR)'
          ],
          timeline: '3-5 días',
          responsible: 'RRHH',
          notes: ''
        },
        {
          id: 'r10',
          title: 'Oferta de Empleo',
          description: 'Presentación formal de la propuesta',
          details: 'Incluir: carta oferta con detalles de compensación, beneficios, fecha de inicio, condiciones especiales y fecha límite de respuesta.',
          completed: false,
          bestPractices: [
            'Llamada personal antes de enviar oferta escrita',
            'Ser flexible en negociación (hasta 10-15%)',
            'Incluir toda la información en la carta (transparencia)',
            'Dar 3-5 días para decisión'
          ],
          timeline: '1-2 días',
          responsible: 'RRHH + Gerencia',
          notes: ''
        },
        {
          id: 'r11',
          title: 'Integración y Onboarding',
          description: 'Preparación para el primer día',
          details: 'Preparar: documentación legal, setup tecnológico, espacio de trabajo, buddy assignment y agenda del primer día.',
          completed: false,
          bestPractices: [
            'Enviar welcome pack antes del primer día',
            'Pre-boarding: acceso a plataformas y materiales',
            'Preparar al equipo para la llegada del nuevo miembro',
            'Plan de onboarding 30-60-90 días'
          ],
          timeline: '1 semana antes del inicio',
          responsible: 'RRHH + IT + Manager',
          notes: ''
        }
      ]
    },
    induction: {
      name: 'Inducción y Onboarding',
      icon: Users,
      color: '#8b5cf6',
      description: 'Integración efectiva de nuevos empleados a la organización',
      steps: [
        {
          id: 'i1',
          title: 'Bienvenida y Presentación Inicial',
          description: 'Primer contacto y orientación general (Día 1)',
          details: 'Recepción personalizada, entrega de welcome kit, presentación de RRHH, revisión de agenda de inducción y actividades de bienvenida.',
          completed: false,
          bestPractices: [
            'Designar un "buddy" o mentor desde el día 1',
            'Welcome kit físico/digital con branded items',
            'Video de bienvenida del CEO/fundadores',
            'Almuerzo de bienvenida con el equipo'
          ],
          timeline: 'Día 1 - Mañana',
          responsible: 'RRHH + Manager directo',
          notes: ''
        },
        {
          id: 'i2',
          title: 'Tour y Presentación del Equipo',
          description: 'Integración social y conocimiento del espacio',
          details: 'Recorrido por instalaciones, presentación con cada departamento, explicación de espacios comunes y protocolos de seguridad.',
          completed: false,
          bestPractices: [
            'Crear mapa interactivo digital de la oficina',
            'Organizar "coffee chats" con líderes clave',
            'Usar plataforma como Donut para conexiones aleatorias',
            'Presentar organigrama interactivo con fotos'
          ],
          timeline: 'Día 1 - Tarde',
          responsible: 'Buddy + RRHH',
          notes: ''
        },
        {
          id: 'i3',
          title: 'Revisión de Políticas y Cultura',
          description: 'Alineación con valores y normas organizacionales',
          details: 'Manual del empleado, código de conducta, políticas de RRHH, valores y cultura organizacional, canales de comunicación interna.',
          completed: false,
          bestPractices: [
            'Usar videos cortos en lugar de manuales largos',
            'Gamificar el aprendizaje de políticas (quiz interactivo)',
            'Sesión de Q&A con RRHH',
            'Firma digital de políticas y compliance'
          ],
          timeline: 'Semana 1',
          responsible: 'RRHH',
          notes: ''
        },
        {
          id: 'i4',
          title: 'Capacitación en Sistemas y Procesos',
          description: 'Formación técnica y operativa',
          details: 'Acceso a sistemas (email, intranet, ERP, CRM), capacitación en herramientas clave, procesos departamentales y protocolos de comunicación.',
          completed: false,
          bestPractices: [
            'Crear guías visuales y videos tutoriales',
            'Sandbox environment para practicar sin riesgos',
            'Checklist de accesos y permisos',
            'Certificación en sistemas críticos'
          ],
          timeline: 'Primeras 2 semanas',
          responsible: 'IT + Manager + Equipo',
          notes: ''
        },
        {
          id: 'i5',
          title: 'Establecimiento de Objetivos (OKRs)',
          description: 'Definición clara de expectativas y metas',
          details: 'Plan 30-60-90 días, OKRs del primer trimestre, KPIs del puesto, proyectos iniciales y hitos de evaluación.',
          completed: false,
          bestPractices: [
            'Usar framework OKR (Objectives & Key Results)',
            'Quick wins en primeros 30 días para generar confianza',
            'Objetivos SMART alineados con estrategia del área',
            'Revisión semanal de progreso en el primer mes'
          ],
          timeline: 'Primera semana',
          responsible: 'Manager directo',
          notes: ''
        },
        {
          id: 'i6',
          title: 'Seguimiento y Feedback Continuo',
          description: 'Acompañamiento y ajustes progresivos',
          details: 'Check-ins regulares (semanal→quincenal→mensual), encuestas de pulso, sesiones de feedback, ajuste de plan de onboarding.',
          completed: false,
          bestPractices: [
            'One-on-ones semanales en primer mes',
            'Encuesta de experiencia de onboarding (30, 60, 90 días)',
            'Cultura de feedback bidireccional',
            'Celebrar logros y quick wins'
          ],
          timeline: 'Primeros 90 días',
          responsible: 'Manager + RRHH + Buddy',
          notes: ''
        }
      ]
    },
    development: {
      name: 'Desarrollo y Capacitación',
      icon: GraduationCap,
      color: '#10b981',
      description: 'Crecimiento continuo y desarrollo de competencias',
      steps: [
        {
          id: 'd1',
          title: 'Evaluación de Necesidades de Capacitación',
          description: 'Diagnóstico de brechas de competencias',
          details: 'Assessment de habilidades actuales vs requeridas, análisis de evaluaciones de desempeño, identificación de skills críticos futuros, encuestas a empleados.',
          completed: false,
          bestPractices: [
            'Usar skills matrix por departamento',
            'Análisis de tendencias de industria (future skills)',
            'Incluir feedback 360° en la evaluación',
            'Identificar high potentials para desarrollo acelerado'
          ],
          timeline: 'Anual + actualización trimestral',
          responsible: 'RRHH + Managers',
          notes: ''
        },
        {
          id: 'd2',
          title: 'Diseño de Programas de Capacitación',
          description: 'Arquitectura de rutas de aprendizaje',
          details: 'Definir: objetivos de aprendizaje, metodologías (presencial, e-learning, blended), contenidos, duración, instructores/plataformas y medición de impacto.',
          completed: false,
          bestPractices: [
            'Modelo 70-20-10: 70% on-the-job, 20% coaching, 10% formal',
            'Personalizar rutas según rol y nivel',
            'Microlearning para millennials/Gen Z (5-10 min)',
            'Certificaciones reconocidas en la industria'
          ],
          timeline: 'Planificación anual',
          responsible: 'RRHH + Learning & Development',
          notes: ''
        },
        {
          id: 'd3',
          title: 'Implementación de Capacitaciones',
          description: 'Ejecución de programas de formación',
          details: 'Capacitaciones técnicas, soft skills, liderazgo, compliance, certificaciones profesionales, mentorías, job rotation, conferencias.',
          completed: false,
          bestPractices: [
            'Plataformas LMS modernas (Coursera, LinkedIn Learning, Udemy)',
            'Budget individual de capacitación anual',
            'Internal training: expertos internos como instructores',
            'Communities of practice para aprendizaje colaborativo'
          ],
          timeline: 'Continuo',
          responsible: 'RRHH + Proveedores externos',
          notes: ''
        },
        {
          id: 'd4',
          title: 'Sistema de Incentivos y Reconocimiento',
          description: 'Motivación y refuerzo de aprendizaje',
          details: 'Reconocimiento público, certificados de logro, badges digitales, bonos por certificación, promociones basadas en desarrollo.',
          completed: false,
          bestPractices: [
            'Gamificación del aprendizaje (puntos, leaderboards)',
            'Peer recognition platforms (Bonusly, Kudos)',
            'Vincular desarrollo con plan de carrera',
            'Celebrar hitos de aprendizaje públicamente'
          ],
          timeline: 'Continuo',
          responsible: 'RRHH + Managers',
          notes: ''
        },
        {
          id: 'd5',
          title: 'Cultura de Aprendizaje Continuo',
          description: 'Institucionalizar el desarrollo como valor',
          details: 'Tiempo protegido para aprendizaje, comunidades de práctica, sesiones de knowledge sharing, programa de mentorías, biblioteca corporativa.',
          completed: false,
          bestPractices: [
            'Implementar "Learning Fridays" (20% time a la Google)',
            'Lunch & learns semanales',
            'Internal TED talks',
            'Subscription a plataformas de contenido (Audible, Blinkist)',
            'Reembolso de cursos y libros (con aprobación)'
          ],
          timeline: 'Institucionalizado',
          responsible: 'Toda la organización',
          notes: ''
        }
      ]
    }
  });

  // Toggle completado
  const toggleStepComplete = (category, stepId) => {
    setPolicies(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        steps: prev[category].steps.map(step =>
          step.id === stepId ? { ...step, completed: !step.completed } : step
        )
      }
    }));
  };

  // Actualizar notas
  const updateStepNotes = (category, stepId, notes) => {
    setPolicies(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        steps: prev[category].steps.map(step =>
          step.id === stepId ? { ...step, notes } : step
        )
      }
    }));
  };

  // Calcular progreso
  const calculateProgress = (category) => {
    const steps = policies[category].steps;
    const completed = steps.filter(s => s.completed).length;
    return Math.round((completed / steps.length) * 100);
  };

  // Exportar políticas
  const exportPolicies = () => {
    const dataStr = JSON.stringify(policies, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'politicas-rrhh.json';
    link.click();
  };

  const currentPolicy = policies[activeCategory];
  const progress = calculateProgress(activeCategory);

  return (
    <div className="hr-policies">
      {/* Header */}
      <div className="policies-header">
        <div className="header-content">
          <div className="header-icon">
            <FileText size={32} />
          </div>
          <div>
            <h1>Políticas de Recursos Humanos</h1>
            <p>Marco de políticas y procedimientos basados en mejores prácticas 2025</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="action-button secondary" onClick={exportPolicies}>
            <Download size={20} />
            Exportar Políticas
          </button>
          <button className="action-button primary">
            <Save size={20} />
            Guardar Cambios
          </button>
        </div>
      </div>

      {/* Categorías */}
      <div className="categories-grid">
        {Object.entries(policies).map(([key, policy]) => {
          const Icon = policy.icon;
          const categoryProgress = calculateProgress(key);
          const completedSteps = policy.steps.filter(s => s.completed).length;
          
          return (
            <div
              key={key}
              className={`category-card ${activeCategory === key ? 'active' : ''}`}
              onClick={() => setActiveCategory(key)}
              style={{ borderColor: policy.color }}
            >
              <div className="category-header">
                <div className="category-icon" style={{ background: policy.color }}>
                  <Icon size={28} />
                </div>
                <div className="category-info">
                  <h3>{policy.name}</h3>
                  <p>{policy.description}</p>
                </div>
              </div>
              <div className="category-progress">
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ 
                      width: `${categoryProgress}%`,
                      background: policy.color
                    }}
                  />
                </div>
                <div className="progress-info">
                  <span>{completedSteps}/{policy.steps.length} completados</span>
                  <span className="progress-percentage">{categoryProgress}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Policy Steps */}
      <div className="policy-content">
        <div className="policy-content-header">
          <div className="policy-title">
            <currentPolicy.icon size={32} style={{ color: currentPolicy.color }} />
            <div>
              <h2>{currentPolicy.name}</h2>
              <p>{currentPolicy.description}</p>
            </div>
          </div>
          <div className="policy-stats">
            <div className="stat">
              <CheckCircle size={20} style={{ color: currentPolicy.color }} />
              <span>{currentPolicy.steps.filter(s => s.completed).length} Completados</span>
            </div>
            <div className="stat">
              <Circle size={20} />
              <span>{currentPolicy.steps.filter(s => !s.completed).length} Pendientes</span>
            </div>
          </div>
        </div>

        {/* Steps List */}
        <div className="steps-list">
          {currentPolicy.steps.map((step, index) => (
            <div 
              key={step.id}
              className={`step-card ${step.completed ? 'completed' : ''} ${expandedPolicy === step.id ? 'expanded' : ''}`}
            >
              <div className="step-main">
                <div className="step-checkbox">
                  <button
                    className={`checkbox-button ${step.completed ? 'checked' : ''}`}
                    onClick={() => toggleStepComplete(activeCategory, step.id)}
                    style={{ 
                      borderColor: step.completed ? currentPolicy.color : '#e2e8f0',
                      background: step.completed ? currentPolicy.color : 'transparent'
                    }}
                  >
                    {step.completed && <CheckCircle size={20} />}
                  </button>
                </div>
                
                <div className="step-content">
                  <div className="step-header-row">
                    <div className="step-number" style={{ background: currentPolicy.color }}>
                      {index + 1}
                    </div>
                    <div className="step-title-section">
                      <h3>{step.title}</h3>
                      <p className="step-description">{step.description}</p>
                    </div>
                    <button
                      className="expand-button"
                      onClick={() => setExpandedPolicy(expandedPolicy === step.id ? null : step.id)}
                    >
                      {expandedPolicy === step.id ? (
                        <ChevronUp size={20} />
                      ) : (
                        <ChevronDown size={20} />
                      )}
                    </button>
                  </div>

                  {expandedPolicy === step.id && (
                    <div className="step-details">
                      {/* Details */}
                      <div className="detail-section">
                        <h4>
                          <Info size={18} />
                          Descripción Detallada
                        </h4>
                        <p>{step.details}</p>
                      </div>

                      {/* Best Practices */}
                      <div className="detail-section best-practices">
                        <h4>
                          <Star size={18} />
                          Mejores Prácticas 2025
                        </h4>
                        <ul>
                          {step.bestPractices.map((practice, i) => (
                            <li key={i}>
                              <Lightbulb size={16} />
                              {practice}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Meta Info */}
                      <div className="meta-info-grid">
                        <div className="meta-item">
                          <Clock size={16} />
                          <div>
                            <span className="meta-label">Timeline</span>
                            <span className="meta-value">{step.timeline}</span>
                          </div>
                        </div>
                        <div className="meta-item">
                          <Users size={16} />
                          <div>
                            <span className="meta-label">Responsable</span>
                            <span className="meta-value">{step.responsible}</span>
                          </div>
                        </div>
                      </div>

                      {/* Notes */}
                      <div className="notes-section">
                        <h4>
                          <Edit2 size={18} />
                          Notas y Personalizaciones
                        </h4>
                        <textarea
                          value={step.notes}
                          onChange={(e) => updateStepNotes(activeCategory, step.id, e.target.value)}
                          placeholder="Agrega notas específicas para tu organización..."
                          rows={3}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Implementation Guide */}
      <div className="implementation-guide">
        <div className="guide-header">
          <BookOpen size={28} />
          <div>
            <h3>Guía de Implementación</h3>
            <p>Consejos clave para aplicar estas políticas efectivamente</p>
          </div>
        </div>
        
        <div className="guide-tips-grid">
          <div className="tip-card">
            <div className="tip-icon" style={{ background: '#3b82f6' }}>
              <Target size={24} />
            </div>
            <h4>Personalización</h4>
            <p>Adapta cada política a tu cultura y tamaño organizacional. Lo que funciona para Google no necesariamente funciona para tu startup.</p>
          </div>

          <div className="tip-card">
            <div className="tip-icon" style={{ background: '#8b5cf6' }}>
              <TrendingUp size={24} />
            </div>
            <h4>Mejora Continua</h4>
            <p>Revisa y actualiza tus políticas trimestralmente. El mundo laboral evoluciona rápido: trabajo remoto, IA, nuevas generaciones.</p>
          </div>

          <div className="tip-card">
            <div className="tip-icon" style={{ background: '#10b981' }}>
              <Users size={24} />
            </div>
            <h4>Participación</h4>
            <p>Involucra a empleados en el diseño de políticas. Co-creación genera mayor adopción y compromiso.</p>
          </div>

          <div className="tip-card">
            <div className="tip-icon" style={{ background: '#f59e0b' }}>
              <Award size={24} />
            </div>
            <h4>Data-Driven</h4>
            <p>Mide todo: tiempo de contratación, satisfacción de onboarding, ROI de capacitaciones. Usa data para optimizar procesos.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HRPolicies;