import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/operations/GanttChart.jsx
import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Plus,
  Trash2,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  Clock,
  Users,
  BarChart3,
  Edit
} from 'lucide-react';
import './GanttChart.css';

const GanttChart = () => {
  const [projectName, setProjectName] = useState('');
  const [projectStartDate, setProjectStartDate] = useState('');
  const [projectEndDate, setProjectEndDate] = useState('');

  const [tasks, setTasks] = useState([
    {
      id: 1,
      name: '',
      responsible: '',
      startDate: '',
      endDate: '',
      duration: 0,
      progress: 0,
      status: 'pending',
      dependencies: [],
      color: '#3b82f6'
    }
  ]);

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  const statusOptions = [
    { value: 'pending', label: 'Pendiente', color: '#94a3b8' },
    { value: 'in-progress', label: 'En Progreso', color: '#3b82f6' },
    { value: 'completed', label: 'Completado', color: '#10b981' },
    { value: 'delayed', label: 'Retrasado', color: '#ef4444' }
  ];

  const colorOptions = [
    '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
    '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'
  ];

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('ganttChart');
    if (savedData) {
      const data = JSON.parse(savedData);
      setProjectName(data.projectName || '');
      setProjectStartDate(data.projectStartDate || '');
      setProjectEndDate(data.projectEndDate || '');
      setTasks(data.tasks || tasks);
    }
  }, []);

  // Calcular duración en días
  const calculateDuration = (start, end) => {
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleAddTask = () => {
    const newId = Math.max(...tasks.map(t => t.id), 0) + 1;
    setTasks([...tasks, {
      id: newId,
      name: '',
      responsible: '',
      startDate: '',
      endDate: '',
      duration: 0,
      progress: 0,
      status: 'pending',
      dependencies: [],
      color: colorOptions[Math.floor(Math.random() * colorOptions.length)]
    }]);
    setSaved(false);
  };

  const handleUpdateTask = (id, field, value) => {
    setTasks(tasks.map(task => {
      if (task.id === id) {
        const updatedTask = { ...task, [field]: value };

        // Recalcular duración si se actualizan las fechas
        if (field === 'startDate' || field === 'endDate') {
          updatedTask.duration = calculateDuration(
            field === 'startDate' ? value : task.startDate,
            field === 'endDate' ? value : task.endDate
          );
        }

        return updatedTask;
      }
      return task;
    }));
    setSaved(false);
  };

  const handleDeleteTask = (id) => {
    if (tasks.length > 1) {
      setTasks(tasks.filter(task => task.id !== id));
      setSaved(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!projectName.trim()) {
      newErrors.projectName = 'El nombre del proyecto es requerido';
    }

    if (!projectStartDate) {
      newErrors.projectStartDate = 'La fecha de inicio es requerida';
    }

    if (!projectEndDate) {
      newErrors.projectEndDate = 'La fecha de fin es requerida';
    }

    if (projectStartDate && projectEndDate && new Date(projectStartDate) > new Date(projectEndDate)) {
      newErrors.projectDates = 'La fecha de inicio debe ser anterior a la fecha de fin';
    }

    tasks.forEach((task, index) => {
      if (!task.name.trim()) {
        newErrors[`task_${task.id}_name`] = `El nombre de la tarea ${index + 1} es requerido`;
      }
      if (task.startDate && task.endDate && new Date(task.startDate) > new Date(task.endDate)) {
        newErrors[`task_${task.id}_dates`] = `Las fechas de la tarea ${index + 1} son inválidas`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      const dataToSave = {
        projectName,
        projectStartDate,
        projectEndDate,
        tasks,
        lastUpdated: new Date().toISOString()
      };
      accountDataStorage.setItem('ganttChart', JSON.stringify(dataToSave));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  const handleExport = () => {
    const dataToExport = {
      projectName,
      projectStartDate,
      projectEndDate,
      tasks
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gantt-${projectName.replace(/\s+/g, '-').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getStatusInfo = (status) => {
    return statusOptions.find(s => s.value === status) || statusOptions[0];
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Calcular estadísticas del proyecto
  const projectStats = {
    totalTasks: tasks.length,
    completedTasks: tasks.filter(t => t.status === 'completed').length,
    inProgressTasks: tasks.filter(t => t.status === 'in-progress').length,
    delayedTasks: tasks.filter(t => t.status === 'delayed').length,
    averageProgress: tasks.length > 0
      ? Math.round(tasks.reduce((sum, t) => sum + t.progress, 0) / tasks.length)
      : 0,
    totalDuration: calculateDuration(projectStartDate, projectEndDate)
  };

  return (
    <div className="gantt-chart-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <Calendar size={32} className="header-icon" />
          <div>
            <h1>Carta Gantt</h1>
            <p>Planifica y visualiza el cronograma de tu proyecto</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={handleExport}>
            <Download size={20} />
            Exportar
          </button>
          <button className="btn-primary" onClick={handleSave}>
            <Save size={20} />
            Guardar
          </button>
        </div>
      </div>

      {/* Mensaje de guardado */}
      {saved && (
        <div className="alert alert-success">
          <CheckCircle2 size={20} />
          <span>¡Carta Gantt guardada exitosamente!</span>
        </div>
      )}

      {/* Información del proyecto */}
      <div className="card">
        <div className="card-header">
          <h3>Información del Proyecto</h3>
        </div>
        <div className="form-group">
          <label>Nombre del Proyecto *</label>
          <input
            type="text"
            value={projectName}
            onChange={(e) => {
              setProjectName(e.target.value);
              setSaved(false);
            }}
            placeholder="Ej: Implementación de Sistema CRM"
            className={errors.projectName ? 'error' : ''}
          />
          {errors.projectName && (
            <span className="error-message">
              <AlertCircle size={14} />
              {errors.projectName}
            </span>
          )}
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Fecha de Inicio *</label>
            <input
              type="date"
              value={projectStartDate}
              onChange={(e) => {
                setProjectStartDate(e.target.value);
                setSaved(false);
              }}
              className={errors.projectStartDate ? 'error' : ''}
            />
            {errors.projectStartDate && (
              <span className="error-message">
                <AlertCircle size={14} />
                {errors.projectStartDate}
              </span>
            )}
          </div>
          <div className="form-group">
            <label>Fecha de Fin *</label>
            <input
              type="date"
              value={projectEndDate}
              onChange={(e) => {
                setProjectEndDate(e.target.value);
                setSaved(false);
              }}
              className={errors.projectEndDate ? 'error' : ''}
            />
            {errors.projectEndDate && (
              <span className="error-message">
                <AlertCircle size={14} />
                {errors.projectEndDate}
              </span>
            )}
          </div>
        </div>
        {errors.projectDates && (
          <span className="error-message">
            <AlertCircle size={14} />
            {errors.projectDates}
          </span>
        )}
      </div>

      {/* Estadísticas del proyecto */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#3b82f620', color: '#3b82f6' }}>
            <BarChart3 size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{projectStats.totalTasks}</div>
            <div className="stat-label">Total de Tareas</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#10b98120', color: '#10b981' }}>
            <CheckCircle2 size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{projectStats.completedTasks}</div>
            <div className="stat-label">Completadas</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#3b82f620', color: '#3b82f6' }}>
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{projectStats.inProgressTasks}</div>
            <div className="stat-label">En Progreso</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f59e0b20', color: '#f59e0b' }}>
            <Calendar size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{projectStats.totalDuration}</div>
            <div className="stat-label">Días Totales</div>
          </div>
        </div>
      </div>

      {/* Lista de tareas */}
      <div className="card">
        <div className="card-header">
          <h3>Tareas del Proyecto ({tasks.length})</h3>
          <button className="btn-primary-small" onClick={handleAddTask}>
            <Plus size={16} />
            Agregar Tarea
          </button>
        </div>

        <div className="tasks-list">
          {tasks.map((task, index) => {
            const statusInfo = getStatusInfo(task.status);

            return (
              <div key={task.id} className="task-card" style={{ borderLeftColor: task.color }}>
                <div className="task-header">
                  <div className="task-number" style={{ background: task.color }}>
                    {index + 1}
                  </div>
                  <button
                    className="btn-icon danger"
                    onClick={() => handleDeleteTask(task.id)}
                    disabled={tasks.length === 1}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="task-form">
                  <div className="form-group">
                    <label>Nombre de la Tarea *</label>
                    <input
                      type="text"
                      value={task.name}
                      onChange={(e) => handleUpdateTask(task.id, 'name', e.target.value)}
                      placeholder="Ej: Análisis de requerimientos"
                      className={errors[`task_${task.id}_name`] ? 'error' : ''}
                    />
                    {errors[`task_${task.id}_name`] && (
                      <span className="error-message">
                        <AlertCircle size={14} />
                        {errors[`task_${task.id}_name`]}
                      </span>
                    )}
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Responsable</label>
                      <input
                        type="text"
                        value={task.responsible}
                        onChange={(e) => handleUpdateTask(task.id, 'responsible', e.target.value)}
                        placeholder="Ej: Equipo de Desarrollo"
                      />
                    </div>
                    <div className="form-group">
                      <label>Estado</label>
                      <select
                        value={task.status}
                        onChange={(e) => handleUpdateTask(task.id, 'status', e.target.value)}
                      >
                        {statusOptions.map(status => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Fecha de Inicio</label>
                      <input
                        type="date"
                        value={task.startDate}
                        onChange={(e) => handleUpdateTask(task.id, 'startDate', e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Fecha de Fin</label>
                      <input
                        type="date"
                        value={task.endDate}
                        onChange={(e) => handleUpdateTask(task.id, 'endDate', e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Duración</label>
                      <input
                        type="text"
                        value={`${task.duration} días`}
                        readOnly
                        className="readonly"
                      />
                    </div>
                  </div>

                  {errors[`task_${task.id}_dates`] && (
                    <span className="error-message">
                      <AlertCircle size={14} />
                      {errors[`task_${task.id}_dates`]}
                    </span>
                  )}

                  <div className="form-group">
                    <label>Progreso: {task.progress}%</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={task.progress}
                      onChange={(e) => handleUpdateTask(task.id, 'progress', parseInt(e.target.value))}
                      className="progress-slider"
                    />
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${task.progress}%`,
                          background: task.color
                        }}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Color</label>
                    <div className="color-picker">
                      {colorOptions.map(color => (
                        <button
                          key={color}
                          className={`color-option ${task.color === color ? 'selected' : ''}`}
                          style={{ background: color }}
                          onClick={() => handleUpdateTask(task.id, 'color', color)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="task-footer">
                  <div className="task-meta">
                    <div className="meta-item">
                      <Users size={14} />
                      <span>{task.responsible || 'Sin asignar'}</span>
                    </div>
                    <div className="meta-item">
                      <Calendar size={14} />
                      <span>
                        {task.startDate && task.endDate
                          ? `${formatDate(task.startDate)} - ${formatDate(task.endDate)}`
                          : 'Sin fechas'}
                      </span>
                    </div>
                  </div>
                  <div
                    className="status-badge"
                    style={{
                      background: `${statusInfo.color}20`,
                      color: statusInfo.color
                    }}
                  >
                    {statusInfo.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Guía de uso */}
      <div className="card info-card">
        <div className="card-header">
          <h3>Cómo usar la Carta Gantt</h3>
        </div>
        <div className="guide-content">
          <ul>
            <li>Define las fechas de inicio y fin del proyecto</li>
            <li>Crea tareas individuales con fechas específicas</li>
            <li>Asigna responsables a cada tarea</li>
            <li>Actualiza el progreso de cada tarea periódicamente</li>
            <li>Usa diferentes colores para categorizar tareas</li>
            <li>Marca el estado de cada tarea según su avance</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default GanttChart;
