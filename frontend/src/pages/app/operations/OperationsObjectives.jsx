// frontend/src/pages/app/operations/OperationsObjectives.jsx
import React, { useState } from 'react';
import {
  Target,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  Clock,
  TrendingUp,
  AlertCircle,
  Award,
  Sparkles,
  Calendar,
  Users,
  BarChart3,
  Zap,
  ChevronRight,
  Star,
  Flag,
  Activity,
  Download,
  Filter,
  Eye,
  Play,
  Pause,
  CheckSquare,
  AlertTriangle
} from 'lucide-react';
import './OperationsObjectives.css';

const OperationsObjectives = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showObjectiveWizard, setShowObjectiveWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [selectedObjective, setSelectedObjective] = useState(null);

  // Objetivo General
  const [generalObjective, setGeneralObjective] = useState({
    description: 'Diseñar un plan operativo que permita a la empresa StrategyCom ser líder en consultoría estratégica al finalizar el quinto año de operación en la región',
    timeframe: '5 años',
    owner: 'Dirección de Operaciones',
    status: 'active',
    progress: 45
  });

  // Objetivos Específicos SMART
  const [specificObjectives, setSpecificObjectives] = useState([
    {
      id: 1,
      title: 'Optimizar procesos operativos',
      description: 'Reducir el tiempo de ciclo operativo en un 30% mediante la implementación de metodología Lean',
      smart: {
        specific: 'Reducir tiempo de ciclo operativo',
        measurable: '30% de reducción',
        achievable: 'Implementación de Lean Six Sigma',
        relevant: 'Aumenta eficiencia y reduce costos',
        timebound: '12 meses'
      },
      category: 'Efficiency',
      priority: 'alta',
      status: 'in-progress',
      progress: 65,
      startDate: '2024-01-15',
      endDate: '2025-01-15',
      owner: 'Gerente de Operaciones',
      team: ['Juan Pérez', 'María González', 'Carlos Ruiz'],
      kpis: [
        { name: 'Tiempo de ciclo', current: 8.5, target: 6, unit: 'días' },
        { name: 'Procesos optimizados', current: 5, target: 8, unit: 'procesos' }
      ],
      milestones: [
        { name: 'Diagnóstico inicial', date: '2024-03-01', completed: true },
        { name: 'Capacitación equipo', date: '2024-06-01', completed: true },
        { name: 'Implementación piloto', date: '2024-09-01', completed: false },
        { name: 'Rollout completo', date: '2024-12-01', completed: false }
      ]
    },
    {
      id: 2,
      title: 'Mejorar calidad de servicio',
      description: 'Alcanzar un NPS (Net Promoter Score) de 75+ en satisfacción del cliente',
      smart: {
        specific: 'Aumentar satisfacción del cliente',
        measurable: 'NPS de 75+',
        achievable: 'Sistema de feedback y mejora continua',
        relevant: 'Crítico para retención y referidos',
        timebound: '18 meses'
      },
      category: 'Quality',
      priority: 'alta',
      status: 'in-progress',
      progress: 42,
      startDate: '2024-02-01',
      endDate: '2025-08-01',
      owner: 'Gerente de Calidad',
      team: ['Ana Martínez', 'Pedro López'],
      kpis: [
        { name: 'NPS actual', current: 58, target: 75, unit: 'puntos' },
        { name: 'Tasa de resolución', current: 78, target: 95, unit: '%' }
      ],
      milestones: [
        { name: 'Sistema de feedback', date: '2024-04-01', completed: true },
        { name: 'Capacitación en servicio', date: '2024-07-01', completed: false },
        { name: 'Certificación ISO', date: '2025-03-01', completed: false }
      ]
    },
    {
      id: 3,
      title: 'Expandir capacidad productiva',
      description: 'Aumentar la capacidad de producción en 50% sin incrementar costos operativos proporcionalmente',
      smart: {
        specific: 'Aumentar capacidad productiva',
        measurable: '50% más de output',
        achievable: 'Automatización y optimización de recursos',
        relevant: 'Soporta crecimiento sin sacrificar márgenes',
        timebound: '24 meses'
      },
      category: 'Growth',
      priority: 'media',
      status: 'planning',
      progress: 15,
      startDate: '2024-06-01',
      endDate: '2026-06-01',
      owner: 'Director de Operaciones',
      team: ['Roberto Sánchez', 'Laura Díaz', 'Miguel Torres'],
      kpis: [
        { name: 'Capacidad actual', current: 100, target: 150, unit: 'unidades/día' },
        { name: 'Costo por unidad', current: 45, target: 42, unit: 'USD' }
      ],
      milestones: [
        { name: 'Análisis de viabilidad', date: '2024-07-01', completed: false },
        { name: 'Inversión en tecnología', date: '2024-12-01', completed: false },
        { name: 'Implementación fase 1', date: '2025-06-01', completed: false }
      ]
    },
    {
      id: 4,
      title: 'Reducir costos operativos',
      description: 'Disminuir los costos operativos en 20% mediante eficiencia energética y renegociación de contratos',
      smart: {
        specific: 'Reducir costos operativos',
        measurable: '20% de reducción',
        achievable: 'Eficiencia energética + renegociación',
        relevant: 'Mejora rentabilidad y competitividad',
        timebound: '15 meses'
      },
      category: 'Cost',
      priority: 'alta',
      status: 'active',
      progress: 55,
      startDate: '2024-03-01',
      endDate: '2025-06-01',
      owner: 'CFO',
      team: ['Sofía Ramírez', 'Diego Castro'],
      kpis: [
        { name: 'Ahorro mensual', current: 12000, target: 20000, unit: 'USD' },
        { name: 'Consumo energético', current: 85, target: 68, unit: 'kWh' }
      ],
      milestones: [
        { name: 'Auditoría energética', date: '2024-05-01', completed: true },
        { name: 'Renegociación contratos', date: '2024-09-01', completed: true },
        { name: 'Implementación mejoras', date: '2025-03-01', completed: false }
      ]
    }
  ]);

  // Categorías de objetivos
  const categories = [
    { id: 'Efficiency', name: 'Eficiencia', color: '#3b82f6', icon: Zap },
    { id: 'Quality', name: 'Calidad', color: '#10b981', icon: Award },
    { id: 'Growth', name: 'Crecimiento', color: '#8b5cf6', icon: TrendingUp },
    { id: 'Cost', name: 'Costos', color: '#f59e0b', icon: BarChart3 }
  ];

  // Calcular métricas del dashboard
  const dashboardMetrics = {
    totalObjectives: specificObjectives.length + 1, // +1 por objetivo general
    activeObjectives: specificObjectives.filter(obj => obj.status === 'active' || obj.status === 'in-progress').length,
    completedObjectives: specificObjectives.filter(obj => obj.status === 'completed').length,
    averageProgress: Math.round(specificObjectives.reduce((sum, obj) => sum + obj.progress, 0) / specificObjectives.length),
    highPriority: specificObjectives.filter(obj => obj.priority === 'alta').length,
    onTrack: specificObjectives.filter(obj => obj.progress >= 50).length
  };

  // Obtener color por categoría
  const getCategoryColor = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.color : '#64748b';
  };

  // Obtener icono por categoría
  const getCategoryIcon = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.icon : Target;
  };

  // Formato de fecha
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Calcular días restantes
  const getDaysRemaining = (endDate) => {
    const end = new Date(endDate);
    const now = new Date();
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return diff;
  };

  // Obtener badge de estado
  const getStatusBadge = (status) => {
    const statusConfig = {
      'planning': { label: 'En Planificación', color: 'blue', icon: Clock },
      'active': { label: 'Activo', color: 'green', icon: Play },
      'in-progress': { label: 'En Progreso', color: 'purple', icon: Activity },
      'completed': { label: 'Completado', color: 'success', icon: CheckCircle2 },
      'paused': { label: 'Pausado', color: 'orange', icon: Pause },
      'at-risk': { label: 'En Riesgo', color: 'red', icon: AlertTriangle }
    };

    const config = statusConfig[status] || statusConfig.planning;
    const Icon = config.icon;

    return (
      <span className={`status-badge status-${config.color}`}>
        <Icon size={14} />
        {config.label}
      </span>
    );
  };

  // Obtener badge de prioridad
  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      'alta': { label: 'Alta', color: 'red' },
      'media': { label: 'Media', color: 'orange' },
      'baja': { label: 'Baja', color: 'blue' }
    };

    const config = priorityConfig[priority] || priorityConfig.media;

    return (
      <span className={`priority-badge priority-${config.color}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="operations-objectives-container">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <div className="badge-smart">
              <Sparkles size={16} />
              <span>Objetivos SMART</span>
            </div>
            <h1>Objetivos de Operaciones</h1>
            <p>
              Define, monitorea y alcanza objetivos operacionales con metodología SMART
              (Específico, Medible, Alcanzable, Relevante, Temporal)
            </p>
            <div className="hero-actions">
              <button className="btn-primary" onClick={() => setShowObjectiveWizard(true)}>
                <Plus size={20} />
                Crear Objetivo
              </button>
              <button className="btn-secondary">
                <Download size={20} />
                Exportar Plan
              </button>
            </div>
          </div>
          <div className="hero-stats">
            <div className="stat-circle">
              <div className="circle-chart">
                <svg viewBox="0 0 36 36" className="circular-chart">
                  <path
                    className="circle-bg"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="circle"
                    strokeDasharray={`${dashboardMetrics.averageProgress}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <text x="18" y="20.35" className="percentage">
                    {dashboardMetrics.averageProgress}%
                  </text>
                </svg>
              </div>
              <span className="stat-label">Progreso Promedio</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card gradient-blue">
          <div className="kpi-icon">
            <Target />
          </div>
          <div className="kpi-content">
            <div className="kpi-value">{dashboardMetrics.totalObjectives}</div>
            <div className="kpi-label">Objetivos Totales</div>
            <div className="kpi-detail">
              {dashboardMetrics.activeObjectives} activos
            </div>
          </div>
        </div>

        <div className="kpi-card gradient-green">
          <div className="kpi-icon">
            <CheckCircle2 />
          </div>
          <div className="kpi-content">
            <div className="kpi-value">{dashboardMetrics.onTrack}</div>
            <div className="kpi-label">En Buen Camino</div>
            <div className="kpi-detail">
              Progreso ≥ 50%
            </div>
          </div>
        </div>

        <div className="kpi-card gradient-purple">
          <div className="kpi-icon">
            <Flag />
          </div>
          <div className="kpi-content">
            <div className="kpi-value">{dashboardMetrics.highPriority}</div>
            <div className="kpi-label">Alta Prioridad</div>
            <div className="kpi-detail">
              Requieren atención
            </div>
          </div>
        </div>

        <div className="kpi-card gradient-orange">
          <div className="kpi-icon">
            <Award />
          </div>
          <div className="kpi-content">
            <div className="kpi-value">{dashboardMetrics.completedObjectives}</div>
            <div className="kpi-label">Completados</div>
            <div className="kpi-detail">
              Logros alcanzados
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
          Vista General
        </button>
        <button
          className={`tab ${activeTab === 'specific' ? 'active' : ''}`}
          onClick={() => setActiveTab('specific')}
        >
          <Target size={18} />
          Objetivos Específicos
        </button>
        <button
          className={`tab ${activeTab === 'timeline' ? 'active' : ''}`}
          onClick={() => setActiveTab('timeline')}
        >
          <Calendar size={18} />
          Línea de Tiempo
        </button>
        <button
          className={`tab ${activeTab === 'insights' ? 'active' : ''}`}
          onClick={() => setActiveTab('insights')}
        >
          <Sparkles size={18} />
          Insights IA
        </button>
      </div>

      {/* Content Sections */}
      {activeTab === 'overview' && (
        <div className="content-section">
          {/* Objetivo General */}
          <div className="card general-objective-card">
            <div className="card-header">
              <h3>
                <Star size={20} className="star-icon" />
                Objetivo General
              </h3>
              {getStatusBadge(generalObjective.status)}
            </div>
            <div className="general-objective-content">
              <p className="objective-description">{generalObjective.description}</p>
              <div className="objective-meta">
                <div className="meta-item">
                  <Clock size={16} />
                  <span>Plazo: {generalObjective.timeframe}</span>
                </div>
                <div className="meta-item">
                  <Users size={16} />
                  <span>Responsable: {generalObjective.owner}</span>
                </div>
                <div className="meta-item">
                  <Activity size={16} />
                  <span>Progreso: {generalObjective.progress}%</span>
                </div>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${generalObjective.progress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Resumen por Categoría */}
          <div className="card">
            <div className="card-header">
              <h3>
                <BarChart3 size={20} />
                Resumen por Categoría
              </h3>
            </div>
            <div className="categories-grid">
              {categories.map(category => {
                const categoryObjectives = specificObjectives.filter(obj => obj.category === category.id);
                const avgProgress = categoryObjectives.length > 0
                  ? Math.round(categoryObjectives.reduce((sum, obj) => sum + obj.progress, 0) / categoryObjectives.length)
                  : 0;
                const Icon = category.icon;

                return (
                  <div key={category.id} className="category-card" style={{ borderColor: category.color }}>
                    <div className="category-header">
                      <div className="category-icon" style={{ background: `${category.color}20`, color: category.color }}>
                        <Icon size={24} />
                      </div>
                      <div className="category-info">
                        <h4>{category.name}</h4>
                        <span>{categoryObjectives.length} objetivos</span>
                      </div>
                    </div>
                    <div className="category-progress">
                      <div className="progress-label">Progreso promedio</div>
                      <div className="progress-bar">
                        <div 
                          className="progress-fill"
                          style={{ 
                            width: `${avgProgress}%`,
                            background: category.color
                          }}
                        />
                      </div>
                      <div className="progress-value">{avgProgress}%</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Objetivos por Prioridad */}
          <div className="card">
            <div className="card-header">
              <h3>
                <Flag size={20} />
                Distribución por Prioridad
              </h3>
            </div>
            <div className="priority-distribution">
              {['alta', 'media', 'baja'].map(priority => {
                const count = specificObjectives.filter(obj => obj.priority === priority).length;
                const percentage = (count / specificObjectives.length) * 100;

                return (
                  <div key={priority} className="priority-item">
                    <div className="priority-header">
                      {getPriorityBadge(priority)}
                      <span className="priority-count">{count} objetivos</span>
                    </div>
                    <div className="priority-bar">
                      <div 
                        className="priority-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="priority-percentage">{percentage.toFixed(0)}%</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'specific' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <Target size={20} />
                Objetivos Específicos ({specificObjectives.length})
              </h3>
              <div className="card-actions">
                <button className="btn-icon">
                  <Filter size={18} />
                </button>
                <button className="btn-primary-small" onClick={() => setShowObjectiveWizard(true)}>
                  <Plus size={16} />
                  Nuevo
                </button>
              </div>
            </div>
            <div className="objectives-list">
              {specificObjectives.map(objective => {
                const CategoryIcon = getCategoryIcon(objective.category);
                const daysRemaining = getDaysRemaining(objective.endDate);

                return (
                  <div key={objective.id} className="objective-card">
                    <div className="objective-header">
                      <div className="objective-title-section">
                        <div 
                          className="objective-category-icon"
                          style={{ 
                            background: `${getCategoryColor(objective.category)}20`,
                            color: getCategoryColor(objective.category)
                          }}
                        >
                          <CategoryIcon size={20} />
                        </div>
                        <div>
                          <h4>{objective.title}</h4>
                          <p className="objective-description">{objective.description}</p>
                        </div>
                      </div>
                      <div className="objective-badges">
                        {getPriorityBadge(objective.priority)}
                        {getStatusBadge(objective.status)}
                      </div>
                    </div>

                    {/* SMART Breakdown */}
                    <div className="smart-section">
                      <h5>Criterios SMART</h5>
                      <div className="smart-grid">
                        <div className="smart-item">
                          <span className="smart-label">Específico</span>
                          <span className="smart-value">{objective.smart.specific}</span>
                        </div>
                        <div className="smart-item">
                          <span className="smart-label">Medible</span>
                          <span className="smart-value">{objective.smart.measurable}</span>
                        </div>
                        <div className="smart-item">
                          <span className="smart-label">Alcanzable</span>
                          <span className="smart-value">{objective.smart.achievable}</span>
                        </div>
                        <div className="smart-item">
                          <span className="smart-label">Relevante</span>
                          <span className="smart-value">{objective.smart.relevant}</span>
                        </div>
                        <div className="smart-item">
                          <span className="smart-label">Temporal</span>
                          <span className="smart-value">{objective.smart.timebound}</span>
                        </div>
                      </div>
                    </div>

                    {/* KPIs */}
                    <div className="kpis-section">
                      <h5>KPIs</h5>
                      <div className="kpis-grid">
                        {objective.kpis.map((kpi, idx) => {
                          const progress = (kpi.current / kpi.target) * 100;
                          return (
                            <div key={idx} className="kpi-item">
                              <div className="kpi-name">{kpi.name}</div>
                              <div className="kpi-values">
                                <span className="kpi-current">{kpi.current} {kpi.unit}</span>
                                <span className="kpi-separator">/</span>
                                <span className="kpi-target">{kpi.target} {kpi.unit}</span>
                              </div>
                              <div className="kpi-progress-bar">
                                <div 
                                  className="kpi-progress-fill"
                                  style={{ width: `${Math.min(progress, 100)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Progress & Timeline */}
                    <div className="objective-footer">
                      <div className="progress-section">
                        <div className="progress-header">
                          <span>Progreso</span>
                          <span className="progress-percentage">{objective.progress}%</span>
                        </div>
                        <div className="progress-bar">
                          <div 
                            className="progress-fill"
                            style={{ width: `${objective.progress}%` }}
                          />
                        </div>
                      </div>
                      <div className="timeline-info">
                        <div className="timeline-item">
                          <Calendar size={14} />
                          <span>{formatDate(objective.startDate)} - {formatDate(objective.endDate)}</span>
                        </div>
                        <div className={`days-remaining ${daysRemaining < 30 ? 'urgent' : ''}`}>
                          <Clock size={14} />
                          <span>{daysRemaining > 0 ? `${daysRemaining} días restantes` : 'Vencido'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="objective-actions">
                      <button className="btn-action">
                        <Eye size={16} />
                        Ver Detalle
                      </button>
                      <button className="btn-action">
                        <Edit size={16} />
                        Editar
                      </button>
                      <button className="btn-action danger">
                        <Trash2 size={16} />
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'timeline' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <Calendar size={20} />
                Línea de Tiempo de Objetivos
              </h3>
            </div>
            <div className="timeline-container">
              {specificObjectives.map(objective => (
                <div key={objective.id} className="timeline-row">
                  <div className="timeline-objective-info">
                    <h4>{objective.title}</h4>
                    <div className="timeline-meta">
                      {getPriorityBadge(objective.priority)}
                      {getStatusBadge(objective.status)}
                    </div>
                  </div>
                  <div className="timeline-bar-container">
                    <div className="timeline-dates">
                      <span>{formatDate(objective.startDate)}</span>
                      <span>{formatDate(objective.endDate)}</span>
                    </div>
                    <div className="timeline-bar">
                      <div 
                        className="timeline-progress"
                        style={{ 
                          width: `${objective.progress}%`,
                          background: getCategoryColor(objective.category)
                        }}
                      />
                    </div>
                    <div className="milestones-container">
                      {objective.milestones.map((milestone, idx) => (
                        <div 
                          key={idx} 
                          className={`milestone ${milestone.completed ? 'completed' : ''}`}
                          title={milestone.name}
                        >
                          {milestone.completed ? <CheckCircle2 size={16} /> : <Clock size={16} />}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'insights' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <Sparkles size={20} />
                Insights Generados por IA
              </h3>
            </div>
            <div className="insights-list">
              <div className="insight-card insight-success">
                <div className="insight-icon">
                  <CheckCircle2 size={32} />
                </div>
                <div className="insight-content">
                  <h4>Objetivos Bien Estructurados</h4>
                  <p>
                    Todos tus objetivos siguen la metodología SMART, lo que aumenta en 80%
                    las probabilidades de éxito según estudios de Harvard Business Review.
                  </p>
                </div>
              </div>

              <div className="insight-card insight-warning">
                <div className="insight-icon">
                  <AlertCircle size={32} />
                </div>
                <div className="insight-content">
                  <h4>Riesgo de Sobrecarga</h4>
                  <p>
                    Tienes 3 objetivos de alta prioridad con plazos similares. Considera
                    redistribuir recursos o escalonar fechas para evitar conflictos.
                  </p>
                  <button className="insight-action">
                    Ver Recomendaciones <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              <div className="insight-card insight-info">
                <div className="insight-icon">
                  <TrendingUp size={32} />
                </div>
                <div className="insight-content">
                  <h4>Progreso por Encima del Promedio</h4>
                  <p>
                    Tu progreso promedio (65%) está 15% por encima del benchmark de la industria.
                    Mantén el ritmo y considera documentar tus mejores prácticas.
                  </p>
                </div>
              </div>

              <div className="insight-card insight-success">
                <div className="insight-icon">
                  <Award size={32} />
                </div>
                <div className="insight-content">
                  <h4>Balance de Categorías</h4>
                  <p>
                    Excelente distribución entre Eficiencia, Calidad, Crecimiento y Costos.
                    Este balance holístico es característico de organizaciones de alto desempeño.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OperationsObjectives;