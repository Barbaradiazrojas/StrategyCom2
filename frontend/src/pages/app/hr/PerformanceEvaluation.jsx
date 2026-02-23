// frontend/src/pages/app/hr/PerformanceEvaluation.jsx
import React, { useState } from 'react';
import {
  TrendingUp,
  Target,
  Users,
  Star,
  MessageSquare,
  Award,
  Brain,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock,
  Zap,
  BarChart3,
  Activity,
  Eye,
  UserCheck,
  Send,
  Plus,
  ChevronRight,
  Filter,
  Download,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  ArrowUp,
  ArrowDown,
  Minus,
  TrendingDown,
  FileText,
  Edit,
  Shield
} from 'lucide-react';
import './PerformanceEvaluation.css';

const PerformanceEvaluation = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showEvaluationModal, setShowEvaluationModal] = useState(false);
  const [evaluationType, setEvaluationType] = useState('360');
  const [selectedPeriod, setSelectedPeriod] = useState('Q4-2024');

  // Datos de ejemplo
  const evaluationMetrics = {
    totalEmployees: 248,
    evaluated: 189,
    pending: 59,
    avgScore: 4.2,
    completionRate: 76,
    improvement: 12
  };

  // Empleados con evaluaciones
  const employees = [
    {
      id: 1,
      name: 'María González',
      position: 'Senior Product Manager',
      department: 'Producto',
      avatar: '👩‍💼',
      overallScore: 4.6,
      previousScore: 4.3,
      trend: 'up',
      status: 'completed',
      lastEvaluation: '2024-10-15',
      competencies: {
        liderazgo: 4.8,
        comunicacion: 4.5,
        innovacion: 4.7,
        trabajoEquipo: 4.4,
        resolucionProblemas: 4.6
      },
      okrs: [
        { title: 'Lanzar 3 nuevas features', progress: 100, status: 'achieved' },
        { title: 'Aumentar NPS a 70+', progress: 85, status: 'on-track' }
      ],
      feedback: 8,
      strengths: ['Liderazgo visionario', 'Comunicación efectiva', 'Pensamiento estratégico'],
      areasToImprove: ['Delegación de tareas', 'Gestión del tiempo'],
      developmentPlan: 'En progreso'
    },
    {
      id: 2,
      name: 'Carlos Ramírez',
      position: 'Full Stack Developer',
      department: 'Ingeniería',
      avatar: '👨‍💻',
      overallScore: 4.1,
      previousScore: 3.9,
      trend: 'up',
      status: 'completed',
      lastEvaluation: '2024-10-14',
      competencies: {
        liderazgo: 3.8,
        comunicacion: 4.0,
        innovacion: 4.3,
        trabajoEquipo: 4.2,
        resolucionProblemas: 4.5
      },
      okrs: [
        { title: 'Reducir bugs en 40%', progress: 100, status: 'achieved' },
        { title: 'Implementar CI/CD', progress: 75, status: 'on-track' }
      ],
      feedback: 6,
      strengths: ['Habilidades técnicas', 'Resolución de problemas', 'Aprendizaje continuo'],
      areasToImprove: ['Liderazgo de proyectos', 'Comunicación con stakeholders'],
      developmentPlan: 'Pendiente'
    },
    {
      id: 3,
      name: 'Ana Martínez',
      position: 'Marketing Manager',
      department: 'Marketing',
      avatar: '👩‍💼',
      overallScore: 3.8,
      previousScore: 4.0,
      trend: 'down',
      status: 'pending',
      lastEvaluation: '2024-07-10',
      competencies: {
        liderazgo: 3.9,
        comunicacion: 4.2,
        innovacion: 3.5,
        trabajoEquipo: 3.7,
        resolucionProblemas: 3.6
      },
      okrs: [
        { title: 'Aumentar engagement 30%', progress: 45, status: 'at-risk' },
        { title: 'Lanzar 2 campañas virales', progress: 50, status: 'at-risk' }
      ],
      feedback: 4,
      strengths: ['Creatividad', 'Gestión de redes sociales'],
      areasToImprove: ['Análisis de datos', 'Estrategia de contenido', 'Liderazgo de equipo'],
      developmentPlan: 'Sin iniciar'
    }
  ];

  // Periodos de evaluación
  const evaluationPeriods = [
    { id: 'Q4-2024', label: 'Q4 2024', status: 'current' },
    { id: 'Q3-2024', label: 'Q3 2024', status: 'completed' },
    { id: 'Q2-2024', label: 'Q2 2024', status: 'completed' },
    { id: 'Q1-2024', label: 'Q1 2024', status: 'completed' }
  ];

  // Tipos de evaluación
  const evaluationTypes = [
    {
      id: '360',
      name: 'Evaluación 360°',
      description: 'Feedback de superiores, pares y subordinados',
      icon: Users,
      participants: 'Múltiples evaluadores'
    },
    {
      id: 'manager',
      name: 'Evaluación de Manager',
      description: 'Evaluación directa del supervisor',
      icon: UserCheck,
      participants: 'Manager directo'
    },
    {
      id: 'self',
      name: 'Autoevaluación',
      description: 'Evaluación del propio colaborador',
      icon: Eye,
      participants: 'Autoevaluación'
    },
    {
      id: 'peer',
      name: 'Evaluación de Pares',
      description: 'Feedback de compañeros de equipo',
      icon: Users,
      participants: 'Compañeros'
    }
  ];

  // Competencias principales
  const coreCompetencies = [
    { id: 'liderazgo', name: 'Liderazgo', icon: Shield },
    { id: 'comunicacion', name: 'Comunicación', icon: MessageSquare },
    { id: 'innovacion', name: 'Innovación', icon: Zap },
    { id: 'trabajoEquipo', name: 'Trabajo en Equipo', icon: Users },
    { id: 'resolucionProblemas', name: 'Resolución de Problemas', icon: Brain }
  ];

  // Insights de IA
  const aiInsights = [
    {
      type: 'trend',
      icon: TrendingUp,
      color: 'green',
      title: 'Mejora General del Equipo',
      description: 'El equipo ha mejorado 12% en promedio respecto al trimestre anterior',
      priority: 'info'
    },
    {
      type: 'alert',
      icon: AlertCircle,
      color: 'orange',
      title: 'Área de Atención: Marketing',
      description: '3 empleados con calificaciones por debajo del objetivo',
      priority: 'warning'
    },
    {
      type: 'recommendation',
      icon: Sparkles,
      color: 'purple',
      title: 'Recomendación de IA',
      description: 'Implementar programa de mentoría para desarrollar liderazgo',
      priority: 'high'
    },
    {
      type: 'achievement',
      icon: Award,
      color: 'blue',
      title: 'Hito Alcanzado',
      description: '76% de empleados evaluados - meta: 80%',
      priority: 'success'
    }
  ];

  const getTrendIcon = (trend) => {
    if (trend === 'up') return <ArrowUp size={16} className="trend-up" />;
    if (trend === 'down') return <ArrowDown size={16} className="trend-down" />;
    return <Minus size={16} className="trend-neutral" />;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: { label: 'Completada', color: 'green' },
      pending: { label: 'Pendiente', color: 'orange' },
      'in-progress': { label: 'En Progreso', color: 'blue' }
    };
    const config = statusConfig[status] || statusConfig.pending;
    return <span className={`status-badge status-${config.color}`}>{config.label}</span>;
  };

  const getOKRStatus = (status) => {
    const statusConfig = {
      achieved: { label: 'Logrado', color: 'green', icon: CheckCircle2 },
      'on-track': { label: 'En Camino', color: 'blue', icon: TrendingUp },
      'at-risk': { label: 'En Riesgo', color: 'red', icon: AlertCircle }
    };
    const config = statusConfig[status] || statusConfig['on-track'];
    const Icon = config.icon;
    return (
      <span className={`okr-status status-${config.color}`}>
        <Icon size={14} />
        {config.label}
      </span>
    );
  };

  return (
    <div className="performance-evaluation-container">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <div className="badge-360">
              <Sparkles size={16} />
              <span>Evaluación 360° con IA</span>
            </div>
            <h1>Evaluación de Desempeño Inteligente</h1>
            <p>
              Sistema integral de evaluación, feedback continuo y desarrollo de talento
              con insights predictivos
            </p>
            <div className="hero-actions">
              <button
                className="btn-primary"
                onClick={() => setShowEvaluationModal(true)}
              >
                <Plus size={20} />
                Nueva Evaluación
              </button>
              <button className="btn-secondary">
                <Download size={20} />
                Exportar Reportes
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
                    strokeDasharray={`${evaluationMetrics.completionRate}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <text x="18" y="20.35" className="percentage">
                    {evaluationMetrics.completionRate}%
                  </text>
                </svg>
              </div>
              <span className="stat-label">Completitud</span>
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
            <div className="metric-value">{evaluationMetrics.totalEmployees}</div>
            <div className="metric-label">Total Empleados</div>
            <div className="metric-detail">
              {evaluationMetrics.evaluated} evaluados
            </div>
          </div>
        </div>

        <div className="metric-card gradient-green">
          <div className="metric-icon">
            <CheckCircle2 />
          </div>
          <div className="metric-content">
            <div className="metric-value">{evaluationMetrics.evaluated}</div>
            <div className="metric-label">Evaluaciones Completadas</div>
            <div className="metric-trend">
              <TrendingUp size={16} />
              <span>+24 esta semana</span>
            </div>
          </div>
        </div>

        <div className="metric-card gradient-orange">
          <div className="metric-icon">
            <Clock />
          </div>
          <div className="metric-content">
            <div className="metric-value">{evaluationMetrics.pending}</div>
            <div className="metric-label">Pendientes</div>
            <div className="metric-detail">Requieren atención</div>
          </div>
        </div>

        <div className="metric-card gradient-purple">
          <div className="metric-icon">
            <Star />
          </div>
          <div className="metric-content">
            <div className="metric-value">{evaluationMetrics.avgScore}</div>
            <div className="metric-label">Calificación Promedio</div>
            <div className="metric-trend">
              <TrendingUp size={16} />
              <span>+{evaluationMetrics.improvement}% vs anterior</span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="insights-section">
        <h3>
          <Brain size={20} />
          Insights Generados por IA
        </h3>
        <div className="insights-grid">
          {aiInsights.map((insight, index) => (
            <div key={index} className={`insight-card insight-${insight.color}`}>
              <div className="insight-icon">
                <insight.icon size={24} />
              </div>
              <div className="insight-content">
                <h4>{insight.title}</h4>
                <p>{insight.description}</p>
              </div>
              <button className="insight-action">
                <ChevronRight size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Period Selector */}
      <div className="period-selector">
        <div className="period-label">
          <Calendar size={18} />
          <span>Periodo de Evaluación:</span>
        </div>
        <div className="period-tabs">
          {evaluationPeriods.map((period) => (
            <button
              key={period.id}
              className={`period-tab ${
                selectedPeriod === period.id ? 'active' : ''
              }`}
              onClick={() => setSelectedPeriod(period.id)}
            >
              {period.label}
              {period.status === 'current' && <span className="current-badge">Actual</span>}
            </button>
          ))}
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
          className={`tab ${activeTab === 'employees' ? 'active' : ''}`}
          onClick={() => setActiveTab('employees')}
        >
          <Users size={18} />
          Por Empleado
        </button>
        <button
          className={`tab ${activeTab === 'competencies' ? 'active' : ''}`}
          onClick={() => setActiveTab('competencies')}
        >
          <Target size={18} />
          Competencias
        </button>
        <button
          className={`tab ${activeTab === 'okrs' ? 'active' : ''}`}
          onClick={() => setActiveTab('okrs')}
        >
          <CheckCircle2 size={18} />
          OKRs
        </button>
        <button
          className={`tab ${activeTab === 'feedback' ? 'active' : ''}`}
          onClick={() => setActiveTab('feedback')}
        >
          <MessageSquare size={18} />
          Feedback
        </button>
      </div>

      {/* Content Sections */}
      {activeTab === 'overview' && (
        <div className="content-section">
          <div className="overview-grid">
            {/* Distribution Chart */}
            <div className="card">
              <div className="card-header">
                <h3>
                  <Activity size={20} />
                  Distribución de Calificaciones
                </h3>
              </div>
              <div className="rating-distribution">
                {[
                  { rating: 5, count: 42, percentage: 22 },
                  { rating: 4, count: 89, percentage: 47 },
                  { rating: 3, count: 48, percentage: 25 },
                  { rating: 2, count: 8, percentage: 4 },
                  { rating: 1, count: 2, percentage: 1 }
                ].map((item) => (
                  <div key={item.rating} className="rating-bar">
                    <div className="rating-label">
                      {[...Array(item.rating)].map((_, i) => (
                        <Star key={i} size={14} className="star-filled" />
                      ))}
                    </div>
                    <div className="bar-container">
                      <div
                        className="bar-fill"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                    <div className="rating-count">
                      {item.count} ({item.percentage}%)
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Performers */}
            <div className="card">
              <div className="card-header">
                <h3>
                  <Award size={20} />
                  Top Performers
                </h3>
              </div>
              <div className="top-performers">
                {employees
                  .sort((a, b) => b.overallScore - a.overallScore)
                  .slice(0, 5)
                  .map((emp, index) => (
                    <div key={emp.id} className="performer-item">
                      <div className="rank">#{index + 1}</div>
                      <div className="avatar">{emp.avatar}</div>
                      <div className="performer-info">
                        <h4>{emp.name}</h4>
                        <span>{emp.position}</span>
                      </div>
                      <div className="performer-score">
                        <Star className="star-icon" size={16} />
                        {emp.overallScore}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Department Performance */}
          <div className="card">
            <div className="card-header">
              <h3>
                <BarChart3 size={20} />
                Desempeño por Departamento
              </h3>
            </div>
            <div className="department-performance">
              {[
                { name: 'Ingeniería', score: 4.3, employees: 78, trend: 'up' },
                { name: 'Producto', score: 4.5, employees: 34, trend: 'up' },
                { name: 'Marketing', score: 3.9, employees: 45, trend: 'down' },
                { name: 'Ventas', score: 4.1, employees: 56, trend: 'up' },
                { name: 'RR.HH.', score: 4.4, employees: 23, trend: 'neutral' }
              ].map((dept) => (
                <div key={dept.name} className="department-card">
                  <div className="dept-header">
                    <h4>{dept.name}</h4>
                    {getTrendIcon(dept.trend)}
                  </div>
                  <div className="dept-score">
                    <div className="score-big">{dept.score}</div>
                    <div className="score-label">de 5.0</div>
                  </div>
                  <div className="dept-meta">
                    <span>{dept.employees} empleados</span>
                  </div>
                  <div className="dept-progress">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${(dept.score / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'employees' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <Users size={20} />
                Evaluaciones por Empleado
              </h3>
              <div className="card-actions">
                <button className="btn-icon">
                  <Filter size={18} />
                </button>
                <button className="btn-icon">
                  <Download size={18} />
                </button>
              </div>
            </div>
            <div className="employees-list">
              {employees.map((employee) => (
                <div key={employee.id} className="employee-card">
                  <div className="employee-header">
                    <div className="employee-avatar">{employee.avatar}</div>
                    <div className="employee-info">
                      <h4>{employee.name}</h4>
                      <p>{employee.position}</p>
                      <span className="department-tag">{employee.department}</span>
                    </div>
                    <div className="employee-score">
                      <div className="score-display">
                        <div className="score-value">{employee.overallScore}</div>
                        <div className="score-stars">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              className={
                                i < Math.round(employee.overallScore)
                                  ? 'star-filled'
                                  : 'star-empty'
                              }
                            />
                          ))}
                        </div>
                      </div>
                      <div className="score-trend">
                        {getTrendIcon(employee.trend)}
                        <span>vs {employee.previousScore}</span>
                      </div>
                    </div>
                    {getStatusBadge(employee.status)}
                  </div>

                  <div className="employee-details">
                    <div className="detail-section">
                      <h5>
                        <Target size={16} />
                        Competencias Clave
                      </h5>
                      <div className="competency-radar">
                        <svg viewBox="0 0 200 200" className="radar-chart">
                          {/* Pentagon background */}
                          <polygon
                            points="100,20 180,70 160,150 40,150 20,70"
                            className="radar-bg"
                          />
                          {/* Data polygon */}
                          <polygon
                            points={`
                              100,${100 - employee.competencies.liderazgo * 16}
                              ${100 + employee.competencies.comunicacion * 16},${
                              70 + employee.competencies.comunicacion * 8
                            }
                              ${100 + employee.competencies.innovacion * 12},${
                              150 - employee.competencies.innovacion * 10
                            }
                              ${100 - employee.competencies.trabajoEquipo * 12},${
                              150 - employee.competencies.trabajoEquipo * 10
                            }
                              ${100 - employee.competencies.resolucionProblemas * 16},${
                              70 + employee.competencies.resolucionProblemas * 8
                            }
                            `}
                            className="radar-data"
                          />
                        </svg>
                        <div className="competency-labels">
                          {Object.entries(employee.competencies).map(([key, value]) => (
                            <div key={key} className="competency-item">
                              <span className="competency-name">
                                {coreCompetencies.find((c) => c.id === key)?.name}
                              </span>
                              <span className="competency-value">{value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="detail-section">
                      <h5>
                        <CheckCircle2 size={16} />
                        OKRs del Periodo
                      </h5>
                      <div className="okrs-list">
                        {employee.okrs.map((okr, idx) => (
                          <div key={idx} className="okr-item">
                            <div className="okr-header">
                              <span className="okr-title">{okr.title}</span>
                              {getOKRStatus(okr.status)}
                            </div>
                            <div className="okr-progress">
                              <div className="progress-bar">
                                <div
                                  className={`progress-fill progress-${okr.status}`}
                                  style={{ width: `${okr.progress}%` }}
                                />
                              </div>
                              <span className="progress-label">{okr.progress}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="detail-section">
                      <h5>
                        <MessageSquare size={16} />
                        Feedback Recibido
                      </h5>
                      <div className="feedback-summary">
                        <div className="feedback-count">
                          <ThumbsUp size={20} />
                          <span>{employee.feedback} comentarios</span>
                        </div>
                        <button className="btn-link">Ver todos</button>
                      </div>
                    </div>
                  </div>

                  <div className="employee-actions">
                    <button className="btn-action">
                      <Eye size={16} />
                      Ver Detalles
                    </button>
                    <button className="btn-action">
                      <Edit size={16} />
                      Editar Evaluación
                    </button>
                    <button className="btn-action">
                      <FileText size={16} />
                      Plan de Desarrollo
                    </button>
                    <button className="btn-action-primary">
                      <Send size={16} />
                      Enviar Feedback
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'competencies' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <Target size={20} />
                Análisis de Competencias Organizacionales
              </h3>
            </div>
            <div className="competencies-overview">
              {coreCompetencies.map((comp) => {
                const avgScore = 4.1; // Simulado
                const Icon = comp.icon;
                return (
                  <div key={comp.id} className="competency-card">
                    <div className="comp-icon">
                      <Icon size={32} />
                    </div>
                    <h4>{comp.name}</h4>
                    <div className="comp-score">{avgScore}</div>
                    <div className="comp-progress">
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${(avgScore / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="comp-stats">
                      <span>Promedio organizacional</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Competency Development */}
          <div className="card">
            <div className="card-header">
              <h3>
                <TrendingUp size={20} />
                Áreas de Desarrollo Prioritarias
              </h3>
            </div>
            <div className="development-areas">
              {[
                {
                  competency: 'Liderazgo',
                  currentAvg: 3.8,
                  targetAvg: 4.5,
                  gap: 0.7,
                  employeesAffected: 45
                },
                {
                  competency: 'Innovación',
                  currentAvg: 3.9,
                  targetAvg: 4.3,
                  gap: 0.4,
                  employeesAffected: 38
                },
                {
                  competency: 'Comunicación',
                  currentAvg: 4.2,
                  targetAvg: 4.6,
                  gap: 0.4,
                  employeesAffected: 32
                }
              ].map((area, idx) => (
                <div key={idx} className="development-area">
                  <div className="area-header">
                    <h4>{area.competency}</h4>
                    <span className="gap-indicator">Brecha: {area.gap}</span>
                  </div>
                  <div className="area-comparison">
                    <div className="comparison-bar">
                      <div className="bar-current" style={{ width: `${(area.currentAvg / 5) * 100}%` }}>
                        <span>Actual: {area.currentAvg}</span>
                      </div>
                      <div className="bar-target" style={{ left: `${(area.targetAvg / 5) * 100}%` }}>
                        <span>Meta: {area.targetAvg}</span>
                      </div>
                    </div>
                  </div>
                  <div className="area-footer">
                    <span>{area.employeesAffected} empleados requieren desarrollo</span>
                    <button className="btn-link">
                      Ver plan de acción <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'okrs' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <CheckCircle2 size={20} />
                Seguimiento de OKRs
              </h3>
            </div>
            <div className="okrs-overview">
              <div className="okr-stats">
                <div className="okr-stat achieved">
                  <CheckCircle2 size={32} />
                  <div className="stat-value">124</div>
                  <div className="stat-label">Logrados</div>
                </div>
                <div className="okr-stat on-track">
                  <TrendingUp size={32} />
                  <div className="stat-value">89</div>
                  <div className="stat-label">En Camino</div>
                </div>
                <div className="okr-stat at-risk">
                  <AlertCircle size={32} />
                  <div className="stat-value">23</div>
                  <div className="stat-label">En Riesgo</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'feedback' && (
        <div className="content-section">
          <div className="card">
            <div className="card-header">
              <h3>
                <MessageSquare size={20} />
                Feedback Continuo
              </h3>
              <button className="btn-primary-small">
                <Plus size={16} />
                Nuevo Feedback
              </button>
            </div>
            <div className="feedback-list">
              {[
                {
                  from: 'Manager',
                  to: 'María González',
                  date: '2024-10-20',
                  type: 'positive',
                  preview: 'Excelente liderazgo en el último proyecto...'
                },
                {
                  from: 'Peer',
                  to: 'Carlos Ramírez',
                  date: '2024-10-19',
                  type: 'constructive',
                  preview: 'Sugerencia para mejorar la comunicación...'
                }
              ].map((feedback, idx) => (
                <div key={idx} className="feedback-item">
                  <div className="feedback-header">
                    <div className="feedback-type">
                      {feedback.type === 'positive' ? (
                        <ThumbsUp size={18} className="icon-positive" />
                      ) : (
                        <ThumbsDown size={18} className="icon-constructive" />
                      )}
                      <span>{feedback.type === 'positive' ? 'Positivo' : 'Constructivo'}</span>
                    </div>
                    <span className="feedback-date">{feedback.date}</span>
                  </div>
                  <div className="feedback-content">
                    <div className="feedback-meta">
                      <span className="from">De: {feedback.from}</span>
                      <span className="to">Para: {feedback.to}</span>
                    </div>
                    <p>{feedback.preview}</p>
                  </div>
                  <button className="btn-link">
                    Leer completo <ChevronRight size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Evaluation Modal */}
      {showEvaluationModal && (
        <div className="modal-overlay" onClick={() => setShowEvaluationModal(false)}>
          <div className="evaluation-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                <Sparkles size={24} />
                Crear Nueva Evaluación
              </h2>
              <button
                className="close-btn"
                onClick={() => setShowEvaluationModal(false)}
              >
                ×
              </button>
            </div>

            <div className="modal-content">
              <h3>Selecciona el Tipo de Evaluación</h3>
              <div className="evaluation-types">
                {evaluationTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <button
                      key={type.id}
                      className={`type-card ${
                        evaluationType === type.id ? 'selected' : ''
                      }`}
                      onClick={() => setEvaluationType(type.id)}
                    >
                      <div className="type-icon">
                        <Icon size={32} />
                      </div>
                      <h4>{type.name}</h4>
                      <p>{type.description}</p>
                      <span className="participants">{type.participants}</span>
                      {evaluationType === type.id && (
                        <CheckCircle2 className="check-icon" size={24} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setShowEvaluationModal(false)}
              >
                Cancelar
              </button>
              <button className="btn-primary">
                Continuar
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PerformanceEvaluation;