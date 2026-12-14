import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/hr/HRObjectives.jsx
import React, { useState, useEffect } from 'react';
import { 
  Target, 
  Plus, 
  Trash2, 
  Edit2, 
  Save,
  CheckCircle,
  Calendar,
  TrendingUp,
  Download,
  Eye,
  EyeOff,
  Lightbulb
} from 'lucide-react';
import './HRObjectives.css';

const HRObjectives = () => {
  // Estado para el objetivo general
  const [generalObjective, setGeneralObjective] = useState({
    company: '',
    area: 'Recursos Humanos',
    goal: 'atraer, retener y desarrollar el talento humano necesario',
    metric: 'excelencia operativa y satisfacción del personal',
    timeframe: 'quinto año',
    location: ''
  });

  // Estado para objetivos específicos
  const [specificObjectives, setSpecificObjectives] = useState([
    {
      id: 1,
      title: 'Sistema de Incentivos y Reconocimientos',
      specific: 'Establecer un sistema de incentivos y reconocimientos para motivar al personal y promover un ambiente de trabajo positivo.',
      measurable: 'Implementar al menos 3 programas de reconocimiento y aumentar el índice de satisfacción laboral en un 20%.',
      achievable: 'Contar con presupuesto asignado de $5,000,000 CLP y equipo de RR.HH. dedicado.',
      relevant: 'Contribuye directamente a la retención de talento y mejora del clima laboral.',
      temporal: 'Implementación completa en 12 meses, con evaluaciones trimestrales.',
      status: 'planning',
      priority: 'high',
      progress: 0
    },
    {
      id: 2,
      title: 'Optimización de Reclutamiento y Selección',
      specific: 'Optimizar los procesos de reclutamiento y selección, asegurando la adecuada distribución y cobertura de los requerimientos.',
      measurable: 'Reducir el tiempo de contratación en 30% y alcanzar 95% de ocupación de vacantes críticas.',
      achievable: 'Implementar ATS (Applicant Tracking System) y capacitar al equipo de RR.HH.',
      relevant: 'Asegura la dotación adecuada de personal para cumplir objetivos organizacionales.',
      temporal: 'Fase 1: 3 meses (diagnóstico), Fase 2: 6 meses (implementación), Fase 3: 3 meses (evaluación).',
      status: 'planning',
      priority: 'high',
      progress: 0
    },
    {
      id: 3,
      title: 'Programa de Desarrollo y Capacitación',
      specific: 'Diseñar e implementar un programa integral de desarrollo y capacitación continua para todos los niveles de la organización.',
      measurable: 'Capacitar al 100% del personal en habilidades clave, con al menos 40 horas anuales por colaborador.',
      achievable: 'Alianzas con instituciones educativas y plataforma e-learning corporativa.',
      relevant: 'Mejora las competencias del equipo y prepara sucesores para posiciones clave.',
      temporal: 'Diagnóstico de necesidades: 2 meses, Implementación: 10 meses, con capacitaciones mensuales.',
      status: 'planning',
      priority: 'medium',
      progress: 0
    }
  ]);

  const [editMode, setEditMode] = useState(false);
  const [editingObjectiveId, setEditingObjectiveId] = useState(null);
  const [showGeneralObjective, setShowGeneralObjective] = useState(true);

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('hrObjectives');
    if (savedData) {
      const data = JSON.parse(savedData);
      if (data.generalObjective) setGeneralObjective(data.generalObjective);
      if (data.specificObjectives) setSpecificObjectives(data.specificObjectives);
    }
  }, []);

  const saveObjectives = () => {
    const data = {
      generalObjective,
      specificObjectives,
      timestamp: new Date().toISOString()
    };
    accountDataStorage.setItem('hrObjectives', JSON.stringify(data));
    alert('✅ Objetivos guardados exitosamente');
  };

  const addSpecificObjective = () => {
    const newObjective = {
      id: Date.now(),
      title: 'Nuevo Objetivo de RR.HH.',
      specific: 'Describe el objetivo de manera específica y clara.',
      measurable: 'Define cómo medirás el éxito de este objetivo.',
      achievable: 'Explica por qué este objetivo es alcanzable.',
      relevant: 'Describe por qué este objetivo es importante.',
      temporal: 'Define el plazo y cronograma para alcanzar este objetivo.',
      status: 'planning',
      priority: 'medium',
      progress: 0
    };
    setSpecificObjectives([...specificObjectives, newObjective]);
    setEditingObjectiveId(newObjective.id);
  };

  const deleteObjective = (id) => {
    if (window.confirm('¿Estás seguro de eliminar este objetivo?')) {
      setSpecificObjectives(specificObjectives.filter(obj => obj.id !== id));
    }
  };

  const updateObjective = (id, field, value) => {
    setSpecificObjectives(specificObjectives.map(obj => 
      obj.id === id ? { ...obj, [field]: value } : obj
    ));
  };

  const getGeneralObjectiveText = () => {
    return `Diseñar estrategias de ${generalObjective.area} para que permita a la empresa "${generalObjective.company || 'XXXX'}" ${generalObjective.goal} logrando ${generalObjective.metric} al finalizar el ${generalObjective.timeframe} de operación en ${generalObjective.location || 'XXXXXXXXX'}.`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'green';
      case 'in-progress': return 'blue';
      case 'planning': return 'orange';
      default: return 'gray';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'red';
      case 'medium': return 'orange';
      case 'low': return 'blue';
      default: return 'gray';
    }
  };

  return (
    <div className="hr-objectives">
      {/* Header */}
      <div className="objectives-header">
        <div className="header-content">
          <div className="header-icon">
            <Target size={32} />
          </div>
          <div>
            <h1>Objetivos de Recursos Humanos</h1>
            <p>Define objetivos SMART para la gestión del talento humano</p>
          </div>
        </div>
        <div className="header-actions">
          <button 
            className="action-button secondary"
            onClick={() => setShowGeneralObjective(!showGeneralObjective)}
          >
            {showGeneralObjective ? <EyeOff size={18} /> : <Eye size={18} />}
            {showGeneralObjective ? 'Ocultar' : 'Mostrar'} Objetivo General
          </button>
          <button className="action-button secondary">
            <Download size={18} />
            Exportar
          </button>
          <button className="action-button primary" onClick={saveObjectives}>
            <Save size={18} />
            Guardar
          </button>
        </div>
      </div>

      {/* Información SMART */}
      <div className="smart-info-card">
        <div className="smart-info-header">
          <Lightbulb size={24} />
          <h3>Método SMART para Objetivos de RR.HH.</h3>
        </div>
        <div className="smart-criteria">
          <div className="smart-item">
            <strong>S</strong>
            <span>Específico - Define claramente qué quieres lograr</span>
          </div>
          <div className="smart-item">
            <strong>M</strong>
            <span>Medible - Establece métricas de satisfacción y productividad</span>
          </div>
          <div className="smart-item">
            <strong>A</strong>
            <span>Alcanzable - Verifica recursos y presupuesto</span>
          </div>
          <div className="smart-item">
            <strong>R</strong>
            <span>Relevante - Alinea con estrategia organizacional</span>
          </div>
          <div className="smart-item">
            <strong>T</strong>
            <span>Temporal - Define plazos realistas</span>
          </div>
        </div>
      </div>

      {/* Objetivo General */}
      {showGeneralObjective && (
        <div className="general-objective-card">
          <div className="card-header">
            <h2>
              <Target size={24} />
              Objetivo General de Recursos Humanos
            </h2>
            <button 
              className="edit-toggle"
              onClick={() => setEditMode(!editMode)}
            >
              {editMode ? <Save size={18} /> : <Edit2 size={18} />}
              {editMode ? 'Guardar' : 'Editar'}
            </button>
          </div>
          <div className="card-content">
            {editMode ? (
              <form className="general-objective-form">
                <div className="form-grid">
                  <div className="form-field">
                    <label>Nombre de la Empresa</label>
                    <input
                      type="text"
                      value={generalObjective.company}
                      onChange={(e) => setGeneralObjective({...generalObjective, company: e.target.value})}
                      placeholder="Ej: TechSolutions S.A."
                    />
                  </div>
                  <div className="form-field">
                    <label>Área</label>
                    <input
                      type="text"
                      value={generalObjective.area}
                      onChange={(e) => setGeneralObjective({...generalObjective, area: e.target.value})}
                      placeholder="Recursos Humanos"
                    />
                  </div>
                  <div className="form-field full-width">
                    <label>Meta Principal</label>
                    <textarea
                      value={generalObjective.goal}
                      onChange={(e) => setGeneralObjective({...generalObjective, goal: e.target.value})}
                      placeholder="atraer, retener y desarrollar el talento humano"
                      rows="2"
                    />
                  </div>
                  <div className="form-field">
                    <label>Métrica de Éxito</label>
                    <input
                      type="text"
                      value={generalObjective.metric}
                      onChange={(e) => setGeneralObjective({...generalObjective, metric: e.target.value})}
                      placeholder="excelencia operativa"
                    />
                  </div>
                  <div className="form-field">
                    <label>Plazo</label>
                    <input
                      type="text"
                      value={generalObjective.timeframe}
                      onChange={(e) => setGeneralObjective({...generalObjective, timeframe: e.target.value})}
                      placeholder="quinto año"
                    />
                  </div>
                  <div className="form-field full-width">
                    <label>Ubicación</label>
                    <input
                      type="text"
                      value={generalObjective.location}
                      onChange={(e) => setGeneralObjective({...generalObjective, location: e.target.value})}
                      placeholder="Santiago de Chile"
                    />
                  </div>
                </div>
              </form>
            ) : (
              <div className="general-objective-display">
                <p>{getGeneralObjectiveText()}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Agregar objetivo */}
      <div className="add-objective-section">
        <button className="add-objective-button" onClick={addSpecificObjective}>
          <Plus size={20} />
          Agregar Nuevo Objetivo
        </button>
        <span className="objectives-count">
          {specificObjectives.length} {specificObjectives.length === 1 ? 'objetivo' : 'objetivos'} específicos
        </span>
      </div>

      {/* Objetivos Específicos */}
      <div className="specific-objectives-grid">
        {specificObjectives.map((objective) => (
          <div key={objective.id} className="objective-card">
            <div className="objective-card-header">
              <div className="objective-title-section">
                {editingObjectiveId === objective.id ? (
                  <input
                    type="text"
                    className="objective-title-input"
                    value={objective.title}
                    onChange={(e) => updateObjective(objective.id, 'title', e.target.value)}
                    placeholder="Título del objetivo"
                  />
                ) : (
                  <h3 className="objective-title">{objective.title}</h3>
                )}
              </div>
              <div className="objective-actions">
                <button
                  className="icon-button edit"
                  onClick={() => setEditingObjectiveId(
                    editingObjectiveId === objective.id ? null : objective.id
                  )}
                >
                  {editingObjectiveId === objective.id ? <Save size={16} /> : <Edit2 size={16} />}
                </button>
                <button
                  className="icon-button delete"
                  onClick={() => deleteObjective(objective.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="objective-badges">
              <select
                className={`badge badge-${getStatusColor(objective.status)}`}
                value={objective.status}
                onChange={(e) => updateObjective(objective.id, 'status', e.target.value)}
              >
                <option value="planning">Planificación</option>
                <option value="in-progress">En Progreso</option>
                <option value="completed">Completado</option>
              </select>
              <select
                className={`badge badge-${getPriorityColor(objective.priority)}`}
                value={objective.priority}
                onChange={(e) => updateObjective(objective.id, 'priority', e.target.value)}
              >
                <option value="high">Alta Prioridad</option>
                <option value="medium">Media Prioridad</option>
                <option value="low">Baja Prioridad</option>
              </select>
            </div>

            <div className="progress-section">
              <div className="progress-header">
                <span>Progreso</span>
                <span>{objective.progress}%</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ width: `${objective.progress}%` }}
                />
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={objective.progress}
                onChange={(e) => updateObjective(objective.id, 'progress', parseInt(e.target.value))}
                className="progress-slider"
              />
            </div>

            {/* Criterios SMART */}
            <div className="smart-section">
              <div className="smart-field">
                <div className="smart-field-header">
                  <div className="smart-letter">S</div>
                  <strong>Específico</strong>
                </div>
                {editingObjectiveId === objective.id ? (
                  <textarea
                    value={objective.specific}
                    onChange={(e) => updateObjective(objective.id, 'specific', e.target.value)}
                    placeholder="¿Qué queremos lograr?"
                    rows="3"
                  />
                ) : (
                  <p>{objective.specific}</p>
                )}
              </div>

              <div className="smart-field">
                <div className="smart-field-header">
                  <div className="smart-letter">M</div>
                  <strong>Medible</strong>
                </div>
                {editingObjectiveId === objective.id ? (
                  <textarea
                    value={objective.measurable}
                    onChange={(e) => updateObjective(objective.id, 'measurable', e.target.value)}
                    placeholder="¿Cómo mediremos el éxito?"
                    rows="3"
                  />
                ) : (
                  <p>{objective.measurable}</p>
                )}
              </div>

              <div className="smart-field">
                <div className="smart-field-header">
                  <div className="smart-letter">A</div>
                  <strong>Alcanzable</strong>
                </div>
                {editingObjectiveId === objective.id ? (
                  <textarea
                    value={objective.achievable}
                    onChange={(e) => updateObjective(objective.id, 'achievable', e.target.value)}
                    placeholder="¿Por qué es alcanzable?"
                    rows="3"
                  />
                ) : (
                  <p>{objective.achievable}</p>
                )}
              </div>

              <div className="smart-field">
                <div className="smart-field-header">
                  <div className="smart-letter">R</div>
                  <strong>Relevante</strong>
                </div>
                {editingObjectiveId === objective.id ? (
                  <textarea
                    value={objective.relevant}
                    onChange={(e) => updateObjective(objective.id, 'relevant', e.target.value)}
                    placeholder="¿Por qué es importante?"
                    rows="3"
                  />
                ) : (
                  <p>{objective.relevant}</p>
                )}
              </div>

              <div className="smart-field">
                <div className="smart-field-header">
                  <div className="smart-letter">T</div>
                  <strong>Temporal</strong>
                </div>
                {editingObjectiveId === objective.id ? (
                  <textarea
                    value={objective.temporal}
                    onChange={(e) => updateObjective(objective.id, 'temporal', e.target.value)}
                    placeholder="¿Cuál es el plazo?"
                    rows="3"
                  />
                ) : (
                  <p>{objective.temporal}</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Resumen */}
      <div className="objectives-summary">
        <h3>Resumen de Objetivos</h3>
        <div className="summary-grid">
          <div className="summary-card blue">
            <div className="summary-icon">
              <Target size={28} />
            </div>
            <div className="summary-content">
              <span className="summary-label">Total Objetivos</span>
              <span className="summary-value">{specificObjectives.length}</span>
            </div>
          </div>
          <div className="summary-card green">
            <div className="summary-icon">
              <CheckCircle size={28} />
            </div>
            <div className="summary-content">
              <span className="summary-label">Completados</span>
              <span className="summary-value">
                {specificObjectives.filter(obj => obj.status === 'completed').length}
              </span>
            </div>
          </div>
          <div className="summary-card orange">
            <div className="summary-icon">
              <TrendingUp size={28} />
            </div>
            <div className="summary-content">
              <span className="summary-label">En Progreso</span>
              <span className="summary-value">
                {specificObjectives.filter(obj => obj.status === 'in-progress').length}
              </span>
            </div>
          </div>
          <div className="summary-card purple">
            <div className="summary-icon">
              <Calendar size={28} />
            </div>
            <div className="summary-content">
              <span className="summary-label">Promedio Avance</span>
              <span className="summary-value">
                {specificObjectives.length > 0 
                  ? Math.round(specificObjectives.reduce((acc, obj) => acc + obj.progress, 0) / specificObjectives.length)
                  : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HRObjectives;