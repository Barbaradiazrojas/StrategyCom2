// frontend/src/pages/app/hr/TrainingPlan.jsx
import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Target,
  Brain,
  TrendingUp,
  Award,
  Zap,
  Users,
  Calendar,
  BookOpen,
  CheckCircle2,
  Clock,
  Star,
  Sparkles,
  ChevronRight,
  ArrowRight,
  BarChart3,
  Trophy,
  Flame,
  Plus,
  Search,
  Filter,
  Download,
  Share2,
  Play
} from 'lucide-react';
import './TrainingPlan.css';

const TrainingPlan = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [wizardStep, setWizardStep] = useState(0);
  const [showWizard, setShowWizard] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [employeeData, setEmployeeData] = useState({
    name: '',
    position: '',
    department: '',
    level: 'intermediate'
  });

  // Datos de ejemplo para métricas
  const trainingMetrics = {
    completionRate: 87,
    activeTrainees: 156,
    coursesCompleted: 892,
    avgScore: 4.6,
    streak: 12,
    totalHours: 2340
  };

  // Skills gap analysis
  const skillsGap = [
    { skill: 'Liderazgo', current: 65, target: 90, priority: 'alta', color: '#ef4444' },
    { skill: 'Data Analytics', current: 45, target: 85, priority: 'alta', color: '#f59e0b' },
    { skill: 'Comunicación', current: 78, target: 95, priority: 'media', color: '#3b82f6' },
    { skill: 'Gestión de Proyectos', current: 70, target: 88, priority: 'media', color: '#8b5cf6' },
    { skill: 'Innovación Digital', current: 55, target: 92, priority: 'alta', color: '#ec4899' }
  ];

  // Cursos recomendados con IA
  const recommendedCourses = [
    {
      id: 1,
      title: 'Liderazgo Transformacional 4.0',
      provider: 'LinkedIn Learning',
      duration: '8 semanas',
      level: 'Avanzado',
      matchScore: 96,
      skills: ['Liderazgo', 'Gestión de Cambio'],
      rating: 4.8,
      students: 12450,
      impact: 'Alto',
      certificate: true,
      aiInsight: 'Cierra tu mayor brecha de habilidades'
    },
    {
      id: 2,
      title: 'Análisis de Datos con Python',
      provider: 'Coursera',
      duration: '6 semanas',
      level: 'Intermedio',
      matchScore: 94,
      skills: ['Data Analytics', 'Python', 'Visualización'],
      rating: 4.9,
      students: 28900,
      impact: 'Alto',
      certificate: true,
      aiInsight: 'Potencia tu perfil técnico'
    },
    {
      id: 3,
      title: 'Design Thinking e Innovación',
      provider: 'Udemy',
      duration: '4 semanas',
      level: 'Intermedio',
      matchScore: 89,
      skills: ['Innovación', 'Creatividad', 'Resolución de Problemas'],
      rating: 4.7,
      students: 8340,
      impact: 'Medio',
      certificate: true,
      aiInsight: 'Desarrolla tu pensamiento creativo'
    }
  ];

  // Learning paths
  const learningPaths = [
    {
      id: 1,
      title: 'Ruta de Liderazgo Ejecutivo',
      duration: '6 meses',
      courses: 8,
      progress: 35,
      level: 'Avanzado',
      badges: 3,
      nextMilestone: 'Certificación en Coaching'
    },
    {
      id: 2,
      title: 'Especialización en Data Science',
      duration: '9 meses',
      courses: 12,
      progress: 18,
      level: 'Intermedio',
      badges: 1,
      nextMilestone: 'Python para Data Analytics'
    }
  ];

  // Gamification data
  const achievements = [
    { id: 1, name: 'Estudiante Estrella', icon: '⭐', unlocked: true, rarity: 'común' },
    { id: 2, name: 'Maratonista del Aprendizaje', icon: '🏃', unlocked: true, rarity: 'raro' },
    { id: 3, name: 'Mentor Certificado', icon: '🎓', unlocked: false, rarity: 'épico' },
    { id: 4, name: 'Innovador del Año', icon: '💡', unlocked: false, rarity: 'legendario' }
  ];

  // Wizard steps
  const wizardSteps = [
    { title: 'Perfil', icon: Users },
    { title: 'Objetivos', icon: Target },
    { title: 'Evaluación', icon: Brain },
    { title: 'Plan Personalizado', icon: Sparkles }
  ];

  // Available skills
  const availableSkills = [
    'Liderazgo', 'Comunicación', 'Data Analytics', 'Python', 'JavaScript',
    'Gestión de Proyectos', 'Marketing Digital', 'Diseño UX/UI', 'Cloud Computing',
    'Inteligencia Artificial', 'Ciberseguridad', 'Agilidad', 'Innovación'
  ];

  const handleSkillToggle = (skill) => {
    setSelectedSkills(prev =>
      prev.includes(skill)
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  const generateAIPlan = () => {
    // Simulación de generación de plan con IA
    console.log('Generando plan personalizado con IA...', { employeeData, selectedSkills });
    setWizardStep(3);
  };

  return (
    <div className="training-plan-container">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <div className="badge-ai">
              <Sparkles size={16} />
              <span>Potenciado con IA</span>
            </div>
            <h1>Plan de Capacitación Inteligente</h1>
            <p>Desarrolla el talento de tu equipo con planes personalizados, análisis predictivo y gamificación</p>
            <div className="hero-actions">
              <button 
                className="btn-primary"
                onClick={() => setShowWizard(true)}
              >
                <Zap size={20} />
                Crear Plan con IA
              </button>
              <button className="btn-secondary">
                <BookOpen size={20} />
                Ver Biblioteca
              </button>
            </div>
          </div>
          <div className="hero-stats">
            <div className="stat-badge">
              <Flame className="stat-icon flame" />
              <div>
                <div className="stat-value">{trainingMetrics.streak}</div>
                <div className="stat-label">Días de racha</div>
              </div>
            </div>
            <div className="stat-badge">
              <Trophy className="stat-icon trophy" />
              <div>
                <div className="stat-value">{achievements.filter(a => a.unlocked).length}</div>
                <div className="stat-label">Logros desbloqueados</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Métricas principales */}
      <div className="metrics-grid">
        <div className="metric-card gradient-blue">
          <div className="metric-icon">
            <Users />
          </div>
          <div className="metric-content">
            <div className="metric-value">{trainingMetrics.activeTrainees}</div>
            <div className="metric-label">Colaboradores Activos</div>
            <div className="metric-trend">
              <TrendingUp size={16} />
              <span>+18% este mes</span>
            </div>
          </div>
        </div>

        <div className="metric-card gradient-purple">
          <div className="metric-icon">
            <CheckCircle2 />
          </div>
          <div className="metric-content">
            <div className="metric-value">{trainingMetrics.completionRate}%</div>
            <div className="metric-label">Tasa de Finalización</div>
            <div className="metric-trend">
              <TrendingUp size={16} />
              <span>+12% este mes</span>
            </div>
          </div>
        </div>

        <div className="metric-card gradient-orange">
          <div className="metric-icon">
            <BookOpen />
          </div>
          <div className="metric-content">
            <div className="metric-value">{trainingMetrics.coursesCompleted}</div>
            <div className="metric-label">Cursos Completados</div>
            <div className="metric-trend">
              <TrendingUp size={16} />
              <span>+24% este mes</span>
            </div>
          </div>
        </div>

        <div className="metric-card gradient-pink">
          <div className="metric-icon">
            <Star />
          </div>
          <div className="metric-content">
            <div className="metric-value">{trainingMetrics.avgScore}</div>
            <div className="metric-label">Calificación Promedio</div>
            <div className="metric-trend">
              <TrendingUp size={16} />
              <span>+0.3 este mes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="tabs-container">
        <button
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <BarChart3 size={18} />
          Panorama General
        </button>
        <button
          className={`tab ${activeTab === 'skills' ? 'active' : ''}`}
          onClick={() => setActiveTab('skills')}
        >
          <Brain size={18} />
          Análisis de Brechas
        </button>
        <button
          className={`tab ${activeTab === 'courses' ? 'active' : ''}`}
          onClick={() => setActiveTab('courses')}
        >
          <GraduationCap size={18} />
          Cursos Recomendados
        </button>
        <button
          className={`tab ${activeTab === 'paths' ? 'active' : ''}`}
          onClick={() => setActiveTab('paths')}
        >
          <Target size={18} />
          Rutas de Aprendizaje
        </button>
        <button
          className={`tab ${activeTab === 'achievements' ? 'active' : ''}`}
          onClick={() => setActiveTab('achievements')}
        >
          <Award size={18} />
          Logros
        </button>
      </div>

      {/* Content Sections */}
      {activeTab === 'overview' && (
        <div className="content-section">
          <div className="section-grid">
            {/* Learning Paths Overview */}
            <div className="card">
              <div className="card-header">
                <h3>
                  <Target size={20} />
                  Rutas de Aprendizaje Activas
                </h3>
                <button className="btn-icon">
                  <Plus size={18} />
                </button>
              </div>
              <div className="learning-paths-list">
                {learningPaths.map(path => (
                  <div key={path.id} className="learning-path-item">
                    <div className="path-info">
                      <h4>{path.title}</h4>
                      <div className="path-meta">
                        <span><Clock size={14} /> {path.duration}</span>
                        <span><BookOpen size={14} /> {path.courses} cursos</span>
                        <span><Award size={14} /> {path.badges} badges</span>
                      </div>
                    </div>
                    <div className="path-progress">
                      <div className="progress-bar">
                        <div 
                          className="progress-fill"
                          style={{ width: `${path.progress}%` }}
                        />
                      </div>
                      <span className="progress-label">{path.progress}%</span>
                    </div>
                    <div className="path-next">
                      <span className="next-label">Próximo:</span>
                      <span className="next-milestone">{path.nextMilestone}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <div className="card-header">
                <h3>
                  <Zap size={20} />
                  Acciones Rápidas
                </h3>
              </div>
              <div className="quick-actions">
                <button className="action-card" onClick={() => setShowWizard(true)}>
                  <div className="action-icon gradient-blue">
                    <Sparkles size={24} />
                  </div>
                  <div className="action-text">
                    <h4>Generar Plan con IA</h4>
                    <p>Análisis automático y recomendaciones</p>
                  </div>
                  <ChevronRight size={20} />
                </button>

                <button className="action-card">
                  <div className="action-icon gradient-purple">
                    <Calendar size={24} />
                  </div>
                  <div className="action-text">
                    <h4>Programar Sesión</h4>
                    <p>Agenda capacitaciones grupales</p>
                  </div>
                  <ChevronRight size={20} />
                </button>

                <button className="action-card">
                  <div className="action-icon gradient-orange">
                    <Users size={24} />
                  </div>
                  <div className="action-text">
                    <h4>Evaluar Equipo</h4>
                    <p>Análisis de competencias colectivas</p>
                  </div>
                  <ChevronRight size={20} />
                </button>

                <button className="action-card">
                  <div className="action-icon gradient-pink">
                    <Download size={24} />
                  </div>
                  <div className="action-text">
                    <h4>Exportar Reporte</h4>
                    <p>Genera informes detallados</p>
                  </div>
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'skills' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <Brain size={20} />
                Análisis de Brechas de Habilidades
              </h3>
              <div className="card-actions">
                <button className="btn-icon">
                  <Filter size={18} />
                </button>
                <button className="btn-icon">
                  <Share2 size={18} />
                </button>
              </div>
            </div>
            <div className="ai-insight-banner">
              <Sparkles size={20} />
              <p>La IA ha identificado 5 áreas prioritarias para desarrollo basándose en tus objetivos de carrera</p>
            </div>
            <div className="skills-gap-list">
              {skillsGap.map((skill, index) => (
                <div key={index} className="skill-gap-item">
                  <div className="skill-header">
                    <div className="skill-title">
                      <h4>{skill.skill}</h4>
                      <span className={`priority-badge priority-${skill.priority}`}>
                        {skill.priority === 'alta' ? '🔥 Alta' : '📊 Media'}
                      </span>
                    </div>
                    <div className="skill-values">
                      <span className="current">{skill.current}%</span>
                      <ArrowRight size={16} />
                      <span className="target">{skill.target}%</span>
                    </div>
                  </div>
                  <div className="skill-progress-container">
                    <div className="skill-progress-bar">
                      <div 
                        className="current-level"
                        style={{ 
                          width: `${skill.current}%`,
                          background: skill.color
                        }}
                      />
                      <div 
                        className="target-indicator"
                        style={{ left: `${skill.target}%` }}
                      />
                    </div>
                  </div>
                  <div className="skill-gap-info">
                    <span>Brecha: {skill.target - skill.current}%</span>
                    <button className="btn-link">
                      Ver cursos recomendados <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'courses' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <GraduationCap size={20} />
                Cursos Recomendados por IA
              </h3>
              <div className="search-filter">
                <div className="search-box">
                  <Search size={18} />
                  <input type="text" placeholder="Buscar cursos..." />
                </div>
                <button className="btn-icon">
                  <Filter size={18} />
                </button>
              </div>
            </div>
            <div className="courses-grid">
              {recommendedCourses.map(course => (
                <div key={course.id} className="course-card">
                  <div className="course-badge">
                    <Sparkles size={14} />
                    <span>{course.matchScore}% Match</span>
                  </div>
                  <div className="course-header">
                    <h4>{course.title}</h4>
                    <p className="course-provider">{course.provider}</p>
                  </div>
                  <div className="ai-insight">
                    <Brain size={16} />
                    <span>{course.aiInsight}</span>
                  </div>
                  <div className="course-meta">
                    <div className="meta-item">
                      <Clock size={14} />
                      <span>{course.duration}</span>
                    </div>
                    <div className="meta-item">
                      <BarChart3 size={14} />
                      <span>{course.level}</span>
                    </div>
                    <div className="meta-item">
                      <Star size={14} className="star-icon" />
                      <span>{course.rating} ({course.students.toLocaleString()})</span>
                    </div>
                  </div>
                  <div className="course-skills">
                    {course.skills.map((skill, idx) => (
                      <span key={idx} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                  <div className="course-footer">
                    <div className="impact-badge impact-alto">
                      <TrendingUp size={14} />
                      <span>Impacto {course.impact}</span>
                    </div>
                    {course.certificate && (
                      <div className="certificate-badge">
                        <Award size={14} />
                        <span>Certificación</span>
                      </div>
                    )}
                  </div>
                  <button className="btn-enroll">
                    <Play size={16} />
                    Iniciar Curso
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'paths' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <Target size={20} />
                Rutas de Aprendizaje Personalizadas
              </h3>
              <button className="btn-primary-small">
                <Plus size={16} />
                Nueva Ruta
              </button>
            </div>
            <div className="paths-grid">
              {learningPaths.map(path => (
                <div key={path.id} className="path-card">
                  <div className="path-card-header">
                    <div className="path-level">{path.level}</div>
                    <div className="path-badges">
                      {[...Array(path.badges)].map((_, i) => (
                        <Award key={i} size={16} className="badge-icon" />
                      ))}
                    </div>
                  </div>
                  <h4>{path.title}</h4>
                  <div className="path-stats">
                    <div className="stat">
                      <Clock size={16} />
                      <span>{path.duration}</span>
                    </div>
                    <div className="stat">
                      <BookOpen size={16} />
                      <span>{path.courses} cursos</span>
                    </div>
                  </div>
                  <div className="path-progress-section">
                    <div className="progress-header">
                      <span>Progreso</span>
                      <span className="progress-percent">{path.progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ width: `${path.progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="next-milestone-box">
                    <span className="milestone-label">Próximo hito:</span>
                    <span className="milestone-text">{path.nextMilestone}</span>
                  </div>
                  <button className="btn-continue">
                    Continuar Ruta
                    <ArrowRight size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'achievements' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <Award size={20} />
                Logros y Gamificación
              </h3>
            </div>
            <div className="achievements-grid">
              {achievements.map(achievement => (
                <div 
                  key={achievement.id} 
                  className={`achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'} rarity-${achievement.rarity}`}
                >
                  <div className="achievement-icon">{achievement.icon}</div>
                  <h4>{achievement.name}</h4>
                  <span className={`rarity-badge ${achievement.rarity}`}>
                    {achievement.rarity}
                  </span>
                  {achievement.unlocked ? (
                    <div className="unlocked-badge">
                      <CheckCircle2 size={16} />
                      Desbloqueado
                    </div>
                  ) : (
                    <div className="locked-badge">🔒 Bloqueado</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Wizard Modal */}
      {showWizard && (
        <div className="modal-overlay" onClick={() => setShowWizard(false)}>
          <div className="wizard-modal" onClick={(e) => e.stopPropagation()}>
            <div className="wizard-header">
              <h2>
                <Sparkles size={24} />
                Crear Plan de Capacitación con IA
              </h2>
              <button className="close-btn" onClick={() => setShowWizard(false)}>×</button>
            </div>

            {/* Steps Indicator */}
            <div className="wizard-steps">
              {wizardSteps.map((step, index) => (
                <div 
                  key={index} 
                  className={`wizard-step ${wizardStep >= index ? 'active' : ''} ${wizardStep === index ? 'current' : ''}`}
                >
                  <div className="step-number">
                    {wizardStep > index ? <CheckCircle2 size={20} /> : <step.icon size={20} />}
                  </div>
                  <span>{step.title}</span>
                </div>
              ))}
            </div>

            {/* Step Content */}
            <div className="wizard-content">
              {wizardStep === 0 && (
                <div className="wizard-step-content">
                  <h3>Información del Colaborador</h3>
                  <div className="form-group">
                    <label>Nombre Completo</label>
                    <input 
                      type="text"
                      value={employeeData.name}
                      onChange={(e) => setEmployeeData({...employeeData, name: e.target.value})}
                      placeholder="Ej: María González"
                    />
                  </div>
                  <div className="form-group">
                    <label>Cargo Actual</label>
                    <input 
                      type="text"
                      value={employeeData.position}
                      onChange={(e) => setEmployeeData({...employeeData, position: e.target.value})}
                      placeholder="Ej: Analista de Marketing"
                    />
                  </div>
                  <div className="form-group">
                    <label>Departamento</label>
                    <select 
                      value={employeeData.department}
                      onChange={(e) => setEmployeeData({...employeeData, department: e.target.value})}
                    >
                      <option value="">Seleccionar...</option>
                      <option value="marketing">Marketing</option>
                      <option value="ventas">Ventas</option>
                      <option value="rrhh">Recursos Humanos</option>
                      <option value="ti">Tecnología</option>
                      <option value="operaciones">Operaciones</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Nivel de Experiencia</label>
                    <div className="radio-group">
                      <label className="radio-option">
                        <input 
                          type="radio" 
                          name="level" 
                          value="junior"
                          checked={employeeData.level === 'junior'}
                          onChange={(e) => setEmployeeData({...employeeData, level: e.target.value})}
                        />
                        <span>Junior</span>
                      </label>
                      <label className="radio-option">
                        <input 
                          type="radio" 
                          name="level" 
                          value="intermediate"
                          checked={employeeData.level === 'intermediate'}
                          onChange={(e) => setEmployeeData({...employeeData, level: e.target.value})}
                        />
                        <span>Intermedio</span>
                      </label>
                      <label className="radio-option">
                        <input 
                          type="radio" 
                          name="level" 
                          value="senior"
                          checked={employeeData.level === 'senior'}
                          onChange={(e) => setEmployeeData({...employeeData, level: e.target.value})}
                        />
                        <span>Senior</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {wizardStep === 1 && (
                <div className="wizard-step-content">
                  <h3>Objetivos de Desarrollo</h3>
                  <p>Selecciona las habilidades que deseas desarrollar</p>
                  <div className="skills-selection">
                    {availableSkills.map(skill => (
                      <button
                        key={skill}
                        className={`skill-chip ${selectedSkills.includes(skill) ? 'selected' : ''}`}
                        onClick={() => handleSkillToggle(skill)}
                      >
                        {skill}
                        {selectedSkills.includes(skill) && <CheckCircle2 size={16} />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="wizard-step-content">
                  <h3>Evaluación de Habilidades</h3>
                  <p>Califica tu nivel actual en las habilidades seleccionadas</p>
                  <div className="skills-assessment">
                    {selectedSkills.map(skill => (
                      <div key={skill} className="assessment-item">
                        <label>{skill}</label>
                        <div className="rating-slider">
                          <input type="range" min="0" max="100" defaultValue="50" />
                          <div className="rating-labels">
                            <span>Principiante</span>
                            <span>Experto</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="wizard-step-content">
                  <div className="success-animation">
                    <Sparkles size={64} className="sparkles-icon" />
                    <h3>¡Plan Generado Exitosamente!</h3>
                    <p>La IA ha creado un plan personalizado basado en tu perfil</p>
                  </div>
                  <div className="plan-summary">
                    <div className="summary-item">
                      <BookOpen size={24} />
                      <div>
                        <strong>8 Cursos</strong>
                        <span>Recomendados para ti</span>
                      </div>
                    </div>
                    <div className="summary-item">
                      <Clock size={24} />
                      <div>
                        <strong>6 Meses</strong>
                        <span>Duración estimada</span>
                      </div>
                    </div>
                    <div className="summary-item">
                      <Award size={24} />
                      <div>
                        <strong>3 Certificaciones</strong>
                        <span>Al completar</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Wizard Actions */}
            <div className="wizard-actions">
              {wizardStep > 0 && wizardStep < 3 && (
                <button 
                  className="btn-secondary"
                  onClick={() => setWizardStep(wizardStep - 1)}
                >
                  Anterior
                </button>
              )}
              {wizardStep < 2 && (
                <button 
                  className="btn-primary"
                  onClick={() => setWizardStep(wizardStep + 1)}
                  disabled={wizardStep === 0 && !employeeData.name}
                >
                  Siguiente
                  <ChevronRight size={20} />
                </button>
              )}
              {wizardStep === 2 && (
                <button 
                  className="btn-primary"
                  onClick={generateAIPlan}
                >
                  <Sparkles size={20} />
                  Generar Plan con IA
                </button>
              )}
              {wizardStep === 3 && (
                <button 
                  className="btn-primary"
                  onClick={() => {
                    setShowWizard(false);
                    setWizardStep(0);
                  }}
                >
                  Ver Mi Plan
                  <ArrowRight size={20} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainingPlan;